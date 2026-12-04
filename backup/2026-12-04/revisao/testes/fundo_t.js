/* som com o jogo em segundo plano: música do menu, voz e vídeo de introdução */
const {abre}=require('./aud_lib');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const {c,p}=await abre(b,{arq:process.argv[2]||'index.html'});
 await p.evaluate(()=>{showMenu()});await p.mouse.click(5,5);await p.waitForTimeout(4000);
 const ant=await p.evaluate(()=>({mus:Object.entries(MUSA).map(([k,a])=>k+":"+(a.paused?"parada":"tocando")+":"+a.volume.toFixed(2)),hidden:document.hidden}));
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(100);const ime=await p.evaluate(()=>Object.entries(MUSA).map(([k,a])=>k+':'+(a.paused?'parada':'tocando')+':'+a.volume.toFixed(2)));
 const h=await p.evaluate(()=>document.hidden);
 const T=[];for(let i=0;i<6;i++){await p.waitForTimeout(1000);T.push(await p.evaluate(()=>Object.values(MUSA).map(a=>a.volume.toFixed(2)).join('/')))}
 const dep=await p.evaluate(()=>({mus:Object.entries(MUSA).map(([k,a])=>k+":"+(a.paused?"parada":"tocando")+":"+a.volume.toFixed(2)),hidden:document.hidden}));
 /* voz tocando quando sai */
 
 const vz=await p.evaluate(()=>{const src=Object.values(typeof VOXD!="undefined"?VOXD:{}).flat().find(x=>typeof x=="string"&&x.includes("/_blob/"));return src||null});
 console.log(JSON.stringify({antes:ant,escondida:h,logo_depois:ime,volume_por_segundo:T,depois_6s:dep,voz_exemplo:vz}));await b.close()})();
