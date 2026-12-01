set session_replication_role = replica;
insert into auth.users(id, aud, role, email, raw_app_meta_data) values
 ('11111111-1111-4111-8111-111111111111','authenticated','authenticated','t.dono@teste.local','{"provider":"google"}'),
 ('22222222-2222-4222-8222-222222222222','authenticated','authenticated','t.veterano@teste.local','{"provider":"google"}');
insert into auth.identities(user_id, provider, provider_id, email) values
 ('11111111-1111-4111-8111-111111111111','google','t.dono@teste.local','t.dono@teste.local'),
 ('22222222-2222-4222-8222-222222222222','google','t.veterano@teste.local','t.veterano@teste.local');
set session_replication_role = origin;
insert into public.admins(uid) values ('11111111-1111-4111-8111-111111111111');
insert into public.termos_aceite(uid, versao) values ('11111111-1111-4111-8111-111111111111','2026-11-27'),('22222222-2222-4222-8222-222222222222','2026-11-27');
insert into public.profiles(uid, nick, data) values
 ('11111111-1111-4111-8111-111111111111','Dono','{"za_nick":"Dono","za_nick_ok":"1","za_termos":"{\"v\":\"2026-11-27\",\"srv\":1}"}'),
 ('22222222-2222-4222-8222-222222222222','Veterano','{"za_nick":"Veterano","za_nick_ok":"1","za_termos":"{\"v\":\"2026-11-27\",\"srv\":1}"}');
insert into convite.chaves(codigo, obs) values ('ANIMA-K3YA-AAAA','telas A'),('ANIMA-K3YB-BBBB','telas B'),('ANIMA-K3YC-CCCC','telas C'),('ANIMA-K3YD-DDDD','telas D'),('ANIMA-K3YE-EEEE','telas E'),('ANIMA-K3YF-FFFF','telas F (PvP)'),('ANIMA-K3YG-GGGG','telas G (PvP 2)'),('ANIMA-K3YH-HHHH','telas H (bot)'),('ANIMA-K3YJ-JJJJ','telas J (cancelada)');
insert into convite.chaves(codigo, obs, expira_em) values ('ANIMA-VELH-AAAA','expirada', now() - interval '1 day');
update convite.chaves set status = 'revogada', revogada_em = now() where codigo = 'ANIMA-K3YJ-JJJJ';
