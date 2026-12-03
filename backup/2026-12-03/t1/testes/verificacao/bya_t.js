/* Byakugou ligado pelo jogador (clique na passiva da Sakura) antes de agir: a conferência do servidor tem de aceitar */
const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const FILE=process.argv[2];
 const b=await chromium.launch();const c=await b.newContext();await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1'].forEach(k=>localStorage.setItem(k,'1'))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
 const r=await p.evaluate(async()=>{const out=[];
  const joga=async(PV,liga,forja)=>{G.pve=PV;G.bot=1;G.ann=0;G.intro=1;G.online=0;G.mode="d";G.tutp=0;G.sim=0;G.fd=PV.campo;G.tm=JSON.parse(JSON.stringify(PV.tm));G.curF=PV.cur;G._pveNovo=1;
   newGame();G.curF=null;G.scr="p";let g=0,lig=0;
   while(G.win==null&&g<200){g++;const l=G.cur;G.q=[];G.sel=null;
    if(l==1)pveBotPensa();else{
     const s=G.u.find(u=>u.c=="sak"&&u.s==0&&u.alive);
     if(liga&&s&&sakSt(s)>=1&&!s.bya){s.bya=1;lig++}           /* o clique na passiva */
     if(forja){G.u.filter(u=>u.s==1&&u.alive)[0].bya=1}          /* fraude: mexe num personagem do bot */
     const b0=G.bp;G.bp=1;try{greedy(0)}finally{G.bp=b0}}
    RFZ=0;G.g2v=0;G.scr='p';endTurn();RFZ=0;G.g2v=0;await new Promise(z=>setTimeout(z,0))}
   const id=G.gid;G._prk=id;recGuarda(id);const pk=recLer(id);G.pve=null;return{pk,win:G.win,lig}};
  for(const [nome,PV,liga,forja] of [
    ['mutador sem tanques, Byakugou ligado',{id:"l:pvbya001",modo:"mut",tm:[["none","sak","nar","sas"],["none","gg","kir","jw"]],cur:0,campo:"konoha",blv:4,mods:null,mut:"sem_tanque",car:null,ecos:true},1,0],
    ['bot comum, Byakugou ligado',{id:"l:pvbya002",modo:"espelho",tm:[["none","sak","gu","tu"],["none","sak","gu","tu"]],cur:0,campo:"cell",blv:4,mods:null,mut:null,car:null,ecos:true},1,0],
    ['sem ligar (controle)',{id:"l:pvbya003",modo:"espelho",tm:[["none","sak","gu","tu"],["none","nar","kir","jw"]],cur:0,campo:"cell",blv:4,mods:null,mut:null,car:null,ecos:true},0,0],
    ['fraude: Byakugou num personagem do bot',{id:"l:pvbya004",modo:"espelho",tm:[["none","sak","gu","tu"],["none","nar","kir","jw"]],cur:0,campo:"cell",blv:4,mods:null,mut:null,car:null,ecos:true},0,1]]){
   const A=await joga(PV,liga,forja);const pre=JSON.stringify(A.pk).match(/"bya":\d/g)||[];
   const sv=srvConfere(JSON.parse(JSON.stringify(A.pk)),{gid:A.pk.id,pve:PV});
   const sv2=srvConfere(JSON.parse(JSON.stringify(A.pk)),{gid:A.pk.id});
   out.push({nome,ligou:A.lig,vence:A.win,bya_no_pacote:pre.length,pve:sv.ok?('ok '+sv.res):sv.motivo,comum:sv2.ok?('ok '+sv2.res):sv2.motivo})}
  return out});
 r.forEach(x=>console.log(JSON.stringify(x)));console.log('erros',er.length,er.slice(0,3));await b.close()})()
