/* biblioteca da auditoria: abre o jogo (dbg.html registra os catch vazios) com o banco de mentira e a mídia local */
const {chromium}=require('playwright');const R=require('/home/claude/fix/men/rota2');
const BASE='http://127.0.0.1:8790/';
async function abre(b,o){o=o||{};const c=await b.newContext(Object.assign({viewport:{width:1366,height:768}},o.ctx||{}));await R.liga(c);await c.addInitScript({path:'/home/claude/fix/mock3.js'});
 await c.addInitScript(lite=>{['za_nick_ok','za_tut_ok','za_rot','za_cfg1','za_nwoff','za_skipvid'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}));if(lite!=null){localStorage.setItem('za_perf',lite?'1':'0');localStorage.setItem('za_fx',lite?'leve':'completo')}},o.lite==null?null:!!o.lite);
 if(o.init)await c.addInitScript(o.init);
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push('pageerror '+String(e.stack||e).split('\n').slice(0,2).join(' @ ').slice(0,260)));p.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load resource|ERR_/.test(m.text()))er.push('console '+m.text().slice(0,220))});
 await p.goto(BASE+(o.arq||'dbg.html'));await p.waitForTimeout(o.espera||4000);
 await p.evaluate(()=>{for(let i=0;i<3;i++){const b=[...document.querySelectorAll('button')].find(x=>/^(Fechar|Agora não|Entendi|Continuar em pé)$/.test(x.textContent.trim()));if(b)b.click()}document.querySelectorAll('#pann,.avov,#bnr').forEach(e=>e.remove());window.bnShow=function(){}});
 return {c,p,er,sw:()=>p.evaluate(()=>{const l=window.__SWL||[];window.__SWL=[];return l})}}
const MAPA=require('/home/claude/revisao/dbg/catch_mapa.json');
function agrupa(L){const g={};for(const x of L){const k=(x.i>0?(MAPA[x.i]||'?')+'#'+x.i:'promise')+' :: '+x.m;(g[k]=g[k]||{n:0,onde:x.onde,em:x.em}).n++}return Object.entries(g).sort((a,b)=>b[1].n-a[1].n)}
module.exports={chromium,abre,agrupa,BASE};
