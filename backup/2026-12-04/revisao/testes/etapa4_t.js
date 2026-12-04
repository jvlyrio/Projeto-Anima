/* ETAPA 4: modo leve automático, segundo plano, CSS de toque */
const {chromium,abre}=require('./aud_lib');
const Z=async p=>{await p.evaluate(()=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"konoha",intro:0,annB:0});G.tm=[["none","kf","jw","gi"],["none","a17","ar","tr"]];newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi,#nws,#bnr').forEach(e=>e.remove());G.g2v=0;RFZ=0;G.cur=0;render()});await p.waitForTimeout(600);
 await p.evaluate(()=>{const u=G.u.find(q=>q.c=="kf"),i=C.kf.sk.findIndex(k=>k.n=="Aura Incontrolável");G.ki[0]=20;G.zk[0]=20;u.cd[i]=0;G.q=[];qpush({u,i,t:u});RFZ=0;endTurn()})};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const R={};
 for(const [nome,pf,cpu] of [["celular sem escolha, aparelho rápido",null,0],["celular sem escolha, CPU 6x",null,6],["celular, jogador escolheu normal, CPU 6x","0",6],["celular, jogador escolheu leve","1",0]]){
  const {c,p,er}=await abre(b,{arq:'index.html',ctx:{viewport:{width:844,height:390},isMobile:true,hasTouch:true},lite:null,init:pf==null?`localStorage.removeItem('za_perf')`:`localStorage.setItem('za_perf','${pf}')`});
  const ini=await p.evaluate(()=>({lite:document.body.classList.contains('lite'),pf:localStorage.getItem('za_perf')}));
  if(cpu){const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu})}
  await Z(p);await p.waitForTimeout(5000);
  R[nome]={abertura:ini,depois_da_zona:await p.evaluate(()=>({lite:document.body.classList.contains('lite'),pf:localStorage.getItem('za_perf'),zonas:Object.keys(ZFX.at)})),erros:er.slice(0,3)};await c.close()}
 /* segundo plano: voz e vídeo */
 {const {c,p,er}=await abre(b,{arq:'index.html',ctx:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}});await p.mouse.click(5,5);
  const r=await p.evaluate(async()=>{const vsrc=Object.values(IMG).find(v=>typeof v=="string"&&/\.mp4$|_blob/.test(v)&&v.includes('_blob'));const v=document.createElement('video');v.src=(typeof SUBV!="undefined"&&SUBV.pt)?vdub(SUBV.pt):vsrc;v.muted=true;v.playsInline=true;v.loop=true;document.body.append(v);try{await v.play()}catch(e){}
   await new Promise(z=>setTimeout(z,800));const antes=!v.paused;Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));await new Promise(z=>setTimeout(z,300));const esc=v.paused;
   delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));await new Promise(z=>setTimeout(z,600));const volta=!v.paused;v.remove();return{tocando_antes:antes,parou_escondido:esc,voltou:volta}});
  const css=await p.evaluate(()=>{const h=getComputedStyle(document.documentElement),bd=getComputedStyle(document.body);return{overscroll:h.overscrollBehaviorY+"/"+bd.overscrollBehaviorY,touchAction:h.touchAction,imgCallout:getComputedStyle(document.querySelector('img')||document.body).webkitTouchCallout}});
  R.segundo_plano={...r,css,erros:er.slice(0,3)};await c.close()}
 console.log(JSON.stringify(R,null,1));await b.close()})();
