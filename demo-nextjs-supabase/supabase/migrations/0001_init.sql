-- ⚠️ INTENTIONALLY VULNERABLE SCHEMA — DO NOT DEPLOY.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  is_admin boolean not null default false
);
alter table public.profiles enable row level security;
-- Users can update their own profile... including is_admin (privilege escalation).
create policy "update own profile" on public.profiles
  for update using (auth.uid() = id);
-- Everyone (even logged-out visitors) can read every profile and email.
create policy "profiles are public" on public.profiles
  for select using (true);

create table public.notes (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users,
  title text,
  content text
);
-- RLS never enabled: with the anon key, anyone can read/write all notes via the REST API.

create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid,
  product text,
  total numeric  -- written straight from the client-supplied price
);
-- RLS never enabled here either.

-- Public bucket, any file type, no size limit, anyone can upload or overwrite.
insert into storage.buckets (id, name, public) values ('attachments', 'attachments', true);
create policy "anyone can upload" on storage.objects
  for insert with check (bucket_id = 'attachments');
create policy "anyone can overwrite" on storage.objects
  for update using (bucket_id = 'attachments');
