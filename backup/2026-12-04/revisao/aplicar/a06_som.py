"""ETAPA 3 (áudio): o tema dos Equipamentos (Call of Silence) tem 22 s de silêncio digital no fim do arquivo
(de 176 s a 198 s). Como a música repete, a tela ficava muda 22 s a cada volta. Sem mexer no arquivo de som:
a volta acontece em 177 s. Uso: python3 a06_som.py entrada saida"""
import sys
s=open(sys.argv[1],encoding='utf8').read()
a='if(w&&!MUSA[w]){MUSA[w]=new Audio(MUSD[w]);MUSA[w].loop=true;MUSA[w].volume=0}'
assert s.count(a)==1
s=s.replace(a,'if(w&&!MUSA[w]){MUSA[w]=new Audio(MUSD[w]);MUSA[w].loop=true;MUSA[w].volume=0;/* Call of Silence: o arquivo termina com 22 s de silêncio; volta ao começo em 177 s */if(w=="equip")MUSA[w].addEventListener("timeupdate",function(){if(this.currentTime>=177)this.currentTime=0})}')
open(sys.argv[2],'w',encoding='utf8').write(s);print('ok')
