-- Tahap 2: tutup akses publik. Jalankan setelah dua akun masuk app_members.
do $$
declare
  t text;
  p record;
begin
  if (select count(*) from public.app_members) = 0 then
    raise exception 'app_members masih kosong, buat akun dulu';
  end if;
  foreach t in array array['budgets','tasks','guests','seserahan','mahar','contacts','savings','config'] loop
    -- Policy permisif digabung dengan OR, jadi semua selain "anggota penuh" dibuang.
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t and policyname <> 'anggota penuh' loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;
