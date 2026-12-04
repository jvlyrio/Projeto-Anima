/* som "bossalerta" com o aviso de chefe: sincronia, pular, volume, primeira luta, áudio bloqueado e lutas sem chefe */
const {chromium}=require('playwright');const R=require('./rota');
const FILE=process.argv[2];
const INST=()=>{window.__S=[];const T0=()=>performance.now();
 const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(when,off){const d=this.buffer&&this.buffer.duration;window.__S.push({ev:"start",t:T0(),dur:d,off:off||0,ctxNow:this.context.currentTime,when:when||0});this.__d=d;return st.apply(this,arguments)};
 const sp=AudioBufferSourceNode.prototype.stop;AudioBufferSourceNode.prototype.stop=function(when){window.__S.push({ev:"stop",t:T0(),dur:this.__d,when:when||0,ctxNow:this.context.currentTime});return sp.apply(this,arguments)};
 const lr=AudioParam.prototype.linearRampToValueAtTime;AudioParam.prototype.linearRampToValueAtTime=function(v,at){if(v===0)window.__S.push({ev:"ramp0",t:T0(),at,now:(typeof ACX!=="undefined"&&ACX)?ACX.currentTime:null});return lr.apply(this,arguments)};
 window.__obs=()=>new MutationObserver(()=>{const b=document.getElementById("bba");if(!b)return;const c=b.className;if(c!==window.__lc){window.__lc=c;window.__S.push({ev:"bba:"+(b.hidden?"hidden":c||"-"),t:T0()})}}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:["class","hidden"],childList:true});
 window.__V=[];};
async function pagina(b,autoplay,pre,bloq){const c=await b.newContext({viewport:{width:1366,height:768}});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
 await c.addInitScript(INST);
 if(bloq)await c.addInitScript(()=>{/* imita o bloqueio de autoplay: o contexto nasce suspenso e resume() não destrava */const A=window.AudioContext;window.AudioContext=window.webkitAudioContext=function(o){const x=new A(o);x.suspend();x.resume=()=>new Promise(()=>{});return x};window.AudioContext.prototype=A.prototype;});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push('pageerror '+String(e).slice(0,160)));p.on('console',m=>{if(m.type()==='error'&&!/file:\/\/\/_blob\//.test(m.text()))er.push('console '+m.text().slice(0,160))});
 await p.goto('file://'+FILE);await p.waitForTimeout(pre||2600);
 await p.evaluate(()=>{__obs();const v0=vox;window.vox=function(src){window.__S.push({ev:"vox",t:performance.now()});return v0(src)}});
 return {c,p,er}}
const L5=x=>Object.assign({id:"l:pvteste000005",modo:"torre",rodada:5,tm:[["gd","sak","mik","nar"],["none","gbk","bj","ar"]],cur:0,campo:"cell",blv:2,mods:{hpm:50},mut:null,car:null,ecos:false,chefe:"Chefe do andar 5",mnome:"x",bm:{gbk:["fur"],bj:["esc"],ar:["vam"]}},x||{});
async function intro(p,L,acao){await p.evaluate(L=>{document.querySelectorAll('#pann,.avov').forEach(e=>e.remove());window.__S.length=0;window.__t0=performance.now();pvComeca(L)},L);
 const t0=Date.now();let feito=0;while(Date.now()-t0<30000){await p.waitForTimeout(100);const st=await p.evaluate(()=>({vsi:!!document.getElementById('vsi'),bba:(document.getElementById('bba')||{}).className||null,hid:(document.getElementById('bba')||{}).hidden}));
  if(acao&&!feito&&st.bba&&/p1/.test(st.bba)){feito=1;await acao()} if(!st.vsi)break}
 await p.waitForTimeout(800);return p.evaluate(()=>window.__S.slice())}
const ok=(n,c,i)=>console.log((c?"OK    ":"FALHOU")+" "+n+(i!=null?"  -> "+i:""));
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 /* E) primeira luta logo depois de abrir o jogo (som ainda não decodificado) e A) sincronia */
 {const {c,p,er}=await pagina(b,1,400);const S=await intro(p,L5());
  const a=S.find(x=>x.ev==='bba:p1'),s=S.find(x=>x.ev==='start'&&Math.abs(x.dur-4.81)<.06),p2=S.find(x=>x.ev==='bba:p2'),fimA=S.find(x=>x.ev==='bba:hidden'||/p3/.test(x.ev));
  ok("A/E primeira luta: o som começa junto com o aviso",a&&s&&Math.abs((s.t-a.t))<120,a&&s?("aviso "+(a.t-window_t(S)).toFixed(0)+" ms, som "+(s.t-a.t).toFixed(0)+" ms depois, offset "+s.off.toFixed(3)+" s"):JSON.stringify(S.slice(0,8)));
  ok("A pancada (2,30 s do arquivo) cai no BOSS BATTLE",a&&s&&p2&&Math.abs((s.t-a.t)+(2300-s.off*1000)-(p2.t-a.t))<120,a&&s&&p2?("BOSS BATTLE aos "+(p2.t-a.t).toFixed(0)+" ms; pancada aos "+((s.t-a.t)+2300-s.off*1000).toFixed(0)+" ms"):"");
  ok("A um som por aviso e sem corte no fim natural",S.filter(x=>x.ev==='start'&&Math.abs(x.dur-4.81)<.06).length===1&&!S.some(x=>x.ev==='ramp0'),S.filter(x=>x.ev==='start').map(x=>(x.dur||0).toFixed(2)).join(','));
  const vx=S.filter(x=>x.ev==='vox'),fimT=(S.find(x=>x.ev==='bba:hidden')||{}).t,depois=vx.filter(x=>x.t>(a?a.t:0));
  ok("A narrador do time do chefe só depois do aviso",a&&fimT&&depois.length>0&&depois.every(x=>x.t>=fimT-5),"vozes depois do aviso: "+depois.map(x=>((x.t-a.t)/1000).toFixed(2)+"s").join(", ")+" | aviso some aos "+(fimT&&a?((fimT-a.t)/1000).toFixed(2):"?")+"s");
  ok("A sem erro no console",!er.length,JSON.stringify(er));await c.close()}
 /* B) pular: corta com fade de 150 ms */
 {const {c,p,er}=await pagina(b,1);await p.evaluate(()=>bossPre());await p.waitForTimeout(500);
  const S=await intro(p,L5({modo:"boss",rodada:2,chefe:"Deuses do Universo",bm:null,mods:{br:30}}),async()=>{await p.waitForTimeout(900);await p.click('#bba',{force:true})});
  const r=S.find(x=>x.ev==='ramp0'),st=S.filter(x=>x.ev==='stop'&&Math.abs((x.dur||0)-4.81)<.06)[0];
  ok("B pular corta o som com fade de 150 ms",r&&st&&Math.abs((r.at-r.now)-.15)<.01&&Math.abs((st.when-st.ctxNow)-.16)<.01,r&&st?("rampa até 0 em "+((r.at-r.now)*1000).toFixed(0)+" ms, para em "+((st.when-st.ctxNow)*1000).toFixed(0)+" ms"):JSON.stringify(S.filter(x=>x.ev!=='vox')));
  ok("B Boss rush também tem aviso e som",S.some(x=>x.ev==='bba:p1')&&S.some(x=>x.ev==='start'&&Math.abs(x.dur-4.81)<.06));ok("B sem erro no console",!er.length,JSON.stringify(er));await c.close()}
 /* C) efeitos silenciados; D) volume de efeitos */
 {const {c,p,er}=await pagina(b,1);await p.evaluate(()=>{VOL.e=0});const S=await intro(p,L5());
  ok("C efeitos em 0: aviso aparece e o som não toca",S.some(x=>x.ev==='bba:p1')&&!S.some(x=>x.ev==='start'&&Math.abs((x.dur||0)-4.81)<.06));
  await p.evaluate(()=>{VOL.e=40});const v=await p.evaluate(async()=>{acx();await new Promise(r=>setTimeout(r,600));return {bus:+BUS.gain.value.toFixed(3),ef:+vol("e").toFixed(3)}});
  const S2=await intro(p,L5());const g=await p.evaluate(()=>{return null});
  ok("D volume de efeitos 40: o canal dos efeitos acompanha e o som toca (80% dele)",Math.abs(v.bus-v.ef)<.02&&S2.some(x=>x.ev==='start'&&Math.abs(x.dur-4.81)<.06),JSON.stringify(v));
  ok("C/D sem erro no console",!er.length,JSON.stringify(er));await c.close()}
 /* G) lutas sem chefe: Torre andar 3, bot comum, treino, partida local de 2 jogadores */
 {const {c,p,er}=await pagina(b,1);const S=await intro(p,L5({rodada:3,chefe:null,bm:null,mods:null,blv:2,tm:[["gd","sak","mik","nar"],["none","gi","sas","kf"]]}));
  ok("G andar comum da Torre: sem aviso e sem som",!S.some(x=>x.ev==='bba:p1')&&!S.some(x=>x.ev==='start'&&Math.abs((x.dur||0)-4.81)<.06));
  const S2=await p.evaluate(async()=>{window.__S.length=0;G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0});G.tm=[["gd","sak","mik","nar"],["none","gi","sas","kf"]];newGame();G.scr="p";render();try{playIntro(()=>{})}catch(e){}await new Promise(r=>setTimeout(r,12000));return window.__S.slice()});
  ok("G partida contra bot (mesmo caminho da ranqueada contra bot): sem aviso e sem som",!S2.some(x=>x.ev==='bba:p1')&&!S2.some(x=>x.ev==='start'&&Math.abs((x.dur||0)-4.81)<.06));
  ok("G sem erro no console",!er.length,JSON.stringify(er));await c.close()}
 {const {c,p,er}=await pagina(b,1);await p.evaluate(()=>document.body.classList.add('lite'));const S=await intro(p,L5());
  ok("H modo leve (body.lite): o som toca",S.some(x=>x.ev==='bba:p1')&&S.some(x=>x.ev==='start'&&Math.abs(x.dur-4.81)<.06));ok("H sem erro no console",!er.length,JSON.stringify(er));await c.close()}
 await b.close();
 /* F) navegador bloqueando o áudio (sem gesto do usuário) */
 {const b2=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});const {c,p,er}=await pagina(b2,0,2600,true);const S=await intro(p,L5());const est=await p.evaluate(()=>(typeof ACX!=="undefined"&&ACX)?ACX.state:"sem contexto");
  ok("F áudio bloqueado: aviso normal, sem som, sem erro",S.some(x=>x.ev==='bba:p1')&&!S.some(x=>x.ev==='start'&&Math.abs((x.dur||0)-4.81)<.06)&&!er.length,"contexto "+est+" "+JSON.stringify(er));await c.close();await b2.close()}
})();
function window_t(S){return (S[0]||{}).t||0}
