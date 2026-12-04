/* celular fraco (CPU 6x) com as Zonas ativas e um turno cheio de eventos: zonas ligadas x desligadas, modo normal e leve */
const {chromium,abre,partida,usa,ok}=require('./zfx_lib');
const NOME={kf:"Aura Incontrolável",gi:"A verdadeira luta começa agora"};
(async()=>{const b=await chromium.launch();const R={};const VP=process.env.VP=="pc"?{viewport:{width:1366,height:768}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true};
 for(const lite of [0,1])for(const zonas of [1,0]){const {c,p}=await abre(b,{lite,ctx:VP});
  await partida(p,[["none","kf","gd","sak"],["none","a17","gi","ar"]],{bot:0,fd:"konoha"});
  if(!zonas)await p.evaluate(()=>zfxLiga(false));
  await usa(p,0,"kf",NOME.kf);await p.waitForTimeout(1500);await usa(p,1,"gi",NOME.gi);await p.waitForTimeout(1800);
  const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});await p.waitForTimeout(600);
  R[(lite?"leve":"normal")+(zonas?" com zonas":" sem zonas")]=await p.evaluate(async()=>{
   window.__FR=[];let last=performance.now(),on=1;(function f(){const n=performance.now();if(on)__FR.push(n-last);last=n;requestAnimationFrame(f)})();
   const lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>lt.push(e.duration))).observe({type:"longtask"});
   /* 2 s só com as zonas paradas na tela */
   await new Promise(z=>setTimeout(z,2000));const parado=__FR.slice(2);__FR=[];
   /* turno cheio: dano, debuffs, buffs, barreira, cura e um derrotado */
   const U=G.u;rvxRe({k:"acao",u:0,sk:{t:"PURIFICA"}});G.su=U[0];for(let i=3;i<6;i++){hit(U[0],U[i],20);add(U[i],"FRAG",2);add(U[i],"EXP",2);add(U[i],"BCURA",2)}
   for(let i=0;i<3;i++){add(U[i],"AURA",2);U[i].br+=20;U[i].hp=70;heal(U[i],15)}G.su=null;rvxPasso(null);render();
   await new Promise(z=>setTimeout(z,3500));on=0;const st=a=>{a=a.slice().sort((x,y)=>x-y);return{n:a.length,mediano:+a[Math.floor(a.length/2)].toFixed(1),p95:+a[Math.floor(a.length*.95)].toFixed(1),maior:+a[a.length-1].toFixed(0)}};
   return{parado:st(parado),turno:st(__FR.slice(2)),longas:lt.length}});await c.close()}
 console.log(JSON.stringify(R,null,1));
 for(const m of ["normal","leve"])ok("celular fraco, "+m+": com as zonas o quadro p95 fica perto de sem zonas",R[m+" com zonas"].turno.p95<=R[m+" sem zonas"].turno.p95*1.6+8&&R[m+" com zonas"].parado.p95<=R[m+" sem zonas"].parado.p95*1.6+8,JSON.stringify({com:R[m+" com zonas"],sem:R[m+" sem zonas"]}));
 await b.close()})();
