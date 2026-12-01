#!/bin/bash
cd "$(dirname "$0")"
pkill -f "node mini.js"; pkill -f edge_run.mjs; sleep 0.5
./reset2.sh com >/dev/null && su postgres -c "psql -q -v ON_ERROR_STOP=1 -d anima -f setup_telas.sql"
cd srv; (node mini.js > mini.log 2>&1 &); sleep 1; (node edge_run.mjs > edge.log 2>&1 &); sleep 1.5; echo pronto
