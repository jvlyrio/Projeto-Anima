/* utilidades dos testes dos efeitos visuais */
const {chromium}=require('playwright');const R=require('./rota2');
const URL='http://127.0.0.1:8790/index.html';
async function abre(b,opt){opt=opt||{};const c=await b.newContext(Object.assign({viewport:{width:1366,height:768}},opt.ctx||{}));await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(lite=>{['za_nick_ok','za_tut_ok','za_rot','za_cfg1','za_nwoff','za_skipvid'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}));localStorage.setItem('za_perf',lite?'1':'0')},!!opt.lite);
 if(opt.lite)await c.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>document.body.classList.add('lite'))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push('pageerror '+String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))er.push('console '+m.text().slice(0,200))});
 await p.goto(URL);await p.waitForTimeout(4500);
 await p.evaluate(()=>{for(let i=0;i<3;i++){const b=[...document.querySelectorAll('button')].find(x=>/^(Fechar|Agora não|Entendi|Continuar em pé)$/.test(x.textContent.trim()));if(b)b.click()}document.querySelectorAll('#pann,.avov').forEach(e=>e.remove());
  /* registra o que entra na fila e o que nasce na camada */
  window.__EV=[];window.__NO=[];const t0=rvxTocar;window.rvxTocar=function(){RVXQ.forEach(e=>__EV.push(Object.assign({},e)));return t0()};
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!=1||!n.parentElement||n.parentElement.id!="rvxCam")return;requestAnimationFrame(()=>{const r=n.getBoundingClientRect();__NO.push({c:n.className,x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:Math.round(r.width),t:performance.now()})})}))).observe(document.body,{childList:true,subtree:true})});
 return {c,p,er}}
/* partida real contra o bot, sem animações de começo */
async function partida(p,tm,extra){await p.evaluate(([tm,ex])=>{G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0,fd:"x"});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();G.cur=0;Object.assign(G,ex||{});
  document.querySelectorAll('#pann,#g2v').forEach(e=>e.remove());G.g2v=0;RFZ=0;render()},[tm,extra||{}]);await p.waitForTimeout(700);await p.evaluate(()=>{document.querySelectorAll('#pann').forEach(e=>e.remove());RVXQ.length=0;__EV.length=0;__NO.length=0})}
const ok=(n,c,i)=>console.log((c?"OK    ":"FALHOU")+" "+n+(i!=null?"  -> "+i:""));
module.exports={chromium,abre,partida,ok,URL};
