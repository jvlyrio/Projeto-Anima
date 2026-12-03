/* Auditoria: partidas reais contra o bot (relógios e animações rodando), o jogador age com pausas aleatórias,
   liga o Byakugou, escolhe o alvo do Boujack e marca o Kaioken do líder. No fim, a conferência do servidor
   (srvConfere, o mesmo código da Edge) tem de aceitar. Uso: node conf_audit.js <arquivo.html> <partidas> <semente> */
const {chromium}=require('playwright');const R=require('./rota');
const FILE=process.argv[2],N=+process.argv[3]||8,SEED=+process.argv[4]||1;
(async()=>{const b=await chromium.launch();const res=[];
 const um=async(idx)=>{const c=await b.newContext();await R.liga(c);await c.addInitScript({path:'../mock3.js'});
  await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1'].forEach(k=>localStorage.setItem(k,'1'))});
  const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,160)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
  const r=await p.evaluate(async([idx,SEED,FORCA])=>{let z=(idx*7919+SEED*104729)>>>0;const rnd=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296};
   const ros=Object.keys(C);const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
   /* cobre o elenco: a partida idx pega uma fatia fixa, mais Sakura e Boujack às vezes no meu time */
   const base=sh(ros);const t0=base.slice(0,3),t1=base.slice(3,6);if(idx%3==0&&!t0.includes("sak"))t0[0]="sak";if(idx%3==1&&!t0.includes("bj"))t0[1]="bj";
   const ld=()=>rnd()<.5?"none":ros[Math.floor(rnd()*ros.length)];
   const L0=idx%4==2?"gbk":ld();if(FORCA){t0[2]=FORCA;if(t1.includes(FORCA))t1[t1.indexOf(FORCA)]=ros.find(k=>!t0.concat(t1).includes(k))}
   Object.assign(G,{bot:1,online:0,mode:"d",ann:0,intro:1,tutp:0,sim:0,pve:null,fd:"r"});G.tm=[[L0].concat(t0),[ld()].concat(t1)];
   window.botWait=()=>40;newGame();G.scr="p";render();
   const sl=ms=>new Promise(r=>setTimeout(r,ms));let tg=0,lig=0,bjs=0,kks=0;const t00=Date.now();
   while(G.win==null&&Date.now()-t00<170000){
    if(G.cur!==0||G.g2v||RFZ||(G.holdT||0)>Date.now()){await sl(120);continue}
    await sl(100+Math.floor(rnd()*1800));if(G.cur!==0||G.win!=null)continue;
    tg++;G.q=[];G.sel=null;
    const sak=G.u.find(u=>u.c=="sak"&&u.s==0&&u.alive);if(sak&&rnd()<.6){if(sak.bya||sakSt(sak)>=1){sak.bya=sak.bya?0:1;lig++}}
    const bj=G.u.find(u=>u.c=="bj"&&u.s==0&&u.alive);if(bj&&rnd()<.5){const o=G.u.filter(x=>x.s==0&&x.alive&&x!==bj);bj.bjp=rnd()<.3||!o.length?null:G.u.indexOf(o[Math.floor(rnd()*o.length)]);bjs++}
    const b0=G.bp;G.bp=1;try{greedy(0)}finally{G.bp=b0}G.cur=0;
    if(G.lead[0]=="gbk"){G.kkc={};G.q.forEach(a=>{if(kkDmg(C[a.u.c].sk[a.i])&&rnd()<.6){G.kkc[kkKey(a.u,a.i)]=1;kks++}})}
    render();await sl(50+Math.floor(rnd()*400));if(G.cur!==0||G.win!=null)continue;endTurn();await sl(60)}
   const id=G.gid;recGuarda(id);const pk=recLer(id);if(!pk)return{idx,erro:"sem pacote",win:G.win,t:G.t};
   const nT=pk.t.length;const sv=srvConfere(JSON.parse(JSON.stringify(pk)),{gid:pk.id});
   return{idx,tm:G.tm?null:null,times:[[L0].concat(t0).join(","),"vs"],win:pk.win??null,turnos:nT,lig,bjs,kks,conf:sv.ok?("ok "+sv.res):sv.motivo}},[idx,SEED,process.env.FORCA||'']);
  r.er=er.slice(0,3);await c.close();return r};
 const fila=[...Array(N).keys()];const W=4;await Promise.all([...Array(W)].map(async()=>{while(fila.length){const i=fila.shift();try{res.push(await um(i))}catch(e){res.push({idx:i,falha:String(e).slice(0,200)})}}}));
 res.sort((a,b)=>a.idx-b.idx).forEach(x=>console.log(JSON.stringify(x)));
 console.log('recusadas',res.filter(x=>!(x.conf||'').startsWith('ok')).length,'de',res.length);await b.close()})()
