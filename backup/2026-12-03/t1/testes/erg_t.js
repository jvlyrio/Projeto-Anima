/* PARTE C: "Erga-se" (passiva Monarca das Sombras) — testes do item 15 */
const {chromium,abre,partida,usa,ok}=require('./zfx_lib');
const SO=process.env.SO||"";const vai=t=>!SO||SO.split(",").includes(t);
let TUDO=1;const R=(n,c,i)=>{TUDO&=!!c;ok(n,c,i)};
const OUTROS=[["gu","sak","gd"],["a17","ar","tr"]];
/* observador da camada de efeitos e do som */
const OBS=p=>p.evaluate(()=>{window.__E=[];window.__zt=performance.now();if(window.__eo)window.__eo.disconnect();
 if(!window.__sfx0){window.__sfx0=sfx;window.sfx=function(k){if(k=="ergase")__E.push({t:performance.now()-__zt,c:"SOM"});return __sfx0.apply(this,arguments)}}
 window.__eo=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!=1)return;const pid=n.parentElement&&n.parentElement.id,bg=n.style&&n.style.backgroundImage||"";
  if(pid!="rvxCam"&&!/fbal/.test(String(n.className)))return;__E.push({t:performance.now()-__zt,c:String(n.className),portal:/21936885/.test(bg),aura:/996d4e4b/.test(bg),left:parseFloat(n.style.left),top:parseFloat(n.style.top),w:parseFloat(n.style.width),h:parseFloat(n.style.height),tx:(n.textContent||"").trim().slice(0,12)})})));
 window.__eo.observe(document.body,{childList:true,subtree:true})});
const EV=p=>p.evaluate(()=>__E.map(e=>Object.assign({},e,{t:Math.round(e.t)})));
/* derrota o inimigo di com um golpe dentro de um trecho do turno (como no turno de verdade) */
const mata=(p,di)=>p.evaluate(di=>{const at=G.u.findIndex(x=>x.s!=G.u[di].s&&x.alive&&x.c!="jw");rvxRe({k:"acao",u:at,sk:{t:""}});G.su=G.u[at];hit(G.u[at],G.u[di],999,"f",1);G.su=null;rvxPasso(null);render()},di);
const aba=p=>p.evaluate(()=>{const t=document.querySelector(".sbt");return t?(t.style.visibility=="hidden"?"escondida":"visível"):"sem aba"});

(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ERS=[];const nova=async o=>{const r=await abre(b,o||{});ERS.push(r.er);return r};

 /* 1/2) cada um dos 3 inimigos x Monarca em cada um dos 3 lugares, dos dois lados, em 3 telas */
 if(vai("1"))for(const [tela,ctx] of [["computador",{}],["celular em pé",{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],["celular deitado",{viewport:{width:844,height:390},isMobile:true,hasTouch:true}]]){
  const {c,p}=await nova({ctx});await p.evaluate(()=>{document.querySelectorAll('#rotm,.rotm').forEach(e=>e.remove())});const falhas=[];let n=0;
  for(const lado of [0,1])for(const pos of [0,1,2])for(const ini of [0,1,2]){
   const T=[OUTROS[0].slice(),OUTROS[1].slice()];T[lado][pos]="jw";await partida(p,[["none"].concat(T[0]),["none"].concat(T[1])],{bot:0,fd:"x"});
   const di=await p.evaluate(([lado,ini])=>G.u.map((u,j)=>u.s!=lado?j:-1).filter(j=>j>=0)[ini],[lado,ini]);
   /* o derrotado precisa estar visível na tela do celular em pé: rola até ele */
   await p.evaluate(di=>{const f=rvxRet(di);if(f)f.scrollIntoView({block:"center"})},di);await p.waitForTimeout(150);
   await OBS(p);const pos0=await p.evaluate(di=>{const D=zfxPr(di),mi=G.u.findIndex(x=>x.c=="jw");const M=zfxPr(mi);return{D,M,mi}},di);
   await mata(p,di);await p.waitForTimeout(250);const mid=await p.evaluate(()=>({esc:[...ERG.esc],ult:ERG.ult}));await p.waitForTimeout(2100);const E=await EV(p);const ab=await aba(p);
   const por=E.find(e=>e.portal),an=E.find(e=>/ergAnel/.test(e.c)),som=E.find(e=>e.c=="SOM"),esc=E.find(e=>/ergEsc/.test(e.c));
   const D=mid.ult?mid.ult.D:pos0.D,M=mid.ult?mid.ult.M:pos0.M,pcx=por&&por.left+por.w/2,pcy=por&&por.top+por.h/2;
   const bom=som&&esc&&Math.abs(esc.t-som.t)<40&&por&&Math.abs(pcx-D.cx)<3&&Math.abs(pcy-(D.y+D.h*.98))<3&&an&&Math.abs(an.left-M.cx)<3&&Math.abs(an.top-M.cy)<3&&an.t>1700&&an.t<1950&&mid.esc.length==1&&ab=="visível";
   n++;if(!bom)falhas.push("Monarca lado "+lado+" lugar "+pos+", inimigo "+ini+": "+JSON.stringify({som:som&&som.t,esc:esc&&esc.t,por:por&&[pcx,pcy],D:[D.cx,D.y+D.h*.98],an:an&&[an.left,an.top,an.t],M:[M.cx,M.cy],mid,ab}))}
  R("1/2) "+tela+": 3 inimigos x Monarca em 3 lugares x 2 lados ("+n+" casos): portal embaixo do derrotado certo, a sombra chega no Monarca, aba só na chegada, começa junto com o som",!falhas.length,falhas.length?falhas.slice(0,3).join(" || "):n+"/"+n);await c.close()}

 /* 3/4/5/6/7/9/11/12 no computador */
 if(vai("2")){const {c,p}=await nova();
  /* passiva em recarga e sombra já em campo */
  await partida(p,[["none","gu","jw","sak"],["none","a17","ar","tr"]],{bot:0,fd:"x"});await p.evaluate(()=>{G.sbcd=[2,2]});await OBS(p);await mata(p,3);await p.waitForTimeout(1500);let E=(await EV(p)).filter(e=>/erg/.test(e.c)||e.c=="SOM");
  const rec=!E.length&&await p.evaluate(()=>G.log.slice(0,4).some(l=>/recarga/.test(l.m)));
  await partida(p,[["none","gu","jw","sak"],["none","a17","ar","tr"]],{bot:0,fd:"x"});await mata(p,3);await p.waitForTimeout(2600);await OBS(p);await mata(p,4);await p.waitForTimeout(1500);E=await EV(p);
  const ja=!E.some(e=>/erg/.test(e.c)||e.c=="SOM")&&await p.evaluate(()=>G.log.slice(0,4).some(l=>/já há uma sombra|em recarga/.test(l.m)));
  R("4) passiva em recarga e sombra já em campo: nenhum efeito e nenhum som",rec&&ja,JSON.stringify({rec,ja}));
  /* último golpe da partida */
  await partida(p,[["none","gu","jw","sak"],["none","a17","ar","tr"]],{bot:0,fd:"x"});await p.evaluate(()=>{[4,5].forEach(j=>{G.u[j].alive=false;G.u[j].hp=0});G.u[3].hp=1;render()});await OBS(p);
  await p.evaluate(()=>{rvxRe({k:"acao",u:0,sk:{t:""}});G.su=G.u[0];hit(G.u[0],G.u[3],999,"f",1);G.su=null;rvxPasso(null);G.win=0;render()});await p.waitForTimeout(2200);E=await EV(p);const sk=await p.evaluate(()=>C.gu.sk.findIndex(k=>k.tg=="e"&&/DANO/.test(k.t)&&!k.pv&&!k.rq&&!k.zk));
  const fim=await p.evaluate(()=>({win:G.win,sombra:G.u.some(x=>x.sb)}));
  R("5) inimigo derrotado pelo último golpe: sem efeito por cima da tela de vitória",fim.win!=null&&fim.sombra&&!E.some(e=>/erg/.test(e.c)),JSON.stringify({fim,erg:E.filter(e=>/erg/.test(e.c)).length}));
  /* recarregar com sombra em campo (turno 2 em diante): não repete */
  await partida(p,[["none","gu","jw","sak"],["none","a17","ar","tr"]],{bot:0,fd:"x"});await mata(p,3);await p.waitForTimeout(2500);await usa(p,0,"gu",sk,4);await p.waitForTimeout(800);
  const st=await p.evaluate(()=>ser());await p.evaluate(()=>{rvxLimpa();G.scr="m";delete G.sbSeen});await OBS(p);await p.evaluate(st=>{des(st);G.scr="p";render()},st);await p.waitForTimeout(1500);E=await EV(p);
  R("6) recarregar com a sombra em campo: o efeito não toca de novo",!E.some(e=>/erg/.test(e.c)||e.c=="SOM")&&await p.evaluate(()=>G.u.some(x=>x.sb&&x.alive)),JSON.stringify(E.map(e=>e.c)));
  /* com as duas Zonas ativas: o efeito fica por cima delas */
  await partida(p,[["none","kf","jw","gi"],["none","a17","ar","tr"]],{bot:0,fd:"konoha"});await usa(p,0,"kf","Aura Incontrolável");await p.waitForTimeout(1300);await usa(p,1,"a17",await p.evaluate(()=>C.a17.sk.findIndex(k=>k.tg=="S"||k.tg=="s")));await p.waitForTimeout(400);
  await usa(p,0,"gi","A verdadeira luta começa agora");await p.waitForTimeout(1600);await OBS(p);await mata(p,3);await p.waitForTimeout(1100);await p.screenshot({path:'/tmp/erg_zona.png'});
  const z=await p.evaluate(()=>({zonas:Object.keys(ZFX.at),cam:+getComputedStyle(document.getElementById("rvxCam")).zIndex,zf:+getComputedStyle(document.getElementById("zfxF")).zIndex,esc:ERG.n.some(e=>/ergEsc/.test(e.className)&&e.parentElement.id=="rvxCam")}));
  R("7) com as Zonas ativas: o efeito aparece por cima delas",z.zonas.length==2&&z.cam>z.zf&&z.esc,JSON.stringify(z));await p.waitForTimeout(1300);
  /* partida acaba e tela muda no meio do efeito */
  await partida(p,[["none","gu","jw","sak"],["none","a17","ar","tr"]],{bot:0,fd:"x"});await mata(p,3);await p.waitForTimeout(600);await p.evaluate(()=>{G.win=0;render()});await p.waitForTimeout(500);
  const w=await p.evaluate(()=>({n:ERG.n.filter(e=>e.isConnected).length,esc:ERG.esc.size,t:ERG.t.length}));const abw=await aba(p);
  await partida(p,[["none","gu","jw","sak"],["none","a17","ar","tr"]],{bot:0,fd:"x"});await mata(p,3);await p.waitForTimeout(600);await p.evaluate(()=>showMenu());await p.waitForTimeout(300);
  const m=await p.evaluate(()=>({n:ERG.n.filter(e=>e.isConnected).length,esc:ERG.esc.size,cam:document.getElementById("rvxCam").children.length}));
  R("9) partida acaba ou tela muda no meio: o efeito é cancelado e limpo, e a aba aparece direto",!w.n&&!w.esc&&abw=="visível"&&!m.n&&!m.esc&&!m.cam,JSON.stringify({w,abw,m}));
  /* opção Efeitos de Zona desligada não tira o Erga-se; balão com dublagem japonesa continua em português */
  await p.evaluate(()=>{zfxLiga(false);localStorage.setItem("za_dub","ja");try{endClose()}catch(e){}document.querySelectorAll("#endov,#bnr,#nws").forEach(e=>e.remove())});await partida(p,[["none","gu","jw","sak"],["none","a17","ar","tr"]],{bot:0,fd:"x"});await OBS(p);await mata(p,3);await p.waitForTimeout(700);E=await EV(p);
  const bal=await p.evaluate(()=>[...document.querySelectorAll(".fbal")].map(e=>e.textContent.trim()));console.log(JSON.stringify(await p.evaluate(()=>({win:G.win,scr:G.scr,vis:[...document.querySelectorAll(BALJAN)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!="hidden").map(e=>(e.id||"")+"."+e.className)}))));
  R("11/12) com \"Efeitos de Zona\" desligada o Erga-se toca; balão de fala do jogo com \"Erga-se.\" mesmo com dublagem japonesa",E.some(e=>/ergEsc/.test(e.c))&&E.some(e=>e.portal)&&bal.some(t=>/Erga-se\./.test(t)),JSON.stringify({bal,erg:E.filter(e=>/erg/.test(e.c)).length}));
  await p.evaluate(()=>{zfxLiga(true);localStorage.removeItem("za_dub")});await p.waitForTimeout(1800);await c.close()}

 /* 8) modo leve e redução de movimento */
 if(vai("3"))for(const [nome,o] of [["modo leve",{lite:true}],["redução de movimento",{ctx:{reducedMotion:"reduce"}}]]){const {c,p}=await nova(o);
  await partida(p,[["none","gu","jw","sak"],["none","a17","ar","tr"]],{bot:0,fd:"x"});await OBS(p);await mata(p,3);await p.waitForTimeout(300);const ab1=await aba(p);await p.waitForTimeout(700);const E=await EV(p);const ab2=await aba(p);
  const so=E.filter(e=>/erg/.test(e.c)).map(e=>e.c);const bal=E.some(e=>/fbal/.test(e.c));
  R("8) "+nome+": sem escurecer, portal, aura e fumaça; a sombra desliza até o Monarca em 0,7 s, com o balão",so.length==1&&so[0]=="ergSobe"&&!E.some(e=>e.portal||e.aura)&&bal&&ab1=="escondida"&&ab2=="visível",JSON.stringify({so,bal,ab1,ab2}));await c.close()}

 /* 10) online: quem recebe a jogada vê o efeito nos retratos certos da própria tela */
 if(vai("4")){const {c,p}=await nova();await partida(p,[["none","gu","jw","sak"],["none","a17","ar","tr"]]);await OBS(p);
  const r=await p.evaluate(async()=>{const at=G.u[0],T=G.u[3];T.hp=1;G.ki=[6,6];render();const i=C.gu.sk.findIndex(k=>k.tg=="e"&&/DANO/.test(k.t)&&!k.pv&&!k.rq&&!k.zk);const o=opts(at).find(o=>o.i===i&&o.t===T);
   G.q=[Object.assign({},o,{u:at})];const base=ser(),a={k:"t",by:0,q:oAcQ(),pre:{}};RVXQ.length=0;const rr=oRefazTurno(base,a);
   /* tela de quem recebe: aplica o turno refeito; assento 1, o time dele à esquerda */
   des(rr.st);Object.assign(G,{online:1,me:1,scr:"p"});G.sbSeen=G.sbSeen||{};G.sbSeen[G.gid||"x"]=0;__E.length=0;__zt=performance.now();render();await new Promise(z=>setTimeout(z,2200));
   const D=zfxPr(3),M=zfxPr(1),E=__E.slice(),por=E.find(e=>e.portal),an=E.find(e=>/ergAnel/.test(e.c));G.online=0;
   return{why:rr.why,ladoD:D.cx<innerWidth/2?"esq":"dir",ladoM:M.cx<innerWidth/2?"esq":"dir",por:por&&[por.left+por.w/2,por.top+por.h/2],D:[D.cx,D.y+D.h*.98],an:an&&[an.left,an.top],M:[M.cx,M.cy]}});
  const bom=!r.why&&r.ladoD=="esq"&&r.ladoM=="dir"&&r.por&&Math.abs(r.por[0]-r.D[0])<3&&Math.abs(r.por[1]-r.D[1])<3&&r.an&&Math.abs(r.an[0]-r.M[0])<3&&Math.abs(r.an[1]-r.M[1])<3;
  R("10) online: quem recebe vê o efeito do retrato do derrotado (do lado dele) até o Monarca (do outro lado)",bom,JSON.stringify(r));await c.close()}

 const ers=[].concat(...ERS).filter(e=>!/_blob|net::|Failed to load resource|supabase|ERR_|404/.test(e));
 R("sem erro no console",!ers.length,ers.slice(0,4).join(" | "));console.log(TUDO?"TUDO OK":"HÁ FALHAS");await b.close()})();
