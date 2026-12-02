/* ===== Desafios: modo demonstração (só no link de teste) =====
   Carregado pelo arquivo do jogo apenas quando não há window.ZA_VER (o build do site sempre define,
   então o site nunca carrega este arquivo). Sem conta, ou com o servidor ainda sem o SQL dos Desafios,
   o hub abre com dados locais: dá para ver todas as telas e jogar as lutas de cada modo.
   Nada é gravado no servidor e nada vale recompensa. O combate é o mesmo dos Desafios (G.pve). */
(function(){
if(typeof PVE!=="object"||window.ZA_VER)return;
PVE.dm=1;
const DK="za_pvdemo",CAMPOS=["cell","konoha","carth","maria","aincrad","makai"];
const CHEFES=[
 {ord:1,nome:"Guerreiros Z",time:["cl","gu","g2","bj"],mods:{ki:1},mnome:"Energia extra: +1 de Energia por turno"},
 {ord:2,nome:"Deuses do Universo",time:["gd","gi","gg","kf"],mods:{br:30},mnome:"Começa com 30 de BARREIRA"},
 {ord:3,nome:"Vila da Folha",time:["bo","sak","sas","nar"],mods:{cura:5},mnome:"Cura passiva: recupera 5 de HP por turno"},
 {ord:4,nome:"Tropa de Exploração",time:["none","eren","lv","mik"],mods:{rd:15},mnome:"+15% de REDUÇÃO DE DANO"},
 {ord:5,nome:"Convidados",time:["none","kir","jw","ar"],mods:{hpm:20},mnome:"+20 de HP máximo"}];
const MUTS=[["meia_energia","Energia escassa","A Energia do primeiro turno de cada time cai pela metade."],["campo","Campo fixo","O campo da semana é o mesmo em todas as lutas."],
 ["um_anime","Um anime só","Os 4 do time (líder e 3 personagens) são do mesmo anime."],["sem_tanque","Sem tanques","Nenhum personagem da classe Tanque nos dois times."],
 ["meio_hp","Meia vida","Todos os personagens começam com metade do HP."],["recarga","Recarga lenta","Toda habilidade com recarga fica com 1 turno a mais."],
 ["dano20","Fúria","Todos causam 20% a mais de dano (DANO FIXO não muda)."]];
const METAS=[["turnos","Vença em até 8 turnos seus",8],["turnos","Vença em até 10 turnos seus",10],["sem_baixa","Vença sem perder nenhum personagem",0],["hp","Vença com pelo menos 150 de HP somado",150]];
const hoje=()=>new Date(Date.now()-3*3600e3).toISOString().slice(0,10);
const segunda=()=>{const d=new Date(Date.now()-3*3600e3);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10)};
let D=(()=>{try{const v=JSON.parse(localStorage.getItem(DK)||"null");if(v&&v.v===1)return v}catch(e){}return null})()||{v:1,cor:{},rec:{},ck:{},ckDia:"",dia:{d:"",tent:0},seq:{n:0,ult:""},sorteio:null,mut:0,lutas:{}};
const grava=()=>{try{localStorage.setItem(DK,JSON.stringify(D))}catch(e){}};
const rnd=s=>pveRng(s),pick=(r,a)=>a[Math.floor(r()*a.length)];
function time(seed,regra,lider){const r=rnd(seed);let pool=ROS.filter(k=>C[k]&&!(regra==="sem_tanque"&&cls(k).includes("Tanque")));
 if(regra==="um_anime"){const us=[...new Set(pool.map(cqUni))].filter(u=>pool.filter(k=>cqUni(k)===u).length>=4).sort();const u=pick(r,us);pool=pool.filter(k=>cqUni(k)===u)}
 const t=[];[["Tanque","Lutador"],["Carregador","Blaster"],["Suporte","Debuffer"]].forEach(g=>{let c=pool.filter(k=>!t.includes(k)&&cls(k).some(x=>g.includes(x)));if(!c.length)c=pool.filter(k=>!t.includes(k));t.push(pick(r,c))});
 const resto=pool.filter(k=>!t.includes(k));return[lider&&resto.length?pick(r,resto):"none"].concat(t)}
const campo=s=>pick(rnd(s+":c"),CAMPOS);
function valida(t,regra){if(!Array.isArray(t)||t.length!==4||t.some(x=>!x))return"time";const a=t.slice(1);if(new Set(a).size!==3)return"repetido";if(a.includes(t[0]))return"lider";
 if(regra==="um_anime"&&new Set(t.filter(k=>k!=="none").map(cqUni)).size!==1)return"um_anime";if(regra==="sem_tanque"&&t.some(k=>C[k]&&cls(k).includes("Tanque")))return"sem_tanque";return null}
const mutAtual=()=>{const m=MUTS[D.mut%MUTS.length];return{id:m[0],regra:m[0],nome:m[1],descr:m[2]}};
const semSeed=()=>"mut:"+segunda()+":"+mutAtual().regra;
function diaAtual(){const s="dia:"+hoje();const m=METAS[Math.floor(rnd(s+":m")()*METAS.length)];return{dia:hoje(),seed:s,time_jog:time(s+":j",null,true),time_bot:time(s+":b",null,true),campo:campo(s),meta:{tipo:m[0],texto:m[1],n:m[2]}}}
if(D.dia.d!==hoje())D.dia={d:hoje(),tent:0};
let NID=0;const nid=()=>"l:pvdemo"+Date.now().toString(36)+(NID++);
function luta(modo,rod,tm,cp,blv,extra){const id=nid();const L=Object.assign({id,modo,rodada:rod,tm,cur:Math.floor(rnd(id)()*2),campo:cp,blv,mods:null,mut:null,car:null,ecos:true},extra||{});D.lutas={};D.lutas[id]=L;return L}
function proxima(m){const c=D.cor[m];const rod=c.n+1,s=c.seed+":"+rod;let tb,blv,ex={};
 if(m==="torre"){blv=rod<=10?2:rod<=25?3:4;if(rod%10===0){const ch=CHEFES[(rod/10-1)%5];tb=ch.time;ex={mods:ch.mods,chefe:ch.nome,mnome:ch.mnome}}else tb=time(s,null,rod>10)}
 else if(m==="sobre"){blv=rod<=3?2:rod<=7?3:4;tb=time(s,null,rod>7);if(rod>10){const rd=Math.min(30,5*Math.ceil((rod-10)/5));ex={mods:{rd},mnome:"+"+rd+"% de REDUÇÃO DE DANO"}}}
 else{const ch=CHEFES[rod-1];if(!ch)return null;blv=4;tb=ch.time;ex={mods:ch.mods,chefe:ch.nome,mnome:ch.mnome}}
 ex.car=c.car||null;return luta(m,rod,[[c.time[0]].concat(c.vivos),tb.slice()],campo(s),blv,ex)}
/* o que o servidor faria em cada chamada, aqui no aparelho */
function local(f,a){a=a||{};
 if(f==="pve_comeca")return{ok:true};
 if(f==="pve_encerra"){delete D.cor[a.p_modo];grava();return{ok:true}}
 if(f==="pve_ranking")return{ok:true,lista:D.rec.mut!=null?[{pos:1,nick:"Você (demonstração)",turnos:D.rec.mut,eu:true}]:[]};
 if(f==="pve_sorteio"){if(D.sorteio&&D.sorteio.rerol&&a.p_novo)return{ok:false,motivo:"ja_rerolou"};if(D.sorteio&&!a.p_novo)return Object.assign({ok:true},D.sorteio);
  const s="sort:"+Date.now();D.sorteio={tm:[time(s+":j",null,true),time(s+":b",null,true)],rerol:!!(D.sorteio&&a.p_novo)};grava();return Object.assign({ok:true},D.sorteio)}
 if(f!=="pve_inicia")return{ok:false,motivo:"modo"};
 const m=a.p_modo,args=a.p_args||{};
 if(["torre","sobre","boss"].includes(m)){
  if(args.checkpoint){const ck=D.ck.torre||0;if(!ck)return{ok:false,motivo:"sem_checkpoint"};if(D.ckDia===hoje())return{ok:false,motivo:"checkpoint_usado"};
   D.ckDia=hoje();const t=D.ckTime;D.cor.torre={seed:"torre:"+Date.now(),time:t,vivos:t.slice(1),n:ck,ck,car:null,turnos:0}}
  else if(args.time){if(D.cor[m])return{ok:false,motivo:"em_andamento"};const e=valida(args.time,null);if(e)return{ok:false,motivo:e};
   D.cor[m]={seed:m+":"+Date.now(),time:args.time.slice(),vivos:args.time.slice(1),n:0,ck:0,car:null,turnos:0};if(m==="torre"){D.ckTime=args.time.slice();D.ck.torre=0}}
  else if(!D.cor[m])return{ok:false,motivo:"sem_corrida"};
  const L=proxima(m);grava();return L?{ok:true,luta:L}:{ok:false,motivo:"fim"}}
 if(m==="mut"){const M=mutAtual(),e=valida(args.time,M.regra);if(e)return{ok:false,motivo:e};const s=semSeed();
  return{ok:true,luta:luta("mut",1,[args.time.slice(),time(s,M.regra,true)],M.regra==="campo"?campo(s):campo(s+Date.now()),4,{mut:M.regra,mnome:M.nome,mdescr:M.descr,semana:segunda()})}}
 if(m==="dia"){const d=diaAtual();D.dia.tent++;grava();return{ok:true,premiada:D.dia.tent===1,luta:luta("dia",D.dia.tent,[d.time_jog.slice(),d.time_bot.slice()],d.campo,3,{meta:d.meta.tipo,mtexto:d.meta.texto,mn:d.meta.n,dia:d.dia})}}
 if(m==="sorteio"){if(!D.sorteio)return{ok:false,motivo:"sem_sorteio"};const tm=D.sorteio.tm;D.sorteio=null;grava();return{ok:true,luta:luta("sorteio",1,tm,campo("s"+Date.now()),4)}}
 if(m==="espelho"){const e=valida(args.time,null);if(e)return{ok:false,motivo:e};return{ok:true,luta:luta("espelho",1,[args.time.slice(),args.time.slice()],campo("e"+Date.now()),4)}}
 return{ok:false,motivo:"modo"}}
function hub(){const M=mutAtual(),d=diaAtual(),cor=m=>D.cor[m]?{n:D.cor[m].n,vivos:D.cor[m].vivos,time:D.cor[m].time,car:D.cor[m].car,ck:D.cor[m].ck,turnos:D.cor[m].turnos}:null;
 return{ok:true,demo:true,ranking:true,xp:{hoje:0,semana:0,teto_dia:300,teto_semana:1500,valores:{torre_andar:10,torre_chefe:40,sobre_bot:10,boss_luta:30,boss_zerar:100,mut_vitoria:100,dia_meta:100,dia_vitoria:30,sorteio:40,espelho:40}},
  torre:{rec:D.rec.torre||null,corrida:cor("torre"),ck:!D.cor.torre&&D.ck.torre?D.ck.torre:null,ck_pode:!D.cor.torre&&!!D.ck.torre&&D.ckDia!==hoje()},
  sobre:{rec:D.rec.sobre||null,corrida:cor("sobre")},boss:{rec:D.rec.boss||null,corrida:cor("boss"),chefes:CHEFES},
  mut:{semana:segunda(),id:M.id,nome:M.nome,descr:M.descr,regra:M.regra,campo:campo(semSeed()),time_bot:time(semSeed(),M.regra,true),rec:D.rec.mut!=null?D.rec.mut:null,pos:D.rec.mut!=null?1:null,ganhou:false},
  dia:{dia:d.dia,time_jog:d.time_jog,time_bot:d.time_bot,campo:d.campo,meta:d.meta,tent:D.dia.tent,seq:{n:D.seq.n,melhor:D.seq.n,folga:true}},
  sorteio:{premio:false,atual:D.sorteio},espelho:{premio:false},pers:{feitas:0,bonus:300}}}
/* fim da luta: o resultado que o servidor devolveria, tirado do estado final da batalha */
function resultado(L){const venceu=G.win===0,est=venceu?"v":G.win===2?"e":"d",f=pveFimEst(),tc=f.tc,p={modo:L.modo,estado:est,rodada:L.rodada,turnos:tc,demo:1};
 if(["torre","sobre","boss"].includes(L.modo)){const c=D.cor[L.modo];if(c){
  if(venceu){const nn=c.n+1,hp={};f.u.forEach(x=>{if(x.v&&c.vivos.includes(x.c)){let h=x.hp;if(L.modo==="sobre"&&nn%5===0)h=Math.min(x.mx,h+Math.round(.15*x.mx));hp[x.c]=h}});
   c.n=nn;c.vivos=c.vivos.filter(k=>k in hp);c.car={hp,ki:f.ki,zk:f.zk};c.turnos+=tc;if(L.modo==="torre"&&nn%5===0){c.ck=nn;D.ck.torre=nn}
   if(L.modo!=="boss"){const r=D.rec[L.modo]||0;p.recorde={novo:nn>r,valor:Math.max(nn,r)};D.rec[L.modo]=Math.max(nn,r)}
   if(L.modo==="boss"&&nn>=5){const r=D.rec.boss;p.recorde={novo:r==null||c.turnos<r,valor:r==null?c.turnos:Math.min(r,c.turnos)};D.rec.boss=p.recorde.valor;c.fim=1}}
  else c.fim=1;
  p.corrida={modo:L.modo,n:c.n,vivos:c.vivos,time:c.time,car:c.car,turnos:c.turnos,ck:c.ck,fim:!!c.fim,zerou:L.modo==="boss"&&c.n>=5,ck_pode:L.modo==="torre"&&!!c.fim&&c.ck>0&&D.ckDia!==hoje()};
  if(c.fim)delete D.cor[L.modo]}}
 else if(L.modo==="mut"&&venceu){const r=D.rec.mut;p.recorde={novo:r==null||tc<r,valor:r==null?tc:Math.min(r,tc)};D.rec.mut=p.recorde.valor}
 else if(L.modo==="dia"){const sb=G.u.filter(x=>x.s===0&&!x.sb).every(x=>x.alive),hp=f.u.filter(x=>x.v).reduce((a,x)=>a+x.hp,0);
  const ok=venceu&&(L.meta==="turnos"?tc<=L.mn:L.meta==="sem_baixa"?sb:hp>=L.mn);p.meta={texto:L.mtexto,cumpriu:ok};p.premiada=L.rodada===1;
  if(venceu&&L.rodada===1&&D.seq.ult!==hoje()){D.seq.n=D.seq.ult===new Date(Date.now()-27*3600e3).toISOString().slice(0,10)?D.seq.n+1:1;D.seq.ult=hoje();p.seq={novo:1,n:D.seq.n}}}
 grava();return p}
/* encaixes: quando não há conta (ou o servidor não tem os Desafios), tudo passa por aqui */
const _hub=pvHubLer,_rpc=pvRpc,_pers=pvPersLer,_fim=pveFimLuta,_pfp=prgFimPartida,_desf=showDesafios;
pvHubLer=async function(){if(cqOn()){const r=await _hub();if(r){PVE.demo=0;return r}}PVE.demo=1;PVE.erro="";PVE.hub=hub();return PVE.hub};
pvRpc=async function(f,a){return PVE.demo?local(f,a):_rpc(f,a)};
pvPersLer=async function(){if(!PVE.demo)return _pers();PVE.pers={bonus:300,lista:[]};PVE.persAt=Date.now();return PVE.pers};
pveFimLuta=function(id){if(!PVE.demo||!G.pve)return _fim(id);const p=resultado(G.pve);PVE.fim={id,st:"ok",r:{ok:true,pve:p},demo:1};try{if(G.scr==="p"&&G.win!=null)endScreen()}catch(e){}};
prgFimPartida=function(me){if(G.pve&&PVE.demo&&!G.online){if(G._pvdf===G.pve.id)return;G._pvdf=G.pve.id;try{pveFimLuta(G.pve.id)}catch(e){}return}return _pfp.apply(this,arguments)};
showDesafios=function(){const r=_desf.apply(this,arguments);try{const c=document.querySelector(".dsfcorpo");if(c&&!cqOn()){const n=mk("div","mxmsvz dsfdemo","<b>Modo demonstração (só no link de teste)</b><p>Sem conta, os Desafios rodam aqui no aparelho com dados de exemplo: dá para ver todas as telas e jogar as lutas. Nada é gravado e nada vale recompensa.</p>");
  const tr=mk("button","lam","Trocar o mutador da semana");tr.onclick=()=>{D.mut=(D.mut+1)%MUTS.length;grava();PVE.hub=hub();showDesafios()};
  const zr=mk("button","lam","Zerar a demonstração");zr.onclick=()=>{D={v:1,cor:{},rec:{},ck:{},ckDia:"",dia:{d:hoje(),tent:0},seq:{n:0,ult:""},sorteio:null,mut:D.mut,lutas:{}};grava();PVE.hub=hub();showDesafios()};
  const bt=mk("div","dsfbt");bt.append(tr,zr);n.append(bt);c.before(n)}}catch(e){}return r};
})();
