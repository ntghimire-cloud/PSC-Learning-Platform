-- PSC Study Dashboard: सुरक्षित single-user cloud snapshot + private attachments
-- Supabase SQL Editor मा यो पूरा script चलाउनुहोस्।

create table if not exists public.psc_user_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  schema_version integer not null default 1,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.psc_user_snapshots enable row level security;
revoke all on public.psc_user_snapshots from anon;
grant select, insert, update, delete on public.psc_user_snapshots to authenticated;

drop policy if exists "Users read own PSC snapshot" on public.psc_user_snapshots;
create policy "Users read own PSC snapshot"
on public.psc_user_snapshots for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users insert own PSC snapshot" on public.psc_user_snapshots;
create policy "Users insert own PSC snapshot"
on public.psc_user_snapshots for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users update own PSC snapshot" on public.psc_user_snapshots;
create policy "Users update own PSC snapshot"
on public.psc_user_snapshots for update to authenticated
using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users delete own PSC snapshot" on public.psc_user_snapshots;
create policy "Users delete own PSC snapshot"
on public.psc_user_snapshots for delete to authenticated
using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit)
values ('psc-user-files', 'psc-user-files', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "Users read own PSC files" on storage.objects;
create policy "Users read own PSC files"
on storage.objects for select to authenticated
using (bucket_id = 'psc-user-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users upload own PSC files" on storage.objects;
create policy "Users upload own PSC files"
on storage.objects for insert to authenticated
with check (bucket_id = 'psc-user-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users update own PSC files" on storage.objects;
create policy "Users update own PSC files"
on storage.objects for update to authenticated
using (bucket_id = 'psc-user-files' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'psc-user-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users delete own PSC files" on storage.objects;
create policy "Users delete own PSC files"
on storage.objects for delete to authenticated
using (bucket_id = 'psc-user-files' and (storage.foldername(name))[1] = auth.uid()::text);
