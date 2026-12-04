/* ETAPA 1, item 4: centenas de partidas bot contra bot em todos os modos, conferindo estados impossíveis.
   Uso: node sim_massa.js <partidas> <semente> [arq] */
const {chromium,abre,agrupa}=require('./aud_lib');const N=+process.argv[2]||100,SEM=+process.argv[3]||1,ARQ=process.argv[4]||'dbg.html';
(async()=>{const b=await chromium.launch();const {c,p,er,sw}=await abre(b,{arq:ARQ,lite:1});
 const R=await p.evaluate(async([N,SEM,SO])=>{let sd=SEM*9973;const rnd=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648};const pick=a=>a[Math.floor(rnd()*a.length)];
  const ROS=Object.keys(C).filter(k=>k!="none"&&C[k]&&C[k].sk&&C[k].sk.length&&!C[k].sb&&!C[k].hid&&!C[k].inv&&!C[k].npc);
  const CAMPOS=(typeof FDS!="undefined"?Object.keys(FDS):typeof FD!="undefined"?Object.keys(FD):["x","konoha","cell"]);
  const MODOS=SO?SO.split(","):["normal","treino","torre","sobre","boss","mut","dia","sorteio","espelho"];const MUTS=["meia_energia","campo","um_anime","sem_tanque","meio_hp","recarga","dano20"];
  const UPS=Object.keys(PVUP),BMS=Object.keys(PVBM);
  const time=()=>{const t=[];while(t.length<3){const k=pick(ROS);if(!t.includes(k))t.push(k)}let l="none";if(rnd()<.5){const L=ROS.filter(k=>!t.includes(k));l=pick(L)}return [l,...t]};
  const out={partidas:0,porModo:{},problemas:[],turnosMax:0,naoAcabou:[],excecoes:[],ros:ROS.length,campos:CAMPOS.length};
  const prob=(m,x)=>{if(out.problemas.filter(q=>q.startsWith(m)).length<6&&out.problemas.length<80)out.problemas.push(m+" :: "+JSON.stringify(x).slice(0,x&&x.log?3000:300))};
  for(let n=0;n<N;n++){const modo=MODOS[n%MODOS.length];let tm=[time(),time()];if(modo=="espelho")tm[1]=tm[0].slice();
   let PV=null;const campo=pick(CAMPOS);
   if(!["normal","treino"].includes(modo)){PV={id:"l:sim"+SEM+"_"+n,modo:modo=="sorteio"||modo=="espelho"||modo=="dia"?modo:modo,tm,cur:0,campo,blv:1+Math.floor(rnd()*4),mods:null,mut:null,car:null,ecos:rnd()<.5};
    if(modo=="mut")PV.mut=pick(MUTS);
    if(modo=="torre"||modo=="sobre"){if(rnd()<.6)PV.mods={hpm:pick([0,50,100,200]),br:pick([0,20]),imu:rnd()<.3?1:0};if(rnd()<.5){PV.bm={};tm[1].slice(1).forEach(k=>{PV.bm[k]=[pick(BMS),pick(BMS)].filter((v,i,a)=>a.indexOf(v)==i)})}}
    if(modo=="boss"){PV.up={};for(let i=0;i<1+Math.floor(rnd()*8);i++){const k=pick(UPS);PV.up[k]=(PV.up[k]||0)+1}PV.car=rnd()<.5?{hp:Object.fromEntries(tm[0].map(k=>[k,30+Math.floor(rnd()*60)])),ki:Math.floor(rnd()*8),zk:Math.floor(rnd()*4)}:null}}
   try{G.pve=PV;Object.assign(G,{bot:0,online:0,mode:modo=="treino"?"t":"d",sim:0,tutp:0,fd:campo,intro:0,annB:0,ann:0});G.tm=JSON.parse(JSON.stringify(tm));G.curF=PV?0:null;G._pveNovo=PV?1:0;newGame();G.curF=null;G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0}catch(e){out.excecoes.push("newGame "+modo+": "+String(e.stack).slice(0,300));continue}
   let g=0,t0=G.t;const KM=typeof KIMAX!="undefined"?KIMAX:99;
   while(G.win==null&&g<300){g++;const l=G.cur,tAnt=G.t;G.q=[];G.sel=null;
    try{if(PV&&l==1)pveBotPensa();else{const b0=G.bp;G.bp=1+Math.floor(rnd()*3);try{if(rnd()<.5){G.sim=1;let q;try{q=greedy(l)}finally{G.sim=0}G.cur=l;G.q=q.slice()}else{G.cur=l;botBj&&botBj();botPlan(l)}}finally{G.bp=b0}}}catch(e){out.excecoes.push("bot "+modo+" lado "+l+": "+String(e.stack).slice(0,300));break}
    const qAnt=G.q.map(a=>a.u.c+":"+(C[a.u.c].sk[a.i]||{}).n+":ki"+((C[a.u.c].sk[a.i]||{}).ki||0)+":zk"+((C[a.u.c].sk[a.i]||{}).zk||0)),kiAnt=G.ki.slice(),zkAnt=G.zk.slice();
    try{RFZ=0;G.g2v=0;G.scr="p";endTurn();RFZ=0;G.g2v=0;document.querySelectorAll('#g2v').forEach(e=>e.remove())}catch(e){out.excecoes.push("endTurn "+modo+": "+String(e.stack).slice(0,300));break}
    /* estados impossíveis */
    for(const u of G.u){if(!Number.isFinite(u.hp)||!Number.isFinite(u.mx))prob("hp não numérico",{modo,c:u.c,hp:u.hp,mx:u.mx});
     if(u.hp<0)prob("vida negativa",{modo,c:u.c,hp:u.hp});if(u.hp>u.mx)prob("vida acima do máximo",{modo,c:u.c,hp:u.hp,mx:u.mx,t:G.t});
     if(u.alive&&u.hp<=0&&!u.sb&&!u.jwFs){prob("vivo com 0 de HP",{modo,c:u.c,hp:u.hp,t:G.t,st:(u.st||[]).map(x=>x.k||x.n||x.t).join(","),tm,campo,PV:PV&&{mut:PV.mut,mods:PV.mods,bm:PV.bm,up:PV.up},log:G.log.slice(0,14).map(x=>x.t+" "+x.m)})}
     if(!u.alive&&u.hp>0)prob("derrotado com HP",{modo,c:u.c,hp:u.hp,t:G.t,jwFs:u.jwFs,rv:u.rv,lead:G.lead,log:G.log.slice(0,16).map(x=>x.t+" "+x.m)});
     if(u.jwFs&&u.alive&&u.hp>0)prob("sem corpo (Fôlego final) com HP",{modo,c:u.c,hp:u.hp,t:G.t,log:G.log.slice(0,10).map(x=>x.t+" "+x.m)});
     if(u.ar<0||u.br<0)prob("armadura/barreira negativa",{modo,c:u.c,ar:u.ar,br:u.br});
     if(u.cd&&u.cd.some(v=>v<0||!Number.isFinite(v)))prob("recarga negativa",{modo,c:u.c,cd:u.cd});
     if(u.st&&u.st.some(x=>x&&Number.isFinite(x.d)&&x.d<0&&x.d>-900))prob("efeito com duração negativa",{modo,c:u.c,st:u.st.filter(x=>x.d<0).map(x=>[x.k,x.d])})}
    for(const s of [0,1]){if(!(G.ki[s]>=0)||G.ki[s]>KM)prob("Energia fora do limite",{modo,s,ki:G.ki[s],KM,t:G.t,lado_que_jogou:l,fila:qAnt,kiAntes:kiAnt,zkAntes:zkAnt,up:PV&&PV.up,tm,log:G.log.slice(0,14).map(x=>x.t+" "+x.m)});if(G.zk&&!(G.zk[s]>=0))prob("Essência negativa",{modo,s,zk:G.zk[s]})}
    if(G.win==null){if(G.t===tAnt)prob("turno não avançou",{modo,t:G.t});if(G.cur===l&&!G.xt)prob("mesmo lado jogou duas vezes",{modo,t:G.t,l})}
    if(g%10==0)await new Promise(z=>setTimeout(z,0))}
   out.partidas++;out.porModo[modo]=(out.porModo[modo]||0)+1;out.turnosMax=Math.max(out.turnosMax,g);if(G.win==null)out.naoAcabou.push({modo,tm,campo,g,hp:G.u.map(u=>u.c+":"+u.hp)});
   G.pve=null}
  return out},[N,SEM,process.env.SO||""]);
 const S=agrupa(await sw());console.log(JSON.stringify(Object.assign(R,{erros:er.slice(0,30)}),null,1));console.log("ERROS ENGOLIDOS (catch vazio):",S.length);S.slice(0,60).forEach(([k,v])=>console.log(String(v.n).padStart(5),k,'|',v.onde,'|',v.em));
 await b.close()})();
