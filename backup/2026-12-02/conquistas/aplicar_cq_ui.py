# -*- coding: utf-8 -*-
"""Conquistas, Missoes semanais e Temporada: telas (modulo + encaixes)."""
import sys
F=sys.argv[1]
s=open(F,encoding='utf-8').read()
def troca(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
UI=open('cq_ui.js',encoding='utf-8').read()
CSS=open('cq_ui.css',encoding='utf-8').read()
# CSS no fim do ultimo bloco de estilo (depois do CSS da ficha)
troca('#dr .cfbox h3.cfh span{min-width:0}','#dr .cfbox h3.cfh span{min-width:0}'+CSS)
# arte e nomes dos itens novos (titulo, icone, moldura, bandeira)
troca('const pfTitTxt=ti=>{if(!ti)return"";const [k,n]=String(ti).split(":");return C[k]?mxTitulo(k,+n):""};',
      'const pfTitTxt=ti=>{if(!ti)return"";if(cqEhItem(ti))return cqTitTxt(ti);const [k,n]=String(ti).split(":");return C[k]?mxTitulo(k,+n):""};')
troca('const pfIcSrc=ic=>ic&&IMG[ic+"_f"]?IMG[ic+"_f"]:IMG.ui_marca;',
      'const pfIcSrc=ic=>cqEhItem(ic)?cqIcSrc(ic):(ic&&IMG[ic+"_f"]?IMG[ic+"_f"]:IMG.ui_marca);')
troca('const pfMoSrc=mo=>PFTEMA[mo]?IMG["pfm_"+mo]:IMG.pf_mold;','const pfMoSrc=mo=>!cqEhItem(mo)&&PFTEMA[mo]?IMG["pfm_"+mo]:IMG.pf_mold;')
troca('''function pfAv(ic,mo,cls){mo=PFTEMA[mo]||PFMOLD.some(x=>x[0]==mo)?mo:"pad";
 return "<span class='pfav mo-"+mo+(ic?"":" pfdef")+(cls?" "+cls:"")+"'>''',
      '''function pfAv(ic,mo,cls){mo=PFTEMA[mo]||PFMOLD.some(x=>x[0]==mo)||cqEhItem(mo)?mo:"pad";
 return "<span class='pfav mo-"+mo+(cqEhItem(mo)?" mt-"+cqTom(mo):"")+(cqEhItem(ic)?" pfcq":"")+(ic?"":" pfdef")+(cls?" "+cls:"")+"'>''')
troca('const pfBanSrc=ba=>PFTEMA[ba]?IMG["pfb_"+ba]:IMG.pf_ban;','const pfBanSrc=ba=>!cqEhItem(ba)&&PFTEMA[ba]?IMG["pfb_"+ba]:IMG.pf_ban;')
# bandeira de conquista: o tom vai so no fundo
troca('''const ban=mk("div","pfban");ban.style.backgroundImage="url('"+pfBanSrc(D.ba)+"')";''',
      '''const ban=mk("div","pfban");ban.style.backgroundImage="url('"+pfBanSrc(D.ba)+"')";if(cqEhItem(D.ba)){ban.dataset.bt=cqTom(D.ba);ban.style.setProperty("--bimg","url('"+pfBanSrc(D.ba)+"')")}''')
troca('''else if(PFTAB=="ba")h="<span class='pfth pfbaim' style=''',
      '''else if(PFTAB=="ba")h="<span class='pfth pfbaim"+(cqEhItem(it.id)?" bt-"+cqTom(it.id):"")+"' style=''')
# modulo novo (depois do perfil do amigo) + encaixes no perfil
ENC=r'''
/* encaixes no perfil: itens novos no Personalizar, no perfil publicado e no perfil dos outros */
{const _pfItens=pfItens;pfItens=function(tab){const L=_pfItens(tab);if(!["ti","mo","ic","ba"].includes(tab))return L;
 const N=cqItensAba(tab);if(!N.length)return L;
 /* liberados primeiro, junto dos outros liberados */
 const ok=N.filter(x=>x.ok),lk=N.filter(x=>!x.ok),i=L.findIndex(x=>!x.ok);
 return i<0?L.concat(ok,lk):L.slice(0,i).concat(ok,L.slice(i),lk)}}
{const _pfVal=pfVal;pfVal=function(p){const o=Object.assign({},PFDEF,p||{}),fica={};
 ["ic","ti","mo","ba"].forEach(k=>{if(cqEhItem(o[k])){fica[k]=cqTem(o[k])?o[k]:(k=="mo"?"pad":"");o[k]=k=="mo"?"pad":""}});
 const r=_pfVal(o);Object.keys(fica).forEach(k=>r[k]=fica[k]);return r}}
{const _pfLimpa=pfLimpa;pfLimpa=function(p,nick){const o=_pfLimpa(p,nick);p=p&&typeof p=="object"?p:{};
 ["ic","mo","ba","ti"].forEach(k=>{if(cqEhItem(p[k])&&cqNome(p[k]))o[k]=p[k]});o.tit=pfTitTxt(o.ti);
 o.hall=Array.isArray(p.hall)?p.hall.filter(x=>x&&/^\d{4}-T[1-4]$/.test(x.sea)&&+x.pos>0).slice(0,8).map(x=>({sea:x.sea,pos:Math.floor(+x.pos)})):[];
 return o}}
{const _sp=showPerfil;showPerfil=function(V,op){const w=_sp.apply(this,arguments);try{cqPerfilExtra(w,V,op)}catch(e){}return w}}
{const _sm=showMiss;showMiss=function(){if(MSTAB!="mx")return msSemanais();const r=_sm.apply(this,arguments);try{const bd=document.querySelector(".msbd");if(bd)msAbas(bd)}catch(e){}return r}}
'''
troca('showPerfil(pfLimpa(pf,nome),{volta})}','showPerfil(pfLimpa(pf,nome),{volta})}\n'+UI+ENC)
# Configuracoes: o painel de admin
troca('''  else if(tema=="par"){const r=mk("div","blvrow");r.append(mk("span","","Nível do bot:"),blvSel());d.append(r)}''',
      '''  else if(tema=="par"){const r=mk("div","blvrow");r.append(mk("span","","Nível do bot:"),blvSel());d.append(r)}
  else if(tema=="adm"){try{cqAdmPainel(d)}catch(e){}}''')
# ao entrar na conta
troca('try{await kitsLer()}catch(e){}\n try{avisosLer()}catch(e){}}','try{await kitsLer()}catch(e){}\n try{avisosLer()}catch(e){}\n try{cqAoEntrar()}catch(e){}}')
# partida contra bot conferida: o servidor ja manda as conquistas novas
troca('''async function recConfere(id){const pk=recLer(id);if(!pk||!O.db||typeof O.db.fn!="function")return null;
 const r=await O.db.fn("conferir-partida",pk);recTira(id);return r}''',
      '''async function recConfere(id){const pk=recLer(id);if(!pk||!O.db||typeof O.db.fn!="function")return null;
 const r=await O.db.fn("conferir-partida",pk);recTira(id);
 try{if(r&&r.cq&&r.cq.ok){MSD=null;if(r.cq.novas&&r.cq.novas.length)setTimeout(cqNovasVer,1500)}}catch(e){}return r}''')
# sair de proposito no meio de uma partida que conta: derrota nas sequencias
troca('''  ()=>{SAIRQ=0;SAIRON=0;try{removeEventListener("popstate",sairPop)}catch(e){}
   try{history.go(-2)}catch(e){try{history.back()}catch(e2){}}},''',
      '''  ()=>{SAIRQ=0;SAIRON=0;try{removeEventListener("popstate",sairPop)}catch(e){}
   try{if(dentro&&G._prk&&cqOn()&&(G.online||rkEmJogo()||G.csm||blvGet()===4))O.db.rpc("conq_desistiu",{p_partida:G._prk}).catch(()=>{})}catch(e){}
   try{history.go(-2)}catch(e){try{history.back()}catch(e2){}}},''')
open(F,'w',encoding='utf-8').write(s)
print('ok')
