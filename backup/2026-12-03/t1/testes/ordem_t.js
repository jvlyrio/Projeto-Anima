/* começo da partida com diálogo: Black -> falas -> só então a partida começa; ninguém joga durante as falas */
const {chromium,abre,ok}=require('./bal_lib');
const URL='http://127.0.0.1:8790/index.html';
const E7=[["gd","nar","sas","sak"],["gu","gi","ar","tr"]];     /* equipe 7 completa: Sakura e Naruto falam */
const NS=[["gd","nar","sas","a17"],["gu","gi","ar","tr"]];     /* Naruto + Sasuke: 3 falas (a mais longa) */
const SEM=[["gd","gu","gi","a17"],["black","gbk","ar","tr"]];  /* sem diálogo */
const LINHA={"01b253":1,"6c2b13":1,"7bb6d2":1,"196c11":1,"bed51f":1,"2a13b3":1,"7e1b8a":1,"30c715":1};

/* começa a partida com quem joga primeiro escolhido, como o jogo faz depois dos vídeos */
async function comeca(p,tm,cur,extra){return p.evaluate(([tm,cur,extra])=>{__E.length=0;G.pve=null;const n=1;
  Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0});G.tm=tm;G.curF=cur;newGame();G.curF=null;
  if(extra){Object.assign(G,extra)}
  G.scr="p";G.intro=0;G.annB=1;window.__t0=performance.now();
  /* amostras a cada 100 ms */
  window.__S=[];clearInterval(window.__si);window.__si=setInterval(()=>{try{
   __S.push({t:Math.round(performance.now()-__t0),tr:falTrava()?1:0,on:FALS.on,
    ic:document.querySelectorAll('#b .row.t0 .sk .ic.on').length,endt:!!document.querySelector('#bar .endt'),
    pv:document.querySelectorAll('#b .row.t0 .pv.bjc').length,anim:tAnim()?1:0,cur:G.cur,t2:G.t,hold:Math.round((G.holdT||0)-Date.now())})}catch(e){}},100);
  render();return {cur:G.cur,n}},[tm,cur,extra||null])}
/* tenta jogar agora: escolher a 1ª habilidade disponível de um lutador do jogador e ligar a passiva da Sakura */
const tenta=p=>p.evaluate(()=>{G.sel=null;const u=G.u.find(x=>x.s===0&&x.alive&&C[x.c].sk.some((k,i)=>!k.pv&&ok(x,i)));
  const i=u?C[u.c].sk.findIndex((k,j)=>!k.pv&&ok(u,j)):-1;const q0=G.q.length;if(u)pick(u,i);const escolheu=!!G.sel||G.q.length>q0;G.sel=null;
  const sak=G.u.find(x=>x.s===0&&x.c=="sak");let bya=null;if(sak){const el=[...document.querySelectorAll('#b .row.t0 .pv.bjc')];el.forEach(e=>e.click());bya=sak.bya;sak.bya=0}
  return {escolheu,bya,trava:falTrava()}});
const linhas=E=>{const ini=E.filter(e=>e.ev=="vox"&&LINHA[e.k]).map(e=>e.t),fim=E.filter(e=>e.ev=="voxfim"&&LINHA[e.k]).map(e=>e.t),
  bs=E.filter(e=>e.ev=="vox"&&e.k=="start").map(e=>e.t),bf=E.filter(e=>e.ev=="voxfim"&&e.k=="start").map(e=>e.t);
  return {black:bs[0],blackFim:bf[0],ini:ini[0],fim:fim.length?Math.max(...fim):null,n:ini.length}};
const evs=p=>p.evaluate(()=>__E.map(e=>({ev:e.ev,k:e.k,t:Math.round(e.t-__t0)})));
const amostras=p=>p.evaluate(()=>{clearInterval(__si);return __S});

(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ers=[];let tudo=1;const R=(n,c,i)=>{tudo&=!!c;ok(n,c,i)};
 for(const [nomeV,opt] of [["PC",{}],["celular deitado",{ctx:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}}]]){
  /* A) o jogador começa, equipe 7 completa */
  {const {c,p,er}=await abre(b,Object.assign({url:URL},opt));const ini=await comeca(p,E7,0);
   await p.waitForTimeout(4200);const durante=await tenta(p);
   if(nomeV=="PC")await p.screenshot({path:'/tmp/ordem_durante.png'});
   await p.waitForFunction(()=>!FALS.on&&!FALS.tr,null,{timeout:40000,polling:100});await p.waitForTimeout(1200);const S=await amostras(p);const E=await evs(p);const L=linhas(E);const depois=await tenta(p);
   const lib=(S.find(x=>!x.tr&&x.t>(L.black||0)&&x.ic>0)||{}).t;
   const trv=S.filter(x=>x.t>=(L.black||0)+150&&L.fim!=null&&x.t<=L.fim);
   R(nomeV+" · jogador começa: ordem Black → falas → partida",L.black!=null&&L.blackFim!=null&&L.ini>=L.blackFim&&L.n==2&&lib>=L.fim&&lib<=L.fim+1000,
     "Black "+L.black+"–"+L.blackFim+" ms, falas "+L.ini+"–"+L.fim+" ms ("+L.n+"), habilidades acendem aos "+lib+" ms");
   R(nomeV+" · durante as falas: habilidades apagadas, sem Encerrar turno, passiva da Sakura sem clique, relógio parado",
     trv.length>20&&trv.every(x=>x.tr&&x.ic==0&&!x.endt&&x.pv==0&&x.anim),trv.length+" amostras; "+JSON.stringify(trv.find(x=>!(x.tr&&x.ic==0&&!x.endt&&x.pv==0&&x.anim))||"todas certas"));
   R(nomeV+" · tentar jogar no meio da fala não faz nada",!durante.escolheu&&!durante.bya&&durante.trava,JSON.stringify(durante));
   const fimS=S[S.length-1];R(nomeV+" · depois das falas: habilidades acesas, Encerrar turno de volta e dá para jogar",depois.escolheu&&fimS.ic>0&&fimS.endt&&!depois.trava,JSON.stringify({depois,fim:fimS}));
   ers.push(...er);await c.close()}
 }
 /* B) o bot começa: ele só joga depois das falas */
 {const {c,p,er}=await abre(b,{url:URL});const ini=await comeca(p,NS,1);await p.waitForFunction(()=>!FALS.on&&!FALS.tr,null,{timeout:40000,polling:100});await p.waitForTimeout(1200);await p.waitForTimeout(5000);const S=await amostras(p);const L=linhas(await evs(p));
  const jog=(S.find(x=>x.cur!==1||x.t2>1)||{}).t,lib=(S.find(x=>!x.tr&&x.t>(L.black||0))||{}).t;
  R("bot começa: espera as 3 falas e só então joga",ini.cur===1&&L.n==3&&jog!=null&&jog>L.fim&&lib>=L.fim&&lib<=L.fim+1000,
    "falas "+L.ini+"–"+L.fim+" ms, trava solta aos "+lib+" ms, bot passa a vez aos "+jog+" ms");
  ers.push(...er);await c.close()}
 /* C) sem diálogo: nada muda, dá para jogar logo depois do Black */
 {const {c,p,er}=await abre(b,{url:URL});await comeca(p,SEM,0);await p.waitForTimeout(1200);const r=await tenta(p);const S=await amostras(p);const L=linhas(await evs(p));
  R("sem diálogo: sem trava, joga logo depois do Black",r.escolheu&&!r.trava&&L.n==0&&S.every(x=>!x.tr),JSON.stringify(r)+" falas "+L.n);ers.push(...er);await c.close()}
 /* D) sair no meio das falas e começar outra partida */
 {const {c,p,er}=await abre(b,{url:URL});await comeca(p,E7,0);await p.waitForTimeout(4000);
  const r=await p.evaluate(()=>{showMenu();return {tr:FALS.tr,iv:FALS.iv,trava:falTrava()}});await amostras(p);
  await comeca(p,SEM,0);await p.waitForTimeout(1200);const r2=await tenta(p);await amostras(p);
  R("sair no meio das falas: trava desligada e a próxima partida joga normal",!r.tr&&!r.iv&&!r.trava&&r2.escolheu,JSON.stringify({r,r2}));ers.push(...er);await c.close()}
 /* E) partida acaba no meio das falas (render-se) */
 {const {c,p,er}=await abre(b,{url:URL});await comeca(p,E7,0);await p.waitForTimeout(4000);await p.evaluate(()=>{G.win=1;render()});await p.waitForTimeout(600);
  const r=await p.evaluate(()=>({tr:FALS.tr,iv:FALS.iv,bal:document.querySelectorAll('.fbal').length}));await amostras(p);
  R("fim da partida no meio das falas: trava desligada",!r.tr&&!r.iv,JSON.stringify(r));ers.push(...er);await c.close()}
 /* F) limite de segurança: se as falas travarem, a partida começa mesmo assim */
 {const {c,p,er}=await abre(b,{url:URL});await comeca(p,E7,0);await p.waitForTimeout(3000);await p.evaluate(()=>{FALS.ate=Date.now()+300});await p.waitForTimeout(800);
  const r=await tenta(p);const S=await amostras(p);const u=S[S.length-1];
  R("limite de segurança vencido: a partida começa",r.escolheu&&!r.trava&&u.ic>0&&u.endt,JSON.stringify({r,u}));ers.push(...er);await c.close()}
 /* G) online: o mesmo bloqueio */
 {const {c,p,er}=await abre(b,{url:URL});await comeca(p,E7,0,{online:1,me:0,gid:"teste-ordem-"+Date.now()});await p.waitForTimeout(4200);const d=await tenta(p);
  await p.waitForFunction(()=>!FALS.on&&!FALS.tr,null,{timeout:40000,polling:100});await p.waitForTimeout(1200);const a=await tenta(p);const S=await amostras(p);const L=linhas(await evs(p));const lib=(S.find(x=>!x.tr&&x.t>(L.black||0)&&x.ic>0)||{}).t;
  R("online: durante as falas não joga; depois joga",!d.escolheu&&d.trava&&a.escolheu&&lib>=L.fim&&lib<=L.fim+1000,JSON.stringify({d,a,fim:L.fim,lib}));ers.push(...er);await c.close()}
 const e2=ers.filter(e=>!/_blob|file:\/\/|net::|Failed to load resource|supabase|ERR_/.test(e));
 R("sem erro no console",e2.length==0,e2.slice(0,5).join(" | "));
 console.log(tudo?"TUDO OK":"HÁ FALHAS");await b.close()})();
