import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { fetchJobs, filterJobs, paginateJobs } from "./jobs.ts";
import { demoJobs } from "./demoJobs.ts";

const row = {
  id: "job-1",
  company_id: "company-1",
  title: "Software Engineer",
  location: null,
  is_remote: true,
  salary_min: null,
  salary_max: 150000,
  currency: "USD",
  tech_stack: ["TypeScript"],
  description_snippet: null,
  apply_url: "https://example.com/apply",
  posted_at: null,
  last_verified_at: "2026-01-01T00:00:00Z",
  companies: { name: "Example", slug: "example", ats_provider: "lever" },
};

test("loads all pages and maps synced listings for the board and tracker", async () => {
  const requests: URL[] = [];
  const client = createClient("https://example.supabase.co", "public-key", {
    global: {
      fetch: async (input) => {
        const url = new URL(String(input));
        requests.push(url);
        const offset = Number(url.searchParams.get("offset") ?? 0);
        const data = offset === 0 ? [row] : [{ ...row, id: "job-2" }];
        return new Response(JSON.stringify(data), {
          headers: { "content-type": "application/json", "content-range": `${offset}-${offset}/2` },
        });
      },
    },
  });

  const jobs = await fetchJobs(client);
  assert.deepEqual(jobs.map((job) => job.id), ["job-1", "job-2"]);
  assert.equal(requests[0].searchParams.get("is_active"), "eq.true");
  assert.equal(requests[1].searchParams.get("offset"), "1");
  assert.equal(jobs[0].companyName, "Example");
  assert.equal(jobs[0].atsProvider, "lever");
  assert.equal(jobs[0].applyUrl, row.apply_url);
  assert.equal(jobs[0].location, "Location not listed");
  assert.equal(filterJobs(jobs, {
    search: " SOFTWARE ",
    selectedTech: ["TypeScript"],
    remoteOnly: true,
    salaryOnly: true,
  }).length, 2);
});

test("surfaces Supabase errors instead of showing sample listings", async () => {
  const client = createClient("https://example.supabase.co", "public-key", {
    global: {
      fetch: async () => new Response(JSON.stringify({ message: "permission denied" }), {
        status: 403,
        headers: { "content-type": "application/json" },
      }),
    },
  });
  await assert.rejects(fetchJobs(client), /permission denied/);
});

test("rejects incomplete paginated responses", async () => {
  const client = createClient("https://example.supabase.co", "public-key", {
    global: {
      fetch: async () => new Response("[]", {
        headers: { "content-type": "application/json", "content-range": "*/1" },
      }),
    },
  });
  await assert.rejects(fetchJobs(client), /incomplete response/);
});

test("paginates filtered results and clamps invalid or out-of-range URLs", () => {
  const jobs = Array.from({ length: 25 }, (_, index) => ({
    ...demoJobs[0],
    id: String(index + 1),
  }));
  const first = paginateJobs(jobs, null);
  assert.deepEqual([first.page, first.pageCount, first.start, first.end], [1, 3, 1, 12]);
  assert.equal(first.jobs.length, 12);
  const last = paginateJobs(jobs, "3");
  assert.deepEqual([last.page, last.start, last.end], [3, 25, 25]);
  assert.deepEqual(last.jobs.map((job) => job.id), ["25"]);
  assert.equal(paginateJobs(jobs, "999").page, 3);
  for (const invalid of ["0", "-1", "2.5", "bad", "99999999999999999"]) {
    assert.equal(paginateJobs(jobs, invalid).page, 1);
  }
  assert.deepEqual(paginateJobs([], "2"), {
    jobs: [], page: 1, pageCount: 1, start: 0, end: 0,
  });
});
