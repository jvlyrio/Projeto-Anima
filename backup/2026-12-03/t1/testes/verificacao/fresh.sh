#!/bin/bash
# réplica zerada + contas de teste + mini.js reiniciado
cd "$(dirname "$0")"
bash prep.sh ${1:-pve} | tail -1
PGPASSWORD=local psql -h 127.0.0.1 -U postgres -d anima -qc "update public.cfg set valor='http://localhost:8765/motor/' where chave='motor_base'"
export NODE_PATH=$(npm root -g):./node_modules
(nohup node mini.js > /tmp/claude-0/mini.log 2>&1 &)
sleep 2
