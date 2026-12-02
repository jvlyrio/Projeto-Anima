# -*- coding: utf-8 -*-
"""Desafios (PvE): telas (hub no modo Offline, montar o time, antes e depois da luta, ranking,
metas de personagem, recordes no perfil, títulos no Personalizar e painel de admin)."""
import sys
F=sys.argv[1]
s=open(F,encoding='utf-8').read()
def troca(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
UI=open('pve_ui.js',encoding='utf-8').read()
CSS=open('pve_ui.css',encoding='utf-8').read()
TIT=open('pve_tit.js',encoding='utf-8').read()
# CSS: no fim do CSS das Conquistas
troca('body.ph .cqab,body.php .cqab{padding:6px 16px 6px 12px;font-size:13px}','body.ph .cqab,body.php .cqab{padding:6px 16px 6px 12px;font-size:13px}'+CSS)
# entrada "Desafios" no Jogar Offline (antes de Voltar) e o ícone dela (a coroa que o jogo já usa)
troca('  ["Voltar","Voltar para a escolha de modo.",()=>go("play"),3,"bk"]]',
      '  ["Desafios","Torre, Sobrevivência, Boss rush, Mutador da semana, Desafio do dia e mais: recordes e recompensas contra o bot.",leave(showDesafios),2,"ds"],\n'
      '  ["Voltar","Voltar para a escolha de modo.",()=>go("play"),3,"bk"]]')
troca('ic=="dl"?glb("ui_dl"):','ic=="dl"?glb("ui_dl"):ic=="ds"?glb("ui_coroa"):')
# títulos dos Desafios: itens do Personalizar (mesmo caminho dos títulos de conquista)
troca('const cqEhItem=v=>typeof v=="string"&&/^(cq[_:]|tp[_:]|bau_)[a-z0-9_:]{2,40}$/i.test(v);',
      'const cqEhItem=v=>typeof v=="string"&&/^(cq[_:]|tp[_:]|bau_|pve:)[a-z0-9_:]{2,40}$/i.test(v);')
troca('const CQTITREQ={','/* títulos dos Desafios (nomes provisórios) e como libera cada um */\n'+TIT+'const CQTITREQ={')
troca('function cqNome(id){if(CQTIT[id])return CQTIT[id];','function cqNome(id){if(CQTIT[id])return CQTIT[id];if(PVTIT[id])return PVTIT[id][0];')
troca(' if(tab=="ti"){Object.keys(CQTIT).forEach(id=>L.push({id,n:CQTIT[id],ok:cqTem(id),req:CQTITREQ[id]||"Conquista "+CQTIT[id].replace(" de Ânima",""),cq:1}));',
      ' if(tab=="ti"){Object.keys(CQTIT).forEach(id=>L.push({id,n:CQTIT[id],ok:cqTem(id),req:CQTITREQ[id]||"Conquista "+CQTIT[id].replace(" de Ânima",""),cq:1}));\n'
      '  Object.keys(PVTIT).forEach(id=>L.push({id,n:PVTIT[id][0],ok:cqTem(id),req:PVTIT[id][1],cq:1}));')
# recordes dos Desafios no meu perfil
troca('const hb=cqHallBox(L),bt=w.querySelector(".pfbot");if(hb&&bt)bt.append(hb)}',
      'const hb=cqHallBox(L),bt=w.querySelector(".pfbot");if(hb&&bt)bt.append(hb)}\n if(!V&&!ed){try{pvPerfilBox(w)}catch(e){}}')
# módulo (depois do motor dos Desafios) + encaixes: ficha do personagem e painel de admin
ENC=r'''
{const _cd=chDetail;chDetail=function(k,dt){const r=_cd.apply(this,arguments);try{pvPersFicha(k,dt)}catch(e){}return r}}
{const _sf=showFicha;showFicha=function(k){const r=_sf.apply(this,arguments);try{const L=document.querySelector("#dr .cfL");if(L)pvPersFicha(k,L)}catch(e){}return r}}
{const _ap=cqAdmPainel;cqAdmPainel=function(d){const r=_ap.apply(this,arguments);try{pvAdmPainel(d)}catch(e){}return r}}
'''
troca('{const _sc=srvConfere;srvConfere=function(P,opc){const p0=G.pve;try{return _sc(P,opc)}finally{G.pve=p0}}}',
      '{const _sc=srvConfere;srvConfere=function(P,opc){const p0=G.pve;try{return _sc(P,opc)}finally{G.pve=p0}}}\n'+UI+ENC)
open(F,'w',encoding='utf-8').write(s)
print('ok')
