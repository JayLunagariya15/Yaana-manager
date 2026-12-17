-- Yaana — Supabase database setup
-- Paste this whole file into Supabase → SQL Editor → New query → Run. Safe to run again.
-- Creates: companies, members (with roles), one record table for every module, an append-only
-- audit trail, a private bucket for receipt photos, and row-level security so each user
-- only sees their own company's data, and drivers only see their own trips and expenses.

create extension if not exists pgcrypto;

-- 1. Companies and members --------------------------------------------------
create table if not exists public.tbm_companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.tbm_members (
  company_id uuid not null references public.tbm_companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'Driver'
    check (role in ('Owner / Admin','Accountant','Fleet Manager','Dispatcher','Driver','Cashier','Auditor / Read-only')),
  driver_id text,            -- links a Driver login to the driver profile id in the app
  active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (company_id, user_id)
);

-- 2. All app records (trucks, trips, expenses, …) ---------------------------
-- One table keeps the app flexible: owners add custom fields and categories without
-- database changes. "coll" is the module name, "data" the full record.
create table if not exists public.tbm_records (
  company_id uuid not null references public.tbm_companies(id) on delete cascade,
  coll text not null,
  id text not null,
  data jsonb not null,
  deleted boolean not null default false,       -- soft delete only
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (company_id, coll, id)
);
create index if not exists tbm_records_pull on public.tbm_records (company_id, updated_at);
create index if not exists tbm_records_driver on public.tbm_records (company_id, coll, ((data->>'driverId')));

-- server clock decides updated_at, so syncing phones never miss changes
create or replace function public.tbm_touch() returns trigger language plpgsql as $$
begin
  new.updated_at := clock_timestamp();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists tbm_touch on public.tbm_records;
create trigger tbm_touch before insert or update on public.tbm_records
  for each row execute function public.tbm_touch();

-- audit entries can never be changed or removed once written
create or replace function public.tbm_protect_audit() returns trigger language plpgsql as $$
begin
  if old.coll = 'audit' then raise exception 'Audit log entries cannot be changed'; end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
drop trigger if exists tbm_protect_audit on public.tbm_records;
create trigger tbm_protect_audit before update or delete on public.tbm_records
  for each row execute function public.tbm_protect_audit();

-- 3. Helper functions -------------------------------------------------------
create or replace function public.tbm_role(p_company uuid) returns text
language sql stable security definer set search_path = public as $$
  select role from tbm_members where company_id = p_company and user_id = auth.uid() and active
$$;
create or replace function public.tbm_driver(p_company uuid) returns text
language sql stable security definer set search_path = public as $$
  select driver_id from tbm_members where company_id = p_company and user_id = auth.uid() and active
$$;

-- called by the app the first time an owner connects
create or replace function public.tbm_create_company(p_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select company_id into cid from tbm_members where user_id = auth.uid() limit 1;
  if cid is not null then return cid; end if;
  insert into tbm_companies(name, owner) values (p_name, auth.uid()) returning id into cid;
  insert into tbm_members(company_id, user_id, role) values (cid, auth.uid(), 'Owner / Admin');
  return cid;
end $$;

-- owner adds a staff member who has already created a login in the app
create or replace function public.tbm_add_member(p_company uuid, p_email text, p_role text, p_driver_id text default null)
returns text language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if tbm_role(p_company) is distinct from 'Owner / Admin' then raise exception 'Only the owner can add users'; end if;
  select id into uid from auth.users where lower(email) = lower(p_email);
  if uid is null then return 'No login found for that email. Ask them to open the app and press Connect once.'; end if;
  insert into tbm_members(company_id, user_id, role, driver_id) values (p_company, uid, p_role, p_driver_id)
  on conflict (company_id, user_id) do update set role = excluded.role, driver_id = excluded.driver_id, active = true;
  return 'Added';
end $$;

-- owner removes access immediately
create or replace function public.tbm_revoke_member(p_company uuid, p_email text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if tbm_role(p_company) is distinct from 'Owner / Admin' then raise exception 'Only the owner can revoke access'; end if;
  update tbm_members set active = false
   where company_id = p_company and user_id = (select id from auth.users where lower(email) = lower(p_email));
  return 'Revoked';
end $$;

-- 4. Row-level security (enforced on the server, not just hidden in the app) --
alter table public.tbm_companies enable row level security;
alter table public.tbm_members enable row level security;
alter table public.tbm_records enable row level security;

drop policy if exists co_read on public.tbm_companies;
create policy co_read on public.tbm_companies for select using (tbm_role(id) is not null);

drop policy if exists mem_read on public.tbm_members;
create policy mem_read on public.tbm_members for select
  using (user_id = auth.uid() or tbm_role(company_id) = 'Owner / Admin');

-- read: office roles see everything in their company; drivers only their own work
drop policy if exists rec_read on public.tbm_records;
create policy rec_read on public.tbm_records for select using (
  case coalesce(tbm_role(company_id), 'none')
    when 'Driver' then
      (coll in ('trips','expenses','advances') and data->>'driverId' = tbm_driver(company_id))
      or (coll = 'drivers' and id = tbm_driver(company_id))
      or coll in ('vehicles','_settings')
    when 'none' then false
    else true
  end
);

-- write: by role. Auditors never write. Drivers may only submit their own unapproved expenses
-- and update their own trips (status, POD); everything else needs an office role.
drop policy if exists rec_insert on public.tbm_records;
create policy rec_insert on public.tbm_records for insert with check (
  case coalesce(tbm_role(company_id), 'none')
    when 'Owner / Admin' then true
    when 'Auditor / Read-only' then false
    when 'Driver' then (coll = 'expenses' and data->>'driverId' = tbm_driver(company_id) and coalesce(data->>'status','Pending') <> 'Approved')
                    or (coll = 'advances' and data->>'driverId' = tbm_driver(company_id) and data->>'kind' = 'Advance given' and coalesce(data->>'accountId','') = '')
                    or coll = 'audit'
    when 'none' then false
    else coll <> '_settings'
  end
);
drop policy if exists rec_update on public.tbm_records;
create policy rec_update on public.tbm_records for update using (
  case coalesce(tbm_role(company_id), 'none')
    when 'Owner / Admin' then true
    when 'Auditor / Read-only' then false
    when 'Driver' then coll in ('expenses','trips') and data->>'driverId' = tbm_driver(company_id)
    when 'none' then false
    else coll <> '_settings'
  end
) with check (
  case coalesce(tbm_role(company_id), 'none')
    when 'Driver' then coll in ('expenses','trips') and data->>'driverId' = tbm_driver(company_id)
                    and (coll <> 'expenses' or coalesce(data->>'status','Pending') <> 'Approved')
    when 'none' then false
    when 'Auditor / Read-only' then false
    else true
  end
);
-- no hard deletes from the app: records are soft-deleted (deleted = true)
drop policy if exists rec_delete on public.tbm_records;

-- 5. Private storage for receipts, bills, PODs and documents -----------------
insert into storage.buckets (id, name, public) values ('tbm-files', 'tbm-files', false)
on conflict (id) do nothing;

drop policy if exists tbm_files_read on storage.objects;
create policy tbm_files_read on storage.objects for select
  using (bucket_id = 'tbm-files' and tbm_role(((storage.foldername(name))[1])::uuid) is not null);
drop policy if exists tbm_files_write on storage.objects;
create policy tbm_files_write on storage.objects for insert
  with check (bucket_id = 'tbm-files' and tbm_role(((storage.foldername(name))[1])::uuid) not in ('Auditor / Read-only'));
drop policy if exists tbm_files_update on storage.objects;
create policy tbm_files_update on storage.objects for update
  using (bucket_id = 'tbm-files' and tbm_role(((storage.foldername(name))[1])::uuid) not in ('Auditor / Read-only', 'Driver'));

-- 6. Useful views for your CA / reporting tools (read-only) -----------------
create or replace view public.tbm_expenses_v with (security_invoker = true) as
select company_id, id,
  (data->>'date')::date as date, data->>'sub' as type, (data->>'amount')::bigint / 100.0 as amount_inr,
  data->>'vehicleId' as vehicle_id, data->>'tripId' as trip_id, data->>'status' as approval,
  data->>'paidBy' as paid_by, data->>'invoiceNo' as bill_no, (data->>'gstAmt')::bigint / 100.0 as gst_inr
from public.tbm_records where coll = 'expenses' and not deleted;

create or replace view public.tbm_trips_v with (security_invoker = true) as
select company_id, id, data->>'no' as trip_no, (data->>'bookingDate')::date as booking_date,
  data->>'origin' as origin, data->>'dest' as destination, data->>'status' as status,
  (data->>'freight')::bigint / 100.0 as freight_inr, data->>'vehicleId' as vehicle_id
from public.tbm_records where coll = 'trips' and not deleted;
