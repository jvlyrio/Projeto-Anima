#!/bin/bash
# refaz o arquivo a partir do backup de antes dos Desafios + motor + telas, e monta o site local
set -e
cd "$(dirname "$0")"
F=/mnt/user-data/outputs/z-arena.html
cp backups/antes_desafios.html $F
python3 aplicar_pve_motor.py $F
python3 aplicar_pve_ui.py $F
python3 aplicar_espaco.py $F
python3 - <<'PY'
import re
s=open('/mnt/user-data/outputs/z-arena.html',encoding='utf-8').read()
js=max(re.findall(r"<script>(.*?)</script>", s, re.S), key=len)
open('_main.js','w',encoding='utf-8').write(js)
open('nob64.js','w',encoding='utf-8').write(re.sub(r'base64,[A-Za-z0-9+/=]{200,}','base64,X',s))
PY
node --check _main.js
cp $F sitecq/src/projeto-anima.html
(cd sitecq && python3 build.py src/projeto-anima.html | grep -E "motor|versao")
md5sum $F | cut -c1-12
