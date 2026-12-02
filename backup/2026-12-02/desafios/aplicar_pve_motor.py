# -*- coding: utf-8 -*-
"""Desafios (PvE): motor. Tudo novo so roda com G.pve (o servidor manda os parametros da luta).
Em PvP, treino, draft e ranqueada G.pve fica null e o combate e o mesmo de antes."""
import sys
F=sys.argv[1]
s=open(F,encoding='utf-8').read()
def troca(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)

MOTOR=r'''
/* ===== Desafios (PvE) =====
   O servidor sorteia e grava cada luta antes de ela começar (times, campo, quem começa, nível do bot,
   modificadores e o que sobrou da luta anterior) e manda em G.pve. Aqui só se aplica o que veio.
   G.pve só existe dentro dos Desafios: em PvP, treino, draft e ranqueada é null e nada disto roda.
   Os kits não mudam: os modificadores usam mecânicas que o jogo já tem (BARREIRA, REDUÇÃO DE DANO,
   Energia, cura, HP máximo, recarga e dano). */
G.pve=null;
/* sorteio fixo a partir de um texto (o mesmo no aparelho e no servidor) */
function pveRng(seed){let h=2166136261>>>0;const t=String(seed);for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
 return()=>{h=(h+0x6D2B79F5)>>>0;let z=h;z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);return((z^z>>>14)>>>0)/4294967296}}
/* o bot pensa com o sorteio fixo da luta e do turno: o servidor refaz e confere cada jogada dele */
function pveBotPensa(){const r0=Math.random;Math.random=pveRng(G.gid+":"+G.t);try{botBj();botPlan(1)}finally{Math.random=r0}}
/* começo da luta (fim do newGame, antes do primeiro turno) */
function pveAplica(){const P=G.pve;if(!P)return;const m=P.mods||{},mut=P.mut||"";
 /* o que sobrou da luta anterior: HP de cada personagem, Energia e Essência do time do jogador */
 const car=P.car;if(car){const hp=car.hp||{};G.u.forEach(u=>{if(u.s!==0||u.sb)return;const h=hp[u.c];if(Number.isFinite(h))u.hp=Math.max(1,Math.min(u.mx,Math.floor(h)))});
  if(Number.isInteger(car.ki))G.ki[0]=Math.max(0,Math.min(KIMAX,car.ki));
  if(Number.isInteger(car.zk)){G.zk[0]=Math.max(0,car.zk);G.zg[0]=Math.min(zgMax(0),G.zk[0])}}
 /* mutador: todos começam com metade do HP */
 if(mut==="meio_hp")G.u.forEach(u=>{if(!u.sb)u.hp=Math.max(1,Math.ceil(u.mx/2))});
 /* chefe e bot da Sobrevivência: só no time do bot */
 G.u.forEach(u=>{if(u.s!==1||u.sb)return;if(m.hpm>0){u.mx+=m.hpm;u.hp+=m.hpm}if(m.br>0)gvBr(u,m.br,99)})}
/* começo de cada turno (logo depois de a Energia entrar) */
function pveInicio(s,k0){const P=G.pve;if(!P)return;const m=P.mods||{};
 if(P.mut==="meia_energia"&&G.tc[s]===1){const g=G.ki[s]-k0;if(g>0)G.ki[s]=k0+Math.floor(g/2)}
 if(s!==1)return;
 if(m.ki>0)G.ki[1]=Math.min(KIMAX,G.ki[1]+m.ki);
 if(m.cura>0){const su=G.su;G.su=null;try{G.u.forEach(u=>{if(u.s===1&&u.alive&&!u.sb){const g=heal(u,m.cura);if(g&&!G.sim)log(C[u.c].n+" recuperou "+g+" de HP (Desafio: "+(P.mnome||"Cura passiva")+")")}})}finally{G.su=su}}}
/* conferência no servidor: a jogada do bot tem de ser a que o cérebro dele faria naquele estado */
function pveConfBot(st,a){try{des(st);Object.assign(G,{bot:1,online:0,mode:"d",rsOff:1,sim:0,bp:0});G.q=[];G.sel=null;pveBotPensa();
  const q=JSON.stringify(oAcQ()),pre=JSON.stringify(oAcPreDe(st));G.q=[];
  return (q===JSON.stringify(a.q==null?[]:a.q)&&pre===JSON.stringify(a.pre==null?null:a.pre))?"":"jogada do bot diferente"}catch(e){return "erro no bot: "+String(e&&e.message||e).slice(0,60)}}
/* o que fica para a próxima luta (Torre, Sobrevivência, Boss rush): tirado do estado final refeito no servidor */
function pveFimEst(){return{u:G.u.filter(x=>x.s===0&&!x.sb).map(x=>({c:x.c,hp:Math.max(0,x.hp|0),mx:x.mx|0,v:x.alive?1:0})),ki:G.ki[0]|0,zk:G.zk[0]|0,tc:G.tc[0]|0,t:G.t|0}}
/* por personagem: eliminação tripla feita por ele e se ele caiu (Desafios por personagem) */
function evPc(s,K){const o={},gr={};(K||[]).forEach(x=>{const u=G.u[x.b];if(!u||u.sb)return;const g=x.b+"|"+x.t;gr[g]=(gr[g]||0)+1});
 G.u.forEach((x,i)=>{if(x.s!==s||x.sb||!C[x.c])return;let tri=0;Object.keys(gr).forEach(g=>{if(+g.split("|")[0]===i&&gr[g]>=3)tri++});o[x.c]={tri,caiu:(!x.alive||x.ks)?1:0}});return o}
{const _sc=srvConfere;srvConfere=function(P,opc){const p0=G.pve;try{return _sc(P,opc)}finally{G.pve=p0}}}
'''
# o bloco novo fica logo depois da conferencia do servidor
troca('  return{ok:true,res,time,dest,turnos:n,ev}}\n catch(e){return out("erro:"+String(e&&e.message||e).slice(0,80))}}\n',
      '  return{ok:true,res,time,dest,turnos:n,ev,fim:PV?pveFimEst():undefined}}\n catch(e){return out("erro:"+String(e&&e.message||e).slice(0,80))}}\n'+MOTOR)
# conferencia: parametros do servidor, G.pve na luta refeita e as jogadas do bot conferidas
troca('if(!Array.isArray(par.cap)||par.cap.length!==2)return out("ecos");',
      'if(!Array.isArray(par.cap)||par.cap.length!==2)return out("ecos");\n'
      '  /* Desafios: tudo tem de ser exatamente o que o servidor sorteou e gravou antes da luta */\n'
      '  const PV=(opc.pve&&typeof opc.pve=="object")?opc.pve:null;G.pve=PV;\n'
      '  if(PV){if(JSON.stringify(tm)!==JSON.stringify(PV.tm))return out("pve:times");if(par.cur!==PV.cur)return out("pve:vez");if((par.ann?1:0)!==((tm[0][0]!=="none"&&tm[0][0]===tm[1][0])?1:0))return out("pve:ann");\n'
      '   if(JSON.stringify(par.cap[1]||{})!==JSON.stringify(ecoBot()))return out("pve:ecos_bot");\n'
      '   if(!PV.ecos&&par.cap[0]&&Object.keys(par.cap[0]).length)return out("pve:ecos")}')
troca('if(!(I.cf==="x"||FDS.some(f=>f.k===I.cf)))return out("campo");',
      'if(!(I.cf==="x"||FDS.some(f=>f.k===I.cf)))return out("campo");if(opc.pve&&I.cf!==opc.pve.campo)return out("pve:campo");')
troca('const r=oRefazTurno(st,a,{bot:1,online:0,rsOff:1});if(r.why)return out("turno "+n+": "+r.why);',
      'if(PV&&a.by===1){const w=pveConfBot(st,a);if(w)return out("bot "+n+": "+w)}\n'
      '   const r=oRefazTurno(st,a,{bot:1,online:0,rsOff:1});if(r.why)return out("turno "+n+": "+r.why);')
# ganchos do combate (so com G.pve)
troca('G.u.forEach(x=>x.mx0=x.mx);G.cur=G.tutp?0:',
      'if(G.pve)pveAplica();G.u.forEach(x=>x.mx0=x.mx);G.cur=G.tutp?0:')
troca('G.ki[s]=Math.min(KIMAX,G.ki[s]+(G.t==1?2:me.filter(x=>!has(x,"BKI")&&(x.c!="ab"||np(x))).length)+lvKi(s));',
      '{const k0=G.ki[s];G.ki[s]=Math.min(KIMAX,G.ki[s]+(G.t==1?2:me.filter(x=>!has(x,"BKI")&&(x.c!="ab"||np(x))).length)+lvKi(s));if(G.pve)pveInicio(s,k0)}')
troca('function redSrc(u){const L=[];if(!u||!u.alive||u.sb)return L;',
      'function redSrc(u){const L=[];if(!u||!u.alive||u.sb)return L;if(G.pve&&u.s===1&&G.pve.mods&&G.pve.mods.rd>0)L.push({v:G.pve.mods.rd,src:"Desafio: "+(G.pve.mnome||"Redução de dano")});')
troca('if(cr&&!fx)d*=1.5;','if(cr&&!fx)d*=1.5;if(G.pve&&G.pve.mut==="dano20"&&!fx&&sr.s!=tg.s)d*=1.2;')
troca('u.cd[a.i]=k.cd?Math.max(2,k.cd+1-(u.cp?(capUlt(k)?cpn(u,"ut3"):cpn(u,"ut1")):0)-cdUp(u,k)):0;',
      'u.cd[a.i]=k.cd?Math.max(2,k.cd+1-(u.cp?(capUlt(k)?cpn(u,"ut3"):cpn(u,"ut1")):0)-cdUp(u,k)):0;if(G.pve&&G.pve.mut==="recarga"&&k.cd&&k.cd<99)u.cd[a.i]++;')
# o bot dos Desafios: nivel que o servidor mandou e sorteio fixo
troca('function blv(){if(G.rkBlv!=null)return +G.rkBlv;',
      'function blv(){if(G.pve&&Number.isInteger(G.pve.blv))return G.pve.blv;if(G.rkBlv!=null)return +G.rkBlv;')
troca('botBj();botPlan(1);render();','if(G.pve)pveBotPensa();else{botBj();botPlan(1)}render();')
# o id da luta (semente do sorteio) vem do servidor
troca('function recNovoId(){return','function recNovoId(){if(G.pve&&G.pve.id)return G.pve.id;return')
# fim da luta, tela final, voltar depois de recarregar (nao vale nos Desafios) e sair no meio
troca('function prgFimPartida(me){if(!prgOn()||G._prf||!G._prk)return;G._prf=1;',
      'function prgFimPartida(me){if(!prgOn()||G._prf||!G._prk)return;G._prf=1;\n'
      ' /* Desafios: o servidor confere a luta e decide tudo (EXP normal de partida não entra) */\n'
      ' if(G.pve&&!G.online){try{recGuarda(G._prk)}catch(e){}try{pveFimLuta(G._prk)}catch(e){}return}')
troca('o.id="endov";document.body.append(o);try{ctFim()}catch(e){}','o.id="endov";document.body.append(o);try{if(!G.pve)ctFim();else prgFimPartida(0)}catch(e){}')
# G.pve so vale na luta que os Desafios abriram: qualquer outra partida comeca sem ele
troca('const _newGameR=newGame;newGame=function(){const fd=G.fd;','const _newGameR=newGame;newGame=function(){if(!G._pveNovo)G.pve=null;G._pveNovo=0;const fd=G.fd;')
# barra da batalha: sem a caixa "Jogador 2 e bot" nos Desafios e, no fim, o botao de continuar
troca('  else if(!rkEmJogo()){const bb=botBox();bb.classList.add("opt");bar.append(bb)}}','  else if(!rkEmJogo()&&!G.pve){const bb=botBox();bb.classList.add("opt");bar.append(bb)}}')
troca('  if(G.win!=null){if(rkEmJogo()){const mn=mk("button","g opt","Menu");','  if(G.win!=null){if(G.pve){const b2=mk("button","","Continuar");b2.onclick=pveDepois;bar.append(b2)}else if(rkEmJogo()){const mn=mk("button","g opt","Menu");')
troca('  if(rkEmJogo()&&G.csm)btns=[["Buscar novamente"','  if(G.pve){btns=pveBotoesFim();st=pveFimTxt()}\n  else if(rkEmJogo()&&G.csm)btns=[["Buscar novamente"')
troca('function rtGuarda(){try{if(!recVale()||','function rtGuarda(){try{if(G.pve||!recVale()||')
troca('try{if(dentro&&G._prk&&cqOn()&&(G.online||rkEmJogo()||G.csm||blvGet()===4))O.db.rpc("conq_desistiu",{p_partida:G._prk}).catch(()=>{})}catch(e){}',
      'try{if(dentro&&G._prk&&cqOn()&&(G.online||rkEmJogo()||G.csm||(G.pve?(G.pve.blv===4||G.pve.modo==="torre"||G.pve.modo==="sobre"):blvGet()===4)))O.db.rpc("conq_desistiu",{p_partida:G._prk}).catch(()=>{})}catch(e){}\n'
      '   try{if(dentro&&G.pve&&G.pve.id&&cqOn())O.db.rpc("pve_desiste",{p_id:G.pve.id}).catch(()=>{})}catch(e){}')
# eventos por personagem (Desafios por personagem; vale tambem para as conquistas)
troca(' semBaixa:perdeu?0:1,m13:(EVS.m13||[0,0])[s]?1:0,ult5:(vivos.length===1&&vivos[0].hp<=5)?1:0,turnos:((G.tc||[])[s])||0}}',
      ' semBaixa:perdeu?0:1,m13:(EVS.m13||[0,0])[s]?1:0,ult5:(vivos.length===1&&vivos[0].hp<=5)?1:0,turnos:((G.tc||[])[s])||0,pc:evPc(s,K)}}')
open(F,'w',encoding='utf-8').write(s)
print('ok')
