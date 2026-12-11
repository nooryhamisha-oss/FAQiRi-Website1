insert into public.store_settings (id, whatsapp)
values (1, '93706673585')
on conflict (id) do update
set whatsapp = excluded.whatsapp;
