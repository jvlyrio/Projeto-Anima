#!/bin/bash
# Monta o jogo corrigido a partir do original v693, na ordem. Uso: bash aplica_tudo.sh [saida]
set -e
D=$(cd "$(dirname "$0")" && pwd);O=${1:-$D/../trabalho/jogo.html};T=$(mktemp)
cp $D/../original/jogo_v693.html $T
python3 $D/a01_motor.py $T $T      # B01, B02
python3 $D/a03_custo.py $T $T      # B03
python3 $D/a04_midia.py $T $T      # ETAPA 3: imagem que falha tenta de novo
python3 $D/a06_som.py $T $T        # ETAPA 3: tema dos Equipamentos sem os 22 s de silêncio
[ -f $D/a05_celular.py ] && python3 $D/a05_celular.py $T $T   # ETAPA 4
python3 $D/a07_icones.py $T $T     # B04 aprovado: amigos e chat só com ícone abaixo de 420 px
python3 $D/a08_textos.py $T $T     # B06 aprovado: textos sem o nome do personagem
cp $T $O;rm -f $T;md5sum $O
