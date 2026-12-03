/* ===== Temporada 1: moldura de perfil e borda do personagem, na ranqueada (7 etapas) e nos Desafios =====
   Arte do dono, sem filtro de cor. Quem libera ganha as duas: a moldura (perfil) e a borda (em volta dos
   personagens na apresentação antes da partida). Quem diz a etapa, o progresso e o que a conta tem é o
   servidor (t1rk_minha, pve_t1); aqui só se desenha. Ranqueada: a etapa é o rank atual (sobe e desce); o aparelho
   publica só "tp_t1rk" e o servidor põe a etapa. */
Object.assign(IMG,{pfm_t1_1:"/_blob/36d5543be7cdf49f7c19a086f13d0f65",pfm_t1_2:"/_blob/b308217fbbb8d0221fb4c1d723e1dd73",pfm_t1_3:"/_blob/7ea2cfc4adedb776448224202cfff729",
 pfm_t1_4:"/_blob/1427c17027caf5685bf4ce9bc5d32321",pfm_t1_5:"/_blob/bc8e097a2f79a36764635a11a50a17fe",pfm_t1_6:"/_blob/3e9d531932f427514d654a442cb82a9c",
 pfm_t1_7:"/_blob/c6cc30f317c479945e3f09d0ce3fd52f",
 pfm_t1_pve_torre:"/_blob/c9597f394c032a1b915c587e77fdc22c",pfm_t1_pve_sobrevivencia:"/_blob/db1d6f08846393a1ee6b6437e832b957",
 pfm_t1_pve_boss_rush:"/_blob/7a075a331e79f48a2278d6c619d56a4c",pfm_t1_pve_mutadores:"/_blob/2d1e963b1e367bd2537621c5a00e2854",
 pfm_t1_pve_desafio_do_dia:"/_blob/395334f621424c3dfb729a236fd4d264",pfm_t1_pve_sorteio_total:"/_blob/fba538233cd6b99f9db9eb0ddae8c52a",
 pfm_t1_pve_espelho:"/_blob/c716cd3234eb5e37dc6a692a93ed7114",pfm_t1_pve_desafios_por_personagem:"/_blob/a86e718939052177caaa9ff81ebfe6d8"});
Object.assign(IMG,{pfc_t1_3_brilho:"/_blob/21425d2069e13d5320a4e55e29a277b9",pfc_t1_4_brilho:"/_blob/ba95dd67e99eae144fb02901d32bc2fa",pfc_t1_5_brilho:"/_blob/87730a6925e4ffc0652e6baab7dae3f6",pfc_t1_6_brilho:"/_blob/458ead61a9be1c4678251f2200ae6733",pfc_t1_6_raio1:"/_blob/e5f7f6a8402fc0a2e17cab0114d53a5c",pfc_t1_6_raio2:"/_blob/a2904c7657aca08813602a6f85f229d1",pfc_t1_6_raio3:"/_blob/1b0628d36b14796453411c70aa4c57af",pfc_t1_7:"/_blob/d0179a5e421dfe4d5621fc98d02e5455",pfc_t1_7_brilho:"/_blob/cfaab73e8e8be5572cc052c836d1827c",pfc_t1_7_raio1:"/_blob/7dd5f688d0741d951ca6d7939d0dd1ae",pfc_t1_7_raio2:"/_blob/94e5ba7f3caf63199926383216a4543e",pfc_t1_7_raio3:"/_blob/88e5e4e29d7062097ab74fe6cb0503dd",pfc_t1_pve_boss_rush:"/_blob/ff2778e01ea61e0a881500260aa774b1",pfc_t1_pve_desafio_do_dia:"/_blob/b6733d1fa7aed9412ebcb36f35534e4e",pfc_t1_pve_desafios_por_personagem:"/_blob/54d9e6ceeef5bd8b40ba7fd0538b61bb",pfc_t1_pve_espelho:"/_blob/9534fd44f86ec9a37e6e83a96d2f15c1",pfc_t1_pve_mutadores:"/_blob/6d67ce79c6aed146227b3b8fd62b5c3b",pfc_t1_pve_sobrevivencia:"/_blob/8f507eba2ca3f577797a7007520a4ade",pfc_t1_pve_sorteio_total:"/_blob/c737e2a164f037ebcddb7aa3db135add",pfc_t1_pve_torre:"/_blob/b156ab4d14b55281f4817e6d99c230ee"});
Object.assign(IMG,{pfc_t1_1:"/_blob/0e949477af9d2fa0debd5554c7daf493",pfc_t1_2:"/_blob/849e4424b3bba88168494773b01adde2",pfc_t1_3:"/_blob/44191a75268ada021836c3ff93e13741",pfc_t1_4:"/_blob/71ea8bbb2e9dda9a0ae5f2e1905a35b9",pfc_t1_5:"/_blob/a36bfb1109c28cf18c865944acf98195",pfc_t1_6:"/_blob/272c8b71e299d6c4ec1c4fd71ce55d3b"});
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
/* etapa do id; "tp_t1rk" (o que o aparelho publica) é a própria conta: a etapa que o servidor mandou */
const t1Rk=mo=>{if(mo==="tp_t1rk"){const e=T1.rk&&T1.rk.etapa;return e>=1&&e<=7?e:1}const m=/^tp_t1rk_([1-7])$/.exec(mo||"");return m?+m[1]:0};
const t1Pv=mo=>{const m=/^pve:t1_([a-z]+)$/.exec(mo||"");return m?T1PV.find(x=>x[0]===m[1])||null:null};
const t1EhRk=mo=>/^tp_t1rk(_[1-7])?$/.test(mo||"");
const t1EhMo=mo=>!!(t1EhRk(mo)||t1Pv(mo));
/* o que vai para o servidor: a ranqueada sem a etapa (quem põe a etapa é o servidor) */
const t1Pub=id=>t1EhRk(id)?"tp_t1rk":id;
/* a etapa da conta: null = ainda não se sabe (sem servidor ou não carregou) */
const t1Etapa=()=>T1.rk&&typeof T1.rk.etapa=="number"?T1.rk.etapa:null;
/* borda: base, brilho (etapas 3 a 7) e raios (6 e 7) por cima, no mesmo tamanho (540×675) */
function t1BoArte(id){const r=t1Rk(id);if(r){const L=[1,2,3].map(i=>IMG["pfc_t1_"+r+"_raio"+i]).filter(Boolean);
  return IMG["pfc_t1_"+r]?{b:IMG["pfc_t1_"+r],br:IMG["pfc_t1_"+r+"_brilho"]||null,ra:L.length==3?L:null}:null}
 const p=t1Pv(id);return p&&IMG[p[2].replace("pfm_","pfc_")]?{b:IMG[p[2].replace("pfm_","pfc_")],br:null,ra:null}:null}
function t1BoHTML(id){const A=t1BoArte(id);if(!A)return "";
 return "<span class='t1bo' aria-hidden='true'><img class='t1bob' src='"+A.b+"' alt=''>"+(A.br?"<img class='t1bobr' src='"+A.br+"' alt=''>":"")
  +(A.ra?A.ra.map((x,i)=>"<img class='t1bor r"+(i+1)+"' src='"+x+"' alt=''>").join(""):"")+"</span>"}
/* a carta do personagem com a borda (apresentação e Personalizar) */
function t1BoCarta(id,img,cls){return "<span class='t1vw"+(id&&t1BoArte(id)?" t1com":"")+(cls?" "+cls:"")+"'><span class='vim'><img src='"+img+"' alt=''></span>"+(id?t1BoHTML(id):"")+"</span>"}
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
function t1Sobe(){try{const e=t1Etapa(),p=pfLer();let m=0;if(!(e>=1)||T1.demo)return;
  ["mo","bo"].forEach(k=>{if(t1EhRk(p[k])&&t1Rk(p[k])!==e){p[k]="tp_t1rk_"+e;m=1}});if(m)pfGrava(p)}catch(e){}}

/* ---- nomes ---- */
{const _n=cqNome;cqNome=function(id){const r=t1Rk(id);if(r)return "Temporada 1 · Ranqueada ("+RKN[r-1]+")";const p=t1Pv(id);if(p)return "Temporada 1 · "+p[1];return _n(id)}}

/* ---- equipado: a etapa da moldura ranqueada segue a da conta; as dos Desafios, só quem tem ---- */
const t1Tem=id=>cqTem(id)||!!(T1.pv&&(T1.pv.lista||[]).some(x=>x.id===id&&x.tem));
/* o que vale de um item da T1 equipado: a etapa atual (ranqueada), o próprio (Desafios, se tem) ou nada */
function t1Valido(id,nada){if(t1EhRk(id)){const e=t1Etapa();return e==null?(t1Rk(id)?id:"tp_t1rk_1"):e>=1?"tp_t1rk_"+e:nada}return t1Tem(id)?id:nada}
{const _v=pfVal;pfVal=function(p){const mo=p&&p.mo,bo=p&&p.bo;const r=_v(t1EhMo(mo)?Object.assign({},p,{mo:"pad"}):p);
  if(t1EhMo(mo))r.mo=t1Valido(mo,"pad");
  r.bo=t1EhMo(bo)?t1Valido(bo,""):"";return r}}
/* na demonstração, moldura e borda da T1 não vão para a conta: a borda fica só neste aparelho (T1.demoBo) */
{const _l=pfLer;pfLer=function(){const p=_l.apply(this,arguments);if(T1.demo)p.bo=T1.demoBo||"";return p}}
{const _g=pfGrava;pfGrava=function(p){if(T1.demo&&p){const a=pfLer().mo,nb=t1EhMo(p.bo)?p.bo:"";
  if(nb!==(T1.demoBo||"")){T1.demoBo=nb;if(nb)try{zToast("Demonstração: a borda vale só neste aparelho.")}catch(e){}}
  if(t1EhMo(p.mo)){try{zToast("Demonstração: a moldura da Temporada 1 não é salva na conta.")}catch(e){}p=Object.assign({},p,{mo:t1EhMo(a)?"pad":a})}
  p=Object.assign({},p,{bo:""})}
 return _g(p)}}
/* a borda equipada (na demonstração, a deste aparelho) */
function t1BoMeu(){try{if(T1.demo)return t1EhMo(T1.demoBo)?t1Valido(T1.demoBo,""):"";return pfVal(pfLer()).bo||""}catch(e){return ""}}
/* o que vai para o servidor e para a sala: a borda só fora da demonstração */
{const _m=pfMini;pfMini=function(){const r=_m.apply(this,arguments);r.mo=t1Pub(r.mo);r.bo=T1.demo?"":t1Pub(t1BoMeu());return r}}
{const _pp=pfPacote;pfPacote=function(){const r=_pp.apply(this,arguments);r.mo=t1Pub(r.mo);r.bo=T1.demo?"":t1Pub(t1BoMeu());return r}}
{const _pl=pfLimpa;pfLimpa=function(p,nick){const o=_pl(p,nick);o.bo=p&&t1EhMo(p.bo)?p.bo:"";return o}}

/* ---- Personalizar: "Temporada 1 · Ranqueada" (um item) e "Temporada 1 · Desafios" (8 itens). Servidor sem o SQL novo: nada aparece ---- */
function t1ItensMo(tab){const L=[],e=t1Etapa(),R=T1.rk,ativa=R?R.ativa!==false:true,q=tab=="bo"?"borda":"moldura";
 L.push({hdr:"Temporada 1 · Ranqueada"});
 if(e>=1)L.push({id:"tp_t1rk_"+e,n:"Temporada 1 · Ranqueada",ok:1,sub:"Etapa "+e+" de 7 · "+RKN[e-1]+(ativa?"":" · permanente"),cls:"t1it"});
 else L.push({id:"tp_t1rk_1",n:"Temporada 1 · Ranqueada",ok:0,cls:"t1it t1lk",
  req:!t1Pode()?"Entre com a sua conta para ver a sua etapa.":ativa?"Jogue a ranqueada na Temporada 1.":"A Temporada 1 acabou: esta "+q+" ficou com quem jogou a ranqueada nela."});
 L.push({hdr:"Temporada 1 · Desafios"});
 const S=T1.pv,ativ=S?S.ativa!==false:true;
 T1PV.forEach(([m,nome,arte,ic,txt])=>{const x=S&&(S.lista||[]).find(y=>y.modo===m)||{},id="pve:t1_"+m,tem=!!x.tem||cqTem(id),n=x.meta||T1META[m],v=Math.min(n,x.valor||0);
  L.push(tem?{id,n:nome,ok:1,cls:"t1it"}
   :{id,n:nome,ok:0,cls:"t1it t1lk",req:!t1Pode()?"Entre com a sua conta para liberar.":ativ?txt(n)+" na Temporada 1.":"A Temporada 1 acabou: esta "+q+" não pode mais ser liberada.",pg:ativ&&t1Pode()?{v,n}:null})});
 return L}
PFABAS.push(["bo","Borda"]);
{const _pi=pfItens;pfItens=function(tab){if(tab!="mo"&&tab!="bo")return _pi(tab);let L=tab=="bo"?[{id:"",n:"Sem borda",ok:1,def:1}]:_pi(tab);
  const re=()=>{if(G.scr=="pf"&&PFED&&PFTAB==tab)showPerfil(null,{ed:1,keep:1})};
  if((!T1.pv||Date.now()-T1.atPv>20000)&&t1Pode()&&!T1.emPv)t1PvLer(1).then(d=>{if(d)re()});
  if((!T1.atRk)&&t1Pode()&&!T1.emRk)t1RkLer(1).then(d=>{if(d)re()});
  L=L.filter(x=>!t1EhMo(x.id));return T1.off&&!T1.demo?L:L.concat(t1ItensMo(tab))}}
/* a miniatura da aba Borda: o personagem com mais Maestria dentro da borda */
function t1BoMini(id){let k="nar";try{const t=pfTop();if(t[0]&&C[t[0][0]])k=t[0][0]}catch(e){}return t1BoCarta(id,IMG[k+"_s"]||IMG[k+"_f"],"t1mini")}
/* apresentação dos times: a carta de cada personagem com a borda do dono do lado */
function t1BoLado(s){try{const on=G.online||(typeof D!="undefined"&&D&&D.on),eu=on?s===pfEuLado():s===0&&(G.bot||rkEmJogo());
  if(eu)return t1BoMeu();if(!on)return "";const pp=pfDoLado(s);return pp&&t1EhMo(pp.bo)?pp.bo:""}catch(e){return ""}}
function t1BoVim(s,k){const img=IMG[k+"_s"]||IMG[k+"_f"],bo=t1BoLado(s);
 return bo&&t1BoArte(bo)?t1BoCarta(bo,img,"t1vint"):"<div class='vim'><img src='"+img+"' alt=''></div>"}
/* apresentação: se os dois times, o VS e os nomes não cabem na altura da tela (celular deitado, ou cartas com borda,
   que são mais altas), as cartas diminuem até caber. Quando já cabe, nada muda. */
function vsiFit(){const o=document.getElementById("vsi");if(!o)return;o.style.removeProperty("--vcw");o.classList.add("vfit");
 try{const c=o.querySelector(".vcd");if(!c)return;let w=c.getBoundingClientRect().width;const ok=()=>o.scrollHeight<=o.clientHeight+1&&o.scrollWidth<=o.clientWidth+1;
  let n=0;while(!ok()&&w>36&&n++<60){w=Math.floor(w*.95);o.style.setProperty("--vcw",w+"px")}}
 finally{o.classList.remove("vfit")}}
{const _pi=playIntro;playIntro=function(){const r=_pi.apply(this,arguments);try{vsiFit()}catch(e){}return r}}
try{let tf=0;addEventListener("resize",()=>{clearTimeout(tf);tf=setTimeout(()=>{try{if(document.getElementById("vsi"))vsiFit()}catch(e){}},120)})}catch(e){}
/* o que o pfEditor desenha a mais num item: a etapa e a barra de progresso */
function pfExtra(it){let h="";if(it.sub)h+="<small class='t1sub'>"+escH(it.sub)+"</small>";
 if(it.pg){const pc=Math.min(100,100*it.pg.v/it.pg.n);h+="<span class='t1pg'><span class='cqbar'><i style='width:"+pc.toFixed(0)+"%'></i></span><small>"+fnum(it.pg.v)+" / "+fnum(it.pg.n)+"</small></span>"}
 return h}

/* ---- avisos: a moldura ranqueada evoluiu; uma moldura dos Desafios foi liberada ---- */
const t1Ocupado=()=>!!document.getElementById("surc")||(G.scr==="p"&&G.win==null)||G.scr==="d";
/* bts: [[texto, ação]] */
function t1Aviso(topo,badge,tit,mo,txt,bts,aoFechar){const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";
 const b=mk("div","surbox nim cqbox pmok t1ok");b.append(topo,mk("div","cqbadge",badge),mk("div","surt",escH(tit)));
 const ic=(()=>{try{return pfLer().ic||""}catch(e){return ""}})();
 b.append(mk("div","pmokr t1okr","<span class='pmmo pmokm t1okm'>"+pfAv(ic,mo,"")+"</span>"+t1BoMini(mo)+"<div>"+txt+"</div>"));
 const bt=mk("div","qobt");
 (bts||[]).forEach(([t,f])=>{const e=mk("button","",t);e.onclick=()=>{f();ov.remove();aoFechar&&aoFechar()};bt.append(e)});
 const f=mk("button","","Fechar");f.onclick=()=>{ov.remove();aoFechar&&aoFechar()};bt.append(f);b.append(bt);ov.append(b);document.body.append(ov);
 try{sfx("achou")}catch(e){}}
/* equipa moldura (mo) ou borda (bo). Na demonstração a moldura só aparece na prévia do Personalizar */
async function t1Equipa(id,k){if(T1.demo){if(k=="mo"){PFED=Object.assign(pfVal(pfLer()),{mo:id});PFTAB="mo";showPerfil(null,{ed:1,keep:1})}
  else{T1.demoBo=id;try{zToast("Demonstração: borda equipada neste aparelho.")}catch(e){}}return}
 if(t1Pv(id)&&!cqTem(id)){try{await cqCosmLer()}catch(e){}if(!cqTem(id))return zToast("Ainda não chegou na sua conta. Tente de novo em instantes.")}
 const p=pfLer();p[k]=id;pfGrava(p);zToast((k=="bo"?"Borda equipada: ":"Moldura equipada: ")+cqNome(id));if(G.scr=="pf")showPerfil()}
const t1Bts=(id,usa)=>[["Equipar moldura",()=>t1Equipa(id,"mo")],["Equipar borda",()=>t1Equipa(id,"bo")]].filter((x,i)=>!usa[i]);
async function t1RkConfere(f){if(!t1Pode()||t1Ocupado())return;const R=await t1RkLer(!!f);if(!R||t1Ocupado())return;
 /* um aviso por mudança, do estado atual: subiu (etapa maior que a do último aviso) ou caiu (menor) */
 const e=R.etapa,v=R.visto||0;if(!(e>=1)||e===v||(v===0&&e===1)||T1.av["rk"+v+"_"+e])return;T1.av["rk"+v+"_"+e]=1;
 const p0=pfLer(),usa=[t1EhRk(p0.mo),t1EhRk(T1.demo?T1.demoBo:p0.bo)],id="tp_t1rk_"+e,caiu=e<v;
 const topo=mk("div","dsfpopi",IMG["rk_"+e+"_1"]?"<img class='dsfpopim' src='"+IMG["rk_"+e+"_1"]+"' alt=''>":"");
 if(caiu)t1Aviso(topo,"Temporada 1 · Ranqueada","A sua moldura e a sua borda voltaram para "+RKN[e-1],id,
  "<small>Etapa</small><b>"+e+" de 7</b><p>Você caiu para "+RKN[e-1]+" na ranqueada, e as duas voltaram para a etapa "+e+".</p>",[],()=>setTimeout(()=>t1PvConfere(),400));
 else t1Aviso(topo,"Temporada 1 · Ranqueada","A sua moldura e a sua borda subiram: "+RKN[e-1],id,
  "<small>Etapa</small><b>"+e+" de 7</b><p>As duas acompanham o seu rank atual na Temporada 1: sobem e descem com ele. A borda aparece em volta dos seus personagens antes da partida.</p>"
  +(usa[0]||usa[1]?"<p>"+(usa[0]&&usa[1]?"As duas já estão equipadas":usa[0]?"A moldura já está equipada":"A borda já está equipada")+" e mudaram de etapa sozinhas.</p>":""),t1Bts(id,usa),()=>setTimeout(()=>t1PvConfere(),400));
 try{const x=await t1Rpc("t1rk_visto",{p_etapa:e});R.visto=(x&&x.visto)||e}catch(x){}}
async function t1PvConfere(f){if(!t1Pode()||t1Ocupado())return;const S=await t1PvLer(!!f);if(!S||t1Ocupado())return;
 const x=(S.lista||[]).find(y=>y.tem&&y.visto===false&&!T1.av[y.id]);if(!x)return;T1.av[x.id]=1;const d=T1PV.find(y=>y[0]===x.modo);if(!d)return;
 t1Aviso(pvTopo(d[3]),"Temporada 1 · Desafios","Moldura e borda liberadas: "+d[1],x.id,
  "<small>Como liberou</small><b>"+escH(d[4](x.meta||T1META[d[0]]))+"</b><p>A moldura (perfil) e a borda (em volta dos seus personagens antes da partida) ficam na sua conta para sempre.</p>",
  t1Bts(x.id,[0,0]),()=>setTimeout(()=>t1PvConfere(),400));
 try{await t1Rpc("pve_t1_visto",{p_item:x.id});x.visto=true}catch(e){}}
function t1Confere(f){setTimeout(()=>{t1RkConfere(f).catch(()=>{}).then(()=>t1PvConfere(f)).catch(()=>{})},900)}

/* ---- encaixes: ao entrar na conta, no menu, no lobby da ranqueada e nos Desafios ---- */
{const _ae=cqAoEntrar;cqAoEntrar=async function(){const r=await _ae.apply(this,arguments);try{T1.atRk=0;T1.atPv=0;t1Confere(1)}catch(e){}return r}}
{const _sm=showMenu;showMenu=function(){const r=_sm.apply(this,arguments);try{if(t1Pode()&&Date.now()-(T1.conf||0)>15000){T1.conf=Date.now();t1Confere(1)}}catch(e){}return r}}
{const _sl=showLobby;showLobby=function(){const r=_sl.apply(this,arguments);try{if(t1Pode()&&Date.now()-(T1.confL||0)>8000){T1.confL=Date.now();t1Confere(1)}}catch(e){}return r}}
{const _sd=showDesafios;showDesafios=function(){const r=_sd.apply(this,arguments);try{if(t1Pode()&&Date.now()-(T1.confD||0)>5000){T1.confD=Date.now();t1Confere(1)}}catch(e){}return r}}

/* ---- banner de novidade ao abrir o jogo depois do patch: Desafios, cosméticos e skins ranqueadas ----
   Mesmo banner "Novidade" do jogo (FEAT): entra na fila logo depois das notas do patch e fica nas Notícias.
   A arte da esquerda é montada com as bordas da Temporada 1 em volta de personagens do jogo. */
function t1BnDeco(){const d=mk("div","t1bnd");
 [["pve:t1_torre","mik","c0"],["tp_t1rk_7","gg","c1"],["pve:t1_espelho","jw","c2"]].forEach(([id,k,c])=>{const w=mk("div","t1bnc "+c);
  w.innerHTML=t1BoCarta(id,IMG[k+"_s"]||IMG[k+"_f"],"t1com");d.append(w)});return d}
FEAT.unshift({k:"t1desafios",n:"Desafios",d:"03/12/2026",sb:"Novo modo PvE · Temporada 1",im:"fd_makai",h:"Desafios e Temporada 1",
 tx:"Em Jogar Offline, o menu <b>Desafios</b> traz sete modos contra o bot, com recordes e recompensas que ficam na sua conta.",
 li:[[icHTML("ui_pve_desafios","tti",""),"<b>Desafios</b>: Torre de Ânima, Sobrevivência, Boss rush, Mutador da semana, Desafio do dia, Sorteio total e Modo Espelho"],
  [icHTML("ui_pve_desafios_por_personagem","tti",""),"<b>Desafios do mês</b>, no lobby da ranqueada: personagens em destaque, Maestria e um título por mês"],
  [icHTML("ui_pvp_conquistas","tti",""),"<b>Conquistas</b> e <b>Missões semanais</b>, com títulos, ícones, molduras e bandeiras"],
  [icHTML("ui_pvp_recompensa_de_temporada","tti",""),"<b>Skins ranqueadas da Temporada 1</b>: moldura de perfil e borda do personagem que acompanham o seu rank, do Aprendiz ao Monarca"],
  [icHTML("ui_pve_torre","tti",""),"<b>Moldura e borda de cada Desafio</b>, liberadas só durante a Temporada 1"]],
 ft:"A borda aparece em volta dos seus personagens na apresentação antes da partida. Para equipar: Perfil › Personalizar.",deco:t1BnDeco,
 vm:"Ir para os Desafios",ir:()=>{try{BQ=[];MSUB="dsf";MSEL=0;showMenu()}catch(e){}}});
{const _bb=bnBuild;bnBuild=function(){const q=_bb();try{const f=FEAT.find(x=>x.k==="t1desafios");
  if(f&&!bnSeen("ft_"+f.k)){const i=q.findIndex(x=>x.ty=="news");q.splice(i<0?q.length:i,0,{ty:"ft",k:f.k,f})}}catch(e){}return q}}
