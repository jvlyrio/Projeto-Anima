const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const b=await chromium.launch();const out=[];
 for(const [nm,vp] of [['pc',{width:1366,height:768}],['cel',{width:844,height:390}]]){
 const c=await b.newContext({viewport:vp});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,150)));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(3000);const ev=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
 await ev(()=>{try{BQ=[];['bnr','nws','nkm'].forEach(i=>document.getElementById(i)?.remove())}catch(e){}MSUB='off';MSEL=0;showMenu()});await W(800);
 const off=await ev(()=>[...document.querySelectorAll('.mmit img')].map(i=>i.getAttribute('src')).filter(s=>/_blob/.test(s)));
 await p.screenshot({path:'/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/IC_'+nm+'_off.png'});
 await ev(()=>[...document.querySelectorAll('.mmit')].find(x=>/Desafios/.test(x.textContent)).click());await W(1200);
 const sub=await ev(()=>[...document.querySelectorAll('.mmit img')].map(i=>i.getAttribute('src')));
 await p.screenshot({path:'/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/IC_'+nm+'_desafios.png'});
 await ev(()=>showDesafios('torre'));await W(1200);await p.screenshot({path:'/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/IC_'+nm+'_torre.png'});
 const que=await ev(()=>{const r={};Object.keys(IMG).filter(k=>/^ui_pv[ep]_/.test(k)).forEach(k=>r[k]=IMG[k]);return r});
 const quebra=await ev(async(L)=>{const res=[];for(const [k,u] of Object.entries(L)){await new Promise(r=>{const i=new Image();i.onload=()=>{if(i.naturalWidth!==138)res.push(k+':'+i.naturalWidth);r()};i.onerror=()=>{res.push(k+':erro');r()};i.src=u})}return res},que);
 out.push(nm+' offline '+off.length+' blobs; submenu '+JSON.stringify(sub.map(s=>s.slice(7,15)))+'; chaves '+Object.keys(que).length+'; quebradas '+JSON.stringify(quebra)+'; erros '+JSON.stringify(er));
 await c.close()}
 console.log(out.join('\n'));await b.close()})();
