const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const b=await chromium.launch();const c=await b.newContext();await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1'].forEach(k=>localStorage.setItem(k,'1'))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2600);
 const r=await p.evaluate(async()=>{const o={};const j=ZAV.mikps;
  localStorage.setItem("za_dub","br");o.br=vdub(j);localStorage.setItem("za_dub","ja");o.ja=vdub(j);
  localStorage.setItem("za_dub","pc");localStorage.setItem("za_dubc",JSON.stringify({mik:"br"}));o.pc_br=vdub(j);localStorage.setItem("za_dubc",JSON.stringify({mik:"ja"}));o.pc_ja=vdub(j);
  o.temBr=dubTemBr("mik");o.ultBr=(localStorage.setItem("za_dub","br"),vdub(ZAV.mikult));
  const v=document.createElement("video");v.muted=true;v.src=vdub(j);document.body.append(v);
  o.carrega=await new Promise(z=>{v.onloadedmetadata=()=>z(Math.round(v.duration*10)/10);v.onerror=()=>z("erro");setTimeout(()=>z("tempo"),8000)});return o});
 console.log(JSON.stringify(r),'erros',er);await b.close()})()
