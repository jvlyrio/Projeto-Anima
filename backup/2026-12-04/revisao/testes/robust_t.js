/* ETAPA 1 item 13: armazenamento cheio, recarregar no meio da partida, duas abas, relógio errado, sem rede */
const {chromium,abre,agrupa}=require('./aud_lib');
const joga=async(p,n)=>p.evaluate(async n=>{if(G.win!=null||G.scr!="p"){G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0,fd:"x"});G.tm=[["none","gu","sak","nar"],["none","a17","ar","tr"]];newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0;render()}
 for(let i=0;i<n&&G.win==null;i++){const l=G.cur;G.q=[];G.sel=null;const b0=G.bp;G.bp=1;try{greedy(l)}finally{G.bp=b0}RFZ=0;G.g2v=0;G.scr="p";endTurn();RFZ=0;G.g2v=0;document.querySelectorAll('#g2v').forEach(e=>e.remove());await new Promise(z=>setTimeout(z,50))}return{t:G.t,win:G.win,scr:G.scr}},n);
(async()=>{const b=await chromium.launch();const R={};
 /* 1) armazenamento cheio */
 {const {c,p,er,sw}=await abre(b,{lite:1});const cheio=await p.evaluate(()=>{let n=0;try{const s="x".repeat(1<<16);for(;n<2000;n++)localStorage.setItem("enche"+n,s)}catch(e){}return n});
  const r=await joga(p,400);await p.waitForTimeout(1500);await p.evaluate(()=>{try{showMenu()}catch(e){window.__em=String(e)}});await p.waitForTimeout(800);
  R.armazenamento_cheio={blocos_64k:cheio,fim:r,erros:er.slice(),engolidos:agrupa(await sw()).map(([k,v])=>v.n+" "+k).slice(0,12),menu:await p.evaluate(()=>G.scr)};await c.close()}
 /* 2) recarregar no meio da partida contra o bot */
 {const {c,p,er}=await abre(b,{lite:1});await joga(p,4);const t0=await p.evaluate(()=>({t:G.t,hp:G.u.map(u=>u.hp)}));await p.reload();await p.waitForTimeout(5000);
  const dep=await p.evaluate(()=>({scr:G.scr,t:G.t,hp:G.u?G.u.map(u=>u.hp):null,texto:document.body.innerText.slice(0,200)}));R.recarregar={antes:t0,depois:dep,erros:er.slice()};await c.close()}
 /* 3) duas abas */
 {const {c,p,er}=await abre(b,{lite:1});const p2=await c.newPage();const er2=[];p2.on('pageerror',e=>er2.push(String(e)));await p2.goto('http://127.0.0.1:8790/dbg.html');await p2.waitForTimeout(5000);
  const a1=await p.evaluate(()=>document.body.innerText.match(/Jogar aqui|outra aba|aberto em outra/i)?.[0]||null),a2=await p2.evaluate(()=>document.body.innerText.match(/Jogar aqui|outra aba|aberto em outra/i)?.[0]||null);
  R.duas_abas={aba1:a1,aba2:a2,erros:er.concat(er2)};await c.close()}
 /* 4) relógio adiantado 400 dias e atrasado 400 dias */
 for(const d of [400,-400]){const {c,p,er,sw}=await abre(b,{lite:1,init:`(()=>{const D=Date,o=${d}*864e5;class F extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}};globalThis.Date=F})()`});
  await p.evaluate(()=>{showMenu();showMiss();showPerfil();MSUB='dsf';showMenu()});await p.waitForTimeout(800);const r=await joga(p,300);
  R["relogio_"+d]={fim:r,erros:er.slice(),engolidos:agrupa(await sw()).map(([k,v])=>v.n+" "+k).filter(x=>!/play\(\)/.test(x)).slice(0,10)};await c.close()}
 /* 5) sem rede no meio */
 {const {c,p,er,sw}=await abre(b,{lite:1});await c.setOffline(true);await p.evaluate(()=>{showLobby();showOnline()});await p.waitForTimeout(1500);const r=await joga(p,300);await p.evaluate(()=>showMenu());await p.waitForTimeout(800);
  R.sem_rede={fim:r,erros:er.slice(),engolidos:agrupa(await sw()).map(([k,v])=>v.n+" "+k).filter(x=>!/play\(\)/.test(x)).slice(0,10)};await c.close()}
 console.log(JSON.stringify(R,null,1));await b.close()})();
