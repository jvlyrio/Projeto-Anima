/* quais arquivos media/b64 a primeira tela pede (até o menu ficar pronto + 1,5 s), em pc e celular */
const {chromium}=require('playwright');const PORT=process.argv[2]||8793;
(async()=>{const b=await chromium.launch();const pedidos=new Set();
 for(const [vp,mob] of [[{width:1366,height:768},0],[{width:390,height:844},1],[{width:844,height:390},1]]){const c=await b.newContext({viewport:vp,isMobile:!!mob,hasTouch:!!mob});
  await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
  const p=await c.newPage();p.on('request',r=>{const m=/media\/b64\/([0-9a-f]+\.\w+)/.exec(r.url());if(m)pedidos.add(m[1])});
  await p.goto('http://127.0.0.1:'+PORT+'/index.html');await p.waitForFunction(()=>typeof G!="undefined"&&G.scr=="m",null,{timeout:60000});await p.waitForTimeout(1500);
  var chaves=await p.evaluate(nomes=>Object.entries(IMG).filter(([k,v])=>typeof v=="string"&&nomes.some(n=>v.endsWith(n))).map(([k])=>k),[...pedidos]);await c.close()}
 console.log(JSON.stringify({arquivos:pedidos.size,chaves}));await b.close()})();
