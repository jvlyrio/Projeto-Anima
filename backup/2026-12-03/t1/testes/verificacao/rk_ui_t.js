const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:768}});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2600);
 const N=await p.evaluate(()=>pvRkBots());console.log('bots',N.length,'únicos',new Set(N).size,N.join(', '));
 await p.evaluate(()=>{document.querySelectorAll('#pann,.avov').forEach(e=>e.remove());const now=Date.now();
  pvRpc=async()=>({ok:true,modo:"espelho",chave:"2026-12-03",total:17,lista:[...Array(15).keys()].map(i=>({pos:i+1,nick:null,bot:i,at:new Date(now-(15-i)*3600e3).toISOString(),eu:false})).concat([{pos:16,nick:"Lyrio",bot:null,at:new Date(now-60e3).toISOString(),eu:true},{pos:17,nick:"Outro",bot:null,at:new Date(now).toISOString(),eu:false}])});pvRank("espelho")});
 await p.waitForTimeout(800);await p.screenshot({path:process.argv[3]});console.log('erros',er);await b.close()})()
