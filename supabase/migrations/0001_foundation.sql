create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  home_country text,
  preferred_currency text not null default 'INR' check (char_length(preferred_currency) = 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  start_date date,
  end_date date,
  budget_amount numeric(14,2) check (budget_amount is null or budget_amount >= 0),
  budget_currency text not null default 'INR' check (char_length(budget_currency) = 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (start_date is null or end_date is null or end_date >= start_date)
);

create table if not exists public.trip_members (
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'viewer' check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);

create index if not exists trips_owner_created_idx on public.trips(owner_id, created_at desc);
create index if not exists trip_members_user_idx on public.trip_members(user_id, trip_id);

create or replace function public.is_trip_member(target_trip uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.trip_members m where m.trip_id = target_trip and m.user_id = auth.uid()) $$;

create or replace function public.trip_role(target_trip uuid)
returns text language sql stable security definer set search_path = public
as $$ select m.role from public.trip_members m where m.trip_id = target_trip and m.user_id = auth.uid() limit 1 $$;

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;

create policy "Profiles readable by owner" on public.profiles for select using (id = auth.uid());
create policy "Profiles insertable by owner" on public.profiles for insert with check (id = auth.uid());
create policy "Profiles updatable by owner" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "Trips readable by members" on public.trips for select using (public.is_trip_member(id));
create policy "Trips created by authenticated owner" on public.trips for insert with check (owner_id = auth.uid());
create policy "Trips editable by owner or editor" on public.trips for update using (public.trip_role(id) in ('owner', 'editor')) with check (public.trip_role(id) in ('owner', 'editor'));
create policy "Trips deletable by owner" on public.trips for delete using (owner_id = auth.uid());

create policy "Membership visible to trip members" on public.trip_members for select using (public.is_trip_member(trip_id));
create policy "Owner can add trip members" on public.trip_members for insert with check (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()) and role <> 'owner');
create policy "Owner can update member roles" on public.trip_members for update using (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()) and role <> 'owner') with check (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()) and role <> 'owner');
create policy "Owner can remove members" on public.trip_members for delete using (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()) and role <> 'owner');

-- Create the owner's membership atomically after a trip insert.
create or replace function public.add_trip_owner_membership()
returns trigger language plpgsql security definer set search_path = public
as $$ begin insert into public.trip_members (trip_id, user_id, role) values (new.id, new.owner_id, 'owner'); return new; end $$;
drop trigger if exists trips_add_owner_membership on public.trips;
create trigger trips_add_owner_membership after insert on public.trips for each row execute function public.add_trip_owner_membership();

-- Later migrations add itinerary, places, bookings, expenses/splits, documents,
-- checklists, tips, comments, notifications, FX snapshots, and preferences.
