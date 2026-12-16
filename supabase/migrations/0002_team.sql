-- Team modules: cases, enquiries, volunteers, beneficiaries, monthly ration,
-- tasks, activities, meetings, notices, documents, calendar, notes, attachments.
-- Run after 0001_init.sql. Columns match apps/app/src/lib/modules.ts.

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Common columns for every team table.
-- (written out per table below so each table is readable on its own)

create table public.cases (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  case_type text not null check (case_type in ('medical','education','ration','widow','disability','orphan','relief','other')),
  priority text not null default 'normal' check (priority in ('urgent','normal','low')),
  status text not null default 'new' check (status in ('new','verifying','approved','in_progress','closed','rejected')),
  beneficiary_name text not null,
  beneficiary_phone text,
  area text,
  address text,
  family_members integer check (family_members >= 0),
  monthly_income numeric(12,2) check (monthly_income >= 0),
  amount_needed numeric(12,2) check (amount_needed >= 0),
  referred_by text,
  assigned_to uuid references public.members (id) on delete set null,
  next_follow_up date,
  description text not null,
  consent boolean not null default false check (consent),
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.expenses add column case_id uuid references public.cases (id) on delete set null;

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  kind text not null check (kind in ('help','donation','volunteer','partnership','general')),
  source text check (source in ('phone','whatsapp','website','walk_in','referral','social')),
  status text not null default 'new' check (status in ('new','contacted','follow_up','converted','closed')),
  assigned_to uuid references public.members (id) on delete set null,
  follow_up_on date,
  message text,
  created_by uuid default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.volunteers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  city text,
  pincode text,
  profession text,
  blood_group text,
  availability text check (availability in ('weekdays','weekends','anytime','events')),
  skills text,
  source text not null default 'manual' check (source in ('website','referral','manual')),
  message text,
  status text not null default 'new' check (status in ('new','contacted','active','inactive')),
  created_by uuid default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.beneficiaries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  category text not null check (category in ('widow','orphan','disability','elderly','family')),
  support text check (support in ('ration','medicine','fees','mixed')),
  area text,
  address text,
  family_members integer check (family_members >= 0),
  since date,
  referred_by text,
  monthly boolean not null default true,
  active boolean not null default true,
  consent boolean not null default false check (consent),
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row per family per month when ration is given.
create table public.ration (
  id uuid primary key default gen_random_uuid(),
  beneficiary_id uuid not null references public.beneficiaries (id) on delete cascade,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  given_on date not null default current_date,
  items text,
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (beneficiary_id, month)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  assigned_to uuid references public.members (id) on delete set null,
  due_on date,
  priority text default 'normal' check (priority in ('urgent','normal','low')),
  status text not null default 'todo' check (status in ('todo','doing','done')),
  case_id uuid references public.cases (id) on delete set null,
  details text,
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null check (kind in ('ration','medical','education','relief','awareness','other')),
  held_on date not null,
  place text,
  beneficiaries_count integer check (beneficiaries_count >= 0),
  volunteers_count integer check (volunteers_count >= 0),
  amount_spent numeric(12,2) check (amount_spent >= 0),
  report text not null,
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  held_on date not null,
  place text,
  attendees text,
  agenda text,
  decisions text,
  minutes text,
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  until date,
  pinned boolean not null default true,
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  doc_type text check (doc_type in ('registration','tax','bank','legal','other')),
  number text,
  issued_on date,
  valid_until date,
  notes text,
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  on_date date not null,
  kind text check (kind in ('deadline','meeting','drive','renewal','other')),
  notes text,
  done boolean not null default false,
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Comments on any record (case updates, follow-up notes, ...).
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  entity text not null,
  entity_id uuid not null,
  body text not null check (length(body) between 1 and 2000),
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notes_entity on public.notes (entity, entity_id);

-- Files attached to any record (bills, photos, certificates).
create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  entity text not null,
  entity_id uuid not null,
  path text not null,
  name text not null,
  size integer,
  mime text,
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index attachments_entity on public.attachments (entity, entity_id);

-- ---------------------------------------------------------------- triggers and rules
do $$
declare t text;
begin
  foreach t in array array['cases','enquiries','volunteers','beneficiaries','ration','tasks','activities','meetings','notices','documents','events','notes','attachments'] loop
    execute format('create trigger %I_touch before update on public.%I for each row execute function public.touch_updated_at()', t, t);
    execute format('create trigger %I_audit after insert or update or delete on public.%I for each row execute function public.write_audit()', t, t);
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Only managers may approve, reject or close a case.
create or replace function public.guard_case_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'INSERT' or new.status is distinct from old.status)
     and new.status in ('approved','rejected','closed') and not public.is_manager() then
    raise exception 'Only an admin or approver can approve, reject or close a case';
  end if;
  return new;
end $$;
create trigger cases_status_guard before insert or update on public.cases
  for each row execute function public.guard_case_status();

-- ---------------------------------------------------------------- row level security
-- Everyone on the team can read; who can write depends on the table; only the admin deletes.
do $$
declare t text;
begin
  -- tables every active member may add to and edit
  foreach t in array array['cases','enquiries','volunteers','beneficiaries','ration','tasks','activities','notes','attachments'] loop
    execute format('create policy %I_read on public.%I for select using (public.my_role() is not null)', t, t);
    execute format('create policy %I_insert on public.%I for insert with check (public.my_role() is not null)', t, t);
    execute format('create policy %I_update on public.%I for update using (public.my_role() is not null) with check (public.my_role() is not null)', t, t);
    execute format('create policy %I_delete on public.%I for delete using (public.my_role() = ''admin'')', t, t);
  end loop;
  -- tables only admin/approver may add to and edit
  foreach t in array array['meetings','notices','documents','events'] loop
    execute format('create policy %I_read on public.%I for select using (public.my_role() is not null)', t, t);
    execute format('create policy %I_write on public.%I for insert with check (public.is_manager())', t, t);
    execute format('create policy %I_update on public.%I for update using (public.is_manager()) with check (public.is_manager())', t, t);
    execute format('create policy %I_delete on public.%I for delete using (public.my_role() = ''admin'')', t, t);
  end loop;
end $$;

-- Notes can only be edited by the person who wrote them.
drop policy notes_update on public.notes;
create policy notes_update on public.notes for update using (created_by = auth.uid()) with check (created_by = auth.uid());

-- The public website may submit volunteer applications and enquiries (insert only, never read).
grant insert on public.volunteers, public.enquiries to anon;
create policy volunteers_from_website on public.volunteers for insert to anon
  with check (source = 'website' and status = 'new' and created_by is null);
create policy enquiries_from_website on public.enquiries for insert to anon
  with check (source = 'website' and status = 'new' and created_by is null and assigned_to is null);

-- ---------------------------------------------------------------- file storage
insert into storage.buckets (id, name, public) values ('files', 'files', false) on conflict (id) do nothing;
create policy files_read on storage.objects for select using (bucket_id = 'files' and public.my_role() is not null);
create policy files_upload on storage.objects for insert with check (bucket_id = 'files' and public.my_role() is not null);
create policy files_delete on storage.objects for delete using (bucket_id = 'files' and public.my_role() = 'admin');
