// modos que já existiam: abrem e jogam sem erro, comparando o arquivo do site (d999298) com o novo
const {chromium}=require('playwright');const R=require('./rota');
const SHOT='/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/SMK_';
async function roda(b,F,tag,vp){const c=await b.newContext({viewport:vp});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>{const s=String(e);if(!/texImage2D/.test(s))er.push(s.slice(0,160))});await p.goto('file://'+F);await p.waitForTimeout(3500);
 const ev=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);const out={};
 const limpa=()=>ev(()=>{try{BQ=[];['bnr','nws','nkm'].forEach(i=>document.getElementById(i)?.remove())}catch(e){}document.getElementById('surc')?.remove();document.querySelector('.mmopt')?.remove()});
 const rola=()=>ev(()=>{const se=document.scrollingElement,d=document.getElementById('dr');return [se.scrollWidth-innerWidth,se.scrollHeight-innerHeight,d?d.scrollHeight-d.clientHeight:0].map(v=>Math.max(0,v))});
 const auto=()=>ev(async()=>{G.scr='p';let g=0;while(G.win==null&&g<200){g++;const l=G.cur;G.q=[];G.sel=null;const b0=G.bp;G.bp=l==1?2:1;try{greedy(l)}finally{G.bp=b0}RFZ=0;G.g2v=0;G.scr='p';endTurn();RFZ=0;G.g2v=0;await new Promise(z=>setTimeout(z,0))}return [G.win,g]});
 // Draft contra o bot (abre e cabe na tela)
 await limpa();await ev(()=>{MSUB='off';MSEL=0;showMenu()});await W(500);
 await ev(()=>[...document.querySelectorAll('.mmit')].find(x=>/Modo Draft/.test(x.textContent)).click());await W(500);
 await ev(()=>[...document.querySelectorAll('.mmvsb')].find(x=>/Bot/.test(x.textContent)).click());await W(400);
 await ev(()=>{const b=[...document.querySelectorAll('.mmobox button')];(b.find(x=>/Normal|Médio|F[aá]cil/.test(x.textContent))||b[0]).click()});await W(1500);
 const bt=await ev(()=>{const b=[...document.querySelectorAll('.mmobox button')];return b.map(x=>x.textContent.slice(0,20))});if(bt.length){await ev(()=>{const b=[...document.querySelectorAll('.mmobox button')];b[b.length-1].click()});await W(1500)}
 out.draft={scr:await ev(()=>G.scr+'/'+G.mode),rola:await rola()};await p.screenshot({path:SHOT+tag+'_draft.png'});
 // Treino: monta e joga até o fim
 await ev(()=>{try{dClear()}catch(e){}});await limpa();await ev(()=>{MSUB='off';MSEL=0;showMenu()});await W(400);
 await ev(()=>[...document.querySelectorAll('.mmit')].find(x=>/Modo Treino/.test(x.textContent)).click());await W(400);
 await ev(()=>[...document.querySelectorAll('.mmvsb')].find(x=>/2 jogadores/.test(x.textContent)).click());await W(1200);
 out.treino={scr:await ev(()=>G.scr+'/'+G.mode)};
 await ev(()=>{G.bot=0;G.tm=[['none','nar','sas','sak'],['none','gu','tu','kf']];G.cur=0;G.fd='konoha';newGame();G.intro=1});out.treino.fim=await auto();
 // Contra o bot (offline, nível Extremo) com Eren e Mikasa quando existirem
 await ev(()=>{G.bot=1;try{blvSet(3)}catch(e){}G.mode='d';const t=C.mik?['none','eren','mik','sak']:['none','eren','sas','sak'];G.tm=[t,['none','black','gbk','g2']];G.cur=0;G.fd='cell';newGame()});out.bot=await auto();
 // Tutorial
 await ev(()=>{try{document.getElementById('vsi')?.remove();showMenu()}catch(e){}});await W(300);await ev(()=>{try{tutPlay()}catch(e){window.__te=String(e)}});await W(2500);
 out.tut=await ev(()=>({scr:G.scr,mode:G.mode,erro:window.__te||'',tut:!!document.querySelector('[class*=tut]')}));
 // Ficha: ícone ao lado do nome da habilidade
 await ev(()=>{try{document.getElementById('vsi')?.remove();G.scr='m';showFicha('black')}catch(e){window.__fe=String(e)}});await W(1500);
 out.ficha=await ev(()=>{const sk=[...document.querySelectorAll('[class*=sk] img, .chsk img, .fsk img')];return {img:sk.length,erro:window.__fe||''}});
 out.erros=er;await c.close();return out}
(async()=>{const b=await chromium.launch();
 for(const vp of [{width:1366,height:768},{width:1280,height:720}]){const A=await roda(b,process.argv[2],'antigo'+vp.width,vp),N=await roda(b,process.argv[3],'novo'+vp.width,vp);
  console.log(vp.width+'x'+vp.height);console.log(' antigo',JSON.stringify(A));console.log(' novo  ',JSON.stringify(N))}
 await b.close()})()
