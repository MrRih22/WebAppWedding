-- Jalankan sekali di Supabase SQL Editor, setelah backup. Aman diulang.
begin;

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

alter table public.guests add column if not exists custom_link text;

do $$
declare
  t text;
  p record;
begin
  foreach t in array array['budgets','tasks','guests','seserahan','mahar','contacts','savings','config'] loop
    -- Policy permisif digabung dengan OR, jadi semua yang lama harus dibuang.
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "anggota penuh" on public.%I for all to authenticated using (public.is_member()) with check (public.is_member())', t);
  end loop;
end $$;

insert into public.config (id) values (1) on conflict (id) do nothing;

commit;
