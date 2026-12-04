/* utilidades dos testes do balão e dos diálogos */
const {chromium}=require('playwright');const R=require('./rota2');
const INST=()=>{window.__E=[];const T=()=>performance.now();
 const v0=window.vox;/* substituído depois do carregamento */
 window.__inst=()=>{const vx=vox;window.vox=function(src){const h=vx(src);const k=src===AU.start?"start":(String(src).match(/_blob\/(\w{6})/)||[])[1]||"outro";const rec={ev:"vox",k,t:T(),h};__E.push(rec);
   if(h){const iv=setInterval(()=>{if(h.ended||h.paused){clearInterval(iv);__E.push({ev:"voxfim",k,t:T(),pausado:!!h.paused&&!h.ended||h.paused})}},20)}return h};
  new MutationObserver(ms=>{ms.forEach(m=>{m.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains("fbal")){const tx=[...n.querySelectorAll(".fbalTx i")].map(i=>i.textContent).join("");
    requestAnimationFrame(()=>{const r=n.getBoundingClientRect();let best=null;document.querySelectorAll("#b .fw[data-bu]").forEach(f=>{const q=f.getBoundingClientRect(),cx=q.left+q.width/2,d=Math.abs((r.left+r.width/2)-cx)*0+Math.abs(Math.max(r.left,Math.min(r.right,cx))-cx)+(n.classList.contains("fbalBaixo")?Math.abs(r.top-q.bottom):Math.abs(r.bottom-q.top));if(!best||d<best.d)best={d,bu:+f.dataset.bu}});
     const rb=n.querySelector(".fbalRb").getBoundingClientRect();
     __E.push({ev:"bal",t:T(),tx,cls:n.className,bu:best&&best.bu,d:best&&Math.round(best.d),r:[r.left,r.top,r.right,r.bottom].map(Math.round),rb:[rb.left+rb.width/2,rb.top,rb.bottom].map(Math.round),vw:innerWidth,vh:innerHeight})})}});
   m.removedNodes.forEach(n=>{if(n.classList&&n.classList.contains("fbal"))__E.push({ev:"balsai",t:T(),tx:[...n.querySelectorAll(".fbalTx i")].map(i=>i.textContent).join("").slice(0,20)})})})}).observe(document.body,{childList:true,subtree:true})}};
async function abre(b,opt){opt=opt||{};const c=await b.newContext(Object.assign({viewport:{width:1366,height:768}},opt.ctx||{}));await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(o=>{['za_nick_ok','za_tut_ok','za_rot','za_cfg1','za_nwoff','za_skipvid'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}));
  if(o.dub)localStorage.setItem('za_dub',o.dub);if(o.vol)localStorage.setItem('za_vol',JSON.stringify(o.vol)),localStorage.setItem('za_vol2','1')},opt);
 await c.addInitScript(INST);if(opt.lite)await c.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>document.body.classList.add('lite'))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push('pageerror '+String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error')er.push('console '+m.text().slice(0,200))});
 await p.goto(opt.url||('file://'+opt.file));await p.waitForTimeout(4500);
 await p.evaluate(()=>{for(let i=0;i<3;i++){const b=[...document.querySelectorAll('button')].find(x=>/^(Fechar|Agora não|Entendi)$/.test(x.textContent.trim()));if(b)b.click()}document.querySelectorAll('#pann,.avov').forEach(e=>e.remove());__inst()});
 return {c,p,er}}
async function partida(p,tm,ms){await p.evaluate(tm=>{__E.length=0;G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=1;window.__t0=performance.now();render()},tm);
 await p.waitForTimeout(ms||30000);return p.evaluate(()=>__E.map(e=>Object.assign({},e,{h:undefined,t:Math.round(e.t-__t0)})))}
const ok=(n,c,i)=>console.log((c?"OK    ":"FALHOU")+" "+n+(i!=null?"  -> "+i:""));
module.exports={chromium,abre,partida,ok};
