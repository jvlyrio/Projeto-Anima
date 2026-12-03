#!/bin/bash
# aplica Conquistas + Desafios (com Desafios do mês), gera dados, desfaz (Desafios e depois Conquistas) e compara com o banco de antes
cd "$(dirname "$0")"
desf(){ awk '/Para desfazer tudo/{b=1} b&&/^-- begin;$/{a=1} a&&/^-- /{sub(/^-- /,"");print} a&&/^--$/{print ""}' "$1"; }
foto(){ su postgres -c "pg_dump -d anima --schema-only --no-owner --no-privileges -n public -n auth" | grep -v "^--\|^.restrict\|^.unrestrict" | sed '/^$/d' > $1.sql
        su postgres -c "psql -d anima -Atc \"select 'cfg', chave, valor from public.cfg order by 1,2; select 'cron', jobname from cron.job order by 2; select 'prog', uid, xp from public.progresso order by 2; select 'nsp', nspname from pg_namespace where nspname in ('conq','pve') order by 2; select 'acl', p.proname, coalesce(p.proacl::text,'') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' order by 2,3\"" > $1.dados; }
./reset.sh >/dev/null; cat setup_telas.sql | su postgres -c "psql -q -d anima" >/dev/null
foto antes
for f in /mnt/user-data/outputs/conquistas/conquistas_missoes_temporada.sql /mnt/user-data/outputs/conquistas/desafios_pve.sql; do su postgres -c "psql -q -v ON_ERROR_STOP=1 -d anima -f $f" 2>&1 | grep -i "error" ; done
# dados de teste: mês sorteado, progresso, título
su postgres -c "psql -q -d anima -c \"select public.pve_mes_nomes(); select pve.pm_garante(pve.pm_mes_de(now()));\"" >/dev/null
su postgres -c "psql -q -d anima -c \"select pve.pers_aplica('22222222-2222-4222-8222-222222222222', jsonb_build_object('tm', (select to_jsonb(pers) from pve.pm_mes limit 1), 'res','v','pc','{}'::jsonb))\"" >/dev/null
# Temporada 1: etapa da ranqueada (gatilho) e moldura dos Desafios
su postgres -c "psql -q -d anima -c \"insert into public.ranked(uid, sea, rank, div, n, hirank, hidiv) values ('22222222-2222-4222-8222-222222222222', public.rk_season(), 4, 2, 9, 4, 2); select public.t1rk_minha(); select pve.t1_conta('22222222-2222-4222-8222-222222222222', 'boss', null, 1); select pve.t1_confere('22222222-2222-4222-8222-222222222222');\"" >/dev/null
su postgres -c "psql -Atq -d anima -c \"select 't1 antes de desfazer: etapa '||(select etapa from conq.t1rk limit 1)||', itens '||(select count(*) from conq.cosm where item like 'pve:t1%')\""
desf /mnt/user-data/outputs/conquistas/desafios_pve.sql > .undo_pve.sql; desf /mnt/user-data/outputs/conquistas/conquistas_missoes_temporada.sql > .undo_cq.sql
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d anima -f .undo_pve.sql" 2>&1 | grep -i error
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d anima -f .undo_cq.sql" 2>&1 | grep -i error
foto depois
if diff -q antes.sql depois.sql >/dev/null && diff <(grep -v "^prog" antes.dados) <(grep -v "^prog" depois.dados) >/dev/null; then echo "DESFAZER: banco igual ao de antes (estrutura, funções, permissões, cfg, cron)"; else echo "DESFAZER: DIFERENTE"; diff antes.sql depois.sql | head -20; diff antes.dados depois.dados | head -20; fi
