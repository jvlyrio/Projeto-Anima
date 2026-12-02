
/* ===== Conquistas, Missões semanais e Recompensas de Temporada (tela) =====
   Quem conta, decide e guarda tudo é o servidor (conq_*, miss_*, tp_*). Aqui só desenha o que ele manda.
   Nenhum item mexe em partida: só título, moldura, ícone, bandeira e EXP de conta.
   Arte provisória: arte oficial do jogo com outro tom (como as molduras bronze, prata e dourada já fazem),
   até chegar a arte final. */
const CQ={lista:null,cats:null,nv:0,at:0,em:0,erro:"",tp:null,adm:null,flt:"todas"};
let CQCOSM=(()=>{try{const L=JSON.parse(localStorage.getItem("za_cosm")||"[]");return Array.isArray(L)?L.filter(x=>x&&typeof x.id=="string"):[]}catch(e){return[]}})();
function cqCosmGrava(){try{localStorage.setItem("za_cosm",JSON.stringify(CQCOSM))}catch(e){}}
const cqEhItem=v=>typeof v=="string"&&/^(cq[_:]|tp[_:]|bau_)[a-z0-9_:]{2,40}$/i.test(v);
const cqTem=id=>CQCOSM.some(x=>x.id===id);
const cqOn=()=>{try{return typeof O!="undefined"&&!!O.db&&typeof O.db.rpc=="function"&&!!O.pid}catch(e){return false}};
/* títulos das conquistas (o nome que aparece no perfil) */
const CQTIT={"cq:primeiro_sangue":"Primeiro Sangue","cq:colecionador":"Colecionador","cq:aniquilador":"Aniquilador","cq:intocavel":"Intocável",
 "cq:ultimo_de_pe":"Último de Pé","cq:sangria":"Sangria","cq:mao_pesada":"Mão Pesada","cq:bastiao":"Bastião","cq:peconha":"Peçonha",
 "cq:fonte_de_vida":"Fonte de Vida","cq:sem_fronteiras":"Sem Fronteiras","cq:versatil":"Versátil","cq:lenda":"Lenda de Ânima",
 "cq:no_limite":"No Limite","cq:relampago":"Relâmpago","cq:sem_poeira":"Sem Poeira","cq:imbativel":"Imbatível"};
const CQTITREQ={"cq:aniquilador":"Conquista Eliminação Tripla (nível 1)","cq:lenda":"Conquista Lenda"};
const CQUNIN={db:"Dragon Ball",nar:"Naruto",sao:"Sword Art Online",sl:"Solo Leveling",aot:"Attack on Titan",drs:"Dr. Slump"};
/* molduras, ícones e bandeiras fixos: tipo, nome, como libera e o tom da arte provisória */
const CQITEM={
 cq_aniquilador:["mo","Moldura do Aniquilador","Conquista Eliminação Tripla (nível 2)","ani"],
 cq_dupla:["mo","Moldura Dupla Certeira","Conquista Dupla Certeira","dup"],
 cq_veterano:["mo","Moldura de Veterano","Conquista Ranqueada","vet"],
 bau_mo_esmeralda:["mo","Moldura Esmeralda","Baú das Missões semanais","esm"],
 bau_mo_safira:["mo","Moldura Safira","Baú das Missões semanais","saf"],
 cq_muralha:["ic","Ícone Muralha Viva","Conquista Muralha Viva",""],
 bau_ic_eco:["ic","Ícone Eco","Baú das Missões semanais",""],
 bau_ic_maestria:["ic","Ícone Maestria","Baú das Missões semanais",""],
 cq_aniquilador_ba:["ba","Bandeira do Aniquilador","Conquista Eliminação Tripla (nível 3)","ani"],
 bau_ba_esmeralda:["ba","Bandeira Esmeralda","Baú das Missões semanais","esm"],
 bau_ba_safira:["ba","Bandeira Safira","Baú das Missões semanais","saf"]};
Object.keys(CQUNIN).forEach(u=>{CQITEM["cq_uni_"+u]=["ba","Bandeira de "+CQUNIN[u],"Conquista Mestre do Universo: "+CQUNIN[u],u]});
const cqSea=k=>{const m=/^(\d{4})T([1-4])$/.exec(k||"");return m?m[1]+"-T"+m[2]:""};
const CQFX=["","inicial","intermediária","alta","topo"];
/* item da temporada: tp_<ano>T<n>_ic1..4 / _mo2..4 / _ba4 e o título tp:<ano>T<n> */
function cqTp(id){const m=/^tp_(\d{4}T[1-4])_(ic|mo|ba)([1-4])$/.exec(id||"");if(!m)return null;
 const nome={ic:"Ícone",mo:"Moldura",ba:"Bandeira"}[m[2]]+" da Temporada "+cqSea(m[1])+" ("+CQFX[+m[3]]+")";return{tipo:m[2],nome,f:+m[3],sea:m[1]}}
function cqNome(id){if(CQTIT[id])return CQTIT[id];if(CQITEM[id])return CQITEM[id][1];
 const t=/^tp:(\d{4}T[1-4])$/.exec(id||"");if(t)return "Veterano da Temporada "+cqSea(t[1]);
 const p=cqTp(id);if(p)return p.nome;const x=CQCOSM.find(y=>y.id===id);return x?x.nome:""}
function cqTitTxt(ti){return cqNome(ti)}
function cqIcSrc(ic){if(ic=="cq_muralha")return IMG.ui_arm;if(ic=="bau_ic_eco")return IMG.ui_eco;if(ic=="bau_ic_maestria")return IMG.ui_mxrk;
 const p=cqTp(ic);if(p&&p.tipo=="ic")return IMG["rk_"+[1,3,5,7][p.f-1]+"_1"]||IMG.ui_marca;return IMG.ui_marca}
/* o tom da arte provisória de cada moldura e bandeira */
function cqTom(id){if(CQITEM[id])return CQITEM[id][3];const p=cqTp(id);return p?"tp"+p.f:""}
/* o que existe numa aba do Personalizar, liberado ou não */
function cqItensAba(tab){const L=[];
 if(tab=="ti"){Object.keys(CQTIT).forEach(id=>L.push({id,n:CQTIT[id],ok:cqTem(id),req:CQTITREQ[id]||"Conquista "+CQTIT[id].replace(" de Ânima",""),cq:1}));
  CQCOSM.filter(x=>/^tp:/.test(x.id)).forEach(x=>L.push({id:x.id,n:cqNome(x.id),ok:1,cq:1,tp:1}));return L}
 Object.keys(CQITEM).filter(id=>CQITEM[id][0]==tab).forEach(id=>{const it=CQITEM[id],ok=cqTem(id);
  if(!ok&&/^cq_uni_/.test(id)&&!(CQ.lista||[]).some(d=>d.id=="uni_"+id.slice(7)))return;
  L.push({id,n:it[1],ok,req:it[2],cq:1,img:tab=="ic"?cqIcSrc(id):tab=="ba"?IMG.pf_ban:null})});
 CQCOSM.filter(x=>cqTp(x.id)&&cqTp(x.id).tipo==tab).forEach(x=>L.push({id:x.id,n:cqNome(x.id),ok:1,cq:1,tp:1,img:tab=="ic"?cqIcSrc(x.id):tab=="ba"?IMG.pf_ban:null}));
 return L}

/* ---- servidor ---- */
async function cqCosmLer(){if(!cqOn())return;try{const L=await O.db.rpc("cosm_minhas",{});if(Array.isArray(L)){CQCOSM=L.filter(x=>x&&cqEhItem(x.id));cqCosmGrava()}}catch(e){}}
async function cqCarrega(f){if(!cqOn()){CQ.erro="conta";return null}
 if(CQ.em||(!f&&CQ.lista&&Date.now()-CQ.at<20000))return CQ.lista;CQ.em=1;
 try{const r=await O.db.rpc("conq_minhas",{});if(r&&Array.isArray(r.lista)){CQ.lista=r.lista;CQ.cats=r.cats;CQ.nv=r.nv;CQ.at=Date.now();CQ.erro="";
   if(Array.isArray(r.itens)){CQCOSM=r.itens.filter(x=>x&&cqEhItem(x.id));cqCosmGrava()}}else CQ.erro="servidor"}
 catch(e){CQ.erro="servidor"}finally{CQ.em=0}return CQ.lista}
/* ao entrar na conta: cosméticos, avisos de conquista, recompensas da temporada e se é admin */
async function cqAoEntrar(){if(!cqOn())return;await cqCosmLer();try{cqNovasVer()}catch(e){}try{cqTempVer()}catch(e){}try{cqAdmCheca()}catch(e){}}

/* ---- aviso de conquista desbloqueada (com o botão de equipar) ---- */
let CQNQ=[],CQNON=0;
async function cqNovasVer(){if(!cqOn())return;
 try{const L=await O.db.rpc("conq_novas",{});if(Array.isArray(L))L.forEach(x=>{if(!CQNQ.some(y=>y.id===x.id&&y.nivel===x.nivel))CQNQ.push(x)})}catch(e){return}
 if(CQNQ.length){await cqCosmLer();CQ.at=0}cqNovaMostra()}
function cqEquipa(it){try{const id=it.id,t=it.tipo||(CQITEM[id]&&CQITEM[id][0])||(CQTIT[id]||/^tp:/.test(id)?"ti":(cqTp(id)||{}).tipo);
  if(!["ti","mo","ic","ba"].includes(t))return;if(!cqTem(id)){zToast("Esse item ainda está chegando. Tente de novo em instantes.");cqCosmLer();return}
  const p=pfLer();p[t]=id;pfGrava(p);zToast("Equipado: "+cqNome(id));if(G.scr=="pf")showPerfil()}catch(e){}}
function cqPremioHTML(L,rot){const it=(L||[]).map(x=>{const t=x.tipo,k={ti:"Título",mo:"Moldura",ic:"Ícone",ba:"Bandeira"}[t]||"Item";
  return "<li class='cqpi'>"+cqPrevia(x.id,t)+"<span><small>"+k+"</small><b>"+escH(x.nome||cqNome(x.id))+"</b></span></li>"}).join("");
 return it?"<ul class='cqpl'>"+it+"</ul>":rot?"<p class='surp'>"+escH(rot)+"</p>":""}
/* a miniatura do prêmio: o ícone na moldura, a bandeira ou o título escrito */
function cqPrevia(id,t){try{
 if(t=="ic")return "<span class='cqpv'>"+pfAv(id,(pfLer().mo||"pad"),"cqpva")+"</span>";
 if(t=="mo")return "<span class='cqpv'>"+pfAv(pfLer().ic||"",id,"cqpva")+"</span>";
 if(t=="ba")return "<span class='cqpv cqpvb bt-"+cqTom(id)+"' style=\"background-image:url('"+IMG.pf_ban+"')\"></span>";
 return "<span class='cqpv cqpvt'><i>“"+escH(cqNome(id))+"”</i></span>"}catch(e){return ""}}
function cqNovaMostra(){if(CQNON||!CQNQ.length)return;
 if(G.scr=="p"||G.scr=="d"||document.getElementById("surc")){setTimeout(cqNovaMostra,4000);return}
 const a=CQNQ.shift();CQNON=1;
 try{O.db.rpc("conq_vistas",{p_lista:[{id:a.id,nivel:a.nivel}]}).catch(()=>{})}catch(e){}
 const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov";const b=mk("div","surbox nim cqbox");
 const d=(CQ.lista||[]).find(x=>x.id===a.id),nn=d&&d.niveis&&d.niveis.length>1?" · nível "+a.nivel:"";
 b.append(mk("div","cqbadge","Conquista desbloqueada"),mk("div","surt",escH(a.nome)+nn),
  mk("div","cqprm",cqPremioHTML(a.premios,a.rotulo)));
 const bt=mk("div","qobt"),eq=(a.premios||[]).find(x=>["ti","mo","ic","ba"].includes(x.tipo));
 const fecha=()=>{ov.remove();CQNON=0;setTimeout(cqNovaMostra,400)};
 if(eq){const e=mk("button","","Equipar");e.onclick=()=>{cqEquipa(eq);fecha()};bt.append(e)}
 const f=mk("button","","Fechar");f.onclick=fecha;bt.append(f);b.append(bt);
 ov.append(b);ov.onclick=e=>{if(e.target===ov)fecha()};document.body.append(ov)}

/* ---- recompensas da temporada (aparece quando a conta entra depois da distribuição) ---- */
async function cqTempVer(){if(!cqOn())return;let L=null;try{L=await O.db.rpc("tp_minhas",{})}catch(e){return}
 if(!Array.isArray(L))return;CQ.tp=L;const nv=L.filter(x=>!x.visto);if(!nv.length)return;await cqCosmLer();cqTempMostra(nv)}
function cqTempMostra(L){if(!L.length)return;
 if(G.scr=="p"||G.scr=="d"||document.getElementById("surc")){setTimeout(()=>cqTempMostra(L),4000);return}
 const t=L[0];const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov";const b=mk("div","surbox nim cqbox cqtp");
 b.append(mk("div","cqbadge","Fim de temporada"),mk("div","surt","Recompensas da "+escH(t.nome||("Temporada "+t.sea))),
  mk("p","surp","Faixa "+(CQFX[t.faixa]||"")+(t.hall?" · você entrou no <b>Hall da fama</b> em "+t.hall+"º":"")+". Fica no seu perfil para sempre."));
 const ul=mk("ul","cqpl cqtpl");(t.itens||[]).forEach(x=>{const li=mk("li","cqpi",cqPrevia(x.id,x.tipo)+"<span><small>"+({ti:"Título",mo:"Moldura",ic:"Ícone",ba:"Bandeira"}[x.tipo]||"")+"</small><b>"+escH(x.nome||cqNome(x.id))+"</b></span>");
  const e=mk("button","cqeq","Equipar");e.onclick=()=>cqEquipa(x);li.append(e);ul.append(li)});b.append(ul);
 const bt=mk("div","qobt"),f=mk("button","","Fechar");
 f.onclick=()=>{try{O.db.rpc("tp_vista",{p_sea:t.sea}).catch(()=>{})}catch(e){}t.visto=true;ov.remove();setTimeout(()=>cqTempMostra(L.slice(1)),400)};
 bt.append(f);b.append(bt);ov.append(b);document.body.append(ov)}

/* ---- Hall da fama: a lista dos melhores de uma temporada ---- */
async function cqHallAbre(sea){let r=null;try{r=await O.db.rpc("tp_hall",{p_sea:sea||null})}catch(e){return zToast("Não deu para abrir o Hall da fama agora.")}
 if(!r)return;const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov";const b=mk("div","surbox nim cqbox");
 b.append(mk("div","cqbadge","Hall da fama"),mk("div","surt",escH(r.nome||"")));
 const ol=mk("ol","cqhall");(r.lista||[]).forEach(x=>ol.append(mk("li","","<b>"+x.pos+"º</b><span>"+escH(x.nick||"Jogador")+"</span><small>"+escH(x.pc!=null?"Classificação":(RKN[(x.rank||7)-1]||""))+"</small>")));
 if(!(r.lista||[]).length)ol.append(mk("li","","<span>Ninguém nesta temporada.</span>"));b.append(ol);
 const bt=mk("div","qobt"),f=mk("button","","Fechar");f.onclick=()=>ov.remove();bt.append(f);b.append(bt);ov.append(b);ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.append(ov)}

/* ---- aba Conquistas do perfil ---- */
let PFABA="pf";
const CQCATS=[["passos","Primeiros passos"],["combate","Combate"],["papeis","Papéis"],["universos","Universos"],["maestria","Maestria e rank"],["raras","Raras"]];
function cqFeitaTudo(d){return (d.feitos||[]).length>=(d.niveis||[]).length}
function cqCartao(d){const N=d.niveis||[],fe=d.feitos||[],tudo=cqFeitaTudo(d),i=tudo?N.length-1:fe.length,nv=N[i]||{meta:1,premios:[]};
 const meta=+nv.meta||1,pr=Math.min(+d.prog||0,meta),pc=tudo?100:Math.max(0,Math.min(100,100*pr/meta)),esc=d.rara&&!fe.length;
 const prem=(nv.premios||[]).map(x=>escH(({ti:"Título “",mo:"",ic:"",ba:""}[x.tipo]||"")+(x.nome||cqNome(x.id))+(x.tipo=="ti"?"”":""))).join(" · ")||escH(nv.rotulo||"");
 const c=mk("div","cqc"+(tudo?" ok":"")+(d.rara?" rara":"")+(esc?" esc":""));
 c.innerHTML="<div class='cqct'><b>"+escH(d.nome)+"</b>"+(N.length>1?"<small>Nível "+Math.min(fe.length+(tudo?0:1),N.length)+" de "+N.length+"</small>":"")+(tudo?"<em>Concluída</em>":"")+"</div>"
  +"<p>"+escH(d.descr)+"</p>"
  +"<div class='cqbar' role='img' aria-label='"+(esc?"progresso":pr+" de "+meta)+"'><i style='width:"+pc.toFixed(1)+"%'></i></div>"
  +"<div class='cqrod'><span>"+(esc?"":(tudo?fnum(meta)+" / "+fnum(meta):fnum(pr)+" / "+fnum(meta)))+"</span>"+(prem?"<span class='cqpr'>"+(tudo?"":"Prêmio: ")+prem+"</span>":"")+"</div>";
 return c}
function cqPainel(){const p=mk("div","cqp");
 const hd=mk("div","cqhd");p.append(hd);
 const corpo=mk("div","cqcorpo");p.append(corpo);
 const pinta=()=>{corpo.innerHTML="";hd.innerHTML="";
  if(!CQ.lista){corpo.append(mk("div","cqvz",CQ.erro=="conta"?"<b>Entre com a sua conta</b><p>As conquistas ficam guardadas no servidor, na sua conta.</p>":CQ.erro?"<b>Não deu para carregar as conquistas</b><p>Confira a conexão e abra de novo.</p>":"<b>Carregando…</b>"));return}
  const L=CQ.lista,ok=L.filter(cqFeitaTudo).length;
  hd.append(mk("div","cqtit","<b>Conquistas</b><span>"+ok+" de "+L.length+" concluídas</span>"));
  const fl=mk("div","cqflt");[["todas","Todas"],["and","Em andamento"],["ok","Concluídas"]].forEach(([k,t])=>{const b=mk("button","cqfb"+(CQ.flt==k?" on":""),t);b.onclick=()=>{CQ.flt=k;pinta()};fl.append(b)});hd.append(fl);
  const cats=(CQ.cats&&CQ.cats.length?CQ.cats:CQCATS);let algum=0;
  cats.forEach(([k,t])=>{const D=L.filter(d=>d.cat==k).filter(d=>CQ.flt=="todas"||(CQ.flt=="ok"?cqFeitaTudo(d):!cqFeitaTudo(d)));if(!D.length)return;algum=1;
   corpo.append(mk("div","mxmsh cqch","<span>"+escH(t)+"</span>"));const g=mk("div","cqgr");D.forEach(d=>g.append(cqCartao(d)));corpo.append(g)});
  if(!algum)corpo.append(mk("div","cqvz","<b>"+(CQ.flt=="ok"?"Nenhuma conquista concluída ainda":"Tudo concluído por aqui")+"</b>"))};
 pinta();if(!CQ.lista||Date.now()-CQ.at>20000)cqCarrega(1).then(()=>{if(p.isConnected)pinta()});
 return p}
/* o Hall da fama no perfil de quem entrou */
function cqHallBox(L){if(!Array.isArray(L)||!L.length)return null;const b=mk("div","cqhb");
 b.append(mk("h3","","Hall da fama"));L.slice(0,4).forEach(x=>{const r=mk("button","cqhbi","<b>"+escH(x.pos)+"º</b><span>Temporada "+escH(x.sea)+"</span>");r.onclick=()=>cqHallAbre(x.sea);b.append(r)});return b}
function cqPerfilExtra(w,V,op){if(!w||!w.isConnected)return;op=op||{};const ed=!!op.ed&&!V;
 /* Hall da fama (meu e dos outros) */
 if(!ed){const L=V?V.hall:(CQ.tp||[]).filter(x=>x.hall).map(x=>({sea:x.sea,pos:x.hall}));const hb=cqHallBox(L),bt=w.querySelector(".pfbot");if(hb&&bt)bt.append(hb)}
 if(V||ed)return;
 const top=w.querySelector(".pftop");if(!top)return;
 const tb=mk("div","cqabas");[["pf","Perfil"],["cq","Conquistas"]].forEach(([k,t])=>{const b=mk("button","cqab"+(PFABA==k?" on":""),t);b.onclick=()=>{if(PFABA==k)return;PFABA=k;showPerfil()};tb.append(b)});
 top.after(tb);
 if(PFABA=="cq"){w.classList.add("cqmodo");const m=w.querySelector(".pfmeio"),bt=w.querySelector(".pfbot");if(m)m.style.display="none";if(bt)bt.style.display="none";tb.after(cqPainel())}}

/* ---- Missões semanais (aba nova da tela Missões) ---- */
let MSTAB="sem",MSD=null,MSAT=0,MSRT=0;
const MSTN={part:"Participação",var:"Variedade",obj:"Objetivo"};
function msFalta(fim){const s=Math.max(0,Math.floor((new Date(fim).getTime()-Date.now()+(MSD&&MSD.dt||0))/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);
 return (d?d+"d ":"")+(d||h?h+"h ":"")+m+"min"}
function msAbas(bd){const tb=mk("div","cqabas msabas");[["sem","Semanais"],["mx","Maestria"]].forEach(([k,t])=>{const b=mk("button","cqab"+(MSTAB==k?" on":""),t);b.onclick=()=>{if(MSTAB==k)return;MSTAB=k;showMiss()};tb.append(b)});bd.prepend(tb)}
function msSemanais(){G.scr="ms";const w=pgShell("Missões","msn"),bd=mk("div","msbd mxms mssem");
 {const bg=mk("div","ivbg");bg.style.backgroundImage="url('"+IMG.ui_ivbg+"')";const sky=w.querySelector(".mmsky");w.insertBefore(bg,sky?sky.nextSibling:w.firstChild)}
 w.append(bd);zHud();msAbas(bd);
 const corpo=mk("div","mscorpo");bd.append(corpo);
 const pinta=()=>{corpo.innerHTML="";
  if(!cqOn()){corpo.append(mk("div","mxmsvz","<b>Entre com a sua conta</b><p>As missões semanais e o progresso ficam guardados no servidor, na sua conta.</p>"));return}
  if(!MSD){corpo.append(mk("div","mxmsvz",MSD===false?"<b>Missões indisponíveis agora</b><p>Confira a conexão e abra de novo.</p>":"<b>Carregando…</b>"));return}
  const L=MSD.lista||[],fe=L.filter(x=>x.feita).length;
  corpo.append(mk("div","mxmshd mshd","<div><small>Missões semanais</small><b>"+fe+" de "+L.length+" concluídas</b>"
   +"<p>Novas missões toda segunda-feira à 0h (Brasília). Cada missão concluída vale <b>"+fnum(MSD.exp||150)+" de EXP</b> de conta; as três juntas abrem o baú da semana.</p>"
   +"<div class='mxmsct'><span>Virada em <b class='msfal'>"+msFalta(MSD.fim)+"</b></span></div></div>"));
  const gr=mk("div","msgr");
  L.forEach(x=>{const pc=Math.max(0,Math.min(100,100*(x.prog||0)/(x.meta||1)));
   gr.append(mk("div","msc"+(x.feita?" ok":""),"<small>"+escH(MSTN[x.tipo]||"")+"</small><b>"+escH(x.texto)+"</b>"
    +"<div class='cqbar'><i style='width:"+pc.toFixed(1)+"%'></i></div><div class='cqrod'><span>"+fnum(x.prog||0)+" / "+fnum(x.meta)+"</span><span class='cqpr'>"+(x.feita?"Concluída · ":"")+"+"+fnum(MSD.exp||150)+" EXP</span></div>"))});
  corpo.append(gr);
  const bau=mk("div","msbau"+(MSD.bau?" ok":""));
  if(!MSD.bau)bau.innerHTML="<div class='msbi'><img src='"+(IMG.ui_eco||IMG.ui_marca)+"' alt=''></div><div><small>Baú da semana</small><b>Complete as 3 missões para abrir</b><p>Vem um ícone, uma moldura ou uma bandeira que você ainda não tem. Se já tiver todos, vira "+fnum(300)+" de EXP.</p></div>";
  else if(MSD.bau.xp)bau.innerHTML="<div class='msbi'><img src='"+(IMG.ui_eco||IMG.ui_marca)+"' alt=''></div><div><small>Baú da semana</small><b>Aberto: +"+fnum(MSD.bau.xp)+" de EXP</b><p>Você já tinha todos os cosméticos do baú.</p></div>";
  else{bau.innerHTML="<div class='msbi'>"+cqPrevia(MSD.bau.id,MSD.bau.tipo)+"</div><div><small>Baú da semana</small><b>Aberto: "+escH(MSD.bau.nome||cqNome(MSD.bau.id))+"</b><p>Fica no seu perfil para sempre.</p></div>";
   const e=mk("button","cqeq","Equipar");e.onclick=()=>cqEquipa(MSD.bau);bau.append(e)}
  corpo.append(bau)};
 pinta();
 if(cqOn()&&(!MSD||Date.now()-MSAT>15000)){O.db.rpc("miss_minhas",{}).then(r=>{MSD=r&&r.ok?Object.assign(r,{dt:r.agora?Date.now()-new Date(r.agora).getTime():0}):false;MSAT=Date.now();if(corpo.isConnected)pinta()}).catch(()=>{MSD=false;if(corpo.isConnected)pinta()})}
 clearInterval(MSRT);MSRT=setInterval(()=>{const e=document.querySelector(".msfal");if(!e){clearInterval(MSRT);return}if(MSD&&MSD.fim){e.textContent=msFalta(MSD.fim);if(new Date(MSD.fim).getTime()<=Date.now()){MSD=null;showMiss()}}},30000)}

/* ---- Painel de admin (Configurações › Painel de admin). O servidor confere se é admin em cada chamada. ---- */
async function cqAdmCheca(){if(!cqOn()||CQ.adm)return;try{const r=await O.db.rpc("adm_cq_resumo",{});if(r&&r.pool){CQ.adm=r;
  if(!CFGT.some(x=>x[0]=="adm"))CFGT.push(["adm","Painel de admin","Missões semanais, temporada e conquistas das contas"])}}catch(e){}}
function cqAdmPainel(d){const box=mk("div","cqadm");d.append(box);
 const msg=t=>{try{zToast(t)}catch(e){}};
 const erro=e=>String((e&&(e.message||e.msg||e.hint))||e||"erro").replace(/^.*?:\s*/,"").slice(0,120);
 const carrega=async()=>{box.innerHTML="<p class='cfgnote'>Carregando…</p>";try{CQ.adm=await O.db.rpc("adm_cq_resumo",{});pinta()}catch(e){box.innerHTML="<p class='cfgnote'>Sem acesso: "+escH(erro(e))+"</p>"}};
 const pinta=()=>{const A=CQ.adm;box.innerHTML="";
  /* missões semanais */
  box.append(mk("div","cfgsub","Missões semanais (pool)"));
  const tb=mk("div","cqatb");const CH=["partidas","pvp","pers","animes","elim","deb","cura"],TP=[["part","Participação"],["var","Variedade"],["obj","Objetivo"]];
  const linha=x=>{const r=mk("div","cqarow");r.dataset.id=x.id;
   r.innerHTML="<label class='cqachk'><input type='checkbox' "+(x.ativa?"checked":"")+" data-k='ativa'>ativa</label>"
    +"<select data-k='tipo'>"+TP.map(([k,t])=>"<option value='"+k+"'"+(k==x.tipo?" selected":"")+">"+t+"</option>").join("")+"</select>"
    +"<input data-k='texto' maxlength='80' value='"+escH(x.texto)+"'>"
    +"<select data-k='chave'>"+CH.map(k=>"<option"+(k==x.chave?" selected":"")+">"+k+"</option>").join("")+"</select>"
    +"<input data-k='meta' type='number' min='1' max='1000' value='"+(+x.meta||1)+"'>";return r};
  (A.pool||[]).forEach(x=>tb.append(linha(x)));box.append(tb);
  const bx=mk("div","cqabt");const nova=mk("button","lam","+ Nova missão");nova.onclick=()=>{const id="m"+Date.now().toString(36);tb.append(linha({id,tipo:"part",texto:"Jogue 3 partidas",chave:"partidas",meta:3,ativa:true}))};
  const salva=mk("button","lam lam-g","Salvar missões");salva.onclick=async()=>{const L=[...tb.children].map((r,i)=>{const g=k=>r.querySelector("[data-k='"+k+"']");
    return{id:r.dataset.id,ativa:g("ativa").checked,tipo:g("tipo").value,texto:g("texto").value.trim(),chave:g("chave").value,meta:Math.max(1,Math.min(1000,+g("meta").value||1)),ord:i}});
   try{await O.db.rpc("adm_ms_pool_salva",{p_lista:L});msg("Missões salvas. Valem para as próximas semanas sorteadas.");carrega()}catch(e){msg("Não salvou: "+erro(e))}};
  bx.append(nova,salva);box.append(bx);
  box.append(mk("p","cfgnote","Chaves: partidas, pvp, pers (personagens diferentes), animes, elim (eliminações), deb (debuffs), cura. Nenhuma pede vitória."));
  /* configuração */
  box.append(mk("div","cfgsub","Valores"));
  const cf=mk("div","cqacfg"),C0=A.cfg||{};
  [["tp_min_partidas","Mínimo de ranqueadas na temporada"],["ms_exp","EXP por missão semanal"],["ms_bau_exp","EXP do baú quando já tem tudo"]].forEach(([k,t])=>{
   const r=mk("label","cqacf","<span>"+t+"</span><input type='number' min='0' max='100000' value='"+(+C0[k]||0)+"'>");const b=mk("button","lam","Salvar");
   b.onclick=async()=>{try{await O.db.rpc("adm_cq_cfg",{p_chave:k,p_valor:String(Math.floor(+r.querySelector("input").value||0))});msg("Salvo.");carrega()}catch(e){msg("Não salvou: "+erro(e))}};r.append(b);cf.append(r)});
  {const r=mk("label","cqacf","<span>Conquistas e missões ligadas</span><b>"+(C0.cq_ligado?"sim":"não")+"</b>");const b=mk("button","lam",C0.cq_ligado?"Desligar":"Ligar");
   b.onclick=async()=>{try{await O.db.rpc("adm_cq_cfg",{p_chave:"cq_ligado",p_valor:C0.cq_ligado?"off":"on"});carrega()}catch(e){msg("Não salvou: "+erro(e))}};r.append(b);cf.append(r)}
  box.append(cf);
  /* temporada */
  const T=A.temporada||{};box.append(mk("div","cfgsub","Temporada"));
  box.append(mk("p","cfgnote","Atual: <b>"+escH(T.atual||"")+"</b>. A virada é automática; aqui você distribui as recompensas da temporada que acabou."));
  const ab=T.abertas||[];if(!ab.length)box.append(mk("p","cfgnote","Nenhuma temporada encerrada esperando distribuição."));
  ab.forEach(sea=>{const b=mk("button","lam","Ver prévia da "+escH(sea));b.onclick=()=>cqAdmPrevia(sea,carrega);box.append(b)});
  (T.fechadas||[]).forEach(f=>{const r=f.resumo||{},fx=r.faixas||[];box.append(mk("p","cfgnote","<b>"+escH(f.sea)+"</b> distribuída em "+new Date(f.at).toLocaleDateString("pt-BR")+": inicial "+(fx[0]||0)+", intermediária "+(fx[1]||0)+", alta "+(fx[2]||0)+", topo "+(fx[3]||0)+" · Hall da fama "+(r.hall||0)))});
  /* contas */
  box.append(mk("div","cfgsub","Conquistas e cosméticos de uma conta"));
  const bs=mk("div","cqabus","<input placeholder='Nick da conta' maxlength='30'>");const bb=mk("button","lam","Procurar");bs.append(bb);box.append(bs);
  const res=mk("div","cqares");box.append(res);
  bb.onclick=async()=>{res.innerHTML="";try{const L=await O.db.rpc("adm_conta_busca",{p_txt:bs.querySelector("input").value.trim()});
    if(!L||!L.length){res.append(mk("p","cfgnote","Nenhuma conta."));return}
    L.forEach(x=>{const b=mk("button","cqaconta",escH(x.nick||"Jogador"));b.onclick=()=>cqAdmConta(x.uid,res);res.append(b)})}catch(e){msg("Erro: "+erro(e))}}};
 carrega()}
async function cqAdmPrevia(sea,depois){let p=null;try{p=await O.db.rpc("adm_tp_previa",{p_sea:sea})}catch(e){return zToast("Erro na prévia.")}
 const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov";const b=mk("div","surbox nim cqbox");
 const fx=p.faixas||{};b.append(mk("div","cqbadge","Distribuir recompensas"),mk("div","surt",escH(p.nome||sea)),
  mk("p","surp","Mínimo: <b>"+p.min+"</b> ranqueadas. Inicial <b>"+(fx["1"]||0)+"</b> · intermediária <b>"+(fx["2"]||0)+"</b> · alta <b>"+(fx["3"]||0)+"</b> · topo <b>"+(fx["4"]||0)+"</b> · abaixo do mínimo <b>"+(p.abaixo_min||0)+"</b>."));
 const ol=mk("ol","cqhall");(p.hall||[]).forEach((x,i)=>ol.append(mk("li","","<b>"+(i+1)+"º</b><span>"+escH(x.nick)+"</span><small>"+(x.pc!=null?"Classificação":escH(RKN[(x.rank||7)-1]||""))+"</small>")));b.append(mk("p","surp","Hall da fama:"),ol);
 if(!p.terminou||p.ja){b.append(mk("p","surp",p.ja?"Esta temporada já foi distribuída.":"Esta temporada ainda não acabou."))}
 else{b.append(mk("p","surp","Para confirmar, digite <b>"+escH(sea)+"</b>. Isto não pode ser desfeito pelo painel."));const inp=mk("input","cqacf2");inp.setAttribute("placeholder",sea);b.append(inp)}
 const bt=mk("div","qobt");
 if(p.terminou&&!p.ja){const go=mk("button","","Distribuir");go.onclick=async()=>{const v=b.querySelector("input").value.trim();if(v!==sea)return zToast("Digite "+sea+" para confirmar.");
   go.disabled=true;try{const r=await O.db.rpc("adm_tp_fecha",{p_sea:sea,p_confirma:v});zToast("Distribuído: "+(r.faixas||[]).reduce((a,x)=>a+x,0)+" contas.");ov.remove();depois&&depois()}catch(e){go.disabled=false;zToast("Não distribuiu: "+String(e&&e.message||e).slice(0,100))}};bt.append(go)}
 const f=mk("button","","Fechar");f.onclick=()=>ov.remove();bt.append(f);b.append(bt);ov.append(b);document.body.append(ov)}
async function cqAdmConta(uid,res){let c=null;try{c=await O.db.rpc("adm_conta_cq",{p_uid:uid})}catch(e){return zToast("Erro ao abrir a conta.")}
 const A=CQ.adm||{};res.innerHTML="";res.append(mk("p","cfgnote","<b>"+escH(c.nick||"Jogador")+"</b>"));
 const L=mk("div","cqalist");(c.feitas||[]).forEach(f=>{const r=mk("div","cqarow2","<span>"+escH(f.id)+" · nível "+f.nivel+" <small>("+escH(f.origem)+")</small></span>");const x=mk("button","lam","Remover");
  x.onclick=async()=>{if(!(await confirmaAdm("Remover a conquista "+f.id+" nível "+f.nivel+" (e o prêmio dela) desta conta?")))return;try{await O.db.rpc("adm_cq_remover",{p_uid:uid,p_id:f.id,p_nivel:f.nivel});cqAdmConta(uid,res)}catch(e){zToast("Erro.")}};r.append(x);L.append(r)});
 (c.itens||[]).forEach(f=>{const r=mk("div","cqarow2","<span>"+escH(cqNome(f.id)||f.id)+" <small>("+escH(f.origem)+")</small></span>");const x=mk("button","lam","Remover");
  x.onclick=async()=>{if(!(await confirmaAdm("Remover o item "+(cqNome(f.id)||f.id)+" desta conta?")))return;try{await O.db.rpc("adm_cosm_remover",{p_uid:uid,p_item:f.id});cqAdmConta(uid,res)}catch(e){zToast("Erro.")}};r.append(x);L.append(r)});
 if(!L.children.length)L.append(mk("p","cfgnote","Nenhuma conquista nem cosmético ainda."));res.append(L);
 const g1=mk("div","cqabus","<select>"+(A.conquistas||[]).map(d=>Array.from({length:d.niveis},(_,i)=>"<option value='"+escH(d.id)+"|"+(i+1)+"'>"+escH(d.nome)+(d.niveis>1?" · nível "+(i+1):"")+"</option>").join("")).join("")+"</select>");
 const b1=mk("button","lam","Conceder conquista");b1.onclick=async()=>{const [id,n]=g1.querySelector("select").value.split("|");if(!(await confirmaAdm("Conceder "+id+" nível "+n+" (com o prêmio) a esta conta?")))return;
  try{await O.db.rpc("adm_cq_conceder",{p_uid:uid,p_id:id,p_nivel:+n});cqAdmConta(uid,res)}catch(e){zToast("Erro: "+String(e&&e.message||e).slice(0,80))}};g1.append(b1);res.append(g1);
 const g2=mk("div","cqabus","<select>"+(A.itens||[]).map(i=>"<option value='"+escH(i.id)+"'>"+escH(i.nome)+"</option>").join("")+"</select>");
 const b2=mk("button","lam","Conceder cosmético");b2.onclick=async()=>{const it=g2.querySelector("select").value;if(!(await confirmaAdm("Conceder "+it+" a esta conta?")))return;
  try{await O.db.rpc("adm_cosm_conceder",{p_uid:uid,p_item:it});cqAdmConta(uid,res)}catch(e){zToast("Erro.")}};g2.append(b2);res.append(g2)}
function confirmaAdm(t){return new Promise(r=>{try{const ov=askConf("Confirmar",t,"Confirmar",()=>r(true),()=>r(false));if(ov)ov.classList.add("cqov")}catch(e){r(false)}})}
