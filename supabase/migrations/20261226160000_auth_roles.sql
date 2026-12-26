-- PTs and clients.
--
-- Everyone signs in with email + one-time code. After sign-in the app calls
-- resolve_session(), which links the signed-in user to any client records a PT
-- created with the same email, and tells the app which role the user has.
--
-- Deleting a PT deletes their clients (and later their schedules etc.).
-- Deleting an auth user removes their PT profile, and unlinks client records.

-- ---------------------------------------------------------------------------
-- PTs: one row per PT, id = auth user id.
-- ---------------------------------------------------------------------------
create table public.pts (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.pts enable row level security;

-- ---------------------------------------------------------------------------
-- Clients: created by a PT. user_id is filled in when the client signs in
-- with the same email.
-- ---------------------------------------------------------------------------
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  pt_id uuid not null references public.pts (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  email text not null check (email = lower(trim(email)) and email like '%_@_%'),
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (pt_id, email)
);

create index clients_pt_id_idx on public.clients (pt_id);
create index clients_user_id_idx on public.clients (user_id);
create index clients_email_idx on public.clients (email);

alter table public.clients enable row level security;

-- ---------------------------------------------------------------------------
-- Helper: is the signed-in user a client of this PT? (security definer so it
-- can be used inside RLS policies without recursion)
-- ---------------------------------------------------------------------------
create function public.is_client_of(pt uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.clients c
    where c.pt_id = pt and c.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_client_of(uuid) from public, anon;
grant execute on function public.is_client_of(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- RLS: pts
-- ---------------------------------------------------------------------------
create policy "PT reads own profile" on public.pts
  for select to authenticated
  using (id = (select auth.uid()));

create policy "Client reads their PT" on public.pts
  for select to authenticated
  using (public.is_client_of(id));

create policy "User creates own PT profile" on public.pts
  for insert to authenticated
  with check (
    id = (select auth.uid())
    and email = lower((select auth.jwt() ->> 'email'))
  );

create policy "PT updates own profile" on public.pts
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

grant select, insert, delete on public.pts to authenticated;
grant update (name) on public.pts to authenticated;

create policy "PT deletes own profile" on public.pts
  for delete to authenticated
  using (id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- RLS: clients
-- ---------------------------------------------------------------------------
create policy "PT manages own clients" on public.clients
  for all to authenticated
  using (pt_id = (select auth.uid()))
  with check (pt_id = (select auth.uid()));

create policy "Client reads own record" on public.clients
  for select to authenticated
  using (user_id = (select auth.uid()));

grant select, delete on public.clients to authenticated;
grant insert (pt_id, name, email) on public.clients to authenticated;
grant update (name, email) on public.clients to authenticated;

-- ---------------------------------------------------------------------------
-- resolve_session(): link client records to the signed-in user (by verified
-- email) and return the user's role: 'pt', 'client' or 'none'.
-- ---------------------------------------------------------------------------
create function public.resolve_session()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  user_email text := lower(auth.jwt() ->> 'email');
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if user_email is not null then
    update public.clients
    set user_id = uid
    where email = user_email and user_id is null;
  end if;

  if exists (select 1 from public.pts where id = uid) then
    return 'pt';
  end if;

  if exists (select 1 from public.clients where user_id = uid) then
    return 'client';
  end if;

  return 'none';
end;
$$;

revoke all on function public.resolve_session() from public, anon;
grant execute on function public.resolve_session() to authenticated;
