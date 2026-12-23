create extension if not exists "uuid-ossp";

create table public.companies (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  website_url text,
  logo_url text,
  ats_provider text not null check (ats_provider in ('greenhouse', 'lever', 'ashby')),
  ats_identifier text not null,
  is_verified boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references public.companies(id) on delete cascade,
  external_ats_id text not null,
  title text not null,
  location text,
  is_remote boolean not null default false,
  salary_min integer,
  salary_max integer,
  currency text not null default 'USD',
  tech_stack text[] not null default '{}',
  description_snippet text,
  apply_url text not null,
  posted_at timestamptz,
  last_verified_at timestamptz not null default now(),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (company_id, external_ats_id),
  constraint jobs_salary_range check (
    salary_min is null or salary_max is null or salary_min <= salary_max
  )
);

create table public.user_applications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  status text not null check (
    status in ('saved', 'applied', 'interviewing', 'rejected', 'ghosted')
  ),
  applied_at timestamptz default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, job_id)
);

create index idx_jobs_active on public.jobs (is_active) where is_active = true;
create index idx_jobs_tech_stack on public.jobs using gin (tech_stack);
create index idx_jobs_company on public.jobs (company_id);
create index idx_user_applications_user on public.user_applications (user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger user_applications_set_updated_at
before update on public.user_applications
for each row execute function public.set_updated_at();

alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.user_applications enable row level security;

create policy "Anyone can read verified companies"
on public.companies for select
to anon, authenticated
using (is_verified = true);

create policy "Anyone can read active jobs"
on public.jobs for select
to anon, authenticated
using (
  is_active = true
  and exists (
    select 1
    from public.companies
    where companies.id = jobs.company_id
      and companies.is_verified = true
  )
);

create policy "Users can read their applications"
on public.user_applications for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can create their applications"
on public.user_applications for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their applications"
on public.user_applications for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their applications"
on public.user_applications for delete
to authenticated
using (auth.uid() = user_id);

grant select on public.companies, public.jobs to anon, authenticated;
grant select, insert, update, delete on public.user_applications to authenticated;
