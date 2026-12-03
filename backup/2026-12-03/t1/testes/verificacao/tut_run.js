/* Aprender jogando: segue o guia clicando no que ele destaca; anota cada passo e se a habilidade pedida ficou na fila */
const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const FILE=process.argv[2],SHOT=process.argv[3]||'/tmp/tut';const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:760}});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
 await p.evaluate(()=>tutPlay());
 for(let i=0;i<80;i++){await p.waitForTimeout(500);if(await p.$('#coach'))break}
 let last="",n=0;
 for(let i=0;i<60;i++){await p.waitForTimeout(700);
  const st=await p.evaluate(()=>{const T=G.tutd||{};const co=document.getElementById('coach');return{si:T.si,txt:co?co.innerText.replace(/\s+/g,' ').slice(0,140):null,btn:!!(co&&[...co.querySelectorAll('button')].some(b=>!/Sair/.test(b.textContent))),t:G.t,cur:G.cur,ki:G.ki[0],q:(G.q||[]).filter(a=>a.u&&a.u.s==0).map(a=>a.u.c+":"+a.i),sel:G.sel?G.sel.u.c+":"+G.sel.i:null,qord:!!document.getElementById('qord')}});
  if(st.txt!==last){n++;console.log(JSON.stringify(st));await p.screenshot({path:SHOT+'_'+String(n).padStart(2,'0')+'.png'});last=st.txt}
  if(st.t>1&&st.cur==0)break;
  if(await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()=='Fechar'&&x.offsetParent);if(b){b.click();return 1}return 0}))continue;
  if(st.qord){await p.evaluate(()=>{const b=[...document.querySelectorAll('#qord button')].find(x=>/OK/i.test(x.textContent));if(b)b.click()});continue}
  if(st.btn){await p.evaluate(()=>{const b=[...document.querySelectorAll('#coach button')].find(b=>!/Sair/.test(b.textContent));if(b)b.click()});continue}
  const box=await p.evaluate(()=>{const s=document.getElementById('cspot');if(!s)return null;const r=s.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}});
  if(box){/* alvo: varios lutadores juntos -> clica no primeiro */const t=await p.evaluate(()=>{const L=[...document.querySelectorAll('#b .u.tg')];const e=L[0];if(!e)return null;const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}});
   if(t&&st.sel)await p.mouse.click(t.x,t.y);else await p.mouse.click(box.x,box.y)}}
 console.log('erros',er);await b.close()})()
