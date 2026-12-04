/* ETAPA 4: medidas no celular. Uso: node celular_t.js <arquivo em 8790> <saida.json> [pasta capturas] */
const {chromium,abre,agrupa}=require('./aud_lib');const fs=require('fs');const ARQ=process.argv[2]||'index.html',OUT=process.argv[3],SH=process.argv[4];if(SH)fs.mkdirSync(SH,{recursive:true});
const TAM=[[360,640],[390,844],[412,915],[844,390],[915,412],[768,1024],[1024,768]];
const ALVOS=()=>{const R=[];for(const e of document.querySelectorAll('button,[role=button],a,select,input,.sk,.si,.f,.ch,.mmit,[onclick]')){const r=e.getBoundingClientRect();const s=getComputedStyle(e);if(r.width<1||r.height<1||s.visibility=="hidden"||s.display=="none"||s.pointerEvents=="none")continue;
 if(r.right<0||r.bottom<0||r.left>innerWidth||r.top>innerHeight)continue;if(r.width<44||r.height<44)R.push((e.className&&typeof e.className=="string"?e.className.split(" ")[0]:e.tagName)+" "+Math.round(r.width)+"x"+Math.round(r.height))}
 const c={};R.forEach(x=>{const k=x.split(" ")[0];c[k]=(c[k]||[]).concat(x.split(" ")[1])});return Object.entries(c).map(([k,v])=>k+":"+v.length+" ("+[...new Set(v)].slice(0,3).join(",")+")")};
const BLOQ=()=>{/* algum elemento das camadas de efeito por cima dos botões? */const L=[];for(const e of document.querySelectorAll('#dr button,#dr .sk,#dr .f')){const r=e.getBoundingClientRect();if(r.width<1)continue;const x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>innerWidth||y>innerHeight)continue;const t=document.elementFromPoint(x,y);if(t&&t.closest&&t.closest('#rvxCam,#zfxB,#zfxT,#zfxF,.ergEsc,[class*=erg]'))L.push((e.className||e.tagName).toString().slice(0,20)+" coberto por "+(t.id||t.className).toString().slice(0,30))}return L};
(async()=>{const b=await chromium.launch();const R={};
 for(const [w,h] of TAM){const tag=w+"x"+h;const {c,p,er,sw}=await abre(b,{arq:ARQ,ctx:{viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2},lite:null});const r={};
  r.lite_auto=await p.evaluate(()=>document.body.classList.contains('lite'));
  r.meta=await p.evaluate(()=>{const v=document.querySelector('meta[name=viewport]');const s=getComputedStyle(document.body),h=getComputedStyle(document.documentElement);return{viewport:v&&v.content,overscroll:h.overscrollBehavior+"/"+s.overscrollBehavior,touchAction:h.touchAction+"/"+s.touchAction,userSelect:s.userSelect,callout:s.webkitTouchCallout}});
  await p.evaluate(()=>{document.querySelectorAll('#bnr').forEach(e=>e.remove());showMenu()});await p.waitForTimeout(700);r.alvos_menu=await p.evaluate(ALVOS);r.rola_menu=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  if(SH)await p.screenshot({path:SH+'/'+tag+'_menu.png'});
  /* partida com as duas Zonas */
  await p.evaluate(()=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"konoha",intro:0,annB:0});G.tm=[["none","kf","jw","gi"],["none","a17","ar","tr"]];newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0;G.cur=0;render()});await p.waitForTimeout(800);
  const usa=(s,c2,nome)=>p.evaluate(([s,c2,nome])=>{const u=G.u.find(q=>q.s==s&&q.c==c2&&q.alive);const i=typeof nome=="number"?nome:C[c2].sk.findIndex(k=>k.n==nome);G.cur=s;G.ki[s]=20;G.zk[s]=20;u.cd[i]=0;G.q=[];G.sel=null;const k=C[c2].sk[i];let t=u;if(k.tg=="e"||k.tg=="E")t=G.u.find(q=>q.s!=s&&q.alive);qpush({u,i,t});RFZ=0;G.g2v=0;endTurn();return i},[s,c2,nome]);
  await usa(0,"kf","Aura Incontrolável");await p.waitForTimeout(1300);await usa(1,"a17",await p.evaluate(()=>C.a17.sk.findIndex(k=>k.tg=="S"||k.tg=="s")));await p.waitForTimeout(500);await usa(0,"gi","A verdadeira luta começa agora");await p.waitForTimeout(1800);
  r.batalha={rola:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight+2),alvos:await p.evaluate(ALVOS),bloqueio:await p.evaluate(BLOQ),zonas:await p.evaluate(()=>Object.keys(ZFX.at))};
  if(SH)await p.screenshot({path:SH+'/'+tag+'_batalha.png'});
  /* girar no meio da partida */
  await p.setViewportSize({width:h,height:w});await p.waitForTimeout(1200);r.girou={rola:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),bloqueio:await p.evaluate(BLOQ),zonas:await p.evaluate(()=>Object.keys(ZFX.at)),rotm:await p.evaluate(()=>!!document.getElementById('rotm'))};
  if(SH)await p.screenshot({path:SH+'/'+tag+'_girado.png'});
  r.erros=er.slice(0,5);r.engolidos=agrupa(await sw()).map(([k,v])=>v.n+" "+k).filter(x=>!/play\(\)/.test(x)).slice(0,5);R[tag]=r;await c.close();console.log(tag,'ok')}
 fs.writeFileSync(OUT,JSON.stringify(R,null,1));await b.close()})();
