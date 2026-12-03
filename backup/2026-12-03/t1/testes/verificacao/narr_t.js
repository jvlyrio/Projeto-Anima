// tela do narrador (apresentação dos times) com bordas dos dois lados: encaixe, sobreposição, rolagem e animação
const {chromium}=require('playwright');const R=require('./rota');
const SHOT='/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/NARR_';
const VPS=[['pc1366',{width:1366,height:768}],['pc1920',{width:1920,height:1080}],['pc1280',{width:1280,height:720}],['cel390',{width:390,height:844}],['cel360',{width:360,height:740}],['deit844',{width:844,height:390}],['deit740',{width:740,height:360}]];
(async()=>{const b=await chromium.launch();let falhas=0,n=0;const reg=(id,t,ok,i)=>{n++;if(!ok)falhas++;console.log((ok?'OK    ':'FALHOU')+' '+id+' '+t+(ok?'':'  -> '+JSON.stringify(i).slice(0,500)))};
 const abre=async(vp,rm)=>{const c=await b.newContext({viewport:vp,reducedMotion:rm||'no-preference'});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
  await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));if(!localStorage.getItem('za_termos'))localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
  const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+process.argv[2]);await p.waitForTimeout(3000);return {c,p,er}};
 const intro=(p,lados)=>p.evaluate(async(L)=>{BQ=[];['bnr','nws','nkm'].forEach(i=>document.getElementById(i)?.remove());document.getElementById('vsi')?.remove();
  if(L){const o=t1BoLado;window.__t1o=window.__t1o||o;t1BoLado=s=>L[s]}else if(window.__t1o)t1BoLado=window.__t1o;
  G.bot=1;G.online=0;G.tm=[['none','nar','sas','sak'],['none','gu','tu','kf']];G.cur=0;newGame();G.scr='p';playIntro(()=>{});await new Promise(r=>setTimeout(r,2600));
  document.querySelectorAll('#vsi .vcd').forEach(c=>c.classList.add('in'));document.querySelectorAll('#vsi .vhalf,#vsi .vsb').forEach(c=>c.classList.add('on'));if(window.IN&&IN.tm)IN.tm.forEach(clearTimeout);await new Promise(r=>setTimeout(r,900));
  const im=[...document.querySelectorAll('#vsi img')];await Promise.all(im.map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));
  const R=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}};
  const cruza=(a,b,f)=>Math.min(a.r,b.r)-Math.max(a.x,b.x)>(f||0.5)&&Math.min(a.b,b.b)-Math.max(a.y,b.y)>(f||0.5);
  const cards=[...document.querySelectorAll('#vsi .vcd')].map(c=>({c,bo:c.querySelector('.t1bo'),vim:c.querySelector('.vim'),nm:c.querySelector(':scope>b'),sl:c.querySelector('.mxsl')}));
  const bos=cards.filter(x=>x.bo).map(x=>R(x.bo));
  const quebradas=im.filter(i=>!(i.naturalWidth>0)).map(i=>i.getAttribute('src').slice(0,40));
  let encostam=[];for(let i=0;i<bos.length;i++)for(let j=i+1;j<bos.length;j++)if(cruza(bos[i],bos[j]))encostam.push([i,j]);
  const vs=R(document.querySelector('#vsi .vsb'));const vsCobre=bos.filter(x=>cruza(x,vs)).length;
  const nomes=cards.map(x=>{const r=R(x.nm);const top=document.elementFromPoint(r.x+r.w/2,r.y+r.h/2);return{t:x.nm.textContent,visivel:r.w>0&&r.y>=0&&r.b<=innerHeight+1,coberto:bos.some(bb=>cruza(bb,r,1)),topo:!!top&&x.nm.contains(top)}});
  const hds=[...document.querySelectorAll('#vsi .vhd')].map(h=>{const r=R(h);return{t:h.textContent,coberto:bos.some(bb=>cruza(bb,r,1)),visivel:r.y>=0}});
  const selos=cards.filter(x=>x.sl).map(x=>{const r=R(x.sl);const top=document.elementFromPoint(r.x+r.w/2,r.y+r.h/2);return{topo:!!top&&x.sl.contains(top),z:getComputedStyle(x.sl).zIndex}});
  const enc=cards.filter(x=>x.bo).map(x=>{const a=R(x.bo),v=R(x.vim);return Math.abs((v.x+v.w/2)-(a.x+a.w/2))<2&&v.y>a.y&&v.b<a.b&&v.x>a.x&&v.r<a.r});
  const se=document.scrollingElement,vsi=document.getElementById('vsi');
  const cs=getComputedStyle(vsi),vr=vsi.getBoundingClientRect();const rola={cobre:cs.position==='fixed'&&vr.left<=0&&vr.top<=0&&vr.right>=innerWidth-1&&vr.bottom>=innerHeight-1&&cs.overflow==='hidden',vsi:[vsi.scrollWidth-vsi.clientWidth,vsi.scrollHeight-vsi.clientHeight],fora:cards.filter(x=>{const r=R(x.bo||x.vim);return r.x<-1||r.r>innerWidth+1||r.y<-1||r.b>innerHeight+1}).length};
  const anim=[...document.querySelectorAll('#vsi .t1bobr,#vsi .t1bor')].map(e=>getComputedStyle(e).animationName);
  return{n:cards.length,com:bos.length,quebradas,encostam,vsCobre,nomes,hds,selos,enc,rola,anim,lado1:cards.slice(3).map(x=>!!x.bo)}},lados);
 for(const [nm,vp] of VPS){const {c,p,er}=await abre(vp);
  const I=await intro(p,process.argv[3]==='base'?['','']:['tp_t1rk_7','tp_t1rk_7']);if(process.argv[3])console.log(nm,JSON.stringify({rola:I.rola,lite:await p.evaluate(()=>document.body.className+'|'+matchMedia('(prefers-reduced-motion: reduce)').matches),nm:I.nomes.map(x=>x.visivel?1:0).join(''),hd:I.hds.map(x=>x.coberto?1:0).join('')}));await p.screenshot({path:SHOT+nm+'.png'});
  reg(nm+'.1','6 cartas com borda (3 de cada lado), nenhuma imagem quebrada, carta no centro da borda',I.n===6&&I.com===6&&!I.quebradas.length&&I.enc.every(Boolean),{n:I.n,com:I.com,q:I.quebradas,enc:I.enc});
  reg(nm+'.2','bordas vizinhas não se encostam e não cobrem o VS',!I.encostam.length&&I.vsCobre===0,{e:I.encostam,vs:I.vsCobre});
  reg(nm+'.3','nome de cada personagem visível e sem borda por cima; cabeçalho do lado livre',I.nomes.every(x=>x.visivel&&!x.coberto&&x.topo)&&I.hds.every(x=>!x.coberto&&x.visivel),{nomes:I.nomes.filter(x=>!(x.visivel&&!x.coberto&&x.topo)),hds:I.hds});
  reg(nm+'.4','selo de Maestria por cima da borda',I.selos.length===3&&I.selos.every(x=>x.topo),I.selos);
  reg(nm+'.5','apresentação cobre a tela inteira, sem rolagem, tudo cabe (nada cortado)',I.rola.cobre&&I.rola.vsi.every(v=>v<=1)&&I.rola.fora===0,I.rola);
  if(nm==='pc1366'||nm==='cel390'){
   await p.evaluate(()=>document.body.classList.remove('lite'));const I=await intro(p,['tp_t1rk_7','tp_t1rk_7']);
   const A=await p.evaluate(()=>[1,2,3,4,5,6,7].map(e=>{const a=t1BoArte('tp_t1rk_'+e);return a?(a.br?'b':'-')+(a.ra?'r':'-'):'x'}));
   reg(nm+'.6','arte por etapa: base em todas, brilho da 3 à 7, raios na 6 e na 7',A.join(',')==='--,--,b-,b-,b-,br,br',A);
   reg(nm+'.7','etapa 7 animada (brilho e 3 raios)',I.anim.filter(x=>x==='t1br').length===6&&I.anim.filter(x=>/t1r[abc]/.test(x)).length===18,I.anim.slice(0,6));
   const I4=await intro(p,['tp_t1rk_4','tp_t1rk_2']);reg(nm+'.8','etapa 4: só o brilho anima; etapa 2: nada anima',I4.anim.length===3&&I4.anim.every(x=>x==='t1br'),I4.anim);
   const Ip=await intro(p,['pve:t1_espelho','pve:t1_torre']);reg(nm+'.9','bordas dos Desafios (Espelho e Torre): paradas, sem brilho nem raio, sem quebrar',Ip.com===6&&!Ip.anim.length&&!Ip.quebradas.length&&!Ip.encostam.length,Ip);
   await p.evaluate(()=>document.body.classList.add('lite'));const Il=await intro(p,['tp_t1rk_7','tp_t1rk_6']);
   reg(nm+'.10','modo leve: tudo parado',Il.anim.length>0&&Il.anim.every(x=>x==='none'),Il.anim.slice(0,4));await p.evaluate(()=>document.body.classList.remove('lite'));
   const Ib=await intro(p,null);reg(nm+'.11','contra o bot de verdade (sem rank): lado do bot sem borda, isto é, a padrão',Ib.lado1.every(x=>!x),Ib.lado1);
   const c2=await abre(vp,'reduce');await c2.p.evaluate(()=>document.body.classList.remove('lite'));const Ir=await intro(c2.p,['tp_t1rk_7','tp_t1rk_7']);reg(nm+'.12','prefers-reduced-motion: tudo parado',Ir.anim.length===24&&Ir.anim.every(x=>x==='none'),Ir.anim.slice(0,4));await c2.c.close()}
  reg(nm+'.Z','sem erro de página',!er.length,er);await c.close()}
 console.log(`\n${n-falhas}/${n} passaram`);await b.close()})()
