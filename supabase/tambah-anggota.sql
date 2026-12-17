-- Jalankan setelah membuat dua user di Authentication > Users. Ganti emailnya.
insert into public.app_members (user_id, display_name)
select id, case email when 'EMAIL_AZZAM' then 'Azzam' else 'Irma' end
from auth.users
where email in ('EMAIL_AZZAM', 'EMAIL_IRMA')
on conflict (user_id) do update set display_name = excluded.display_name;

-- Harus muncul 2 baris.
select * from public.app_members;
