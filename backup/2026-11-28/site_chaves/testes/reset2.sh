#!/bin/bash
# banco local completo: imitação do Supabase + estrutura do jogo copiada da produção (+ chaves se $1 = com)
cd "$(dirname "$0")"
su postgres -c "psql -q -c 'drop database if exists anima' -c 'create database anima'" >/dev/null
sed -e 's/^create role \(.*\);$/do \$\$ begin create role \1; exception when duplicate_object then null; end \$\$;/' 00_supabase_mimic.sql > .mimic.sql
( echo "set check_function_bodies = off;"; cat 03a_funcoes.sql 03b_funcoes.sql 03c_funcoes.sql ) > .funcoes.sql
su postgres -c "psql -q -v ON_ERROR_STOP=1 -d anima -f .mimic.sql -f 01_tabelas.sql -f .funcoes.sql -f 04_gatilhos_cfg_grants.sql -f 02b_rls.sql" 2>&1 | grep -v NOTICE
su postgres -c "psql -q -d anima -c \"alter role authenticator reset all\"" >/dev/null
if [ "$1" = "com" ]; then su postgres -c "psql -q -v ON_ERROR_STOP=1 -d anima -f chaves_de_convite.sql" 2>&1 | grep -v NOTICE | grep -v "^ *schedule\|^-\|^ *[0-9]* *$\|^(1 row)\|^$"; fi
su postgres -c "psql -d anima -Atc \"select 'funcoes public: '||count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'\""
echo "banco pronto ($1)"
