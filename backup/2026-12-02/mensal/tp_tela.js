const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:768}});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+process.argv[2]);await p.waitForTimeout(4000);
 const r=await p.evaluate(async()=>{const out={};
  for(let k=2;k<=7;k++){const id='tp_2026T4_mo'+k;out[k]={src:pfMoSrc(id)===IMG['tpmo_2026T4_'+k],nome:cqNome(id),tom:cqTom(id)}}
  out.velha={src:pfMoSrc('tp_2025T1_mo3')===IMG.pf_mold,tom:cqTom('tp_2025T1_mo3'),nome:cqNome('tp_2025T1_mo3')};
  out.ic=cqNome('tp_2026T4_ic4');
  /* galeria: as 6 no avatar padrão */
  const g=document.createElement('div');g.id='galt';g.style.cssText='position:fixed;inset:0;z-index:99999;background:#1b111f;display:flex;flex-wrap:wrap;gap:20px;padding:30px;align-content:flex-start';
  for(let k=2;k<=7;k++)g.insertAdjacentHTML('beforeend',"<div style='width:180px;color:#fff;font:700 13px system-ui;text-align:center'><div style='width:160px;height:160px;margin:auto'>"+pfAv('','tp_2026T4_mo'+k,'')+"</div>"+cqNome('tp_2026T4_mo'+k)+"</div>");
  document.body.append(g);await new Promise(r=>setTimeout(r,1500));
  out.carregou=[...g.querySelectorAll('img.pfavm')].map(i=>i.complete&&i.naturalWidth>0);return out});
 console.log(JSON.stringify(r,null,0));await p.screenshot({path:'../pw/TP_galeria.png'});
 await p.evaluate(()=>{document.getElementById('galt').remove();CQCOSM=[{id:'tp_2026T4_ic3',tipo:'ic',nome:'Ícone da Temporada 2026-T4 (alta)'},{id:'tp_2026T4_mo5',tipo:'mo',nome:'Moldura da Temporada 2026-T4 (Conquistador)',arte:'tpmo_2026T4_5'},{id:'tp:2026T4',tipo:'ti',nome:'Veterano da Temporada 2026-T4'}];
  try{cqTempMostra([{sea:'2026-T4',nome:'Temporada 2026-T4',faixa:3,visto:false,itens:CQCOSM}])}catch(e){console.log(e.message)}});
 await p.waitForTimeout(1500);await p.screenshot({path:'../pw/TP_fim.png'});console.log('erros',er);await b.close()})();
