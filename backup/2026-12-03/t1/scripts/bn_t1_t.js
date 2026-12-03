const {chromium}=require('playwright');const R=require('./rota');const P='/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/';
(async()=>{const b=await chromium.launch();const out=[];
 for(const [nm,vp] of [['pc',{width:1366,height:768}],['cel',{width:844,height:390}],['celpe',{width:390,height:844}]]){
 const c=await b.newContext({viewport:vp,...(nm!='pc'?{hasTouch:true,isMobile:true}:{})});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(3500);const ev=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
 const fila=await ev(()=>{document.getElementById('nkm')?.remove();BQ=null;MSUB='';return bnBuild().map(x=>x.ty+(x.k?':'+x.k:''))});
 await ev(()=>{document.getElementById('bnr')?.remove();BQ=null;showMenu()});await W(1800);
 let vistos=[];for(let i=0;i<4;i++){const t=await ev(()=>{const o=document.querySelector('#bnr .bnbox');return o?o.className+'|'+((o.querySelector('.ftnm')||{}).textContent||''):null});if(!t)break;vistos.push(t);
  if(/ft/.test(t)){await W(900);await p.screenshot({path:P+'BN_t1_'+nm+'.png'});
   const info=await ev(()=>({cartas:document.querySelectorAll('#bnr .t1bnd .t1com').length,imgs:[...document.querySelectorAll('#bnr .t1bnd img')].filter(i=>!i.naturalWidth).length,ic:[...document.querySelectorAll('#bnr .ftli img')].filter(i=>i.naturalWidth).length,rola:document.querySelector('#bnr .bninf').scrollHeight>document.querySelector('#bnr .bninf').clientHeight}));out.push(nm+' banner '+JSON.stringify(info))}
  await ev(()=>{const x=document.querySelector('#bnr .bnfc');if(x)x.click();else document.getElementById('bnr')?.remove()});await W(1200)}
 out.push(nm+' fila '+JSON.stringify(fila)+' vistos '+JSON.stringify(vistos)+' erros '+JSON.stringify(er));await c.close()}
 console.log(out.join('\n'));await b.close()})();
