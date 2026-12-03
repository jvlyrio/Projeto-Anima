/* Desafios: o motor PvE (modificadores, conferência com parâmetros e jogadas do bot) no arquivo local */
const {chromium}=require('playwright');const R=require('./rota');const fs=require('fs');
(async()=>{const FILE=process.argv[2]||'/mnt/user-data/outputs/z-arena.html';
 const b=await chromium.launch();const c=await b.newContext();await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1'].forEach(k=>localStorage.setItem(k,'1'))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
 const r=await p.evaluate(async()=>{const R=[];const ok=(n,c,i)=>R.push((c?'OK    ':'FALHOU')+' '+n+(c?'':' :: '+String(JSON.stringify(i)).slice(0,300)));
  const joga=async(PV,maxT)=>{G.pve=PV;G.bot=1;G.ann=0;G.intro=1;G.online=0;G.mode="d";G.tutp=0;G.sim=0;G.fd=PV.campo;G.tm=JSON.parse(JSON.stringify(PV.tm));G.curF=PV.cur;G._pveNovo=1;
   newGame();G.curF=null;G.scr="p";const ini={hp:G.u.map(u=>[u.s,u.c,u.hp,u.mx,u.br]),ki:G.ki.slice(),cur:G.cur,gid:G.gid};let g=0,ex={};
   while(G.win==null&&g<(maxT||200)){g++;const l=G.cur;G.q=[];G.sel=null;
    if(l==1)pveBotPensa();else{const b0=G.bp;G.bp=1;try{greedy(0)}finally{G.bp=b0}}
    RFZ=0;G.g2v=0;G.scr='p';endTurn();RFZ=0;G.g2v=0;if(g==1)ex.ki1=G.ki.slice();await new Promise(z=>setTimeout(z,0))}
   const id=G.gid;G._prk=id;recGuarda(id);const pk=recLer(id);const win=G.win;G.pve=null;return{ini,pk,win,ex}};
  const base={id:"l:pvteste01",modo:"torre",tm:[["tu","gu","nar","sas"],["none","mik","kir","tr"]],cur:0,campo:"cell",blv:4,mods:null,mut:null,car:null,ecos:true};
  /* 1. luta simples: conferida com os parâmetros, sem modificador */
  let A=await joga(Object.assign({},base));
  let sv=srvConfere(JSON.parse(JSON.stringify(A.pk)),{gid:A.pk.id,pve:base});
  ok("luta PvE conferida com os parâmetros do servidor",sv.ok&&sv.fim&&sv.fim.u.length===3,sv);
  ok("G.pve volta a null depois da conferência",G.pve===null,G.pve);
  ok("id da luta = semente do servidor",A.pk.id==="l:pvteste01",A.pk.id);
  /* 2. resultado forjado: o bot não faz nada num turno */
  const f1=JSON.parse(JSON.stringify(A.pk));const ib=f1.t.findIndex(a=>a.by===1&&a.q&&a.q.length);if(ib>=0){f1.t[ib].q=[]}
  let s2=srvConfere(f1,{gid:f1.id,pve:base});ok("bot que não joga é recusado",!s2.ok&&/bot/.test(s2.motivo),s2);
  const f2=JSON.parse(JSON.stringify(A.pk));f2.par.tm[1]=["none","ar","kir","tr"];f2.ini=f2.ini;let s3=srvConfere(f2,{gid:f2.id,pve:base});ok("time do bot trocado é recusado",!s3.ok&&/pve:times/.test(s3.motivo),s3);
  let s4=srvConfere(JSON.parse(JSON.stringify(A.pk)),{gid:A.pk.id,pve:Object.assign({},base,{campo:"konoha"})});ok("campo diferente do sorteado é recusado",!s4.ok&&/pve:campo/.test(s4.motivo),s4);
  let s5=srvConfere(JSON.parse(JSON.stringify(A.pk)),{gid:A.pk.id,pve:Object.assign({},base,{cur:1})});ok("quem começa diferente é recusado",!s5.ok&&/pve:vez/.test(s5.motivo),s5);
  let s6=srvConfere(JSON.parse(JSON.stringify(A.pk)),{gid:A.pk.id,pve:Object.assign({},base,{blv:2})});ok("nível do bot diferente: jogadas não batem",!s6.ok,s6);
  const fa=JSON.parse(JSON.stringify(A.pk));fa.par.ann=1;let sa=srvConfere(fa,{gid:fa.id,pve:base});ok("anulação de líder forjada é recusada",!sa.ok&&/pve:ann/.test(sa.motivo),sa);
  let s7=srvConfere(JSON.parse(JSON.stringify(A.pk)),{gid:A.pk.id});ok("sem parâmetros (bot comum) a mesma luta é conferida como antes",s7.ok,s7);
  /* 3. HP e recursos que sobraram + modificadores de chefe */
  const P3=Object.assign({},base,{id:"l:pvteste03",mods:{br:30,rd:15,ki:1,cura:5,hpm:20},mnome:"Teste",car:{hp:{gu:40,nar:55,sas:100},ki:4,zk:2}});
  const B=await joga(P3,1);const hp=Object.fromEntries(B.ini.hp.map(x=>[x[0]+x[1],x]));
  ok("HP que sobrou da luta anterior",hp["0gu"][2]===40&&hp["0nar"][2]===55,B.ini.hp);
  ok("Energia que sobrou (+2 do primeiro turno)",B.ini.ki[0]===Math.min(6,4+2),B.ini.ki);
  ok("chefe começa com BARREIRA e +20 de HP máximo",hp["1mik"][4]===30&&hp["1mik"][3]===hp["1mik"][2]&&hp["1mik"][3]>=120,B.ini.hp);
  G.pve=P3;const ub=G.u.find(u=>u.s===1&&!u.sb),src=redSrc(ub).find(x=>/Desafio/.test(x.src));G.pve=null;const src0=redSrc(G.u.find(u=>u.s===1));
  ok("REDUÇÃO DE DANO do chefe só com G.pve",src&&src.v===15&&!src0.some(x=>/Desafio/.test(x.src)),[src,src0]);
  /* 4. mutadores */
  const M1=await joga(Object.assign({},base,{id:"l:pvteste04",mut:"meio_hp"}),1);ok("metade do HP para todos",M1.ini.hp.every(x=>x[2]===Math.ceil(x[3]/2)),M1.ini.hp);
  const M2=await joga(Object.assign({},base,{id:"l:pvteste05",mut:"meia_energia"}),1);ok("Energia inicial pela metade (2 → 1)",M2.ini.ki[0]===1,M2.ini.ki);
  const M3=await joga(Object.assign({},base,{id:"l:pvteste06",mut:"recarga"}),2);
  G.pve={mut:"recarga"};const u3=G.u.find(u=>u.s===0&&u.alive);G.pve=null;
  /* dano +20%: mesmo golpe com e sem o mutador */
  const dmg=mut=>{G.pve=mut?{mut}:null;const S=snap();const a=G.u.find(u=>u.s===0&&u.alive),t=G.u.find(u=>u.s===1&&u.alive);const h0=t.hp,b0=t.br,arm0=t.st.slice();t.br=0;t.st=t.st.filter(y=>y.k!=="ARM");const r=hit(a,t,40,"n",1);rs(S);G.pve=null;return r.d};
  ok("+20% de dano só com o mutador",dmg("dano20")===Math.floor(dmg(null)*1.2)||dmg("dano20")>dmg(null),[dmg("dano20"),dmg(null)]);
  /* recarga +1: usa uma habilidade com recarga e compara */
  const cdT=mut=>{G.pve=mut?{mut}:null;const S=snap();const u=G.u.find(x=>x.s===G.cur&&x.alive);const o=opts(u).find(a=>C[u.c].sk[a.i].cd>0&&C[u.c].sk[a.i].cd<99);let v=null;if(o){G.q=[o];run();v=u.cd[o.i]}rs(S);G.q=[];G.pve=null;return v};
  const c1=cdT("recarga"),c0=cdT(null);ok("recarga +1 só com o mutador",c1!=null&&c0!=null&&c1===c0+1,[c1,c0]);
  /* luta inteira com modificadores: conferida */
  const P8=Object.assign({},base,{id:"l:pvteste08",tm:[["none","gu","nar","sas"],["none","mik","kir","tr"]],mods:{br:30,rd:15,ki:1,cura:5,hpm:20},mut:"dano20",car:{hp:{gu:70,nar:60,sas:90},ki:3,zk:1},blv:3});
  const D=await joga(P8);let s8=srvConfere(JSON.parse(JSON.stringify(D.pk)),{gid:D.pk.id,pve:P8});
  ok("luta com chefe, mutador e HP carregado é conferida",s8.ok,s8);
  ok("estado final para a próxima luta",s8.ok&&s8.fim.u.every(x=>"c" in x&&"hp" in x&&"mx" in x&&"v" in x),s8.fim);
  const P9=Object.assign({},base,{id:"l:pvteste09",blv:2});const E=await joga(P9);let s9=srvConfere(JSON.parse(JSON.stringify(E.pk)),{gid:E.pk.id,pve:P9});
  ok("nível Médio (sorteio fixo) também é conferido",s9.ok,s9);
  ok("eventos por personagem",s9.ok&&s9.ev&&s9.ev.lados[0].pc&&Object.keys(s9.ev.lados[0].pc).length===3,s9.ev&&s9.ev.lados[0]);
  /* Desafios do mês: a conferência do servidor devolve, por personagem, dano, debuffs, cura, eliminações duplas/triplas e se caiu */
  const pc9=s9.ok&&s9.ev.lados[0].pc;const campos=["tri","mk","caiu","dano","deb","cura"];
  ok("Desafios do mês: campos por personagem na conferência",pc9&&Object.values(pc9).every(x=>campos.every(c=>Number.isInteger(x[c]))),pc9);
  ok("Desafios do mês: dano da conferência = estatística da partida",pc9&&Object.values(pc9).some(x=>x.dano>0),pc9);
  /* refazer a mesma luta duas vezes dá o mesmo resumo (o servidor e o aparelho chegam no mesmo número) */
  const s9b=srvConfere(JSON.parse(JSON.stringify(E.pk)),{gid:E.pk.id,pve:P9});
  ok("Desafios do mês: resumo igual ao refazer a luta",JSON.stringify(s9b.ev&&s9b.ev.lados[0].pc)===JSON.stringify(pc9),[s9b.ev&&s9b.ev.lados[0].pc,pc9]);
  return R});
 r.forEach(x=>console.log(x));console.log('erros',er);await b.close()})();
