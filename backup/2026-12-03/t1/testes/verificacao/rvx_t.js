/* PARTE A: os efeitos nos 6 lugares, em 3 telas, com operações reais do motor dentro de um trecho de ação */
const {chromium,abre,partida,ok}=require('./rvx_lib');
const TM=[["none","gi","kf","sak"],["none","a17","gd","ar"]];
/* cada efeito: preparo (fora do trecho, sem anotar) e a jogada (dentro do trecho de ação) */
const EF={
 "buff ganho":{t:"buff",op:"add(u,'AURA',2)",ator:"aliado"},
 "debuff recebido":{t:"debuff",op:"add(u,'FRAG',2)",ator:"inimigo"},
 "ATORDOAMENTO":{t:"debuff",op:"add(u,'ATORD',1)",ator:"inimigo",ck:e=>e.tonto},
 "buff removido":{t:"remB",prep:"add(u,'AURA',3)",op:"rm(u,'AURA')",ator:"inimigo"},
 "buff roubado":{t:"rouba",prep:"add(u,'AURA',3)",op:"rm(u,'AURA');add(A,'AURA',3)",ator:"inimigo"},
 "efeito expirou":{t:"exp",prep:"add(u,'AURA',1)",op:"rm(u,'AURA')",ctx:"exp"},
 "debuffs purificados":{t:"purif",prep:"add(u,'FRAG',2);add(u,'EXP',2)",op:"u.st=u.st.filter(y=>!DB.includes(y.k))",ator:"aliado",txt:"PURIFICA todos os debuffs"},
 "debuff barrado por IMUNIDADE":{t:"bloq",prep:"add(u,'IMUN',2)",op:"add(u,'FRAG',2)",ator:"inimigo",ck:e=>e.por=="IMUN"},
 "buff barrado por ANTI-BUFF":{t:"bloq",prep:"add(u,'ANTIB',2)",op:"add(u,'AURA',2)",ator:"aliado",ck:e=>e.por=="ANTIB"},
 "cura":{t:"cura",prep:"u.hp=60",op:"heal(u,20)",ator:"aliado"},
 "cura bloqueada":{t:"curaBloq",prep:"u.hp=60;add(u,'BCURA',2)",op:"heal(u,20)",ator:"aliado"},
 "dano":{t:"dano",op:"hit(A,u,20)",ator:"inimigo",ck:e=>e.n>0&&!e.cr},
 "dano crítico":{t:"dano",op:"hit(A,u,20,'c')",ator:"inimigo",ck:e=>e.cr},
 "dano contínuo (DILACERAÇÃO)":{t:"pinga",prep:"add(u,'DILAC',99,2)",op:"hit(A,u,10,'f',1)",ctx:"inicio",ator:"inimigo",ck:e=>e.k=="DILAC"},
 "dano contínuo (SANGRAMENTO)":{t:"pinga",prep:"add(u,'SANG',3)",op:"u.mx-=10;u.hp=Math.min(u.hp,u.mx)",ctx:"inicio",ck:e=>e.k=="SANG"},
 "ARMADURA ganha":{t:"armG",op:"u.ar+=20",ator:"aliado"},
 "ARMADURA quebrada":{t:"armQ",prep:"u.ar=20",op:"u.ar=0",ctx:"inicio"},
 "BARREIRA ganha":{t:"barG",op:"u.br+=25",ator:"aliado"},
 "BARREIRA quebrada":{t:"barQ",prep:"u.br=15",op:"hit(A,u,30)",ator:"inimigo"},
 "dano absorvido":{t:"dano",prep:"u.br=40",op:"hit(A,u,20)",ator:"inimigo",ck:e=>e.n==0&&e.ab>0},
 "ESQUIVA":{t:"esq",prep:"add(u,'ESQ',2)",op:"G.ar=0;hit(A,u,20)",ator:"inimigo"},
 "REFLEXO":{t:"refl",prep:"add(u,'REFL',2)",op:"hit(A,u,20)",ator:"inimigo"},
 "IMORTALIDADE segurou":{t:"imort",prep:"add(u,'IMORT',2);u.hp=10",op:"hit(A,u,40)",ator:"inimigo"},
 "Energia ganha":{t:"recGanha",op:"G.ki[u.s]+=2",ator:"proprio",lado:1},
 "Energia roubada":{t:"recRouba",prep:"G.ki[0]=4;G.ki[1]=4",op:"G.ki[1-u.s]-=1;G.ki[u.s]+=1",ator:"proprio",lado:1},
 "Essência ganha":{t:"recGanha",op:"G.zk[u.s]+=1",ator:"proprio",lado:1},
 "derrotado":{t:"derrota",op:"hit(A,u,999,'f',1)",ator:"inimigo"},
 "reviveu":{t:"revive",prep:"u.alive=false;u.hp=0",op:"u.alive=true;u.hp=50",ator:"aliado"}};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ers=[];const res={};
 for(const [tela,ctx] of [["computador",{viewport:{width:1366,height:768}}],["celular em pé",{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}],["celular deitado",{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2}]].filter(t=>!process.env.TELA||t[0]==process.env.TELA)){
  const {c,p,er}=await abre(b,{ctx});let falhas=[];let shot=0;
  for(const [nome,E] of Object.entries(EF)){for(let i=0;i<6;i++){
    await partida(p,TM);
    const r=await p.evaluate(async([i,E])=>{const u=G.u[i],al=G.u.find(x=>x.s==u.s&&x!==u&&x.alive),ini=G.u.find(x=>x.s!=u.s&&x.alive);
     const A=E.ator=="aliado"?al:E.ator=="proprio"?u:ini;
     {const f=document.querySelector('#b .fw[data-bu="'+i+'"]');if(f)f.scrollIntoView({block:"center"})}
     u.st=u.st.filter(y=>!["ESQ","IMUN","REFL","INV","ANTIB","LIM","NVP","ANUL","ARM"].includes(y.k));u.br=0;u.ar=0;if(E.prep)eval(E.prep);render();await new Promise(z=>setTimeout(z,150));
     RVXQ.length=0;__EV.length=0;__NO.length=0;
     rvxRe({k:E.ctx||"acao",u:G.u.indexOf(A),sk:{t:E.txt||""}});G.su=A;try{eval(E.op)}catch(x){return{erro:String(x)}}G.su=null;G.ar=0;rvxPasso(null);render();
     await new Promise(z=>setTimeout(z,1300));
     const f=document.querySelector('#b .fw[data-bu="'+i+'"]'),pr=f&&f.getBoundingClientRect();
     const ev=__EV.filter(e=>e.t==E.t&&(e.i==i||(E.lado&&e.s!=null)));
     let perto=0;if(pr){const cx=pr.left+pr.width/2,cy=pr.top+pr.height/2;perto=__NO.filter(n=>Math.hypot(n.x-cx,n.y-cy)<Math.max(pr.width,pr.height)*2.2).length}
     const fora=__NO.filter(n=>n.w>0&&(n.x<-40||n.x>innerWidth+40)).length;
     return{ev:ev.map(e=>({t:e.t,i:e.i,s:e.s,tonto:e.tonto,por:e.por,n:e.n,cr:e.cr,ab:e.ab,k:e.k})),todos:__EV.map(e=>e.t+":"+e.i),nos:__NO.length,perto,fora}},[i,Object.assign({},E,{ck:undefined})]);
    const esc=EF[nome].lado&&nome!="Energia roubada"&&i>=3;/* Energia e Essência do inimigo ficam escondidas (?): nada aparece */
    const okk=r.ev&&r.ev.length&&(!EF[nome].ck||EF[nome].ck(r.ev[0]))&&(esc?r.nos==0:r.nos>0)&&(EF[nome].lado||r.perto>0);
    if(!okk)falhas.push(nome+" no lugar "+i+": "+JSON.stringify(r).slice(0,220));
    if(tela=="computador"&&i==0&&["debuff recebido","BARREIRA ganha","debuffs purificados","ESQUIVA"].includes(nome)){await p.screenshot({path:'/tmp/rvx_'+nome.replace(/ /g,'_')+'.png'})}
   }}
  ok(tela+": "+Object.keys(EF).length+" efeitos x 6 lugares",!falhas.length,falhas.length?falhas.length+" falhas: "+falhas.slice(0,6).join(" || "):Object.keys(EF).length*6+" casos");ers.push(...er);await c.close()}
 ok("sem erro no console",!ers.length,JSON.stringify(ers.slice(0,4)));await b.close()})();
