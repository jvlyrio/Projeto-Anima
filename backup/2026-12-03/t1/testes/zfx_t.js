/* PARTE B (Zonas) e item 14 (opção "Efeitos de Zona"): testes do comando */
const {chromium,abre,partida,usa,vis,ok}=require('./zfx_lib');
const NOME={kf:"Aura Incontrolável",gi:"A verdadeira luta começa agora"};
const SO=process.env.SO||"";const vai=t=>!SO||SO.split(",").includes(t);
let TUDO=1;const R=(n,c,i)=>{TUDO&=!!c;ok(n,c,i)};
/* observador da camada de efeitos e das camadas da zona */
const OBS=p=>p.evaluate(()=>{window.__Z=[];const t0=()=>performance.now();if(window.__zo)window.__zo.disconnect();
 window.__zo=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!=1)return;const pid=n.parentElement&&n.parentElement.id,bg=n.style&&n.style.backgroundImage||"";
  __Z.push({t:t0(),pai:pid||(n.parentElement&&n.parentElement.className)||"",c:String(n.className),raio:/094c8ee8/.test(bg),corte:/4c8d9da6/.test(bg),flip:/zfxFlip/.test(n.className),tx:(n.textContent||"").slice(0,8)})})));
 window.__zo.observe(document.body,{childList:true,subtree:true});window.__zt=t0()});
const ZEV=p=>p.evaluate(()=>__Z.map(z=>Object.assign({},z,{t:Math.round(z.t-__zt)})));
/* habilidade de dano em um inimigo que não ignora ESQUIVA; e uma em todos os inimigos */
const SKE=(p,c)=>p.evaluate(c=>C[c].sk.findIndex(k=>k.tg=="e"&&/DANO/.test(k.t)&&!/IGNORA ESQUIVA|PERFURANTE|FIXO/.test(k.t)&&!k.pv&&!k.rq&&!k.zk),c);
/* golpe direto dentro de um trecho do rvx (como no turno de verdade) */
const golpe=(p,de,em,n,area)=>p.evaluate(([de,em,n,area])=>{rvxRe({k:"acao",u:de,sk:{t:""}});G.su=G.u[de];G.ar=!!area;hit(G.u[de],G.u[em],n);G.ar=false;G.su=null;rvxPasso(null);render()},[de,em,n,!!area]);
const idx=(p,c,s)=>p.evaluate(([c,s])=>G.u.findIndex(x=>x.c==c&&(s==null||x.s==s)),[c,s==null?null:s]);

(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ERS=[];
 const nova=async(o)=>{const r=await abre(b,o||{});ERS.push(r.er);return r};

 /* 1) cada zona sozinha, dono em cada um dos 3 lugares e dos dois lados */
 if(vai("1")){const {c,p}=await nova();let falhas=[];
  for(const k of ["kf","gi"])for(const s of [0,1])for(const pos of [0,1,2]){
   const T=[["gu","sak","a17"],["tr","gd","ar"]];T[s]=T[s].slice();T[s][pos]=k;await partida(p,[["none"].concat(T[0]),["none"].concat(T[1])],{bot:0,fd:"x"});await OBS(p);
   const r0=await usa(p,s,k,NOME[k]);await p.waitForTimeout(140);
   const a=await p.evaluate(k=>{const z=ZFX.at[k];if(!z)return null;const f=zfxPr(z.i);return{i:z.i,dono:G.u.findIndex(x=>x.c==k),modo:z.L[0].className,ox:parseFloat(z.L[0].style.getPropertyValue("--ox")),oy:parseFloat(z.L[0].style.getPropertyValue("--oy")),cx:f.cx,cy:f.cy,esq:f.cx<innerWidth/2}},k);
   await p.waitForTimeout(1500);const m=await p.evaluate(k=>{const z=ZFX.at[k],o=G.u[z.i];const fw=rvxRet(z.i);return{au:!!ZFX.mk["au"+k]&&ZFX.mk["au"+k].parentNode===fw,bd:Object.keys(ZFX.mk).filter(x=>x.startsWith("bd")).map(x=>+x.slice(2)).sort(),gh:Object.keys(ZFX.mk).filter(x=>x.startsWith("g1")).map(x=>+x.slice(2)).sort(),time:G.u.map((u,j)=>u.s==o.s&&u.alive?j:-1).filter(j=>j>=0),dono:z.i}},k);
   const Z=await ZEV(p),anel=Z.some(z=>/rvxAnel/.test(z.c)),cl=Z.some(z=>/zfxCl/.test(z.c)),raio=Z.some(z=>z.raio);
   let bom=r0=="ok"&&a&&a.i===a.dono&&/abre/.test(a.modo)&&Math.abs(a.ox-a.cx)<2&&Math.abs(a.oy-a.cy)<2&&a.esq===(s==0)&&m.au&&anel&&cl&&(k=="kf"?raio:true);
   if(k=="gi")bom=bom&&JSON.stringify(m.bd)==JSON.stringify(m.time)&&JSON.stringify(m.gh)==JSON.stringify(m.time.filter(j=>j!==m.dono));
   if(!bom)falhas.push(k+" lado "+s+" lugar "+pos+": "+JSON.stringify({r0,a,m,anel,cl,raio}))}
  R("1) cada zona sozinha (12 casos): abre do rosto do dono, aura no dono"+"; prata: borda no time e rastro nos aliados",!falhas.length,falhas.length?falhas.join(" || "):"12/12");await c.close()}

 /* 2) início do turno com a Aura: raio em cada personagem junto da quebra */
 if(vai("2")){const {c,p}=await nova();await partida(p,[["none","kf","gu","sak"],["none","tr","gd","ar"]],{bot:0,fd:"x"});
  await usa(p,0,"kf",NOME.kf);await p.waitForTimeout(1500);
  await p.evaluate(()=>{G.u.forEach((x,j)=>{x.br=j==2?0:20;x.ar=j==5?0:10});render()});const sk=await SKE(p,"gd");await OBS(p);
  const u2=await usa(p,1,"gd",sk,await idx(p,"gu"));await p.waitForTimeout(1300);const Z=await ZEV(p);
  const r=await p.evaluate(()=>{const v={};G.u.forEach((x,j)=>{v[j]=[x.ar,x.br]});return v});
  const raios=Z.filter(z=>z.raio&&z.pai=="rvxCam"),quebra=Z.filter(z=>/rvxCanto|rvxCaco/.test(z.c));
  R("2) início do turno com a Aura: raio em quem perdeu ARMADURA ou BARREIRA, junto da quebra da PARTE A",raios.length>=6&&raios.every(z=>z.t<400)&&quebra.length>0&&Math.abs(Math.min(...raios.map(z=>z.t))-Math.min(...quebra.map(z=>z.t)))<120&&Object.values(r).every(x=>x[0]==0&&x[1]==0),
   "raios "+raios.length+" entre "+Math.min(...raios.map(z=>z.t))+" e "+Math.max(...raios.map(z=>z.t))+" ms; quebra começa aos "+Math.min(...quebra.map(z=>z.t))+" ms");
  await c.close()}

 /* 3) ESQUIVA pela zona e golpe em área, com a outra zona ativa; corte virado para o lado certo */
 if(vai("3")){const {c,p}=await nova();let det=[];let bom=true;
  for(const lado of [0,1]){const T=lado==0?[["none","gi","gu","sak"],["none","kf","gd","ar"]]:[["none","kf","gd","ar"],["none","gi","gu","sak"]];
   await partida(p,T,{bot:0,fd:"x"});await usa(p,1-lado,"kf",NOME.kf);await p.waitForTimeout(900);await usa(p,lado,"gi",NOME.gi);await p.waitForTimeout(1500);
   const al=await idx(p,"gu"),at=await idx(p,"gd");await OBS(p);await golpe(p,at,al,30);await p.waitForTimeout(700);let Z=await ZEV(p);
   const co=Z.filter(z=>z.corte),esq=Z.some(z=>/rvxGhx/.test(z.c));const aliEsq=await p.evaluate(i=>zfxPr(i).cx<innerWidth/2,al);
   const c1=co.length==1&&esq&&co[0].flip===!aliEsq;det.push("lado "+lado+": corte "+co.length+(co[0]?(co[0].flip?" virado":" normal"):"")+", esquiva "+esq);bom=bom&&c1;
   /* área: +20 em cada alvo */
   await OBS(p);const alvos=await p.evaluate(s=>G.u.map((u,j)=>u.s==s&&u.alive?j:-1).filter(j=>j>=0),lado);
   await p.evaluate(([at,alvos])=>{rvxRe({k:"acao",u:at,sk:{t:""}});G.su=G.u[at];G.ar=true;alvos.forEach(j=>hit(G.u[at],G.u[j],10));G.ar=false;G.su=null;rvxPasso(null);render()},[at,alvos]);await p.waitForTimeout(700);Z=await ZEV(p);
   const p20=Z.filter(z=>/zfx20/.test(z.c));det.push("+20 em "+p20.length+" de "+alvos.length);bom=bom&&p20.length==alvos.length;
   /* golpe em um alvo só não dá +20 */
   await OBS(p);await p.evaluate(([at,al])=>{const u=G.u[al];u.st=u.st.filter(y=>y.k!="ESQ");rvxRe({k:"acao",u:at,sk:{t:""}});G.su=G.u[at];hit(G.u[at],u,10);G.su=null;rvxPasso(null);render()},[at,al]);await p.waitForTimeout(600);Z=await ZEV(p);
   bom=bom&&!Z.some(z=>/zfx20/.test(z.c));det.push("um alvo: sem +20")}
  R("3) ESQUIVA da zona com corte prateado e +20 no golpe em área, com a Aura ativa",bom,det.join(" | "));await c.close()}

 /* 4) as duas ativas (times opostos e mesmo time); uma acaba e a outra volta ao campo todo */
 if(vai("4")){const {c,p}=await nova();let det=[],bom=true;
  for(const [nome,T,primeiro,morre] of [["times opostos",[["none","kf","gu","sak"],["none","gi","gd","ar"]],["kf",0],"gi"],["mesmo time",[["none","kf","gi","sak"],["none","tr","gd","ar"]],["kf",0],"kf"]]){
   await partida(p,T,{bot:0,fd:"x"});const sg=await p.evaluate(()=>G.u.find(x=>x.c=="gi").s);
   await usa(p,primeiro[1],primeiro[0],NOME[primeiro[0]]);await p.waitForTimeout(1300);await usa(p,sg,"gi",NOME.gi);await p.waitForTimeout(120);
   const m0=await p.evaluate(()=>({kf:ZFX.at.kf&&ZFX.at.kf.L[0].className,gi:ZFX.at.gi&&ZFX.at.gi.L[0].className,ch:!!ZFX.ch,giE:zfxPr(ZFX.at.gi.i).cx<innerWidth/2}));
   await p.waitForTimeout(1300);
   const esperado=m0.giE?{gi:"E",kf:"D"}:{gi:"D",kf:"E"};const c1=m0.kf=="zfxL m"+esperado.kf&&m0.gi=="zfxL e"+esperado.gi&&m0.ch;
   /* o dono de uma morre */
   const dono=await idx(p,morre),at=await p.evaluate(s=>G.u.findIndex(x=>x.s!=s&&x.alive),await p.evaluate(i=>G.u[i].s,dono));
   await p.evaluate(i=>{G.u[i].st=G.u[i].st.filter(y=>y.k!="ESQ")},dono);await golpe(p,at,dono,999,true);await p.waitForTimeout(700);
   const m1=await p.evaluate(k=>({fica:Object.keys(ZFX.at),ch:!!ZFX.ch}),morre);await p.waitForTimeout(900);
   const m2=await p.evaluate(()=>({at:Object.keys(ZFX.at).map(k=>k+":"+ZFX.at[k].L[0].className),ch:!!ZFX.ch,B:document.getElementById("zfxB").children.length}));
   const outra=morre=="gi"?"kf":"gi";const c2=m1.fica.length==1&&m1.fica[0]==outra&&!m1.ch&&m2.at.length==1&&m2.at[0]==outra+":zfxL cheia"&&m2.B==1;
   det.push(nome+": "+JSON.stringify(m0)+" → morre "+morre+" → "+JSON.stringify(m2));bom=bom&&c1&&c2}
  R("4) as duas zonas: divisão na diagonal (prata na metade do time do Goku), linha de choque; uma acaba e a outra volta ao campo todo",bom,det.join(" | "));await c.close()}

 /* 5) dono derrotado com uma zona só: fecha em círculo para o dono; 6) desfazer tira na hora; 7) recarregar: aparece direto; 8) girar e redimensionar */
 if(vai("5")){const {c,p}=await nova();await partida(p,[["none","kf","gu","sak"],["none","tr","gd","ar"]],{bot:0,fd:"x"});
  await usa(p,0,"kf",NOME.kf);await p.waitForTimeout(1400);const dono=await idx(p,"kf");await OBS(p);await golpe(p,4,dono,999,true);await p.waitForTimeout(700);
  const a=await p.evaluate(()=>({L:[...document.getElementById("zfxB").children].map(e=>e.className),mk:Object.keys(ZFX.mk).length,at:Object.keys(ZFX.at)}));await p.waitForTimeout(1100);
  const b2=await p.evaluate(()=>({L:document.getElementById("zfxB").children.length+document.getElementById("zfxF").children.length,at:Object.keys(ZFX.at)}));const Z=await ZEV(p);
  R("5) dono derrotado: o campo volta em círculo para ele (anel invertido e clarão) e some",a.L.some(x=>/fecha/.test(x))&&a.mk==0&&!a.at.length&&b2.L==0&&Z.some(z=>/rvxAnel/.test(z.c))&&Z.some(z=>/zfxCl/.test(z.c)),JSON.stringify({a,b2}));
  /* 6) desfazer o uso (o estado volta atrás): tira na hora, sem animação */
  await partida(p,[["none","kf","gu","sak"],["none","tr","gd","ar"]],{bot:0,fd:"x"});const st0=await p.evaluate(()=>ser());await usa(p,0,"kf",NOME.kf);await p.waitForTimeout(1400);
  await OBS(p);const d=await p.evaluate(st=>{des(st);G.scr="p";render();return{at:Object.keys(ZFX.at),B:document.getElementById("zfxB").children.length}},st0);await p.waitForTimeout(400);const Zd=await ZEV(p);
  R("6) desfazer (estado sem a zona): a zona sai na hora, sem a animação de derrota",!d.at.length&&d.B==0&&!Zd.some(z=>/rvxAnel|zfxCl/.test(z.c)),JSON.stringify(d));
  /* 7) recarregar com zona ativa (estado salvo carregado de novo): aparece direto, sem abertura */
  await partida(p,[["none","kf","gu","sak"],["none","tr","gd","ar"]],{bot:0,fd:"x"});await usa(p,0,"kf",NOME.kf);await p.waitForTimeout(1400);const st=await p.evaluate(()=>ser());await p.evaluate(()=>{rvxLimpa();G.scr="m"});await OBS(p);
  const r7=await p.evaluate(st=>{des(st);G.scr="p";render();return{at:Object.keys(ZFX.at).map(k=>k+":"+ZFX.at[k].L[0].className),mk:Object.keys(ZFX.mk).sort().join(","),kz:G.kz,kzu:G.kzu,ok:zfxOk(),pend:JSON.stringify(ZFX.pend)}},st);await p.waitForTimeout(600);const Z7=await ZEV(p);
  R("7) recarregar com a zona ativa: aparece direto, sem a abertura",r7.at[0]=="kf:zfxL cheia"&&/aukf/.test(r7.mk)&&!Z7.some(z=>/rvxAnel|zfxCl/.test(z.c)||z.raio&&z.pai=="rvxCam"),JSON.stringify(r7));
  /* 8) girar e redimensionar */
  let det=[];let bom=true;for(const vp of [{width:900,height:700},{width:844,height:390},{width:390,height:844},{width:1366,height:768}]){await OBS(p);await p.setViewportSize(vp);await p.waitForTimeout(700);
   const r8=await p.evaluate(()=>{const z=ZFX.at.kf;const fw=z&&rvxRet(z.i),au=ZFX.mk.aukf;return{at:z&&z.L[0].className,au:!!(au&&au.parentNode===fw)}});const Z8=await ZEV(p);
   const c8=r8.at=="zfxL cheia"&&r8.au&&!Z8.some(z=>/rvxAnel|zfxCl/.test(z.c));det.push(vp.width+"x"+vp.height+" "+JSON.stringify(r8));bom=bom&&c8}
  R("8) girar e redimensionar: a zona se refaz no tamanho novo, sem repetir a abertura",bom,det.join(" | "));await c.close()}

 /* 9) os 6 campos por baixo da zona e o líder que anula o campo (capturas) */
 if(vai("9")){const {c,p}=await nova();const fds=await p.evaluate(()=>FDS.map(f=>f.k));const shots=[];
  for(const fd of fds.concat(["cl"])){const T=[[fd=="cl"?"cl":"none","kf","gu","sak"],["none","gi","gd","ar"]];await partida(p,T,{bot:0,fd:fd=="cl"?fds[1]:fd});
   await p.evaluate(fd=>{G.cf=fd;render()},fd=="cl"?fds[1]:fd);await usa(p,0,"kf",NOME.kf);await p.waitForTimeout(1300);await usa(p,1,"gi",NOME.gi);await p.waitForTimeout(1500);
   const f='/tmp/zfx_campo_'+fd+'.png';await p.screenshot({path:f});shots.push(f)}
  require('fs').writeFileSync('/tmp/zfx_campos.txt',shots.join("\n"));R("9) os 6 campos por baixo das duas zonas e o líder Cooler (capturas em /tmp/zfx_campo_*.png)",shots.length==7);await c.close()}

 /* 10) online: quem recebe refaz o turno e vê a mesma abertura de zona */
 if(vai("10")){const {c,p}=await nova();await partida(p,[["none","kf","gd","sak"],["none","a17","gi","ar"]]);
  const r=await p.evaluate(()=>{const K=G.u.find(x=>x.c=="kf"&&x.s==0),i=C.kf.sk.findIndex(k=>k.n=="Aura Incontrolável");G.zk=[5,5];G.ki=[6,6];render();
   const o=opts(K).find(o=>o.i===i);G.q=[Object.assign({},o,{u:K})];const base=ser(),a={k:"t",by:0,q:oAcQ(),pre:{}};RVXQ.length=0;const rr=oRefazTurno(base,a);const rem=RVXQ.splice(0).map(e=>e.t+":"+e.i+(e.k?":"+e.k:""));
   des(base);Object.assign(G,{online:0,bot:1,me:undefined,scr:"p",win:null});G.q=[Object.assign({},o,{u:G.u[0],t:o.t?G.u[G.u.length&&o.t.s!=null?0:0]:o.t})];RVXQ.length=0;__EV.length=0;endTurn();const loc=__EV.concat(RVXQ.splice(0)).map(e=>e.t+":"+e.i+(e.k?":"+e.k:""));
   return{why:rr.why,rem,loc}});
  R("10) online: o turno refeito por quem recebe tem a mesma abertura de zona, no mesmo lugar da fila",!r.why&&JSON.stringify(r.rem)==JSON.stringify(r.loc)&&r.rem.includes("zAbre:0:kf"),JSON.stringify(r));await c.close()}

 /* 11) modo leve e redução de movimento */
 if(vai("11")){for(const [nome,o] of [["modo leve",{lite:true}],["redução de movimento",{ctx:{reducedMotion:"reduce"}}]]){const {c,p}=await nova(o);
   await partida(p,[["none","kf","gu","sak"],["none","gi","gd","ar"]],{bot:0,fd:"x"});await usa(p,0,"kf",NOME.kf);await p.waitForTimeout(150);
   const a0=await p.evaluate(()=>({modo:ZFX.at.kf.L[0].className,anim:getComputedStyle(ZFX.at.kf.L[0].firstElementChild).animationName}));await p.waitForTimeout(1300);await OBS(p);
   const f1=await p.evaluate(()=>ZFX.mk.aukf&&ZFX.mk.aukf.style.backgroundPosition);await p.waitForTimeout(2200);const Z=await ZEV(p);
   const r=await p.evaluate(()=>({lv:document.getElementById("zfxB").classList.contains("zfxLv"),pt:[...document.querySelectorAll(".zfxPt")].every(e=>getComputedStyle(e).display=="none"),nuv:[...document.querySelectorAll(".zfxKfNuv")].every(e=>getComputedStyle(e).display=="none"),f2:ZFX.mk.aukf&&ZFX.mk.aukf.style.backgroundPosition}));
   await usa(p,1,"gi",NOME.gi);await p.waitForTimeout(1500);const g=await p.evaluate(()=>({bf:[...document.querySelectorAll(".zfxGiPb,.zfxGiPf")].map(e=>getComputedStyle(e).backdropFilter),modo:Object.keys(ZFX.at).map(k=>ZFX.at[k].L[0].className),ch:ZFX.ch&&getComputedStyle(ZFX.ch).animationName}));
   R("11) "+nome+": abertura por esmaecimento, sem partículas, nuvens, backdrop-filter e raios soltos; aura parada",a0.anim=="zfxEntra"&&r.lv&&r.pt&&r.nuv&&!Z.some(z=>z.raio)&&f1==r.f2&&g.bf.every(x=>x=="none")&&g.modo.every(m=>/ h[ED]$/.test(" "+m.split(" ").pop())||/zfxL h[ED]/.test(m))&&g.ch=="none",JSON.stringify({a0,r,f1,g,raiosSoltos:Z.filter(z=>z.raio).length}));await c.close()}}

 /* 12) janelas, dicas e balão por cima de tudo; 13) sair limpa tudo; 14) simulação do bot e prévia não disparam nada; 15) aba escondida */
 if(vai("12")){const {c,p}=await nova();await partida(p,[["none","kf","gu","sak"],["none","gi","gd","ar"]],{bot:0,fd:"x"});await usa(p,0,"kf",NOME.kf);await p.waitForTimeout(1300);await usa(p,1,"gi",NOME.gi);await p.waitForTimeout(1500);
  const z=await p.evaluate(()=>{const zi=id=>{const e=document.getElementById(id)||document.querySelector(id);return e?+getComputedStyle(e).zIndex||0:null};mmOpts("img");const mo=document.querySelector(".mmopt");const r={zfxF:zi("zfxF"),zfxT:zi("zfxT"),rvx:zi("rvxCam"),menu:mo?+getComputedStyle(mo).zIndex:null};
   balaoFala(G.u.findIndex(x=>x.c=="gu"),"Teste do balão",{manual:true,dur:3000});r.bal=zi("fbalCam");const tip=document.getElementById("tip");r.tip=tip?+getComputedStyle(tip).zIndex:null;return r});
  await p.waitForTimeout(300);await p.screenshot({path:'/tmp/zfx_menu.png'});const chk=await p.evaluate(()=>{const i=document.querySelector("input[data-zf]");return i?{ok:i.checked,txt:i.closest("label").textContent,nota:i.closest("label").nextElementSibling.textContent}:null});
  await p.evaluate(()=>document.querySelector(".mmopt").remove());
  R("12) menu, dica, balão e efeitos por cima das camadas da zona; opção \"Efeitos de Zona\" na aba Imagem, ligada, com o texto de apoio",z.zfxF<z.rvx&&z.rvx<z.bal&&z.menu>z.zfxF&&(z.tip==null||z.tip>z.zfxF)&&chk&&chk.ok&&chk.txt=="Efeitos de Zona"&&chk.nota=="Mostra a mudança do campo quando uma habilidade de Zona está ativa.",JSON.stringify({z,chk}));
  /* 13) sair */
  await p.evaluate(()=>showMenu());await OBS(p);await p.waitForTimeout(1500);const s13=await p.evaluate(()=>({B:document.getElementById("zfxB").children.length,T:document.getElementById("zfxT").children.length,F:document.getElementById("zfxF").children.length,at:Object.keys(ZFX.at).length,mk:Object.keys(ZFX.mk).length}));const Z13=await ZEV(p);
  R("13) sair da partida: camadas, marcas e raios soltos removidos",!s13.B&&!s13.T&&!s13.F&&!s13.at&&!s13.mk&&!Z13.some(z=>z.raio),JSON.stringify(s13));
  /* 14) prévia de jogada (Vovó) e simulação do bot com a habilidade de zona na fila */
  await partida(p,[["none","kf","gu","sak"],["none","gi","gd","ar"]],{bot:0,fd:"x"});const s14=await p.evaluate(async()=>{const K=G.u.find(x=>x.c=="kf"),i=C.kf.sk.findIndex(k=>k.n=="Aura Incontrolável");G.zk[0]=20;G.ki[0]=20;qpush({u:K,i,t:K});render();try{showPredict()}catch(e){}
   await new Promise(z=>setTimeout(z,800));const a=Object.keys(ZFX.at).length,q=RVXQ.some(e=>e.t=="zAbre");document.querySelectorAll(".pvov,#pvov,.mmopt").forEach(e=>e.remove());
   G.sim=1;try{const Kb=G.u.find(x=>x.c=="gi");}finally{G.sim=0}G.q=[];render();await new Promise(z=>setTimeout(z,300));return{a,q,depois:Object.keys(ZFX.at).length,kz:G.kz}});
  R("14) prever o turno com a zona na fila não abre a zona",!s14.a&&!s14.q&&!s14.depois&&!s14.kz,JSON.stringify(s14));
  /* bot com a Kefla: as simulações do bot não abrem nada antes da jogada de verdade */
  await partida(p,[["none","gu","sak","a17"],["none","kf","gd","ar"]],{bot:1,fd:"x"});const s14b=await p.evaluate(async()=>{G.zk[1]=20;let n=0;const f=zfxAbre;window.zfxAbre=function(){if(G.sim)n++;return f.apply(this,arguments)};for(let j=0;j<6;j++){G.sim=1;try{botPlan(1,3)}catch(e){}finally{G.sim=0}}G.q=[];return{n,at:Object.keys(ZFX.at).length}});
  R("14b) simulações do bot não disparam zona",!s14b.n&&!s14b.at,JSON.stringify(s14b));
  /* 15) aba escondida: nenhum raio novo */
  await partida(p,[["none","kf","gu","sak"],["none","tr","gd","ar"]],{bot:0,fd:"x"});await usa(p,0,"kf",NOME.kf);await p.waitForTimeout(1300);await OBS(p);
  await p.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>true})});await p.waitForTimeout(1800);const Z15=await ZEV(p);await p.evaluate(()=>{delete document.hidden});
  R("15) aba escondida: nenhum raio solto novo",!Z15.some(z=>z.raio),Z15.filter(z=>z.raio).length+" raios");await c.close()}

 /* ITEM 14: opção "Efeitos de Zona" */
 if(vai("o")){const {c,p}=await nova();
  /* a) desligada antes da partida */
  await p.evaluate(()=>zfxLiga(false));await partida(p,[["none","kf","gu","sak"],["none","gi","gd","ar"]],{bot:0,fd:"x"});await OBS(p);await usa(p,0,"kf",NOME.kf);await p.waitForTimeout(1300);await usa(p,1,"gi",NOME.gi);await p.waitForTimeout(1500);
  const a=await p.evaluate(()=>({B:(document.getElementById("zfxB")||{children:[]}).children.length,F:(document.getElementById("zfxF")||{children:[]}).children.length,mk:Object.keys(ZFX.mk).length,kz:G.kz,zd:G.zd,zn:[...document.querySelectorAll("#b .si")].map(e=>e.dataset.k).filter(k=>k=="ESQ").length}));const Za=await ZEV(p);
  R("o-a) desligada antes: usar as zonas não muda o campo (sem camadas, raio, anel ou clarão); o jogo continua mostrando a ESQUIVA da zona nos aliados",!a.B&&!a.F&&!a.mk&&a.kz&&!Za.some(z=>z.raio||/zfxCl|zfxCh/.test(z.c))&&a.zn>=2,JSON.stringify(a));
  /* b) ligar e desligar com as duas ativas e com uma */
  await OBS(p);const b1=await p.evaluate(()=>{zfxLiga(true);return{at:Object.keys(ZFX.at).map(k=>k+":"+ZFX.at[k].L[0].className),ch:!!ZFX.ch}});await p.waitForTimeout(500);const Zb=await ZEV(p);
  const b2=await p.evaluate(()=>{zfxLiga(false);return{B:document.getElementById("zfxB").children.length,F:document.getElementById("zfxF").children.length,T:document.getElementById("zfxT").children.length,at:Object.keys(ZFX.at).length,mk:Object.keys(ZFX.mk).length}});
  await p.evaluate(()=>{G.zd=[0,0];G.zdu=null;render()});const b3=await p.evaluate(()=>{zfxLiga(true);return Object.keys(ZFX.at).map(k=>k+":"+ZFX.at[k].L[0].className)});
  R("o-b) mudar no meio da partida vale na hora: ligar mostra direto (sem abertura), desligar tira sem animação; com uma e com as duas",b1.at.length==2&&b1.at.every(x=>/ h[ED]$/.test(x))&&b1.ch&&!Zb.some(z=>/rvxAnel|zfxCl/.test(z.c))&&!b2.B&&!b2.F&&!b2.T&&!b2.at&&!b2.mk&&b3.length==1&&b3[0]=="kf:zfxL cheia",JSON.stringify({b1,b2,b3}));
  /* c) desligada: quebra, ESQUIVA e +20 continuam; raio por personagem e corte prateado saem */
  await p.evaluate(()=>zfxLiga(false));await partida(p,[["none","gi","gu","sak"],["none","kf","gd","ar"]],{bot:0,fd:"x"});await usa(p,1,"kf",NOME.kf);await p.waitForTimeout(900);await usa(p,0,"gi",NOME.gi);await p.waitForTimeout(1200);
  await p.evaluate(()=>{G.u.forEach(x=>{x.br=20;x.ar=10});render()});await OBS(p);const sk=await SKE(p,"gd");await usa(p,1,"gd",sk,await idx(p,"gu"));await p.waitForTimeout(1400);
  const al=await idx(p,"gu"),at=await idx(p,"gd");await golpe(p,at,al,30);await p.waitForTimeout(600);
  const alvos=await p.evaluate(()=>G.u.map((u,j)=>u.s==0&&u.alive?j:-1).filter(j=>j>=0));await p.evaluate(([at,alvos])=>{rvxRe({k:"acao",u:at,sk:{t:""}});G.su=G.u[at];G.ar=true;alvos.forEach(j=>hit(G.u[at],G.u[j],10));G.ar=false;G.su=null;rvxPasso(null);render()},[at,alvos]);await p.waitForTimeout(700);
  const Zc=await ZEV(p);const cc={quebra:Zc.filter(z=>/rvxCanto|rvxCaco/.test(z.c)).length,esq:Zc.filter(z=>/rvxGhx/.test(z.c)).length,p20:Zc.filter(z=>/zfx20/.test(z.c)).length,raio:Zc.filter(z=>z.raio).length,corte:Zc.filter(z=>z.corte).length};
  R("o-c) desligada: quebra de ARMADURA e BARREIRA, ESQUIVA e +20 continuam; sem raio por personagem e sem corte prateado",cc.quebra>0&&cc.esq>=1&&cc.p20==alvos.length&&!cc.raio&&!cc.corte,JSON.stringify(cc));
  /* e) recarregar: a escolha continua guardada */
  await p.reload();await p.waitForTimeout(4500);const e=await p.evaluate(()=>{const v=ZFXON;mmOpts("img");const i=document.querySelector("input[data-zf]");const r={ZFXON:v,marcado:i&&i.checked,ls:localStorage.getItem("za_zfx")};document.querySelector(".mmopt").remove();return r});
  R("o-e) recarregar a página: a opção desligada continua guardada",e.ZFXON===false&&e.marcado===false&&e.ls=="0",JSON.stringify(e));
  await p.evaluate(()=>zfxLiga(true));await c.close()}
 /* d) partida contra jogador com um lado ligado e o outro desligado: cada tela segue a própria opção */
 if(vai("o")){const A=await nova(),B=await nova();await B.p.evaluate(()=>zfxLiga(false));
  for(const x of [A,B])await partida(x.p,[["none","kf","gu","sak"],["none","gi","gd","ar"]],{bot:0,fd:"x"});
  await usa(A.p,0,"kf",NOME.kf);await A.p.waitForTimeout(1300);const st=await A.p.evaluate(()=>ser());
  await B.p.evaluate(st=>{des(st);G.scr="p";render()},st);await B.p.waitForTimeout(400);
  const ra=await A.p.evaluate(()=>Object.keys(ZFX.at)),rb=await B.p.evaluate(()=>({at:Object.keys(ZFX.at),B:(document.getElementById("zfxB")||{children:[]}).children.length,kz:G.kz}));
  R("o-d) dois aparelhos, um com a opção ligada e o outro desligada: cada um vê conforme a própria opção",ra.includes("kf")&&!rb.at.length&&!rb.B&&rb.kz,JSON.stringify({ra,rb}));
  await A.c.close();await B.c.close()}

 const ers=[].concat(...ERS).filter(e=>!/_blob|net::|Failed to load resource|supabase|ERR_|404/.test(e));
 R("sem erro no console (opção ligada e desligada)",!ers.length,ers.slice(0,4).join(" | "));
 console.log(TUDO?"TUDO OK":"HÁ FALHAS");await b.close()})();
