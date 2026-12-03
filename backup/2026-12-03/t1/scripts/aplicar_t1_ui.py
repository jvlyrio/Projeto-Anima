# -*- coding: utf-8 -*-
"""Temporada 1: moldura da ranqueada que evolui (7 etapas) e 8 molduras dos Desafios no Personalizar,
avisos (evoluiu / liberou, com Equipar) e a demonstração do link de teste. Roda depois de aplicar_pm_ui.py."""
import sys,re
F=sys.argv[1]
DEMO='11dfdea9d98f00003074007d9aab23e2'   # t1_demo.js no armazenamento do link de teste
s=open(F,encoding='utf-8').read()
def troca(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
UI='/* ===== Temporada 1 ===== */\n'+re.sub(r'/\*.*?\*/\n?','',open('t1_ui.js',encoding='utf-8').read(),flags=re.S)
UI+='if(!window.ZA_VER)try{const s=document.createElement("script");s.src="/_bl"+"ob/'+DEMO+'";document.head.append(s)}catch(e){}\n'
CSS=re.sub(r'/\*.*?\*/\n?','',open('t1_ui.css',encoding='utf-8').read(),flags=re.S)
troca('body.ph .cqab,body.php .cqab{padding:6px 16px 6px 12px;font-size:13px}','body.ph .cqab,body.php .cqab{padding:6px 16px 6px 12px;font-size:13px}'+CSS)
# Personalizar: cabeçalho de grupo, classe extra e barra de progresso
troca('L.forEach(it=>{const on=it.id===cur;','L.forEach(it=>{if(it.hdr){g.append(mk("div","pfgh",escH(it.hdr)));return}const on=it.id===cur;')
troca('"pfit"+(on?" on":"")+(it.ok?"":" lk")','"pfit"+(on?" on":"")+(it.ok?"":" lk")+(it.cls?" "+it.cls:"")')
troca('(it.ok?"":"<small>"+escH(it.req)+"</small>")+"</span>"));','(it.ok?"":"<small>"+escH(it.req)+"</small>")+(typeof pfExtra=="function"?pfExtra(it):"")+"</span>"));')
troca('{const _ap=pvAdmPainel;pvAdmPainel=function(d){_ap(d);try{pmAdmPainel(d)}catch(e){}}}\n','{const _ap=pvAdmPainel;pvAdmPainel=function(d){_ap(d);try{pmAdmPainel(d)}catch(e){}}}\n'+UI)
open(F,'w',encoding='utf-8').write(s)
print('ok')
