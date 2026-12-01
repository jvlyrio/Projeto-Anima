-- Apaga tudo o que os testes criaram (contas @teste.local, chaves, usos, tentativas, partidas, salas)
begin;
create temp table t_contas as select id from auth.users where email like '%@teste.local';
delete from public.docs where owner in (select id from t_contas) or path like 'rooms/%' or path like 'pres/%' or path like 'players/%';
delete from public.conta_sessao where uid in (select id from t_contas);
delete from public.avisos where uid in (select id from t_contas);
delete from public.admins where uid in (select id from t_contas);
delete from public.rk_pvp where a in (select id from t_contas) or b in (select id from t_contas);
delete from public.profiles where uid in (select id from t_contas);
delete from auth.users where id in (select id from t_contas);      -- leva junto (cascata): sessões, identidades, progresso, partidas, conferências, ranqueada, termos, kits, convite.contas
delete from convite.chaves;
delete from convite.tentativas;
commit;
select 'contas de teste' o, count(*) from auth.users where email like '%@teste.local'
union all select 'contas no total', count(*) from auth.users
union all select 'chaves', count(*) from convite.chaves
union all select 'usos (contas novas)', count(*) from convite.contas
union all select 'tentativas', count(*) from convite.tentativas
union all select 'sessões', count(*) from auth.sessions
union all select 'perfis', count(*) from public.profiles
union all select 'progresso', count(*) from public.progresso
union all select 'partidas', count(*) from public.partidas
union all select 'conferências', count(*) from public.partida_conf
union all select 'documentos (salas, presença)', count(*) from public.docs
union all select 'ranqueada', count(*) from public.ranked
union all select 'termos aceitos', count(*) from public.termos_aceite
union all select 'kits de conta', count(*) from public.kits_conta
union all select 'aparelho ativo', count(*) from public.conta_sessao
union all select 'admins', count(*) from public.admins;
