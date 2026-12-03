#!/bin/bash
# réplica zerada + contas de teste (Dono admin, Veterano). O mini.js precisa ser reiniciado depois.
cd "$(dirname "$0")"
for p in $(pgrep -fx "node mini.js"); do kill $p; done; sleep 0.5
./reset.sh ${1:-pve} >/dev/null && cat setup_telas.sql | su postgres -c "psql -q -v ON_ERROR_STOP=1 -d anima" && echo pronto
