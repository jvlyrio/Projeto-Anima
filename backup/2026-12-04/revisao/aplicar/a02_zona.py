"""ETAPA 2, B12: raio da Aura Incontrolável que já estava na fila não nasce com a aba escondida. Uso: python3 a02_zona.py entrada saida"""
import sys
s=open(sys.argv[1],encoding='utf8').read()
a='function zfxRaioEm(i){if(!zfxOk()||!ZFX.at.kf)return;'
assert s.count(a)==1
s=s.replace(a,'function zfxRaioEm(i){if(!zfxOk()||!ZFX.at.kf||document.hidden)return;')
open(sys.argv[2],'w',encoding='utf8').write(s);print('ok')
