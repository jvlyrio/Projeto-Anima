/* calibra os modelos dos Desafios do mês: dano, debuffs, cura e eliminações por personagem em lutas bot x bot (nível máximo) */
const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const FILE=process.argv[2]||'/mnt/user-data/outputs/z-arena.html',N=+(process.argv[3]||120);
 const b=await chromium.launch();const c=await b.newContext();await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1'].forEach(k=>localStorage.setItem(k,'1'))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
 const r=await p.evaluate(async(N)=>{const ros=pfRos(),S={};let seed=12345;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
  const pega=(n,ex)=>{const L=ros.filter(k=>!ex.includes(k));const o=[];while(o.length<n){const k=L[Math.floor(rnd()*L.length)];if(!o.includes(k))o.push(k)}return o};
  for(let i=0;i<N;i++){const a=pega(3,[]),bb=pega(3,a);const PV={id:"l:cal"+i,modo:"torre",tm:[["none",...a],["none",...bb]],cur:i%2,campo:"cell",blv:4,mods:null,mut:null,car:null,ecos:true};
   G.pve=PV;G.bot=1;G.ann=0;G.intro=1;G.online=0;G.mode="d";G.tutp=0;G.sim=0;G.fd=PV.campo;G.tm=JSON.parse(JSON.stringify(PV.tm));G.curF=PV.cur;G._pveNovo=1;
   newGame();G.curF=null;G.scr="p";await new Promise(z=>setTimeout(z,0));evNovo();let g=0;
   while(G.win==null&&g<200){g++;const l=G.cur;G.q=[];G.sel=null;
    if(l==1)pveBotPensa();else{const b0=G.bp;G.bp=1;try{greedy(0)}finally{G.bp=b0}}
    RFZ=0;G.g2v=0;G.scr='p';endTurn();RFZ=0;G.g2v=0;await new Promise(z=>setTimeout(z,0))}
   [0,1].forEach(s=>{const pc=evLado(s,G.tm).pc||{};G.u.forEach(u=>{if(u.s!==s||u.sb||!C[u.c])return;const o=S[u.c]||(S[u.c]={n:0,v:0,dmg:0,deb:0,heal:0,mk:0,intacto:0});
    o.n++;const venceu=G.win===s;if(venceu)o.v++;o.dmg+=sv(u,"dmg");o.deb+=sv(u,"deb");o.heal+=sv(u,"heal");const x=pc[u.c]||{};o.mk+=(x.mk!=null?x.mk:x.tri||0);if(venceu&&!x.caiu)o.intacto++})});
   G.pve=null}
  return S},N);
 const L=Object.entries(r).map(([k,o])=>[k,o.n,(o.dmg/o.n)|0,(o.deb/o.n).toFixed(1),(o.heal/o.n)|0,(o.mk/o.n).toFixed(2),(o.v/o.n).toFixed(2),(o.intacto/o.n).toFixed(2)]).sort((a,b)=>b[2]-a[2]);
 console.log('k n dano/luta deb/luta cura/luta multi/luta vit intacto');L.forEach(x=>console.log(x.join(' ')));console.log('erros',er.slice(0,3));await b.close()})();
