/* diálogo no celular (em pé e deitado) e custo num celular fraco (CPU 6x mais lenta) */
const {chromium,abre,partida,ok}=require('./bal_lib');const URL='http://127.0.0.1:8790/index.html';
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ers=[];
 for(const [nome,ctx] of [["celular deitado",{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2}],["celular em pé",{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
  const {c,p,er}=await abre(b,{url:URL,ctx});await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(x=>/Continuar em pé/.test(x.textContent));if(x)x.click()});
  const tm=[["gd","nar","sas","sak"],["gu","gi","ar","tr"]];
  await p.evaluate(tm=>{__E.length=0;G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=1;window.__t0=performance.now();render()},tm);
  await p.waitForTimeout(800);await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(x=>/Continuar em pé/.test(x.textContent));if(x)x.click()});
  /* em pé o jogador rola até o próprio time, como faria */
  if(/pé/.test(nome))await p.evaluate(()=>{const f=document.querySelector('#b .fw[data-bu="2"]');if(f)f.scrollIntoView({block:"center"})});
  let shot=0;for(let i=0;i<45;i++){await p.waitForTimeout(500);if(!shot&&await p.evaluate(()=>document.querySelectorAll('.fbal').length)){await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/dlg_'+nome.replace(/ /g,'_')+'.png'});shot=1}}
  const E=await p.evaluate(()=>__E.map(e=>Object.assign({},e,{h:undefined,t:Math.round(e.t-__t0)})));
  const fal=E.filter(e=>e.ev=="vox"&&e.k!="start").map(e=>e.k),bal=E.filter(e=>e.ev=="bal");
  ok(nome+": diálogo 7 e 8 toca com os balões no rosto, dentro da tela",JSON.stringify(fal)=='["01b253","6c2b13"]'&&bal.length==3&&bal.every(x=>x.r[0]>=0&&x.r[1]>=0&&x.r[2]<=x.vw&&x.r[3]<=x.vh),JSON.stringify(fal)+" "+bal.map(x=>"bu"+x.bu+" "+JSON.stringify(x.r)).join(" | "));
  ers.push(...er);await c.close()}
 /* celular fraco: CPU 6x mais lenta, com e sem diálogo */
 const R={};for(const [nome,tm] of [["com diálogo",[["gd","nar","sas","sak"],["gu","gi","ar","tr"]]],["sem diálogo",[["gd","beast","gi","a17"],["gu","mv","ar","tr"]]]]){
  const {c,p,er}=await abre(b,{url:URL,ctx:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}});const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
  await p.evaluate(()=>{window.__LT=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__LT.push({t:e.startTime,d:e.duration}))).observe({type:"longtask",buffered:false});
   window.__FR=[];let last=performance.now();(function f(){const n=performance.now();__FR.push(n-last);last=n;requestAnimationFrame(f)})()});
  await p.evaluate(tm=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=1;window.__t0=performance.now();render()},tm);
  await p.waitForTimeout(8000);await p.evaluate(()=>{__LT.length=0;__FR.length=0});await p.waitForTimeout(14000);
  R[nome]=await p.evaluate(()=>{const fr=__FR.slice(5).sort((a,b)=>a-b);return{longas:__LT.length,ms:Math.round(__LT.reduce((a,e)=>a+e.d,0)),quadro_mediano:+fr[Math.floor(fr.length/2)].toFixed(1),quadro_p95:+fr[Math.floor(fr.length*.95)].toFixed(1),balões:document.querySelectorAll('.fbal').length}});
  if(nome=="com diálogo")R.tick=await p.evaluate(()=>{const g=[...balAtivos.values()][0];const t=performance.now();for(let i=0;i<20;i++){balBloq();if(g)balPos(g)}return +((performance.now()-t)/20).toFixed(2)});
  ers.push(...er);await c.close()}
 ok("celular fraco (CPU 6x): o diálogo não pesa",R["com diálogo"].quadro_p95<=R["sem diálogo"].quadro_p95*1.5+5&&R.tick<8,JSON.stringify(R));
 const e2=ers.filter(x=>!/404/.test(x));ok("sem erro no console",!e2.length,JSON.stringify(e2.slice(0,4)));await b.close()})();
