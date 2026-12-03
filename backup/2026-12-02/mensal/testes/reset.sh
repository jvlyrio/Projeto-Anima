#!/bin/bash
# réplica local: imitação do Supabase + estrutura do jogo copiada da produção (só leitura) + chaves
# $1: "cq" aplica Conquistas; "pve" aplica Conquistas + Desafios; "mes" aplica tudo + Desafios mensais
cd "$(dirname "$0")"
su postgres -c "psql -q -c 'drop database if exists anima' -c 'create database anima'" >/dev/null
sed -e 's/^create role \(.*\);$/do \$\$ begin create role \1; exception when duplicate_object then null; end \$\$;/' 00_supabase_mimic.sql > .mimic.sql
ap(){ su postgres -c "psql -q -v ON_ERROR_STOP=1 -d anima -f $1" 2>&1 | grep -v "NOTICE\|^ *schedule\|^-\|^ *[0-9]* *$\|^(1 row)\|^$\|^ *jobid\|^ *unschedule\|^ *t *$"; }
ap .mimic.sql; ap 01_tabelas.sql; ap 03_funcoes.sql; ap 04_gatilhos_cfg_grants.sql; ap 02_rls.sql; ap chaves_de_convite.sql
su postgres -c "psql -q -d anima -c \"alter role authenticator reset all\" -c \"alter role authenticator set pgrst.db_pre_request = 'public.convite_trava'\"" >/dev/null
case "$1" in cq|pve|mes) ap /mnt/user-data/outputs/conquistas/conquistas_missoes_temporada.sql;; esac
case "$1" in pve|mes) ap /mnt/user-data/outputs/conquistas/desafios_pve.sql;; esac
case "$1" in mes) ap ${MES_SQL:-/mnt/user-data/outputs/conquistas/desafios_mensais.sql};; esac
su postgres -c "psql -d anima -Atc \"select 'funções: '||count(*)||' ('||string_agg(distinct n.nspname, ',')||')' from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','convite','conq','pve')\""
