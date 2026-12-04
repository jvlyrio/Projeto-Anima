/* ETAPA 0/4/final: medidas do site montado. Uso: node medidas.js <porta> <saida.json>
   - tempo até o menu jogável (rede sem limite, 4G rápido, 4G lento), com e sem CPU 4x
   - bytes baixados até o menu e em 10 s
   - memória JS (heap) no menu e depois de uma partida com Zonas + Erga-se
   - quadros por segundo com Zonas + Erga-se (pc normal, celular deitado CPU 4x e 6x, modo leve) */
const {chromium}=require('playwright');const PORT=process.argv[2]||8791,OUT=process.argv[3]||'/home/claude/revisao/rel/medidas_base.json';
const INI=()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))};
const REDES={sem:null,"4g_rapido":{d:9e6/8,u:1.5e6/8,l:60},"4g_lento":{d:1.6e6/8,u:.75e6/8,l:150}};
async function abre(b,{vp,mob,cpu,rede,lite}){const c=await b.newContext({viewport:vp,isMobile:!!mob,hasTouch:!!mob});await c.addInitScript(INI);await c.addInitScript(l=>localStorage.setItem('za_perf',l?'1':'0'),!!lite);
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));let bytes=0,nreq=0;
 const cdp=await c.newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
 cdp.on('Network.loadingFinished',e=>{bytes+=e.encodedDataLength;nreq++});
 if(rede)await cdp.send('Network.emulateNetworkConditions',{offline:false,downloadThroughput:rede.d,uploadThroughput:rede.u,latency:rede.l});
 if(cpu)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});await cdp.send('Performance.enable');
 return {c,p,er,cdp,b:()=>bytes,n:()=>nreq}}
async function heap(cdp){const m=(await cdp.send('Performance.getMetrics')).metrics;const g=k=>(m.find(x=>x.name==k)||{}).value||0;return{heap_mb:+(g('JSHeapUsedSize')/1048576).toFixed(1),nos:g('Nodes'),ouvintes:g('JSEventListeners')}}
(async()=>{const b=await chromium.launch();const R={carga:{},fps:{},memoria:{}};
 /* 1) carga até o menu */
 for(const [nome,o] of [["pc_sem_limite",{vp:{width:1366,height:768}}],["pc_4g_rapido",{vp:{width:1366,height:768},rede:REDES["4g_rapido"]}],
   ["cel_cpu4x_4g_rapido",{vp:{width:844,height:390},mob:1,cpu:4,rede:REDES["4g_rapido"]}],["cel_cpu4x_4g_lento",{vp:{width:844,height:390},mob:1,cpu:4,rede:REDES["4g_lento"]}],["cel_cpu6x_4g_lento",{vp:{width:390,height:844},mob:1,cpu:6,rede:REDES["4g_lento"]}]]){
  const x=await abre(b,o);const t0=Date.now();await x.p.goto('http://127.0.0.1:'+PORT+'/index.html',{waitUntil:'commit',timeout:180000});
  let tMenu=null;for(let i=0;i<1800;i++){const okm=await x.p.evaluate(()=>{try{return typeof G!="undefined"&&G.scr=="m"&&!!document.querySelector('#dr .mmit, #dr [class*=mm]')&&!document.getElementById('ld')}catch(e){return false}}).catch(()=>false);if(okm){tMenu=Date.now()-t0;break}await x.p.waitForTimeout(100)}
  const bMenu=x.b(),nMenu=x.n();const nav=await x.p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];const fcp=performance.getEntriesByName('first-contentful-paint')[0];return{dom_ms:Math.round(n.domContentLoadedEventEnd),load_ms:Math.round(n.loadEventEnd),fcp_ms:fcp?Math.round(fcp.startTime):null}});
  await x.p.waitForTimeout(10000);R.carga[nome]={menu_ms:tMenu,...nav,mb_ate_menu:+(bMenu/1048576).toFixed(2),pedidos_ate_menu:nMenu,mb_em_10s_depois:+(x.b()/1048576).toFixed(2),pedidos_10s:x.n(),...await heap(x.cdp),erros:x.er};
  console.log(nome,JSON.stringify(R.carga[nome]));await x.c.close()}
 /* 2) partida com as duas Zonas e o Erga-se */
 if(process.env.SO!='carga')for(const [nome,o] of [["pc_normal",{vp:{width:1366,height:768}}],["cel_deitado_cpu4x_normal",{vp:{width:844,height:390},mob:1,cpu:4}],["cel_deitado_cpu6x_normal",{vp:{width:844,height:390},mob:1,cpu:6}],["cel_pe_cpu6x_normal",{vp:{width:390,height:844},mob:1,cpu:6}],["cel_deitado_cpu6x_leve",{vp:{width:844,height:390},mob:1,cpu:6,lite:1}]]){
  const cpu=o.cpu;const x=await abre(b,{...o,cpu:0});await x.p.goto('http://127.0.0.1:'+PORT+'/index.html');await x.p.waitForFunction(()=>typeof G!="undefined"&&G.scr=="m",null,{timeout:120000});await x.p.waitForTimeout(3000);
  const h0=await heap(x.cdp);
  await x.p.evaluate(()=>{for(let i=0;i<3;i++){const b=[...document.querySelectorAll('button')].find(x=>/^(Fechar|Agora não|Entendi|Continuar em pé)$/.test(x.textContent.trim()));if(b)b.click()}document.querySelectorAll('#bnr,.mmopt,#pann,.avov').forEach(e=>e.remove());window.bnShow=function(){};
   G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0,fd:"konoha"});G.tm=[["none","kf","jw","gi"],["none","a17","ar","tr"]];newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();G.cur=0;G.bot=0;document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0;render()});
  await x.p.waitForTimeout(900);
  const usa=(s,c,nome)=>x.p.evaluate(([s,c,nome])=>{const u=G.u.find(q=>q.s==s&&q.c==c&&q.alive);const i=typeof nome=="number"?nome:C[c].sk.findIndex(k=>k.n==nome);G.cur=s;G.ki[s]=20;G.zk[s]=20;u.cd[i]=0;G.q=[];G.sel=null;const k=C[c].sk[i];let t=u;if(k.tg=="e"||k.tg=="E")t=G.u.find(q=>q.s!=s&&q.alive);qpush({u,i,t});RFZ=0;G.g2v=0;endTurn();return i},[s,c,nome]);
  await usa(0,"kf","Aura Incontrolável");await x.p.waitForTimeout(1500);await usa(1,"a17",await x.p.evaluate(()=>C.a17.sk.findIndex(k=>k.tg=="S"||k.tg=="s")));await x.p.waitForTimeout(500);await usa(0,"gi","A verdadeira luta começa agora");await x.p.waitForTimeout(2500);
  const zon=await x.p.evaluate(()=>({kz:G.kz!=null,zd:!!(G.zd&&(G.zd[0]||G.zd[1])),zfx_ativas:Object.keys(ZFX.at).join(','),lite:document.body.classList.contains('lite')}));
  if(cpu)await x.cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});await x.p.waitForTimeout(800);
  const f=await x.p.evaluate(async()=>{window.__FR=[];let last=performance.now(),on=1;(function f(){const n=performance.now();if(on)__FR.push(n-last);last=n;requestAnimationFrame(f)})();
   const lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>lt.push(e.duration))).observe({type:"longtask"})}catch(e){}
   await new Promise(z=>setTimeout(z,3000));const parado=__FR.slice(2);__FR=[];
   const U=G.u;const at=U.findIndex(q=>q.c=="kf");window.__ERG=0;new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType==1&&/erg/.test(n.className||""))__ERG++}))).observe(document.body,{childList:true,subtree:true});
   rvxRe({k:"acao",u:at,sk:{t:"PURIFICA"}});G.su=U[at];for(const t of U.filter(q=>q.s!=U[at].s)){hit(U[at],t,25);add(t,"FRAG",2)}
   const vit=U.find(q=>q.s!=U[at].s&&q.alive);hit(U[at],vit,999,"f",1);G.su=null;rvxPasso(null);render();
   await new Promise(z=>setTimeout(z,4000));on=0;const st=a=>{a=a.slice().sort((x,y)=>x-y);if(!a.length)return{};const med=a[Math.floor(a.length/2)];return{fps_mediano:+(1000/med).toFixed(1),quadro_p95_ms:+a[Math.floor(a.length*.95)].toFixed(1),maior_ms:+a[a.length-1].toFixed(0),quadros:a.length}};
   return{parado_com_zonas:st(parado),turno_cheio_com_erga_se:st(__FR.slice(2)),tarefas_longas:lt.length,erga_nos:__ERG}});
  if(cpu)await x.cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  R.fps[nome]={...f,zonas:zon};R.memoria[nome]={menu:h0,depois_da_partida:await heap(x.cdp)};console.log(nome,JSON.stringify(R.fps[nome]),JSON.stringify(R.memoria[nome]),x.er.join('|'));await x.c.close()}
 require('fs').writeFileSync(OUT,JSON.stringify(R,null,1));await b.close()})();
