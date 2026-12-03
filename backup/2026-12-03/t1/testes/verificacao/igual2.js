/* combate igual antes e depois: as mesmas batalhas bot x bot com sorteio fixo (Math.random com semente) nos dois arquivos */
const {chromium}=require('playwright');const R=require('./rota');
async function roda(FILE,N){const b=await chromium.launch();const c=await b.newContext();await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1'].forEach(k=>localStorage.setItem(k,'1'))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
 const r=await p.evaluate(async(N)=>{const out=[];const ros=pfRos();
  for(let i=0;i<N;i++){let a=(i*2654435761)>>>0;const mb=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
   const r0=Math.random;Math.random=mb;
   try{const pk=()=>{const L=ros.slice();const o=[];while(o.length<6){const k=L.splice(Math.floor(mb()*L.length),1)[0];o.push(k)}return o};const t=pk();
    if(i%4===0){t[0]="mik";t[3]="eren"}
    G.pve=null;G.bot=1;G.ann=0;G.intro=1;G.online=0;G.mode="d";G.tutp=0;G.sim=0;G.fd=["cell","konoha","carth","maria","aincrad","makai"][i%6];G.tm=[["none",t[0],t[1],t[2]],["none",t[3],t[4],t[5]]];G.cur=0;G.curF=i%2;
    newGame();G.curF=null;G.scr="p";let g=0;
    while(G.win==null&&g<200){g++;const l=G.cur;G.q=[];G.sel=null;const b0=G.bp;G.bp=l==1?2:1;try{greedy(l)}finally{G.bp=b0}RFZ=0;G.g2v=0;G.scr='p';endTurn();RFZ=0;G.g2v=0;await new Promise(z=>setTimeout(z,0))}
    out.push(JSON.stringify([G.win,G.t,G.u.map(u=>[u.c,u.s,u.hp,u.mx,u.alive?1:0,u.ks||0,u.kb==null?-1:u.kb,u.kt||0,(u.st||[]).map(x=>x.k+":"+x.t).join(",")]),(G.log||[]).length]))}
   finally{Math.random=r0}}
  return out},N);await b.close();return{r,er}}
(async()=>{const A=process.argv[2],B=process.argv[3],N=+(process.argv[4]||16);const x=await roda(A,N),y=await roda(B,N);
 let dif=0;x.r.forEach((v,i)=>{if(v!==y.r[i]){dif++;const a=JSON.parse(v),b=JSON.parse(y.r[i]);console.log('batalha',i,'diferente','estado_igual',JSON.stringify(a.slice(0,3))===JSON.stringify(b.slice(0,3)),'registro',a[3],b[3])}});
 const vit=x.r.map(v=>JSON.parse(v)[0]);const fe=e=>e.filter(s=>!/texImage2D/.test(s));console.log('batalhas',N,'diferentes',dif,'vencedores',vit.join(''),'erros',fe(x.er).length,fe(y.er).length,fe(x.er).slice(0,2),fe(y.er).slice(0,2))})();
