# bridgeIT

bridgeIT is a job-board prototype for engineering and IT roles. It is built with React, TypeScript, Vite, TanStack Query, React Router, Supabase, and Lucide icons.

## Run locally

```sh
npm install
npm run dev
```

Without Supabase credentials, the app runs in preview mode with illustrative listings and a browser-local application tracker. Preview records are not real openings and their example application links are not valid postings.

## Connect Supabase

1. Create a Supabase project and apply [`supabase/migrations/20261223000000_initial_schema.sql`](./supabase/migrations/20261223000000_initial_schema.sql) in the SQL editor.
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Enable GitHub and Google OAuth in Supabase Authentication and configure their callback URLs.
4. Add company records with verified ATS identifiers to `public.companies`. The app does not invent employer data or populate fake company board identifiers.
5. Restart Vite after changing environment variables.

The browser uses only the public anon key. Never put the Supabase service-role key in a `VITE_` variable or commit it.

## ATS ingestion

The scheduled GitHub Actions workflow runs `npm run sync:ats` every six hours and can also be started manually. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as repository Actions secrets. The sync reads verified companies from Supabase, fetches Greenhouse, Lever, and Ashby public job feeds, extracts skills and salary ranges, upserts engineering/IT roles, and deactivates listings no longer present in a successful feed response.

If every provider returns HTTP 503, check whether the response is an HTML "Website Access Blocked" page from your network gateway rather than an ATS outage. The sync reports recognized block pages explicitly. Ask your network administrator to approve HTTPS access to `boards-api.greenhouse.io`, `api.lever.co`, and `api.ashbyhq.com`; do not bypass the network policy. Failed feed requests leave that company's existing listings unchanged, and any company failure makes the command exit with status 1.

## Application notes

- Job filters are encoded in the URL and can be shared.
- Applications are saved to the signed-in user's Supabase account when authenticated; otherwise, they remain in browser storage.
- Crowd-sourced company response scores, seed-company records, and deployment configuration require real product and data decisions and are not fabricated by this prototype.

## Checks

```sh
npm run lint
npm run build
npm run test
```
