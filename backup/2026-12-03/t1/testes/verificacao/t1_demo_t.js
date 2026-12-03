// demonstração da Temporada 1 no arquivo do link de teste (sem conta, sem servidor)
const {chromium}=require('playwright');const R=require('./rota');
const SHOT='/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/DEMO_T1_';
(async()=>{const b=await chromium.launch();let falhas=0,n=0;const reg=(id,t,ok,i)=>{n++;if(!ok)falhas++;console.log((ok?'OK    ':'FALHOU')+' '+id+' '+t+(ok?'':'  -> '+JSON.stringify(i).slice(0,400)))};
 for(const [nm,vp] of [['pc',{width:1366,height:768}],['cel',{width:844,height:390}]]){
 const c=await b.newContext({viewport:vp});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));if(!localStorage.getItem('za_termos'))localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
 const p=await c.newPage();const rede=[];p.on('request',r=>{const u=r.url();if(!/^(file:|data:|blob:)/.test(u)&&!/\/_blob\//.test(u))rede.push(r.method()+' '+u.slice(0,90))});const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(3000);
 const W=ms=>p.waitForTimeout(ms);const ev=(f,a)=>p.evaluate(f,a);
 await ev(()=>{try{BQ=[];['bnr','nws','nkm'].forEach(i=>document.getElementById(i)?.remove())}catch(e){}showMenu()});await W(1500);
 reg(nm+'.0','o arquivo do link de teste carrega a demonstração',await ev(()=>!!T1.demo));
 await ev(()=>{document.getElementById('surc')?.remove();PFED=null;PFTAB='mo';showPerfil(null,{ed:1})});await W(1500);
 const it=()=>ev(()=>[...document.querySelectorAll('.pfgr.t-mo .t1it')].map(e=>({n:e.querySelector('b').textContent.replace('🔒',''),lk:e.classList.contains('lk'),sub:(e.querySelector('.t1sub')||{}).textContent||'',pg:(e.querySelector('.t1pg small')||{}).textContent||''})));
 let L=await it();
 reg(nm+'.1','painel da demonstração e a etapa 1 com as 8 bloqueadas',await ev(()=>!!document.querySelector('.t1demo'))&&L[0].sub==='Etapa 1 de 7 · Aprendiz'&&L.slice(1).every(x=>x.lk&&x.pg),L);
 await p.screenshot({path:SHOT+nm+'_painel.png'});
 const clica=async t=>{await ev(t=>[...document.querySelectorAll('.t1demo button')].find(x=>x.textContent===t).click(),t);await W(2200)};
 await clica('Desafiante');let a=await ev(()=>{const o=document.querySelector('#surc .t1ok');return o&&o.querySelector('.surt').textContent});
 reg(nm+'.2','simular Desafiante: aviso de etapa',a==='A sua moldura e a sua borda subiram: Desafiante',a);await p.screenshot({path:SHOT+nm+'_aviso.png'});
 await ev(()=>[...document.querySelectorAll('#surc button')].find(x=>x.textContent==='Equipar moldura').click());await W(1200);
 reg(nm+'.3','Equipar na demonstração mostra a moldura na prévia do Personalizar',await ev(()=>G.scr==='pf'&&PFED&&PFED.mo==='tp_t1rk_3'));
 await clica('Desafiante');reg(nm+'.4','o mesmo aviso não volta',!(await ev(()=>!!document.querySelector('#surc .t1ok'))));
 await ev(()=>document.getElementById('surc')?.remove());await clica('Discípulo');a=await ev(()=>{const o=document.querySelector('#surc .t1ok');return o&&o.querySelector('.surt').textContent});
 reg(nm+'.4b','simular queda para Discípulo: aviso de queda',a==='A sua moldura e a sua borda voltaram para Discípulo',a);
 await ev(()=>document.getElementById('surc')?.remove());await clica('Desafiante');await ev(()=>document.getElementById('surc')?.remove());
 for(let i=0;i<5;i++){await ev(()=>document.getElementById('surc')?.remove());await clica('Torre +5')}
 a=await ev(()=>{const o=document.querySelector('#surc .t1ok');return o&&o.querySelector('.surt').textContent});
 reg(nm+'.5','Torre chega a 25: aviso de moldura liberada',a==='Moldura e borda liberadas: Torre',a);
 await ev(()=>document.getElementById('surc')?.remove());await ev(()=>[...document.querySelectorAll('.pfbt')].find(x=>x.textContent==='Salvar').click());await W(800);
 reg(nm+'.6','Salvar na demonstração não grava a moldura da Temporada 1 no perfil',await ev(()=>!/t1/.test(pfLer().mo)));
 // borda na demonstração: aba Borda, salvar (só neste aparelho), apresentação de uma partida offline
 await ev(()=>{document.getElementById('surc')?.remove();PFED=null;PFTAB='bo';showPerfil(null,{ed:1})});await W(1200);
 reg(nm+'.6b','aba Borda na demonstração: painel e a borda da etapa 3',await ev(()=>!!document.querySelector('.t1demo')&&!!document.querySelector('.pfgr.t-bo .t1com .t1bob')));
 await ev(()=>{[...document.querySelectorAll('.pfgr.t-bo .pfit')].find(e=>/Ranqueada/.test(e.textContent)).click()});await W(300);
 await ev(()=>[...document.querySelectorAll('.pfbt')].find(x=>x.textContent==='Salvar').click());await W(800);
 const bo=await ev(()=>({meu:t1BoMeu(),mini:pfMini().bo,pac:pfPacote().bo,guardado:JSON.parse(localStorage.getItem('za_perfil')||'{}').bo||''}));
 reg(nm+'.6c','borda equipada só neste aparelho (não vai no perfil publicado)',bo.meu==='tp_t1rk_3'&&bo.mini===''&&bo.pac===''&&bo.guardado==='',bo);
 const I=await ev(async()=>{G.pve=null;G.bot=1;G.online=0;G.ann=0;G.intro=0;G.mode='d';G.tutp=0;G.sim=0;G.fd='konoha';G.tm=[['none','nar','sas','sak'],['none','gu','tu','kf']];G.cur=0;newGame();G.scr='p';playIntro(()=>{});await new Promise(r=>setTimeout(r,1500));document.querySelectorAll('#vsi .vcd').forEach(c=>c.classList.add('in'));
  return [0,1].map(s=>[...document.querySelectorAll('#vsi .vhalf.t'+s+' .vcd')].filter(c=>c.querySelector('.t1com')).length)});
 await W(500);await p.screenshot({path:SHOT+nm+'_apresentacao.png'});
 reg(nm+'.6d','apresentação offline: a borda nos 3 personagens do jogador, bot sem',I[0]===3&&I[1]===0,I);
 await ev(()=>{try{inEnd()}catch(e){}document.getElementById('vsi')?.remove();G.scr='m';showMenu()});await W(500);
 await ev(()=>{PFED=null;PFTAB='mo';showPerfil(null,{ed:1})});await W(800);await clica('Encerrar a Temporada 1');L=await it();
 reg(nm+'.7','encerrar: etapa 3 fica, Torre fica, as outras dizem que acabou',L[0].sub==='Etapa 3 de 7 · Desafiante · permanente'&&!L[1].lk&&L.slice(2).every(x=>x.lk&&!x.pg),L);
 await clica('Recomeçar do zero');
 reg(nm+'.9','demonstração não manda nada para servidor nenhum',rede.length===0,rede.slice(0,5));
 reg(nm+'.8','sem erro de página',!er.length,er);await c.close()}
 await b.close();console.log('\n'+(n-falhas)+'/'+n+' passaram')})();
