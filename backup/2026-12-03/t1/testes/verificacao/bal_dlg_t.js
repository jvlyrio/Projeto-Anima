/* diálogos do início da partida: cenários, ordem, tempo, balões, volume, mudo, japonês, sair, fim, reconectar, online */
const {chromium,abre,partida,ok}=require('./bal_lib');
const URL='http://127.0.0.1:8790/index.html';
const ID={"2a13b3":1,"7e1b8a":2,"30c715":3,"7bb6d2":4,"196c11":5,"bed51f":6,"01b253":7,"6c2b13":8};
const QUEM={1:"nar",2:"sas",3:"sak",4:"sas",5:"nar",6:"sas",7:"sak",8:"nar"};
function analisa(E,U){const st=E.filter(e=>e.ev=="voxfim"&&e.k=="start").map(e=>e.t),stEnd=st.length?Math.min(...st):null;
 const F=[];E.forEach(e=>{if(e.ev=="vox"&&ID[e.k])F.push({n:ID[e.k],ini:e.t})});
 F.forEach(f=>{const fim=E.find(e=>e.ev=="voxfim"&&ID[e.k]==f.n&&e.t>=f.ini);f.fim=fim&&fim.t;
  const bs=E.filter(e=>e.ev=="bal"&&e.t>=f.ini-50&&e.t<=(f.fim||1e9));f.bal=bs.map(b=>({dt:b.t-f.ini,bu:b.bu,quem:U[b.bu],grito:/fbalGrito/.test(b.cls),tx:b.tx.slice(0,14)}));
  const sai=E.filter(e=>e.ev=="balsai"&&e.t>=(f.fim||0)).map(e=>e.t)[0];f.sai=sai!=null&&f.fim?sai-f.fim:null});
 return {stEnd,F}}
function confere(nome,A,esp){const seq=A.F.map(f=>f.n);let bom=JSON.stringify(seq)===JSON.stringify(esp);const det=[];
 if(esp.length){if(!(A.stEnd!=null&&A.F[0]&&A.F[0].ini>=A.stEnd))bom=false;det.push("Black termina "+A.stEnd+" ms, 1ª fala "+(A.F[0]&&A.F[0].ini));
  A.F.forEach((f,j)=>{const pv=A.F[j-1];const gap=pv?f.ini-pv.fim:f.ini-A.stEnd;if(gap<200||gap>520)bom=false;
   const b0=f.bal[0];if(!b0||b0.dt>200||b0.quem!==QUEM[f.n])bom=false;if(f.sai==null||f.sai>450)bom=false;
   det.push(f.n+"("+(b0&&b0.quem)+") pausa "+gap+" ms, balão +"+(b0&&b0.dt)+" ms, fecha +"+f.sai+" ms"+(f.bal.length>1?", 2º balão aos "+f.bal[1].dt+" ms":"")+(b0&&b0.grito?", grito":""))});
  const f7=A.F.find(f=>f.n==7);if(f7&&!(f7.bal.length==2&&Math.abs(f7.bal[1].dt-3950)<120))bom=false;
  const f5=A.F.find(f=>f.n==5);if(f5&&!f5.bal[0].grito)bom=false}
 ok(nome+": toca "+(esp.length?esp.join(", "):"nada"),bom,"tocou ["+seq.join(", ")+"] · "+det.join(" | "));return bom}
const T=(a,b)=>[a,b];
const CEN=[
 ["Naruto x Sasuke sem Sakura",T(["gd","nar","gi","a17"],["gu","sas","ar","tr"]),[1,2]],
 ["Naruto + Sakura x Sasuke",T(["gd","nar","sak","a17"],["gu","sas","ar","tr"]),[1,2,3]],
 ["Naruto x Sasuke + Sakura",T(["gd","nar","gi","a17"],["gu","sas","sak","tr"]),[1,2]],
 ["Sasuke (time 2) x Naruto (time 1, Sakura junto)",T(["gu","gi","nar","sak"],["gd","a17","sas","tr"]),[1,2,3]],
 ["Naruto + Sasuke no mesmo time",T(["gd","nar","sas","a17"],["gu","gi","ar","tr"]),[4,5,6]],
 ["Naruto + Sasuke + Sakura no mesmo time",T(["gd","nar","sas","sak"],["gu","gi","ar","tr"]),[7,8]],
 ["Naruto + Sasuke + Sakura x Sasuke",T(["gd","nar","sas","sak"],["gu","sas","ar","tr"]),[7,8]],
 ["Naruto líder x Sasuke",T(["nar","gd","gi","a17"],["gu","sas","ar","tr"]),[]],
 ["Sasuke líder com Naruto no time",T(["sas","nar","gi","a17"],["gu","gd","ar","tr"]),[]],
 ["Naruto e Sasuke líderes",T(["nar","sak","gi","a17"],["sas","gd","ar","tr"]),[]]];
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let tudo=1;const ers=[];
 for(const [nome,tm,esp] of CEN){const {c,p,er}=await abre(b,{url:URL});const E=await partida(p,tm,esp.length?27000:12000);
  const U=await p.evaluate(()=>G.u.map(u=>u.c));tudo&=confere(nome,analisa(E,U),esp);ers.push(...er);await c.close()}
 /* volume de voz 40% e mudo */
 {const {c,p,er}=await abre(b,{url:URL});await p.evaluate(()=>{VOL.v=40;VOL.g=100});const E=await partida(p,T(["gd","nar","sas","a17"],["gu","gi","ar","tr"]),8500);
  const g=await p.evaluate(()=>({vg:VG&&+VG.gain.value.toFixed(3),v:+vol("v").toFixed(3)}));ok("volume de voz 40%: as falas seguem o controle de voz",Math.abs(g.vg-g.v)<.01&&E.some(e=>e.ev=="vox"&&ID[e.k]),JSON.stringify(g));ers.push(...er);await c.close()}
 {const {c,p,er}=await abre(b,{url:URL});await p.evaluate(()=>{VOL.g=0});const E=await partida(p,T(["gd","nar","sas","sak"],["gu","gi","ar","tr"]),25000);
  const U=await p.evaluate(()=>G.u.map(u=>u.c));const A=analisa(E,U);const g=await p.evaluate(()=>VG&&VG.gain.value);
  ok("mudo: volume 0 e os balões aparecem com a duração do áudio",g===0&&confere("  mudo",A,[7,8]),"ganho da voz "+g);ers.push(...er);await c.close()}
 {const {c,p,er}=await abre(b,{url:URL,dub:"ja"});const E=await partida(p,T(["gd","nar","sas","sak"],["gu","gi","ar","tr"]),25000);const U=await p.evaluate(()=>G.u.map(u=>u.c));
  confere("dublagem japonesa escolhida",analisa(E,U),[7,8]);ers.push(...er);await c.close()}
 /* sair da partida e fim da partida no meio de uma fala */
 for(const [nome,acao] of [["sair da partida (menu)",()=>showMenu()],["fim da partida",()=>{G.win=1;render()}]]){if(process.env.SO_SAIR!=null&&0)continue;const {c,p,er}=await abre(b,{url:URL});
  await partida(p,T(["gd","nar","sas","a17"],["gu","gi","ar","tr"]),9000);const t0=await p.evaluate(()=>performance.now());const t1=await p.evaluate(a=>{eval('('+a+')')();return performance.now()},acao.toString());await p.waitForTimeout(800);
  const r=await p.evaluate(t0=>({bal:document.querySelectorAll(".fbal").length,voz:[...VOX].filter(h=>!h.ended&&!h.paused).length,ev:__E.filter(e=>e.t>t0).map(e=>e.ev+":"+(e.k||"")+"@"+Math.round(e.t-t0))}),t1);
  await p.waitForTimeout(6000);const dep=await p.evaluate(t0=>__E.filter(e=>e.ev=="vox"&&e.t>t0).length,t0);
  ok(nome+": a voz para e o balão fecha na hora, e nada mais toca",r.bal==0&&r.voz==0&&dep==0,JSON.stringify(r));ers.push(...er);await c.close()}
 /* reconectar numa partida online em andamento: não repete */
 {const {c,p,er}=await abre(b,{url:URL});await p.evaluate(()=>{G._ttOn=1});
  const E=await p.evaluate(async()=>{__E.length=0;G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0});G.tm=[["gd","nar","sas","a17"],["gu","gi","ar","tr"]];newGame();G.online=1;G.me=0;G.gid="teste-sala-1";G.scr="p";G.intro=0;G.annB=1;render();await new Promise(z=>setTimeout(z,8000));
   /* simula a volta: a página recarrega (memória zerada) e a partida volta igual */
   falIniPara();G._falK=null;FALS.k=null;__E.length=0;phaseAnn("battle",1);await new Promise(z=>setTimeout(z,9000));return __E.filter(e=>e.ev=="vox").map(e=>e.k)});
  ok("online: reconectar na mesma partida não repete o diálogo",E.length==1&&E[0]=="start",JSON.stringify(E));await p.evaluate(()=>{try{localStorage.removeItem("za_falini")}catch(e){}});ers.push(...er);await c.close()}
 /* online: os dois jogadores (assento 0 e 1) ouvem e veem o mesmo diálogo, no personagem certo */
 {const R=[];for(const me of [0,1]){const {c,p,er}=await abre(b,{url:URL});
   const E=await p.evaluate(async me=>{__E.length=0;G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0});G.tm=[["gd","nar","sak","a17"],["gu","sas","ar","tr"]];newGame();G.online=1;G.me=me;G.gid="teste-sala-2-"+me;G.scr="p";G.intro=0;G.annB=1;render();await new Promise(z=>setTimeout(z,24000));
    return __E.filter(e=>e.ev=="vox"&&e.k!="start"||e.ev=="bal").map(e=>e.ev=="vox"?e.k:"bal@"+e.bu)},me);R.push(E);ers.push(...er);await c.close()}
  ok("online: assento 0 e assento 1 têm o mesmo diálogo e o balão no mesmo personagem",JSON.stringify(R[0])===JSON.stringify(R[1])&&R[0].length>=6,JSON.stringify(R[0])+" | "+JSON.stringify(R[1]))}
 const e2=ers.filter(x=>!/404/.test(x));ok("sem erro no console",!e2.length,JSON.stringify(e2.slice(0,4)));await b.close()})();
