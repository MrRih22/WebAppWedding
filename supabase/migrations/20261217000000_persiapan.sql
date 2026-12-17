-- Tahap 1: hanya menambah. Situs versi lama tetap jalan.
create table if not exists public.app_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null
);
alter table public.app_members enable row level security;
revoke all on public.app_members from anon, authenticated;
grant select on public.app_members to authenticated;
drop policy if exists "baca profil sendiri" on public.app_members;
create policy "baca profil sendiri" on public.app_members
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.app_members where user_id = (select auth.uid()))
$$;
revoke execute on function public.is_member() from public, anon;
grant execute on function public.is_member() to authenticated;

alter table public.guests add column if not exists custom_link text;
insert into public.config (id) values (1) on conflict (id) do nothing;

do $$
declare t text;
begin
  foreach t in array array['budgets','tasks','guests','seserahan','mahar','contacts','savings','config'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists "anggota penuh" on public.%I', t);
    execute format('create policy "anggota penuh" on public.%I for all to authenticated using (public.is_member()) with check (public.is_member())', t);
    -- Tanpa ini sinkron realtime tidak pernah mengirim apa pun.
    if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
       and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
