"""Aprovado pelo dono em 04/12 (B04): no celular estreito (menos de 420 px de largura), a Lista de amigos e o
Chat geral minimizados mostram só o ícone, para não cobrir o menu. O nome continua para leitor de tela.
Uso: python3 a07_icones.py entrada saida"""
import sys
s=open(sys.argv[1],encoding='utf8').read()
a='</style><script>/* revisão 04/12: som e vídeo param em segundo plano'
assert s.count(a)==1
css='@media (max-width:419px){#ofr.min .ofrh>b>span,#och.min .ochh>b>span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}\n'
s=s.replace(a,css+a)
open(sys.argv[2],'w',encoding='utf8').write(s);print('ok')
