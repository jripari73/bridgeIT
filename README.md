# bridgeIT

bridgeIT is a job-board prototype for engineering and IT roles. It is built with React, TypeScript, Vite, TanStack Query, React Router, Supabase, and Lucide icons.

## Run locally

```sh
npm install
npm run dev
```

Without Supabase browser credentials, the job board shows clearly labeled illustrative listings that cannot be applied to. With credentials configured, it displays active listings from Supabase, including their stored employer links. The database may also contain manually entered or test records; verify its contents and links before treating them as live openings. A connection error is shown instead of silently substituting sample jobs.

Tailwind CSS and the `@/` import alias are configured for shadcn/ui. Run `npx shadcn@latest init` to initialize it, then use `npx shadcn@latest add` to install the components you need.

## Connect Supabase

The sync and the browser must point to the same Supabase project.

1. Create a Supabase project and apply [`supabase/migrations/20261223000000_initial_schema.sql`](./supabase/migrations/20261223000000_initial_schema.sql) in the SQL editor.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project URL and public anon/publishable key in `.env.local`, or as build-time environment variables on Render. The existing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` names are also supported; `VITE_` values take precedence.
3. Add company records with verified ATS identifiers to `public.companies`, then run the ATS sync. The app does not invent employer data or populate fake company board identifiers.
4. Restart Vite or rebuild the deployed frontend after changing environment variables.

The browser uses only the public anon key. Never put the Supabase service-role key in a `VITE_` variable or commit it.

## ATS ingestion

The [Render Blueprint](./render.yaml) defines a cron job that installs dependencies from `pnpm-lock.yaml` and runs `npm run sync:ats` every six hours (UTC). To switch from GitHub Actions:

1. Connect the repository as a Blueprint in Render and supply `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` when prompted. These are server-side settings for the cron job, not frontend `VITE_` variables. Use the same Supabase project as the browser.
2. Deploy the Blueprint, then use **Runs > Trigger Run** and check its logs for successful feed and database access. Render cron jobs are billed; see [Render's cron job documentation](https://render.com/docs/cronjobs).
3. Ensure the old GitHub Actions workflow is disabled or removed on the default branch. The workflow is removed from this repository; until that change reaches the default branch, disable it manually to prevent overlapping syncs.

The sync reads verified companies from Supabase, fetches Greenhouse, Lever, and Ashby public job feeds, extracts skills and salary ranges, upserts engineering/IT roles, and deactivates listings no longer present in a successful feed response. It does **not** yet filter jobs by Southeast Michigan or verify remote eligibility.

If every provider returns HTTP 503, check whether the response is an HTML "Website Access Blocked" page from your network gateway rather than an ATS outage. The sync reports recognized block pages explicitly. Ask your network administrator to approve HTTPS access to `boards-api.greenhouse.io`, `api.lever.co`, and `api.ashbyhq.com`; do not bypass the network policy. Failed feed requests leave that company's existing listings unchanged, and any company failure makes the command exit with status 1.

## Application notes

- Job filters apply locally to the loaded listings.
- Results are shown 12 per page. Page navigation is reflected in the URL; changing filters returns to the first page.
- Saved jobs appear under Tracked jobs and remain in memory until the page is reloaded.
- Crowd-sourced company response scores, seed-company records, and deployment configuration require real product and data decisions and are not fabricated by this prototype.

## Checks

```sh
npm run lint
npm run build
npm run test
```
