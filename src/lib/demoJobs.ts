import type { Job } from "../types";
import type { FilterState } from "../components/jobs/JobFilters";

const previewSyncTime = "2026-12-23T14:00:00.000Z";

export const demoJobs: Job[] = [
  {
    id: "preview-1",
    companyId: "northstar-labs",
    companyName: "Northstar Labs",
    companySlug: "northstar-labs",
    companyLogo: "N",
    title: "Senior Frontend Engineer",
    department: "Product Engineering",
    location: "Detroit, MI · Hybrid",
    isRemote: false,
    salaryMin: 145000,
    salaryMax: 185000,
    currency: "USD",
    techStack: ["React", "TypeScript", "GraphQL"],
    descriptionSnippet:
      "Build thoughtful customer experiences for a modern financial platform. Partner closely with design and product to ship accessible, high-quality interfaces.",
    applyUrl: "https://example.com/jobs/northstar-frontend",
    postedAt: "2026-12-20T12:00:00.000Z",
    lastVerifiedAt: previewSyncTime,
    atsProvider: "greenhouse",
  },
  {
    id: "preview-2",
    companyId: "copperline",
    companyName: "Copperline",
    companySlug: "copperline",
    companyLogo: "C",
    title: "Platform Engineer",
    department: "Infrastructure",
    location: "Remote · United States",
    isRemote: true,
    salaryMin: 160000,
    salaryMax: 210000,
    currency: "USD",
    techStack: ["Kubernetes", "AWS", "Go", "Terraform"],
    descriptionSnippet:
      "Help scale the platform behind a fast-growing collaboration product. Own resilient infrastructure, developer tooling, and production reliability.",
    applyUrl: "https://example.com/jobs/copperline-platform",
    postedAt: "2026-12-19T12:00:00.000Z",
    lastVerifiedAt: previewSyncTime,
    atsProvider: "lever",
  },
  {
    id: "preview-3",
    companyId: "fieldwork",
    companyName: "Fieldwork",
    companySlug: "fieldwork",
    companyLogo: "F",
    title: "Full Stack Software Engineer",
    department: "Engineering",
    location: "Ann Arbor, MI · Hybrid",
    isRemote: false,
    salaryMin: 130000,
    salaryMax: 170000,
    currency: "USD",
    techStack: ["TypeScript", "Node.js", "PostgreSQL", "React"],
    descriptionSnippet:
      "Create tools that make complex operations feel simple. Work across the product stack with a small team that values ownership and clear thinking.",
    applyUrl: "https://example.com/jobs/fieldwork-full-stack",
    postedAt: "2026-12-18T12:00:00.000Z",
    lastVerifiedAt: previewSyncTime,
    atsProvider: "ashby",
  },
  {
    id: "preview-4",
    companyId: "orbit-health",
    companyName: "Orbit Health",
    companySlug: "orbit-health",
    companyLogo: "O",
    title: "Data Engineer",
    department: "Data Platform",
    location: "Remote · United States",
    isRemote: true,
    salaryMin: null,
    salaryMax: null,
    currency: "USD",
    techStack: ["Python", "Airflow", "Snowflake", "AWS"],
    descriptionSnippet:
      "Design reliable data pipelines and models that help teams make better decisions. Collaborate with analytics and application engineers.",
    applyUrl: "https://example.com/jobs/orbit-data",
    postedAt: "2026-12-17T12:00:00.000Z",
    lastVerifiedAt: previewSyncTime,
    atsProvider: "greenhouse",
  },
  {
    id: "preview-5",
    companyId: "lake-effect",
    companyName: "Lake Effect Software",
    companySlug: "lake-effect",
    companyLogo: "L",
    title: "Security Engineer",
    department: "Security",
    location: "Grand Rapids, MI · Remote",
    isRemote: true,
    salaryMin: 150000,
    salaryMax: 195000,
    currency: "USD",
    techStack: ["Python", "AWS", "Kubernetes"],
    descriptionSnippet:
      "Strengthen product and infrastructure security through pragmatic engineering, thoughtful threat modeling, and automation that scales.",
    applyUrl: "https://example.com/jobs/lake-effect-security",
    postedAt: "2026-12-16T12:00:00.000Z",
    lastVerifiedAt: previewSyncTime,
    atsProvider: "lever",
  },
  {
    id: "preview-6",
    companyId: "brightpath",
    companyName: "Brightpath",
    companySlug: "brightpath",
    companyLogo: "B",
    title: "iOS Engineer",
    department: "Mobile",
    location: "Detroit, MI · On-site",
    isRemote: false,
    salaryMin: 135000,
    salaryMax: 175000,
    currency: "USD",
    techStack: ["Swift", "iOS", "GraphQL"],
    descriptionSnippet:
      "Build a polished mobile experience from the ground up. Bring curiosity, strong product instincts, and a high bar for quality.",
    applyUrl: "https://example.com/jobs/brightpath-ios",
    postedAt: "2026-12-15T12:00:00.000Z",
    lastVerifiedAt: previewSyncTime,
    atsProvider: "ashby",
  },
];

export function filterDemoJobs(filters: FilterState): Job[] {
  const search = filters.search.trim().toLowerCase();
  return demoJobs.filter(
    (job) =>
      (!filters.remoteOnly || job.isRemote) &&
      (!filters.salaryOnly || job.salaryMin !== null) &&
      filters.selectedTech.every((tech) => job.techStack.includes(tech)) &&
      (!search || job.title.toLowerCase().includes(search)),
  );
}
