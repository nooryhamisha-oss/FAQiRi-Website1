insert into public.store_settings (id, whatsapp)
values (1, '93799689157')
on conflict (id) do update
set whatsapp = excluded.whatsapp;
