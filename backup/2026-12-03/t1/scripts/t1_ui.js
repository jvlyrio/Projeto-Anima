/* ===== Temporada 1: moldura da ranqueada que evolui (7 etapas) e molduras dos Desafios =====
   Arte do dono, sem filtro de cor. Quem diz a etapa, o progresso e o que a conta tem é o servidor
   (t1rk_minha, pve_t1); aqui só se desenha. A etapa 7 (Monarca) usa a arte da 6 até a do Monarca chegar. */
Object.assign(IMG,{pfm_t1_1:"/_blob/36d5543be7cdf49f7c19a086f13d0f65",pfm_t1_2:"/_blob/b308217fbbb8d0221fb4c1d723e1dd73",pfm_t1_3:"/_blob/7ea2cfc4adedb776448224202cfff729",
 pfm_t1_4:"/_blob/1427c17027caf5685bf4ce9bc5d32321",pfm_t1_5:"/_blob/bc8e097a2f79a36764635a11a50a17fe",pfm_t1_6:"/_blob/3e9d531932f427514d654a442cb82a9c",
 pfm_t1_7:"/_blob/3e9d531932f427514d654a442cb82a9c",
 pfm_t1_pve_torre:"/_blob/c9597f394c032a1b915c587e77fdc22c",pfm_t1_pve_sobrevivencia:"/_blob/db1d6f08846393a1ee6b6437e832b957",
 pfm_t1_pve_boss_rush:"/_blob/7a075a331e79f48a2278d6c619d56a4c",pfm_t1_pve_mutadores:"/_blob/2d1e963b1e367bd2537621c5a00e2854",
 pfm_t1_pve_desafio_do_dia:"/_blob/395334f621424c3dfb729a236fd4d264",pfm_t1_pve_sorteio_total:"/_blob/fba538233cd6b99f9db9eb0ddae8c52a",
 pfm_t1_pve_espelho:"/_blob/c716cd3234eb5e37dc6a692a93ed7114",pfm_t1_pve_desafios_por_personagem:"/_blob/a86e718939052177caaa9ff81ebfe6d8"});
const T1={rk:null,pv:null,atRk:0,atPv:0,emRk:0,emPv:0,off:0,demo:null,av:{}};
try{const v=JSON.parse(localStorage.getItem("za_t1rk")||"null");if(v&&typeof v=="object")T1.rk=v}catch(e){}
/* modo, nome, arte, ícone do modo, como libera */
const T1PV=[["torre","Torre","pfm_t1_pve_torre","torre",n=>"Chegue ao andar "+n+" da Torre"],
 ["sobre","Sobrevivência","pfm_t1_pve_sobrevivencia","sobre",n=>"Vença "+n+" bots numa corrida da Sobrevivência"],
 ["boss","Boss rush","pfm_t1_pve_boss_rush","boss",()=>"Zere o Boss rush"],
 ["mut","Mutadores","pfm_t1_pve_mutadores","mut",n=>"Vença o mutador em "+n+" semanas diferentes"],
 ["dia","Desafio do dia","pfm_t1_pve_desafio_do_dia","dia",n=>"Cumpra a meta do Desafio do dia em "+n+" dias (não precisam ser seguidos)"],
 ["sorteio","Sorteio total","pfm_t1_pve_sorteio_total","sorteio",n=>"Vença "+n+" lutas no Sorteio total"],
 ["espelho","Espelho","pfm_t1_pve_espelho","espelho",n=>"Vença "+n+" lutas no Espelho"],
 ["pm","Desafios por personagem","pfm_t1_pve_desafios_por_personagem","pers",n=>n>1?"Complete todos os Desafios por personagem de "+n+" meses":"Complete todos os Desafios por personagem de um mês"]];
const T1META={torre:25,sobre:25,boss:1,mut:4,dia:14,sorteio:20,espelho:15,pm:1};
const t1Rk=mo=>{const m=/^tp_t1rk_([1-7])$/.exec(mo||"");return m?+m[1]:0};
const t1Pv=mo=>{const m=/^pve:t1_([a-z]+)$/.exec(mo||"");return m?T1PV.find(x=>x[0]===m[1])||null:null};
const t1EhMo=mo=>!!(t1Rk(mo)||t1Pv(mo));
/* a etapa da conta: null = ainda não se sabe (sem servidor ou não carregou) */
const t1Etapa=()=>T1.rk&&typeof T1.rk.etapa=="number"?T1.rk.etapa:null;
function t1MoArte(mo){const r=t1Rk(mo);if(r)return IMG["pfm_t1_"+r]||null;const p=t1Pv(mo);return p?IMG[p[2]]||null:null}

/* ---- servidor (ou a demonstração do link de teste) ---- */
async function t1Rpc(f,a){if(T1.demo)return T1.demo(f,a||{});return O.db.rpc(f,a||{})}
const t1Pode=()=>!!T1.demo||cqOn();
/* servidor sem as funções novas: T1.off (no link de teste a demonstração assume) */
async function t1RkLer(f,de){if(!t1Pode()||T1.emRk)return T1.rk;if(!f&&T1.rk&&Date.now()-T1.atRk<20000&&T1.atRk)return T1.rk;T1.emRk=1;let falta=0;
 try{const r=await t1Rpc("t1rk_minha");if(r&&typeof r.etapa=="number"){T1.rk=r;T1.atRk=Date.now();if(!T1.demo){T1.off=0;try{localStorage.setItem("za_t1rk",JSON.stringify(r))}catch(e){}}t1Sobe()}}
 catch(e){if(pmFaltaErro(e)){T1.off=1;falta=1}}finally{T1.emRk=0}
 if(falta&&!de&&T1.demo)return t1RkLer(1,1);return T1.rk}
async function t1PvLer(f,de){if(!t1Pode()||T1.emPv)return T1.pv;if(!f&&T1.pv&&Date.now()-T1.atPv<20000)return T1.pv;T1.emPv=1;let falta=0;
 try{const r=await t1Rpc("pve_t1");if(r&&Array.isArray(r.lista)){T1.pv=r;T1.atPv=Date.now()}}catch(e){if(pmFaltaErro(e)){T1.off=1;falta=1}}finally{T1.emPv=0}
 if(falta&&!de&&T1.demo)return t1PvLer(1,1);return T1.pv}
/* subiu de etapa com a moldura equipada: o perfil publicado passa a mostrar a etapa nova */
function t1Sobe(){try{const e=t1Etapa(),p=pfLer();if(e>=1&&t1Rk(p.mo)&&t1Rk(p.mo)!==e&&!T1.demo){p.mo="tp_t1rk_"+e;pfGrava(p)}}catch(e){}}

/* ---- nomes ---- */
{const _n=cqNome;cqNome=function(id){const r=t1Rk(id);if(r)return "Temporada 1 · Ranqueada ("+RKN[r-1]+")";const p=t1Pv(id);if(p)return "Temporada 1 · "+p[1];return _n(id)}}

/* ---- equipado: a etapa da moldura ranqueada segue a da conta; as dos Desafios, só quem tem ---- */
{const _v=pfVal;pfVal=function(p){const mo=p&&p.mo;if(!t1EhMo(mo))return _v(p);
  const r=_v(Object.assign({},p,{mo:"pad"}));
  if(t1Rk(mo)){const e=t1Etapa();r.mo=e==null?mo:e>=1?"tp_t1rk_"+e:"pad"}
  else r.mo=cqTem(mo)||(T1.pv&&(T1.pv.lista||[]).some(x=>x.id===mo&&x.tem))?mo:"pad";
  return r}}
/* na demonstração, a moldura aparece na prévia do Personalizar mas não vai para a conta */
{const _g=pfGrava;pfGrava=function(p){if(T1.demo&&p&&t1EhMo(p.mo)){const a=pfLer().mo;p=Object.assign({},p,{mo:t1EhMo(a)?"pad":a});
  try{zToast("Demonstração: a moldura da Temporada 1 não é salva na conta.")}catch(e){}}return _g(p)}}

/* ---- Personalizar: "Temporada 1 · Ranqueada" (um item) e "Temporada 1 · Desafios" (8 itens). Servidor sem o SQL novo: nada aparece ---- */
function t1ItensMo(){const L=[],e=t1Etapa(),R=T1.rk,ativa=R?R.ativa!==false:true;
 L.push({hdr:"Temporada 1 · Ranqueada"});
 if(e>=1)L.push({id:"tp_t1rk_"+e,n:"Temporada 1 · Ranqueada",ok:1,sub:"Etapa "+e+" de 7 · "+RKN[e-1],cls:"t1it"});
 else L.push({id:"tp_t1rk_1",n:"Temporada 1 · Ranqueada",ok:0,cls:"t1it t1lk",
  req:!t1Pode()?"Entre com a sua conta para ver a sua etapa.":ativa?"Jogue a ranqueada na Temporada 1.":"A Temporada 1 acabou: esta moldura ficou com quem jogou a ranqueada nela."});
 L.push({hdr:"Temporada 1 · Desafios"});
 const S=T1.pv,ativ=S?S.ativa!==false:true;
 T1PV.forEach(([m,nome,arte,ic,txt])=>{const x=S&&(S.lista||[]).find(y=>y.modo===m)||{},id="pve:t1_"+m,tem=!!x.tem||cqTem(id),n=x.meta||T1META[m],v=Math.min(n,x.valor||0);
  L.push(tem?{id,n:nome,ok:1,cls:"t1it"}
   :{id,n:nome,ok:0,cls:"t1it t1lk",req:!t1Pode()?"Entre com a sua conta para liberar.":ativ?txt(n)+" na Temporada 1.":"A Temporada 1 acabou: esta moldura não pode mais ser liberada.",pg:ativ&&t1Pode()?{v,n}:null})});
 return L}
{const _pi=pfItens;pfItens=function(tab){let L=_pi(tab);if(tab!="mo")return L;
  if((!T1.pv||Date.now()-T1.atPv>20000)&&t1Pode()&&!T1.emPv)t1PvLer(1).then(d=>{if(d&&G.scr=="pf"&&PFED&&PFTAB=="mo")showPerfil(null,{ed:1,keep:1})});
  if((!T1.atRk)&&t1Pode()&&!T1.emRk)t1RkLer(1).then(d=>{if(d&&G.scr=="pf"&&PFED&&PFTAB=="mo")showPerfil(null,{ed:1,keep:1})});
  L=L.filter(x=>!t1EhMo(x.id));return T1.off&&!T1.demo?L:L.concat(t1ItensMo())}}
/* o que o pfEditor desenha a mais num item: a etapa e a barra de progresso */
function pfExtra(it){let h="";if(it.sub)h+="<small class='t1sub'>"+escH(it.sub)+"</small>";
 if(it.pg){const pc=Math.min(100,100*it.pg.v/it.pg.n);h+="<span class='t1pg'><span class='cqbar'><i style='width:"+pc.toFixed(0)+"%'></i></span><small>"+fnum(it.pg.v)+" / "+fnum(it.pg.n)+"</small></span>"}
 return h}

/* ---- avisos: a moldura ranqueada evoluiu; uma moldura dos Desafios foi liberada ---- */
const t1Ocupado=()=>!!document.getElementById("surc")||(G.scr==="p"&&G.win==null)||G.scr==="d";
function t1Aviso(topo,badge,tit,mo,txt,equipa,aoFechar){const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";
 const b=mk("div","surbox nim cqbox pmok t1ok");b.append(topo,mk("div","cqbadge",badge),mk("div","surt",escH(tit)));
 const ic=(()=>{try{return pfLer().ic||""}catch(e){return ""}})();
 b.append(mk("div","pmokr","<span class='pmmo pmokm t1okm'>"+pfAv(ic,mo,"")+"</span><div>"+txt+"</div>"));
 const bt=mk("div","qobt");
 if(equipa){const e=mk("button","","Equipar");e.onclick=()=>{equipa();ov.remove();aoFechar&&aoFechar()};bt.append(e)}
 const f=mk("button","","Fechar");f.onclick=()=>{ov.remove();aoFechar&&aoFechar()};bt.append(f);b.append(bt);ov.append(b);document.body.append(ov);
 try{sfx("achou")}catch(e){}}
function t1EquipaRk(){const e=t1Etapa();if(!(e>=1))return;if(T1.demo){PFED=Object.assign(pfVal(pfLer()),{mo:"tp_t1rk_"+e});PFTAB="mo";showPerfil(null,{ed:1,keep:1});return}const p=pfLer();p.mo="tp_t1rk_"+e;pfGrava(p);if(!T1.demo)zToast("Equipada: "+cqNome(p.mo));if(G.scr=="pf")showPerfil()}
async function t1RkConfere(f){if(!t1Pode()||t1Ocupado())return;const R=await t1RkLer(!!f);if(!R||t1Ocupado())return;
 const e=R.etapa;if(!(e>=2)||R.visto>=e||T1.av["rk"+e])return;T1.av["rk"+e]=1;
 const usa=t1Rk(pfLer().mo)>0;
 t1Aviso(mk("div","dsfpopi",IMG["rk_"+e+"_1"]?"<img class='dsfpopim' src='"+IMG["rk_"+e+"_1"]+"' alt=''>":""),"Temporada 1 · Ranqueada","A sua moldura evoluiu: "+RKN[e-1],"tp_t1rk_"+e,
  "<small>Etapa</small><b>"+e+" de 7</b><p>A moldura acompanha o maior rank que você alcançar na Temporada 1. Cair de rank não tira a etapa, e no fim da temporada ela fica na sua conta.</p>"
  +(usa?"<p>Ela já está equipada: o seu perfil mostra a etapa nova.</p>":""),usa?null:t1EquipaRk,()=>setTimeout(()=>t1PvConfere(),400));
 try{await t1Rpc("t1rk_visto",{p_etapa:e});R.visto=e}catch(x){}}
async function t1PvConfere(f){if(!t1Pode()||t1Ocupado())return;const S=await t1PvLer(!!f);if(!S||t1Ocupado())return;
 const x=(S.lista||[]).find(y=>y.tem&&y.visto===false&&!T1.av[y.id]);if(!x)return;T1.av[x.id]=1;const d=T1PV.find(y=>y[0]===x.modo);if(!d)return;
 t1Aviso(pvTopo(d[3]),"Temporada 1 · Desafios","Moldura liberada: "+d[1],x.id,
  "<small>Como liberou</small><b>"+escH(d[4](x.meta||T1META[d[0]]))+"</b><p>A moldura fica na sua conta para sempre.</p>",
  ()=>{if(T1.demo){const p=pfLer();PFED=Object.assign(pfVal(p),{mo:x.id});PFTAB="mo";showPerfil(null,{ed:1,keep:1});return}pmEquipa(x.id,"mo")},()=>setTimeout(()=>t1PvConfere(),400));
 try{await t1Rpc("pve_t1_visto",{p_item:x.id});x.visto=true}catch(e){}}
function t1Confere(f){setTimeout(()=>{t1RkConfere(f).catch(()=>{}).then(()=>t1PvConfere(f)).catch(()=>{})},900)}

/* ---- encaixes: ao entrar na conta, no menu, no lobby da ranqueada e nos Desafios ---- */
{const _ae=cqAoEntrar;cqAoEntrar=async function(){const r=await _ae.apply(this,arguments);try{T1.atRk=0;T1.atPv=0;t1Confere(1)}catch(e){}return r}}
{const _sm=showMenu;showMenu=function(){const r=_sm.apply(this,arguments);try{if(t1Pode()&&Date.now()-(T1.conf||0)>15000){T1.conf=Date.now();t1Confere(1)}}catch(e){}return r}}
{const _sl=showLobby;showLobby=function(){const r=_sl.apply(this,arguments);try{if(t1Pode()&&Date.now()-(T1.confL||0)>8000){T1.confL=Date.now();t1Confere(1)}}catch(e){}return r}}
{const _sd=showDesafios;showDesafios=function(){const r=_sd.apply(this,arguments);try{if(t1Pode()&&Date.now()-(T1.confD||0)>5000){T1.confD=Date.now();t1Confere(1)}}catch(e){}return r}}
