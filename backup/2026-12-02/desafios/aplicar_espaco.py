# -*- coding: utf-8 -*-
"""Espaço no arquivo do link de teste (limite de 16 MiB): a foto dr_tela do tutorial do draft sai do
base64 e vai para o armazenamento do link de teste (/_blob). No site, o build troca por media/."""
import sys,re
F=sys.argv[1]
s=open(F,encoding='utf-8').read()
n=len(re.findall(r'"dr_tela": ?"data:image/webp;base64,[A-Za-z0-9+/=]+"',s))
assert n==1,n
s=re.sub(r'"dr_tela": ?"data:image/webp;base64,[A-Za-z0-9+/=]+"','"dr_tela": "/_blob/9e6f36794809b92ffacbd5c666eac6f8"',s)
open(F,'w',encoding='utf-8').write(s)
print('ok')
