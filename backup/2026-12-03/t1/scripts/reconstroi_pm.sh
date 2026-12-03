#!/bin/bash
# refaz o arquivo: backup de antes dos Desafios + motor/telas dos Desafios + espaço + Desafios do mês (motor e telas)
set -e
cd "$(dirname "$0")"
F=${1:-../t_pm.html}
cp ../backups/antes_desafios.html $F
python3 aplicar_pve_motor.py $F >/dev/null
python3 aplicar_pve_ui.py $F >/dev/null
python3 aplicar_espaco.py $F >/dev/null
python3 aplicar_pm_motor.py $F >/dev/null
python3 aplicar_pm_ui.py $F >/dev/null
python3 aplicar_t1_ui.py $F >/dev/null
python3 aplicar_icones_t1.py $F >/dev/null
python3 - "$F" <<'PY'
import re,sys
s=open(sys.argv[1],encoding='utf-8').read()
js=max(re.findall(r"<script>(.*?)</script>", s, re.S), key=len)
open('../_main.js','w',encoding='utf-8').write(js)
PY
node --check ../_main.js
ls -la $F | awk '{print $5}'; md5sum $F | cut -c1-12
