const {chromium}=require('playwright');const R=require('./rota2');
(async()=>{const b=await chromium.launch();
 for(const [nome,vp] of [["pc",{width:1366,height:768}],["cel",{width:844,height:390}]]){const c=await b.newContext({viewport:vp,deviceScaleFactor:2,isMobile:nome=="cel",hasTouch:nome=="cel"});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_tut_ok','za_rot','za_cfg1','za_nwoff','za_skipvid'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
 const p=await c.newPage();await p.goto('file://'+process.argv[2]);await p.waitForTimeout(4500);
 await p.evaluate(async()=>{for(let i=0;i<3;i++){const b=[...document.querySelectorAll('button')].find(x=>/^(Fechar|Agora não|Entendi)$/.test(x.textContent.trim()));if(b)b.click()}document.querySelectorAll('#pann,.avov,#g2v').forEach(e=>e.remove());
  G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0});G.tm=[["gd","gi","kf","sak"],["gu","a17","ar","tr"]];newGame();G.scr="p";G.intro=0;G.annB=0;await new Promise(z=>setTimeout(z,3000));document.querySelectorAll('#pann,#g2v').forEach(e=>e.remove());G.g2v=0;G.cur=0;G.zk=[9,9];G.ki=[9,9];render()});
 await p.waitForTimeout(600);
 const bx=await p.evaluate(()=>{const a=[...document.querySelectorAll('#b .sk')].slice(0,2).map(e=>e.getBoundingClientRect());return{x:Math.min(...a.map(r=>r.left)),y:Math.min(...a.map(r=>r.top)),r:Math.max(...a.map(r=>r.right)),b:Math.max(...a.map(r=>r.bottom))}});
 await p.screenshot({path:'/tmp/zv_'+nome+'.png',clip:{x:Math.max(0,bx.x-90),y:Math.max(0,bx.y-10),width:Math.min(vp.width-Math.max(0,bx.x-90),bx.r-bx.x+110),height:bx.b-bx.y+20}});await c.close()}
 await b.close()})();
