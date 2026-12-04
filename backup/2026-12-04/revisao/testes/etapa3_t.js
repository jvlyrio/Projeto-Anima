/* ETAPA 3: (1) imagem que falha na primeira vez: o jogo avisa e tenta de novo; (2) tema dos Equipamentos volta em 177 s */
const {chromium}=require('playwright');const PORT=process.argv[2]||8793;
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const c=await b.newContext({viewport:{width:1366,height:768}});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
 const falhas={};await c.route(/media\/b64\/[0-9a-f]+\.webp(\?r=\d)?$/,r=>{const u=r.request().url().replace(/\?r=\d$/,'');falhas[u]=(falhas[u]||0)+1;if(falhas[u]==1)return r.abort();return r.continue()});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e)));await p.goto('http://127.0.0.1:'+PORT+'/index.html');await p.waitForFunction(()=>typeof G!="undefined"&&G.scr=="m",null,{timeout:60000});
 await p.waitForTimeout(600);const aviso=await p.evaluate(()=>{const d=document.getElementById('midErr');return d?d.textContent:null});await p.waitForTimeout(3500);
 await p.evaluate(()=>document.querySelectorAll('#nkm').forEach(e=>e.remove()));
 const img=await p.evaluate(()=>{const L=[...document.images].filter(i=>/media\//.test(i.getAttribute('src')||''));return{total:L.length,quebradas:L.filter(i=>i.complete&&i.naturalWidth==0).length,refeitas:L.filter(i=>/\?r=\d/.test(i.getAttribute('src'))).length}});
 /* música dos Equipamentos */
 await p.mouse.click(5,5);const m=await p.evaluate(async()=>{G.scr='inv';for(let i=0;i<8;i++){musSync();await new Promise(r=>setTimeout(r,200))}const a=MUSA.equip;if(!a)return{sem:'MUSA.equip'};await new Promise(r=>{if(a.readyState>=1)r();else a.addEventListener('loadedmetadata',r,{once:true});setTimeout(r,4000)});a.currentTime=176.6;await new Promise(r=>setTimeout(r,1400));return{dur:a.duration,agora:+a.currentTime.toFixed(2),tocando:!a.paused}});
 console.log(JSON.stringify({imagens_com_1a_falha:Object.keys(falhas).length,aviso,img,musica_equip:m,erros:er}));await b.close()})();
