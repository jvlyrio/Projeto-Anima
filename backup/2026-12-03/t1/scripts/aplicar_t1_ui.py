# -*- coding: utf-8 -*-
"""Temporada 1: moldura da ranqueada que evolui (7 etapas) e 8 molduras dos Desafios no Personalizar,
avisos (evoluiu / liberou, com Equipar) e a demonstração do link de teste. Roda depois de aplicar_pm_ui.py."""
import sys,re
F=sys.argv[1]
DEMO='2b5dfa8fdb76d8bd0279b66bf6eaa356'   # t1_demo.js no armazenamento do link de teste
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
# Borda: o pfEditor desenha a carta com a borda; o perfil guarda bo; a apresentação usa a borda de cada lado
troca('\n  else h="";','\n  else if(PFTAB=="bo")h="<span class=\'pfth\'>"+t1BoMini(it.id)+"</span>";\n  else h="";')
troca('ls("za_perfil",JSON.stringify({ic:p.ic,ti:p.ti,mo:p.mo,fu:p.fu,ba:p.ba}));','ls("za_perfil",JSON.stringify({ic:p.ic,ti:p.ti,mo:p.mo,fu:p.fu,ba:p.ba,bo:p.bo||""}));')
troca('c.innerHTML="<div class=\'vim\'><img src=\'"+(IMG[u.c+"_s"]||IMG[u.c+"_f"])+"\' alt=\'\'></div>"+seloDe(s,u.c)','c.innerHTML=(typeof t1BoVim=="function"?t1BoVim(s,u.c):"<div class=\'vim\'><img src=\'"+(IMG[u.c+"_s"]||IMG[u.c+"_f"])+"\' alt=\'\'></div>")+seloDe(s,u.c)')
# banner de novidade: a arte pode trazer um enfeite montado (F.deco)
troca('art.append(mk("div","bntag","Novidade"),mk("div","bnnm","<small>Novo no jogo</small><h2>"+F.n+"</h2><span>"+(F.sb||"")+"</span>"));',
      'art.append(mk("div","bntag","Novidade"),mk("div","bnnm","<small>Novo no jogo</small><h2>"+F.n+"</h2><span>"+(F.sb||"")+"</span>"));if(typeof F.deco=="function")try{art.append(F.deco())}catch(e){}')
# o botão do banner de novidade pode levar a outro lugar (F.vm, F.ir) em vez das notas do patch
troca('vm=mk("button","bnvm",b.ty=="pt"?"Ver patch completo":b.ty=="ft"?"Ver no Patch":"Ver mais")','vm=mk("button","bnvm",b.ty=="pt"?"Ver patch completo":b.ty=="ft"?(b.f&&b.f.vm||"Ver no Patch"):"Ver mais")')
troca('vm.onclick=()=>{close();if(b.ty=="nw")chPop(b.k,()=>setTimeout(bnNext,250));else{MSUB=null;showPatch()}};','vm.onclick=()=>{close();if(b.ty=="nw")chPop(b.k,()=>setTimeout(bnNext,250));else if(b.ty=="ft"&&b.f&&typeof b.f.ir=="function")b.f.ir();else{MSUB=null;showPatch()}};')
troca('{const _ap=pvAdmPainel;pvAdmPainel=function(d){_ap(d);try{pmAdmPainel(d)}catch(e){}}}\n','{const _ap=pvAdmPainel;pvAdmPainel=function(d){_ap(d);try{pmAdmPainel(d)}catch(e){}}}\n'+UI)
open(F,'w',encoding='utf-8').write(s)
print('ok')
