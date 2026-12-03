// tempo de abertura no celular (Moto G4 simulado: CPU 4x mais lenta, 4G de 9 Mbit/s e 170 ms), sem cache, antigo x novo
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const res={};
 for(let r=0;r<3;r++)for(const [nm,url] of [['antigo','http://localhost:8766/'],['novo','http://localhost:8765/']]){
  const c=await b.newContext({...devices['Pixel 5'],serviceWorkers:'block'});const p=await c.newPage();const s=await c.newCDPSession(p);
  await s.send('Network.enable');await s.send('Network.setCacheDisabled',{cacheDisabled:true});
  await s.send('Network.emulateNetworkConditions',{offline:false,latency:170,downloadThroughput:9e6/8,uploadThroughput:3e6/8});await s.send('Emulation.setCPUThrottlingRate',{rate:4});
  let bytes=0;p.on('response',async x=>{try{const h=await x.headerValue('content-length');bytes+=+h||0}catch(e){}});
  const t0=Date.now();await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});const dcl=Date.now()-t0;
  await p.waitForFunction(()=>!!document.querySelector('#nkm .zlja,#nkm .zl-google,.mmit'),null,{timeout:120000});const pronto=Date.now()-t0;
  await p.waitForLoadState('load',{timeout:120000}).catch(()=>{});const load=Date.now()-t0;
  (res[nm]=res[nm]||[]).push({dcl,pronto,load,mb:+(bytes/1e6).toFixed(1)});await c.close()}
 for(const k in res){const m=f=>Math.round(res[k].map(x=>x[f]).sort((a,b)=>a-b)[1]);console.log(k,'mediana: DOM',m('dcl'),'ms · tela de entrada',m('pronto'),'ms · load',m('load'),'ms ·',res[k].map(x=>x.mb).join('/'),'MB')}
 await b.close()})()
