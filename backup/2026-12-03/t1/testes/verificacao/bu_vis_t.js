/* Boss rush: como fica o modificador e as melhorias dentro da luta (computador e celular) */
const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const FILE=process.argv[2],SH=process.argv[3];const b=await chromium.launch();
 for(const [nome,vp,mob] of [["pc",{width:1366,height:768},false],["deitado",{width:844,height:390},true]]){
  const c=await b.newContext({viewport:vp,isMobile:mob,hasTouch:mob});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
  await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
  const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
  await p.evaluate(()=>{const L={id:"l:pvteste000001",modo:"boss",rodada:4,tm:[["gd","g2","gu","a17"],["none","eren","lv","mik"]],cur:0,campo:"cell",blv:4,mods:{rd:15},mut:null,car:null,ecos:false,chefe:"Tropa de Exploração",mnome:"+15% de REDUÇÃO DE DANO",up:{for:2,pel:1,esc:1,reg:1,cfr:1}};pvComeca(L)});
  for(let i=0;i<30;i++){await p.waitForTimeout(500);if(await p.evaluate(()=>!document.getElementById('vsi')&&G.cur===0&&document.querySelectorAll('.pvchip').length>0))break;await p.evaluate(()=>{try{if(document.getElementById('vsi'))inEnd()}catch(e){}})}
  await p.waitForTimeout(1500);await p.evaluate(()=>{['bnr','nws','pann'].forEach(i=>document.getElementById(i)?.remove())});
  await p.screenshot({path:SH+'_'+nome+'.png'});
  const box=await p.evaluate(()=>[...document.querySelectorAll('.pvchip')].map(e=>{const r=e.getBoundingClientRect();return e.dataset.pv+":"+e.textContent+" @"+Math.round(r.left)+","+Math.round(r.top)+" "+Math.round(r.width)+"x"+Math.round(r.height)+" vis="+(r.right<=innerWidth&&r.left>=0)}));
  const ch=await p.$('.pvchip[data-pv="1"]');if(ch){const bb=await ch.boundingBox();await p.evaluate(()=>document.getElementById("rotm")?.remove());await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(600);await p.screenshot({path:SH+'_'+nome+'_dica.png'})}
  console.log(nome,JSON.stringify(box),'erros',er);await c.close()}
 await b.close()})()
