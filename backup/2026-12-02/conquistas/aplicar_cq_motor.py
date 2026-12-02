# -*- coding: utf-8 -*-
"""Conquistas/missoes: eventos da partida no motor (so observa, nao muda regra)."""
import sys
F=sys.argv[1]
s=open(F,encoding='utf-8').read()
def troca(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80])
    s=s.replace(a,b)
# 1) absorvido por ARMADURA e BARREIRA (dano de inimigo)
a='const br0=tg.br;if(rsT||(ty!="f"&&ty!="d"&&(ty!="e"||pmUp(tg)))){const a=Math.min(tg.br,d);tg.br-=a;d-=a;sxa+=a}'
troca(a,a+'if(EVS.on&&!G.sim&&sr.s!=tg.s&&sxa>0)EVS.adf[tg.s]+=sxa;')
# 2) tipo do golpe que derruba: DANO FIXO ou dano fora de habilidade (comeco do turno = DoT)
troca('else if(capSave(tg))tg.hp=1;else{k=die(tg,sr);','else if(capSave(tg))tg.hp=1;else{if(EVS.on&&!G.sim)EVS.fx=(fx||!G.su)?1:0;k=die(tg,sr);EVS.fx=0;')
# 3) DESTRUICAO vinda de habilidade ou marca (o campo Aincrad nao conta)
troca('function die(u,by){/* banner DESTRUIDO','function die(u,by){if(EVS.on&&!G.sim)EVS.dh=!!(G.dst||(u&&u.st&&u.st.some(y=>y.k=="DESTR")));/* banner DESTRUIDO')
# 4) cada eliminacao com o credito dos banners
troca('u.ks=n+1;u.kb=G.u.indexOf(by);u.kt=G.t;if(dsx)u.kd=1}',
      'u.ks=n+1;u.kb=G.u.indexOf(by);u.kt=G.t;if(dsx)u.kd=1;if(EVS.on&&!G.sim){EVS.k.push({s:by.s,b:u.kb,t:u.kt,fx:EVS.fx?1:0,dh:EVS.dh?1:0});evOlha()}}')
# 5) pacote da partida contra bot: nivel do bot e se veio da fila (declarados pelo aparelho)
troca('REC={par:{tm:cp(G.tm),fd:fd==null?null:fd,ann:G.ann?1:0,cap:cp(G.cap||[null,null]),cur:G.cur},ini:ser(),st:null,t:[]};REC.st=REC.ini}',
      'REC={par:{tm:cp(G.tm),fd:fd==null?null:fd,ann:G.ann?1:0,cap:cp(G.cap||[null,null]),cur:G.cur,blv:(G.rkBlv!=null?G.rkBlv:blvGet()),fila:((G.rkm&&G.rkm.bot)||G.csm)?1:0},ini:ser(),st:null,t:[]};REC.st=REC.ini}')
# 6) srvConfere: liga o coletor, guarda quem se rendeu e devolve os eventos
troca('  st=P.ini;let res=null,n=0;','  st=P.ini;let res=null,n=0,rend=0;evNovo();')
troca('   if(a.k==="rend"){if(a.by!==0)return out("rendicao");res="d";break}','   if(a.k==="rend"){if(a.by!==0)return out("rendicao");res="d";rend=1;break}')
troca('  return{ok:true,res,time,dest,turnos:n}}',
      '  let ev=null;try{ev=evPartida(tm,rend?0:-1)}catch(e){ev=null}EVS.on=0;\n  return{ok:true,res,time,dest,turnos:n,ev}}')
# 7) PvP: liga o coletor no comeco e manda o resumo no fim
troca('G._prk=x.id;G._prt=x.tipo;G._prkG=G.online?G.gid:null;G._prf=0;\n prgIni(x.id,x.tipo)}catch(e){}}',
      'G._prk=x.id;G._prt=x.tipo;G._prkG=G.online?G.gid:null;G._prf=0;\n if(G.online)evNovo();else EVS={on:0};\n prgIni(x.id,x.tipo)}catch(e){}}')
troca('function prgFimPartida(me){if(!prgOn()||G._prf||!G._prk)return;G._prf=1;',
      'function prgFimPartida(me){if(!prgOn()||G._prf||!G._prk)return;G._prf=1;\n if(G.online)try{cqPvpGuarda(G._prk,me)}catch(e){}')
MOTOR=r'''
/* ===== Eventos da partida para Conquistas e Missoes (so observa: nunca muda a partida) =====
   Ligado na conferencia do servidor (srvConfere) e, no PvP, nos dois aparelhos durante a batalha.
   Guarda o que o estado final nao guarda: o tipo do golpe de cada eliminacao (DANO FIXO, ou dano fora
   de habilidade, que e o do comeco do turno: DoT; DESTRUICAO de habilidade ou de marca), o dano que
   ARMADURA e BARREIRA seguraram e se algum lado ficou com 1 vivo contra 3. O credito de cada
   eliminacao e o mesmo dos banners (bnMarca). Cura e debuffs saem das estatisticas da partida (u.sx). */
let EVS={on:0};
function evNovo(){EVS={on:1,adf:[0,0],k:[],m13:[0,0],fx:0,dh:0,rend:null}}
const evVivos=s=>G.u.filter(x=>x.s==s&&x.alive&&!semCorpo(x)).length;
function evOlha(){if(!EVS.on)return;[0,1].forEach(s=>{if(evVivos(s)===1&&evVivos(1-s)>=3)EVS.m13[s]=1})}
/* o resumo de um lado, a partir do estado final */
function evLado(s,tm){const meus=G.u.filter(x=>x.s==s),eles=G.u.filter(x=>x.s!=s);
 const K=(EVS.k||[]).filter(x=>x.s==s),grp={};K.forEach(x=>{const g=x.b+"|"+x.t;grp[g]=(grp[g]||0)+1});const gs=Object.values(grp);
 const vivos=meus.filter(x=>x.alive&&!semCorpo(x)),perdeu=meus.some(x=>!x.sb&&(!x.alive||x.ks||x.jwFs));
 const res=G.win===2?"e":G.win===s?"v":G.win==null?null:"d";
 return{tm:((tm||[])[s]||[]).filter(k=>k&&k!=="none"&&C[k]).filter((k,i,A)=>A.indexOf(k)===i),res,
  elim:K.length,fb:eles.some(x=>x.ks===1&&G.u[x.kb]&&G.u[x.kb].s===s)?1:0,dupla:gs.filter(n=>n===2).length,tripla:gs.filter(n=>n>=3).length,
  fxk:K.filter(x=>x.fx).length,dhk:K.filter(x=>x.dh).length,adf:Math.round((EVS.adf||[0,0])[s]||0),
  deb:meus.reduce((a,x)=>a+sv(x,"deb"),0),cura:meus.reduce((a,x)=>a+sv(x,"heal"),0),
  semBaixa:perdeu?0:1,m13:(EVS.m13||[0,0])[s]?1:0,ult5:(vivos.length===1&&vivos[0].hp<=5)?1:0,turnos:((G.tc||[])[s])||0}}
/* impressao digital do fim: os dois aparelhos do PvP tem o mesmo estado final */
function evDigital(){let h=2166136261>>>0;const t=JSON.stringify([G.gid||"",G.t,G.win,G.u.map(x=>[x.c,x.s,x.hp,x.alive?1:0,x.ks||0,x.kb==null?-1:x.kb,x.kt||0])]);
 for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)}
/* rend: o lado que se rendeu (-1: ninguem) */
function evPartida(tm,rend){return{v:1,lados:[evLado(0,tm),evLado(1,tm)],rend:rend==null?-1:rend,fp:evDigital()}}
/* universo de cada personagem, pela sigla no nome (mesma lista das Obras no aviso legal) */
const CQUNI={Z:"db",S:"db",D:"db",GT:"db",N:"nar",B:"nar",SAO:"sao",SL:"sl",AOT:"aot",C:"drs"};
function cqUni(k){const m=/\(([^)]+)\)\s*$/.exec((C[k]&&C[k].n)||"");const x=m?m[1].toUpperCase():"";return CQUNI[x]||(x?x.toLowerCase():"outro")}
/* elenco para o servidor: nome, papeis e universo (o servidor guarda e usa nas metas) */
function cqElenco(){return ROS.filter(k=>C[k]).map(k=>({k,n:shn(k),cl:cls(k),u:cqUni(k)}))}
/* ===== PvP: os dois aparelhos mandam o mesmo resumo; o servidor so conta quando batem ===== */
const CQQ="za_cqq";
function cqQLer(){try{const a=JSON.parse(ls(CQQ)||"[]");return Array.isArray(a)?a:[]}catch(e){return[]}}
function cqQGrava(a){try{ls(CQQ,JSON.stringify(a.slice(-12)))}catch(e){}}
function cqPvpGuarda(id,me){if(!EVS.on||!(me===0||me===1)||!id)return;
 const ev=evPartida(G.tm,EVS.rend==null?-1:EVS.rend);ev.eu=me;EVS={on:0};
 const a=cqQLer().filter(x=>x.id!==id);a.push({id,ev,at:Date.now()});cqQGrava(a);cqPvpEnvia()}
let CQENV=0;
async function cqPvpEnvia(){if(CQENV||!prgOn())return;const a=cqQLer();if(!a.length)return;CQENV=1;const fica=[];
 try{for(const x of a){try{await O.db.rpc("conq_pvp_envia",{p_partida:x.id,p_ev:x.ev});setTimeout(()=>{try{cqNovasVer()}catch(e){}},2500)}
  catch(e){if(Date.now()-(x.at||0)<7*864e5)fica.push(x)}}}
 finally{cqQGrava(fica.concat(cqQLer().filter(y=>!a.some(z=>z.id===y.id))));CQENV=0}}
if(typeof setInterval=="function")setInterval(()=>{try{if(cqQLer().length)cqPvpEnvia()}catch(e){}},30000);
'''
# depois da srvConfere
troca('  let ev=null;try{ev=evPartida(tm,rend?0:-1)}catch(e){ev=null}EVS.on=0;\n  return{ok:true,res,time,dest,turnos:n,ev}}\n catch(e){return out("erro:"+String(e&&e.message||e).slice(0,80))}}',
      '  let ev=null;try{ev=evPartida(tm,rend?0:-1)}catch(e){ev=null}EVS.on=0;\n  return{ok:true,res,time,dest,turnos:n,ev}}\n catch(e){return out("erro:"+String(e&&e.message||e).slice(0,80))}}'+MOTOR)

# 8) PvP: os dois aparelhos sabem quem se rendeu
troca('function oConcede(){if(!G.online||G.win!=null)return;oAcMarca("rend",G.me);',
      'function oConcede(){if(!G.online||G.win!=null)return;oAcMarca("rend",G.me);if(EVS.on)EVS.rend=G.me;')
troca(' if((d.pv==null?-1:d.pv)!==(G.seq||0)){if(a.k=="rend"&&N.win===eu)return "";return "base"}',
      ' if((d.pv==null?-1:d.pv)!==(G.seq||0)){if(a.k=="rend"&&N.win===eu){if(EVS.on&&euQ==null)EVS.rend=a.by;return ""}return "base"}')
troca(' if(a.k=="rend")return (N.win===eu&&a.by===ele)?"":"rend";',
      ' if(a.k=="rend"){const okr=(N.win===eu&&a.by===ele);if(okr&&EVS.on&&euQ==null)EVS.rend=a.by;return okr?"":"rend"}')
open(F,'w',encoding='utf-8').write(s)
print('ok')
