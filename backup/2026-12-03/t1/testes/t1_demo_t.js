// demonstração da Temporada 1 no arquivo do link de teste (sem conta, sem servidor)
const {chromium}=require('playwright');const R=require('./rota');
const SHOT='/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/DEMO_T1_';
(async()=>{const b=await chromium.launch();let falhas=0,n=0;const reg=(id,t,ok,i)=>{n++;if(!ok)falhas++;console.log((ok?'OK    ':'FALHOU')+' '+id+' '+t+(ok?'':'  -> '+JSON.stringify(i).slice(0,400)))};
 for(const [nm,vp] of [['pc',{width:1366,height:768}],['cel',{width:844,height:390}]]){
 const c=await b.newContext({viewport:vp});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));if(!localStorage.getItem('za_termos'))localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));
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
 reg(nm+'.2','simular Desafiante: aviso de etapa',a==='A sua moldura evoluiu: Desafiante',a);await p.screenshot({path:SHOT+nm+'_aviso.png'});
 await ev(()=>[...document.querySelectorAll('#surc button')].find(x=>x.textContent==='Equipar').click());await W(1200);
 reg(nm+'.3','Equipar na demonstração mostra a moldura na prévia do Personalizar',await ev(()=>G.scr==='pf'&&PFED&&PFED.mo==='tp_t1rk_3'));
 await clica('Desafiante');reg(nm+'.4','o mesmo aviso não volta',!(await ev(()=>!!document.querySelector('#surc .t1ok'))));
 for(let i=0;i<5;i++){await ev(()=>document.getElementById('surc')?.remove());await clica('Torre +5')}
 a=await ev(()=>{const o=document.querySelector('#surc .t1ok');return o&&o.querySelector('.surt').textContent});
 reg(nm+'.5','Torre chega a 25: aviso de moldura liberada',a==='Moldura liberada: Torre',a);
 await ev(()=>document.getElementById('surc')?.remove());await ev(()=>[...document.querySelectorAll('.pfbt')].find(x=>x.textContent==='Salvar').click());await W(800);
 reg(nm+'.6','Salvar na demonstração não grava a moldura da Temporada 1 no perfil',await ev(()=>!/t1/.test(pfLer().mo)));
 await ev(()=>{PFED=null;PFTAB='mo';showPerfil(null,{ed:1})});await W(800);await clica('Encerrar a Temporada 1');L=await it();
 reg(nm+'.7','encerrar: etapa 3 fica, Torre fica, as outras dizem que acabou',L[0].sub==='Etapa 3 de 7 · Desafiante'&&!L[1].lk&&L.slice(2).every(x=>x.lk&&!x.pg),L);
 await clica('Recomeçar do zero');
 reg(nm+'.8','sem erro de página',!er.length,er);await c.close()}
 await b.close();console.log('\n'+(n-falhas)+'/'+n+' passaram')})();
