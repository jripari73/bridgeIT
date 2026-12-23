import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { fetchAtsJson } from "./ats-http.ts";

declare const process: {
  env: Record<string, string | undefined>;
  exit(code?: number): never;
  exitCode?: number;
};

// Initialize Supabase with Service Role Key for write access
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL).");
  process.exit(1);
}

if (!serviceRoleKey) {
  console.error(
    "Missing SUPABASE_SERVICE_ROLE_KEY. ATS sync needs a server-side service-role secret; the publishable key cannot be used for writes.",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

// --- TYPES ---
interface Company {
  id: string;
  name: string;
  ats_provider: "greenhouse" | "lever" | "ashby";
  ats_identifier: string;
}

interface GreenhousePosting {
  id: string | number;
  title: string;
  departments?: { name?: string }[];
  location?: { name?: string };
  content?: string;
  absolute_url: string;
  updated_at?: string;
}

interface LeverPosting {
  id: string;
  text: string;
  categories?: {
    team?: string;
    department?: string;
    location?: string;
  };
  descriptionPlain?: string;
  lists?: { content: string }[];
  salaryRange?: { min?: number | null; max?: number | null };
  workplaceType?: string;
  hostedUrl: string;
  createdAt?: number | string;
}

interface AshbyPosting {
  id: string;
  title: string;
  department?: string;
  departmentName?: string;
  location?: string;
  isRemote?: boolean;
  jobUrl: string;
  descriptionHtml?: string;
  descriptionPlain?: string;
  compensationTierSummary?: string;
  publishedAt?: string;
}

interface NormalizedJob {
  company_id: string;
  external_ats_id: string;
  title: string;
  location: string;
  is_remote: boolean;
  salary_min: number | null;
  salary_max: number | null;
  tech_stack: string[];
  description_snippet: string;
  apply_url: string;
  posted_at: string;
  last_verified_at: string;
  is_active: boolean;
}

// --- PARSERS & FILTERS ---
const IT_KEYWORDS = [
  "engineer",
  "developer",
  "software",
  "frontend",
  "backend",
  "full stack",
  "fullstack",
  "devops",
  "sre",
  "reliability",
  "security",
  "cloud",
  "data",
  "architect",
  "sysadmin",
  "network",
  "qa",
  "automation",
  "mobile",
  "ios",
  "android",
];

const TECH_DICTIONARY = [
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "Go",
  "Golang",
  "Rust",
  "Java",
  "C#",
  ".NET",
  "C++",
  "Ruby",
  "Rails",
  "PHP",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "AWS",
  "GCP",
  "Azure",
  "Docker",
  "Kubernetes",
  "Terraform",
  "GraphQL",
  "Kafka",
  "Tailwind",
];

function isITRole(title: string, department?: string): boolean {
  const combined = `${title} ${department || ""}`.toLowerCase();
  return IT_KEYWORDS.some((kw) => combined.includes(kw));
}

function extractTechStack(text: string): string[] {
  const cleanText = text.replace(/<[^>]*>?/gm, " "); // Strip HTML tags
  const found = new Set<string>();

  for (const tech of TECH_DICTIONARY) {
    // Escape special regex chars like '+' or '.' (e.g., C++, .NET)
    const escaped = tech.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?:^|\\W)${escaped}(?:$|\\W)`, "i");
    if (regex.test(cleanText)) {
      found.add(tech);
    }
  }
  return Array.from(found);
}

function extractSalary(text: string): {
  min: number | null;
  max: number | null;
} {
  const cleanText = text.replace(/<[^>]*>?/gm, " ");
  // Matches patterns like "$140,000 - $180,000" or "$150k - $190k"
  const salaryRegex =
    /\$([0-9]{2,3})(?:,000|k)\s*(?:-|to|–|—)\s*\$([0-9]{2,3})(?:,000|k)/i;
  const match = cleanText.match(salaryRegex);

  if (match) {
    return {
      min: parseInt(match[1], 10) * 1000,
      max: parseInt(match[2], 10) * 1000,
    };
  }
  return { min: null, max: null };
}

function createSnippet(htmlText: string): string {
  const plain = htmlText
    .replace(/<[^>]*>?/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 240 ? `${plain.slice(0, 237)}...` : plain;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// --- ATS FETCHERS ---
async function fetchGreenhouseJobs(company: Company): Promise<NormalizedJob[]> {
  const board = encodeURIComponent(company.ats_identifier);
  const url = `https://boards-api.greenhouse.io/v1/boards/${board}/jobs?content=true`;

  const payload = await fetchAtsJson(url, "Greenhouse", company.name);
  if (!isRecord(payload) || !Array.isArray(payload.jobs)) {
    throw new Error(`Invalid Greenhouse response for ${company.name}`);
  }
  const data = payload.jobs as GreenhousePosting[];
  const jobs: NormalizedJob[] = [];

  for (const raw of data) {
    const dept = raw.departments?.[0]?.name || "";
    if (!isITRole(raw.title, dept)) continue;

    const location = raw.location?.name || "Unspecified";
    const content = raw.content || "";
    const { min, max } = extractSalary(content);

    jobs.push({
      company_id: company.id,
      external_ats_id: String(raw.id),
      title: raw.title,
      location,
      is_remote: /remote/i.test(location) || /remote/i.test(raw.title),
      salary_min: min,
      salary_max: max,
      tech_stack: extractTechStack(`${raw.title} ${content}`),
      description_snippet: createSnippet(content),
      apply_url: raw.absolute_url,
      posted_at: raw.updated_at || new Date().toISOString(),
      last_verified_at: new Date().toISOString(),
      is_active: true,
    });
  }

  return jobs;
}

async function fetchLeverJobs(company: Company): Promise<NormalizedJob[]> {
  const site = encodeURIComponent(company.ats_identifier);
  const url = `https://api.lever.co/v0/postings/${site}?mode=json`;
  const payload = await fetchAtsJson(url, "Lever", company.name);
  if (!Array.isArray(payload)) {
    throw new Error(`Invalid Lever response for ${company.name}`);
  }
  const data = payload as LeverPosting[];
  const jobs: NormalizedJob[] = [];

  for (const raw of data || []) {
    const dept = raw.categories?.team || raw.categories?.department || "";
    if (!isITRole(raw.text, dept)) continue;

    const location = raw.categories?.location || "Unspecified";
    const fullText = `${raw.descriptionPlain ?? ""} ${raw.lists?.map((list) => list.content).join(" ") ?? ""}`;

    // Lever sometimes exposes structured salary data directly
    let min = raw.salaryRange?.min ?? null;
    let max = raw.salaryRange?.max ?? null;
    if (min === null || max === null) {
      const parsed = extractSalary(fullText);
      min ??= parsed.min;
      max ??= parsed.max;
    }

    jobs.push({
      company_id: company.id,
      external_ats_id: String(raw.id),
      title: raw.text,
      location,
      is_remote: raw.workplaceType === "remote" || /remote/i.test(location),
      salary_min: min,
      salary_max: max,
      tech_stack: extractTechStack(`${raw.text} ${fullText}`),
      description_snippet: createSnippet(raw.descriptionPlain || fullText),
      apply_url: raw.hostedUrl,
      posted_at: raw.createdAt
        ? new Date(raw.createdAt).toISOString()
        : new Date().toISOString(),
      last_verified_at: new Date().toISOString(),
      is_active: true,
    });
  }

  return jobs;
}

async function fetchAshbyJobs(company: Company): Promise<NormalizedJob[]> {
  const board = encodeURIComponent(company.ats_identifier);
  const url = `https://api.ashbyhq.com/posting-api/job-board/${board}`;
  const payload = await fetchAtsJson(url, "Ashby", company.name);
  if (!isRecord(payload) || !Array.isArray(payload.jobs)) {
    throw new Error(`Invalid Ashby response for ${company.name}`);
  }
  const data = payload.jobs as AshbyPosting[];
  const jobs: NormalizedJob[] = [];

  for (const raw of data) {
    const department = raw.departmentName ?? raw.department ?? "";
    if (!isITRole(raw.title, department)) continue;

    const location = raw.location || "Unspecified";
    const content = raw.descriptionHtml || raw.descriptionPlain || "";
    const { min, max } = extractSalary(
      `${raw.compensationTierSummary ?? ""} ${content}`,
    );

    jobs.push({
      company_id: company.id,
      external_ats_id: String(raw.id),
      title: raw.title,
      location,
      is_remote: Boolean(raw.isRemote) || /remote/i.test(location),
      salary_min: min,
      salary_max: max,
      tech_stack: extractTechStack(`${raw.title} ${content}`),
      description_snippet: createSnippet(content),
      apply_url: raw.jobUrl,
      posted_at: raw.publishedAt || new Date().toISOString(),
      last_verified_at: new Date().toISOString(),
      is_active: true,
    });
  }

  return jobs;
}

// --- MAIN SYNC ORCHESTRATOR ---
async function syncAllCompanies() {
  console.log("🚀 Starting ATS Sync...");

  const { data: companies, error } = await supabase
    .from("companies")
    .select("id, name, ats_provider, ats_identifier")
    .eq("is_verified", true);

  if (error || !companies) {
    throw new Error(
      `Failed to fetch companies: ${error?.message ?? "No data returned"}`,
    );
  }

  let totalSynced = 0;
  let totalDeactivated = 0;
  let failedCompanies = 0;

  for (const company of companies as Company[]) {
    try {
      console.log(`Syncing ${company.name} (${company.ats_provider})...`);

      let liveJobs: NormalizedJob[];
      switch (company.ats_provider) {
        case "greenhouse":
          liveJobs = await fetchGreenhouseJobs(company);
          break;
        case "lever":
          liveJobs = await fetchLeverJobs(company);
          break;
        case "ashby":
          liveJobs = await fetchAshbyJobs(company);
          break;
      }

      // 1. Upsert all currently active jobs
      if (liveJobs.length > 0) {
        const { error: upsertError } = await supabase
          .from("jobs")
          .upsert(liveJobs, { onConflict: "company_id,external_ats_id" });

        if (upsertError) {
          throw new Error(`Upsert failed: ${upsertError.message}`);
        }
        totalSynced += liveJobs.length;
      }

      // 2. Ghost Job Cleanup: Deactivate jobs in DB no longer present in live ATS
      const liveIds = liveJobs.map((j) => j.external_ats_id);

      let deactivateQuery = supabase
        .from("jobs")
        .update({ is_active: false })
        .eq("company_id", company.id)
        .eq("is_active", true);

      if (liveIds.length > 0) {
        // Format array for Postgres NOT IN filter
        deactivateQuery = deactivateQuery.not(
          "external_ats_id",
          "in",
          `(${liveIds.map((id) => `"${id}"`).join(",")})`,
        );
      }

      const { data: deactivated, error: deactivateError } =
        await deactivateQuery.select("id");

      if (deactivateError) {
        throw new Error(`Deactivation failed: ${deactivateError.message}`);
      }
      totalDeactivated += deactivated?.length ?? 0;

      console.log(
        `✅ ${company.name}: ${liveJobs.length} active, ${deactivated?.length || 0} purged.`,
      );
    } catch (err: unknown) {
      failedCompanies += 1;
      console.error(
        `❌ Error syncing ${company.name}:`,
        err instanceof Error ? err.message : String(err),
      );
    }
  }

  console.log(
    `\n${failedCompanies > 0 ? "⚠️ Sync finished with errors." : "🎉 Sync Complete!"} Total Active: ${totalSynced} | Ghost Jobs Purged: ${totalDeactivated}`,
  );
  if (failedCompanies > 0) {
    console.error(
      `ATS sync failed for ${failedCompanies} compan${failedCompanies === 1 ? "y" : "ies"}.`,
    );
    process.exitCode = 1;
  }
}

syncAllCompanies().catch((err: unknown) => {
  console.error(
    "❌ ATS sync failed:",
    err instanceof Error ? err.message : String(err),
  );
  process.exitCode = 1;
});
