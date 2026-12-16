-- Mercy For All Foundation: member app schema.
-- Run once in Supabase → SQL Editor (or `supabase db push`).
-- Roles: admin (full control), approver (approves money entries), member (adds entries, sees reports).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- members
-- The admin adds people here by email. Logging in with an email that is not
-- on this list gives no access at all.
create table public.members (
  id          uuid primary key default gen_random_uuid(),
  email       text not null unique check (email = lower(email)),
  full_name   text not null,
  phone       text,
  role        text not null default 'member' check (role in ('admin', 'approver', 'member')),
  active      boolean not null default true,
  user_id     uuid unique references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

-- Link a new login to its member row by email.
create or replace function public.link_member_on_signup()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.members set user_id = new.id where email = lower(new.email) and user_id is null;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.link_member_on_signup();

-- Current user's role, or null when not an active member.
create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.members where user_id = auth.uid() and active
$$;

create or replace function public.is_manager()
returns boolean language sql stable as $$
  select coalesce(public.my_role() in ('admin', 'approver'), false)
$$;

-- ---------------------------------------------------------------- donations
create table public.receipt_counters (
  fy    text primary key,   -- e.g. "2026-27"
  last  integer not null default 0
);

create table public.donations (
  id             uuid primary key default gen_random_uuid(),
  receipt_no     text unique,             -- given when approved, e.g. MFA/2026-27/0001
  donated_on     date not null default current_date,
  donor_name     text not null,
  donor_pan      text check (donor_pan is null or donor_pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$'),
  donor_phone    text,
  donor_address  text,
  company        text,                    -- for CSR / company donations
  amount         numeric(12, 2) not null check (amount > 0),
  mode           text not null check (mode in ('bank', 'upi', 'cheque', 'cash')),
  reference      text,                    -- UTR / cheque no.
  purpose        text not null default 'general'
                 check (purpose in ('general', 'ration', 'education', 'medical', 'relief', 'ramzan')),
  notes          text,
  status         text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  review_note    text,
  created_by     uuid not null default auth.uid() references auth.users (id),
  reviewed_by    uuid references auth.users (id),
  reviewed_at    timestamptz,
  created_at     timestamptz not null default now(),
  -- Income-tax rule: no cash donation above ₹2,000.
  constraint cash_limit check (mode <> 'cash' or amount <= 2000)
);

-- Financial year label for a date (April–March).
create or replace function public.fy_of(d date)
returns text language sql immutable as $$
  select case when extract(month from d) >= 4
    then extract(year from d)::int || '-' || lpad(((extract(year from d)::int + 1) % 100)::text, 2, '0')
    else (extract(year from d)::int - 1) || '-' || lpad((extract(year from d)::int % 100)::text, 2, '0')
  end
$$;

-- Receipt numbers are issued in order, only once a donation is approved.
create or replace function public.assign_receipt_no()
returns trigger language plpgsql security definer set search_path = public as $$
declare n integer; f text;
begin
  if new.status = 'approved' and new.receipt_no is null then
    f := public.fy_of(new.donated_on);
    insert into public.receipt_counters (fy, last) values (f, 1)
      on conflict (fy) do update set last = receipt_counters.last + 1
      returning last into n;
    new.receipt_no := 'MFA/' || f || '/' || lpad(n::text, 4, '0');
  end if;
  return new;
end $$;

create trigger donations_receipt_no
  before insert or update of status on public.donations
  for each row execute function public.assign_receipt_no();

-- ---------------------------------------------------------------- expenses
create table public.expenses (
  id            uuid primary key default gen_random_uuid(),
  spent_on      date not null default current_date,
  category      text not null check (category in ('ration', 'education', 'medical', 'relief', 'admin', 'other')),
  paid_to       text not null,            -- hospital / school / shop name
  amount        numeric(12, 2) not null check (amount > 0),
  mode          text not null check (mode in ('bank', 'upi', 'cheque', 'cash')),
  reference     text,
  description   text,
  bill_path     text,                     -- file in the private "bills" bucket
  status        text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note   text,
  created_by    uuid not null default auth.uid() references auth.users (id),
  reviewed_by   uuid references auth.users (id),
  reviewed_at   timestamptz,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------- review rules
-- Managers' own entries are approved straight away; members' entries wait.
-- Only managers may change status, and they cannot approve their own pending entry
-- made as a member (handled by role check).
create or replace function public.guard_entry()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := auth.uid();
    if public.is_manager() then
      new.status := 'approved'; new.reviewed_by := auth.uid(); new.reviewed_at := now();
    else
      new.status := 'pending'; new.reviewed_by := null; new.reviewed_at := null;
    end if;
  elsif new.status is distinct from old.status then
    if not public.is_manager() then
      raise exception 'Only an admin or approver can change the status';
    end if;
    if old.status <> 'pending' and not (old.status = 'approved' and new.status = 'cancelled') then
      raise exception 'Status % cannot change to %', old.status, new.status;
    end if;
    new.reviewed_by := auth.uid(); new.reviewed_at := now();
  end if;
  return new;
end $$;

create trigger donations_guard before insert or update on public.donations
  for each row execute function public.guard_entry();
create trigger expenses_guard before insert or update on public.expenses
  for each row execute function public.guard_entry();

-- Trigger order: guard (g) runs before receipt (r) alphabetically, so the status is final first.

-- ---------------------------------------------------------------- audit log
create table public.audit_log (
  id          bigserial primary key,
  at          timestamptz not null default now(),
  user_id     uuid default auth.uid(),
  table_name  text not null,
  row_id      uuid,
  action      text not null,
  old_data    jsonb,
  new_data    jsonb
);

create or replace function public.write_audit()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_log (table_name, row_id, action, old_data, new_data)
  values (tg_table_name, coalesce(new.id, old.id), lower(tg_op),
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return coalesce(new, old);
end $$;

create trigger donations_audit after insert or update or delete on public.donations
  for each row execute function public.write_audit();
create trigger expenses_audit after insert or update or delete on public.expenses
  for each row execute function public.write_audit();
create trigger members_audit after insert or update or delete on public.members
  for each row execute function public.write_audit();

-- ---------------------------------------------------------------- row level security
alter table public.members enable row level security;
alter table public.donations enable row level security;
alter table public.expenses enable row level security;
alter table public.audit_log enable row level security;
alter table public.receipt_counters enable row level security;

-- members: everyone active sees the list (names and roles); only admin edits.
create policy members_read on public.members for select using (public.my_role() is not null);
create policy members_admin on public.members for all
  using (public.my_role() = 'admin') with check (public.my_role() = 'admin');

-- donations: managers see everything; members see their own rows in full.
-- Everyone else reads donor-safe columns through the donations_public view below.
create policy donations_read on public.donations for select
  using (public.is_manager() or created_by = auth.uid());
create policy donations_insert on public.donations for insert
  with check (public.my_role() is not null);
create policy donations_update on public.donations for update
  using (public.is_manager() or (created_by = auth.uid() and status = 'pending'))
  with check (public.my_role() is not null);
create policy donations_delete on public.donations for delete using (public.my_role() = 'admin');

-- expenses: fully visible to all members (transparency).
create policy expenses_read on public.expenses for select using (public.my_role() is not null);
create policy expenses_insert on public.expenses for insert with check (public.my_role() is not null);
create policy expenses_update on public.expenses for update
  using (public.is_manager() or (created_by = auth.uid() and status = 'pending'))
  with check (public.my_role() is not null);
create policy expenses_delete on public.expenses for delete using (public.my_role() = 'admin');

create policy audit_read on public.audit_log for select using (public.my_role() = 'admin');

-- Donor-safe view for every member: no PAN, phone or address.
create view public.donations_public
with (security_barrier = true) as
  select id, receipt_no, donated_on, donor_name, company, amount, mode, purpose, status, created_by, created_at
  from public.donations
  where public.my_role() is not null;
grant select on public.donations_public to authenticated;

-- ---------------------------------------------------------------- bill storage
insert into storage.buckets (id, name, public) values ('bills', 'bills', false)
  on conflict (id) do nothing;

create policy bills_read on storage.objects for select
  using (bucket_id = 'bills' and public.my_role() is not null);
create policy bills_upload on storage.objects for insert
  with check (bucket_id = 'bills' and public.my_role() is not null);
create policy bills_delete on storage.objects for delete
  using (bucket_id = 'bills' and public.my_role() = 'admin');

-- ---------------------------------------------------------------- first admin
-- Replace with the real admin email, then log in to the app with that email.
-- insert into public.members (email, full_name, role) values ('you@example.com', 'Admin', 'admin');
