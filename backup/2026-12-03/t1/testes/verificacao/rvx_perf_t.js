/* celular fraco (CPU 6x): um turno cheio de eventos, com e sem os efeitos, modo normal e leve */
const {chromium,abre,partida,ok}=require('./rvx_lib');
(async()=>{const b=await chromium.launch();const R={};
 for(const lite of [0,1])for(const liga of [1,0]){const {c,p}=await abre(b,{lite,ctx:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}});const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
  await partida(p,[["none","kf","gd","sak"],["none","a17","gi","ar"]]);
  R[(lite?"leve":"normal")+(liga?" com efeitos":" sem efeitos")]=await p.evaluate(async liga=>{if(!liga)window.rvxTocar=()=>{RVXQ.length=0};
   window.__FR=[];let last=performance.now(),on=1;(function f(){const n=performance.now();if(on)__FR.push(n-last);last=n;requestAnimationFrame(f)})();
   const lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>lt.push(e.duration))).observe({type:"longtask"});
   /* turno cheio: 3 ações com dano, debuffs, buffs, barreira, cura e um derrotado */
   const U=G.u;rvxRe({k:"acao",u:0,sk:{t:"PURIFICA"}});G.su=U[0];for(let i=3;i<6;i++){hit(U[0],U[i],20);add(U[i],"FRAG",2);add(U[i],"EXP",2);add(U[i],"BCURA",2)}
   for(let i=0;i<3;i++){add(U[i],"AURA",2);U[i].br+=20;U[i].hp=70;heal(U[i],15)}hit(U[0],U[5],999,"f",1);G.ki[0]+=2;G.su=null;rvxPasso(null);render();
   await new Promise(z=>setTimeout(z,3500));on=0;const fr=__FR.slice(2).sort((a,b)=>a-b);
   return{quadros:fr.length,mediano:+fr[Math.floor(fr.length/2)].toFixed(1),p95:+fr[Math.floor(fr.length*.95)].toFixed(1),maior:+fr[fr.length-1].toFixed(0),longas:lt.length}},liga);await c.close()}
 console.log(JSON.stringify(R,null,1));
 ok("celular fraco: com os efeitos o quadro p95 fica perto de sem efeitos",R["normal com efeitos"].p95<=R["normal sem efeitos"].p95*1.6+8&&R["leve com efeitos"].p95<=R["leve sem efeitos"].p95*1.6+8);await b.close()})();
