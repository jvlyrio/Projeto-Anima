const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:768}});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+process.argv[2]);await p.waitForTimeout(3500);
 const r=await p.evaluate(async()=>{document.getElementById('nkm')?.remove();document.getElementById('bnr')?.remove();const f=FEAT.find(x=>x.k=='t1desafios');bnShow({ty:'ft',k:f.k,f});await new Promise(r=>setTimeout(r,800));
  const bt=document.querySelector('#bnr .bnvm');const t=bt.textContent;bt.click();await new Promise(r=>setTimeout(r,1200));return {t,h:(document.querySelector('.mmhd h1')||{}).textContent,bnr:!!document.getElementById('bnr'),nw:FEAT[0].k}});
 await p.screenshot({path:'/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/BN_ir.png'});console.log(JSON.stringify(r),JSON.stringify(er));await b.close()})();
