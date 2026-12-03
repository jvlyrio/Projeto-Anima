
/* ===== Desafios do mês (lobby da ranqueada) =====
   Personagens em destaque, 3 desafios de cada, título e moldura do mês. Quem sorteia, conta e entrega é o
   servidor (pve_mes*, adm_pm_*); aqui só se desenha o que ele manda. Sem arte nova: retratos e ícones que o
   jogo já tem; a moldura do mês usa a arte que o dono mandar (até lá aparece "em breve"). */
const PM={d:null,at:0,em:0,erro:"",nomes:null,pf:null,avisado:{},tick:null};
const PMMES=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const PMTIC={vit:"ui_coroa",intacto:"ui_arm",multi:"ui_vs",dano:"ui_dmg",deb:"ui_cls_debuffer",cura:"ui_hpr"};
const PMTN={vit:"Vitórias",intacto:"Vitórias sem cair",multi:"Eliminação dupla ou tripla",dano:"Dano causado",deb:"Debuffs aplicados",cura:"HP curado"};
try{const v=JSON.parse(localStorage.getItem("za_pmnomes")||"null");if(v&&typeof v=="object")PM.nomes=v}catch(e){}
const pmDb=()=>{try{return typeof O!="undefined"&&O.db&&typeof O.db.rpc=="function"}catch(e){return false}};
const pmFaltaErro=e=>/could not find|schema cache|PGRST202|does not exist/i.test(String((e&&(e.message||e.code||e.hint))||e));

/* ---- servidor ---- */
async function pmLer(f){if(!cqOn()){PM.erro="conta";return null}
 if(PM.em)return PM.d;if(!f&&PM.d&&Date.now()-PM.at<20000)return PM.d;PM.em=1;
 try{const r=await O.db.rpc("pve_mes",{});if(r&&r.ok){PM.d=r;PM.at=Date.now();PM.erro="";PM.dt=Date.parse(r.agora)-Date.now()}else PM.erro=(r&&r.motivo)||"servidor"}
 catch(e){PM.erro=pmFaltaErro(e)?"desligado":"servidor"}finally{PM.em=0}return PM.d}
async function pmRpc(f,a){try{return await O.db.rpc(f,a||{})}catch(e){return{ok:false,motivo:"rede"}}}
async function pmNomesLer(){if(!pmDb()||PM.nomesEm)return;PM.nomesEm=1;
 try{const r=await O.db.rpc("pve_mes_nomes",{});if(r&&typeof r=="object"&&!Array.isArray(r)){PM.nomes=r;try{localStorage.setItem("za_pmnomes",JSON.stringify(r))}catch(e){}}}catch(e){}finally{PM.nomesEm=0}}
async function pmPerfilLer(){if(!cqOn())return null;try{const r=await O.db.rpc("pve_mes_perfil",{});if(r&&Array.isArray(r.lista))PM.pf=r}catch(e){}return PM.pf}

/* ---- títulos e molduras do mês: nome e arte ---- */
function pmNomeItem(id){const m=/^pve:(pmo?):(\d{4})_(\d{2})$/.exec(id||"");if(!m)return "";
 const N=PM.nomes&&PM.nomes[id];if(N&&N.nome)return N.nome;const mes=PMMES[+m[3]-1]+" de "+m[2];
 if(!PM.nomes&&!PM.nomesPedidos){PM.nomesPedidos=1;pmNomesLer()}
 return m[1]==="pmo"?"Moldura de "+mes:"Desafios de "+mes}
/* a arte da moldura do mês (null: ainda não chegou, fica a moldura padrão) */
function pmMoArte(mo){if(!/^pve:pmo:\d{4}_\d{2}$/.test(mo||""))return null;const x=CQCOSM.find(y=>y.id===mo);
 const a=(x&&x.arte)||(PM.nomes&&PM.nomes[mo]&&PM.nomes[mo].arte);return a&&IMG[a]?IMG[a]:null}
{const _n=cqNome;cqNome=function(id){const r=_n(id);if(r)return r;return pmNomeItem(id)}}
{const _ia=cqItensAba;cqItensAba=function(tab){const L=_ia(tab);try{
  const tem=id=>L.some(y=>y.id===id);
  if(tab=="ti")CQCOSM.filter(x=>/^pve:pm:/.test(x.id)).forEach(x=>{if(!tem(x.id))L.push({id:x.id,n:cqNome(x.id),ok:1,cq:1})});
  if(tab=="mo"){CQCOSM.filter(x=>/^pve:pmo:/.test(x.id)).forEach(x=>{if(!tem(x.id))L.push({id:x.id,n:cqNome(x.id),ok:1,cq:1})});
   ((PM.pf&&PM.pf.lista)||[]).filter(z=>!z.moldura).forEach(z=>{const id="pve:pmo:"+z.chave;if(!tem(id))L.push({id,n:"Moldura de "+z.nome_mes,ok:0,cq:1,
    req:"Em breve: a arte desta moldura ainda não chegou. Quando chegar, ela vem para a sua conta sozinha."})})}}catch(e){}return L}}

/* ===== Molduras da temporada ranqueada: uma por rank (2 Discípulo ... 7 Monarca/Classificação), arte do dono =====
   O servidor dá só a do maior rank alcançado na temporada (adm_tp_fecha). Sem arte da temporada: a provisória com tom. */
Object.assign(IMG,{tpmo_2026T4_2:"/_blob/36d5543be7cdf49f7c19a086f13d0f65",tpmo_2026T4_3:"/_blob/b308217fbbb8d0221fb4c1d723e1dd73",tpmo_2026T4_4:"/_blob/7ea2cfc4adedb776448224202cfff729",
 tpmo_2026T4_5:"/_blob/1427c17027caf5685bf4ce9bc5d32321",tpmo_2026T4_6:"/_blob/bc8e097a2f79a36764635a11a50a17fe",tpmo_2026T4_7:"/_blob/3e9d531932f427514d654a442cb82a9c"});
const tpMoId=id=>/^tp_(\d{4}T[1-4])_mo([2-7])$/.exec(id||"");
function tpMoArte(mo){const m=tpMoId(mo);return m?IMG["tpmo_"+m[1]+"_"+m[2]]||null:null}
{const _t=cqTp;cqTp=function(id){const m=tpMoId(id);if(m){const r=+m[2];return{tipo:"mo",nome:"Moldura da Temporada "+cqSea(m[1])+" ("+RKN[r-1]+")",f:r>=7?4:r>=5?3:2,rk:r,sea:m[1]}}return _t(id)}}
{const _tm=cqTom;cqTom=function(id){if(tpMoArte(id))return "";return _tm(id)}}

/* ---- tempo até a virada (relógio do servidor) ---- */
function pmFalta(D){const ms=Date.parse(D.fim)-(Date.now()+(PM.dt||0));if(!(ms>0))return "agora";
 const m=Math.floor(ms/60000),d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;
 return d>0?d+"d "+h+"h":h>0?h+"h "+mi+"min":Math.max(1,mi)+"min"}
const pmDias=D=>{const ms=Date.parse(D.fim)-(Date.now()+(PM.dt||0));const d=Math.ceil(ms/864e5);return d<=1?"menos de 1 dia":d+" dias"};
/* o subtítulo do item no lobby */
function pmSub(pad){const D=PM.d;if(!D)return pad;return D.feitos+"/"+D.total+(D.aviso?" · vira em "+pmDias(D):" · "+D.nome_mes)}

/* ---- pedaços da tela ---- */
function pmDesHTML(p,cls){return "<ul class='pmdl"+(cls?" "+cls:"")+"'>"+p.des.map(d=>{const pc=Math.min(100,100*Math.min(d.valor,d.n)/d.n);
 return "<li class='"+(d.feito?"ok":"")+"'>"+pvIc(PMTIC[d.tipo]||"ui_coroa","pmdi")+"<div><b>"+escH(d.txt)+"</b><div class='cqbar'><i style='width:"+pc.toFixed(0)+"%'></i></div>"
  +"<small>"+(d.feito?"Concluído":fnum(Math.min(d.valor,d.n))+" / "+fnum(d.n))+"</small></div></li>"}).join("")+"</ul>"}
/* a moldura do mês em miniatura (com o ícone do jogador); sem arte: moldura padrão e "em breve" */
function pmMoPrevia(D,id,cls){const ic=(()=>{try{return pfLer().ic||""}catch(e){return ""}})();const arte=pmMoArte(id)||(D&&D.arte&&IMG[D.arte]);
 return "<span class='pmmo"+(arte?"":" pmbreve")+(cls?" "+cls:"")+"'>"+pfAv(ic,arte?id:"pad","pmav")+(arte?"":"<i>em breve</i>")+"</span>"}
function pmRecompensa(D){const ti=D.titulo||{},mo=D.moldura||{},w=mk("div","pmrc");
 w.innerHTML=pmMoPrevia({arte:mo.arte},mo.id)+"<div class='pmrct'><small>Recompensa do mês</small><b>Título “"+escH(ti.nome||"")+"”</b>"
  +"<span>"+escH(mo.nome||"Moldura do mês")+(mo.arte?"":" · em breve")+"</span>"
  +"<p>"+(D.completo?"Liberado. Fica na sua conta para sempre.":"Complete os "+D.total+" desafios para liberar. Só vale neste mês.")+"</p></div>";
 if(D.completo&&!PM.demo){const bt=mk("div","pmrcb");const e=mk("button","lam lam-g","Equipar título");e.onclick=()=>pmEquipa(ti.id,"ti");bt.append(e);
  if(mo.tem){const f=mk("button","lam","Equipar moldura");f.onclick=()=>pmEquipa(mo.id,"mo");bt.append(f)}w.querySelector(".pmrct").append(bt)}
 return w}
async function pmEquipa(id,t){try{await cqCosmLer()}catch(e){}if(!cqTem(id))return zToast("Ainda não chegou na sua conta. Tente de novo em instantes.");cqEquipa({id,tipo:t})}

/* ---- o painel no lobby ---- */
function pmPainel(){const t=mk("div","rktop pmpan");
 if(!cqOn()&&!PM.demo){t.append(mk("h3","","Desafios do mês"),mk("p","rknada","Entre com a sua conta: os desafios, o progresso e as recompensas ficam guardados no servidor."));return t}
 const D=PM.d;
 if(!D){t.append(mk("h3","","Desafios do mês"),mk("p","rknada",PM.erro==="desligado"?"Os Desafios do mês estão desligados agora.":PM.erro&&PM.erro!=="conta"?"Não deu para carregar agora. Confira a conexão e abra de novo.":"Carregando…"));
  const ag=()=>{if(PM.em)return setTimeout(ag,300);if(PM.d){if(G.scr=="lb"&&LBM=="pm")showLobby()}else pmLer(1).then(d=>{if(d&&G.scr=="lb"&&LBM=="pm")showLobby()})};ag();return t}
 if(Date.now()-PM.at>20000&&!PM.em)pmLer(1).then(d=>{if(d&&G.scr=="lb"&&LBM=="pm"&&PM.at)showLobby()});
 const pc=D.total?Math.round(100*D.feitos/D.total):0;
 t.append(mk("div","pmtopo",pvIc("dsf_pers","pmtic")+"<div><h3>Desafios de "+escH(D.nome_mes)+"</h3><p class='rknada'>Personagens em destaque. Contam nas lutas dos Desafios, contra o bot no nível Extremo e no PvP.</p></div>"
  +"<div class='pmcont'><b>"+D.feitos+"/"+D.total+"</b><small>desafios</small></div>"));
 t.append(mk("div","pmbarra","<div class='cqbar'><i style='width:"+pc+"%'></i></div><span>Vira em <b class='pmfalta'>"+pmFalta(D)+"</b> (dia 1, 0h de Brasília)</span><span>Cada desafio: <b>+"+fnum(D.bonus)+"</b> de Maestria do personagem</span>"));
 if(D.aviso)t.append(mk("p","pmaviso","Faltam "+pmDias(D)+" para a virada. O progresso não passa para o mês seguinte."));
 const rol=mk("div","rkrol pmrol");rol.append(pmRecompensa(D));
 const g=mk("div","pmgr");(D.pers||[]).forEach(p=>{const n=p.des.filter(d=>d.feito).length;
  const b=mk("button","pmpc"+(n===3?" ok":""),"<div class='pmpch'>"+(C[p.k]?"<img src='"+IMG[p.k+"_f"]+"' alt=''>":"")+"<span><b>"+escH(C[p.k]?C[p.k].n:p.nome||p.k)+"</b><small>"+n+" de 3 · "+escH((p.papeis||[]).join(" / "))+"</small></span></div>"+pmDesHTML(p));
  b.onclick=()=>pmPers(p.k);g.append(b)});
 rol.append(g);t.append(rol);
 clearInterval(PM.tick);PM.tick=setInterval(()=>{const e=document.querySelector(".pmfalta");if(!e){clearInterval(PM.tick);return}e.textContent=pmFalta(D)},30000);
 return t}

/* ---- a página de um personagem em destaque ---- */
function pmPers(k){const D=PM.d;const p=D&&(D.pers||[]).find(x=>x.k===k);if(!p||document.getElementById("surc"))return;
 const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";const b=mk("div","surbox nim cqbox pmpg");
 const n=p.des.filter(d=>d.feito).length;
 b.append(pvTopo("pers"),mk("div","cqbadge","Destaque de "+escH(D.nome_mes)),mk("div","surt",escH(C[k]?C[k].n:p.nome||k)));
 b.append(mk("div","pmpgi",(IMG[k+"_s"]||IMG[k+"_f"]?"<img src='"+(IMG[k+"_s"]||IMG[k+"_f"])+"' alt=''>":"")+"<div><small>"+escH((p.papeis||[]).join(" / "))+"</small><b>"+n+" de 3 desafios</b>"
  +"<p>Contam nas lutas dos Desafios, contra o bot no nível Extremo e no PvP, com "+escH(shn(k))+" no time.</p>"
  +"<p>Cada desafio concluído dá <b>+"+fnum(D.bonus)+"</b> de Maestria de "+escH(shn(k))+", uma vez neste mês.</p></div>"));
 b.append(mk("div","pmpgd",pmDesHTML(p,"pmdlg")));
 b.append(mk("p","surp","Os desafios valem até a virada do mês (faltam "+pmFalta(D)+"). Completar os "+D.total+" do mês libera o título e a moldura do mês."));
 const bt=mk("div","qobt"),f=mk("button","","Fechar");f.onclick=()=>ov.remove();bt.append(f);b.append(bt);ov.append(b);ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.append(ov)}

/* ---- aviso de mês completo: título e moldura, com Equipar ---- */
function pmCompleto(X,atual){if(document.getElementById("surc"))return false;const c=X.chave;PM.avisado[c]=1;
 const tiId="pve:pm:"+c,moId="pve:pmo:"+c,nome=atual?(X.titulo&&X.titulo.nome):X.titulo,arte=atual?(X.moldura&&X.moldura.arte):X.arte;
 const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";const b=mk("div","surbox nim cqbox pmok");
 b.append(pvTopo("pers"),mk("div","cqbadge","Desafios do mês completos"),mk("div","surt",escH(X.nome_mes)));
 b.append(mk("div","pmokr",pmMoPrevia({arte},moId,"pmokm")+"<div><small>Título</small><b>“"+escH(nome||pmNomeItem(tiId))+"”</b><small>Moldura</small><b>"+escH(pmNomeItem(moId))+(arte?"":" · em breve")+"</b>"
  +(arte?"":"<p>A arte desta moldura ainda não chegou. Quando chegar, ela vem para a sua conta sozinha.</p>")+"<p>Os dois ficam na sua conta para sempre.</p></div>"));
 const bt=mk("div","qobt");
 if(!PM.demo){const e=mk("button","","Equipar título");e.onclick=()=>pmEquipa(tiId,"ti");bt.append(e);
  if(arte){const m=mk("button","","Equipar moldura");m.onclick=()=>pmEquipa(moId,"mo");bt.append(m)}}
 const f=mk("button","","Fechar");f.onclick=()=>ov.remove();bt.append(f);b.append(bt);ov.append(b);document.body.append(ov);
 try{sfx("achou")}catch(e){}
 if(!PM.demo)pmRpc("pve_mes_visto",{p_mes:X.mes});else if(PM.demoVisto)PM.demoVisto(X.mes);
 return true}
/* confere se há mês completo sem aviso (o atual ou o anterior, completado no último minuto) */
async function pmConfere(f){if(!cqOn()&&!PM.demo)return;if(document.getElementById("surc")||(G.scr==="p"&&G.win==null))return;
 const D=await pmLer(!!f);if(!D||document.getElementById("surc"))return;
 if(D.completo&&!D.visto&&!PM.avisado[D.chave])pmCompleto(D,1);
 else if(D.pendente&&!PM.avisado[D.pendente.chave])pmCompleto(D.pendente,0)}

/* ---- perfil: meses completos, títulos e molduras mensais ---- */
function pmPerfilBox(w){if(!w||!w.isConnected||!cqOn())return;const bt=w.querySelector(".pfbot");if(!bt)return;
 const pinta=P=>{if(!P||!bt.isConnected)return;const o=bt.querySelector(".pmpf");if(o)o.remove();if(!P.meses)return;
  const b=mk("div","pmpf");b.append(mk("h3","","Desafios do mês"),mk("p","pmpfn","<b>"+fnum(P.meses)+"</b> "+(P.meses===1?"mês completo":"meses completos")));
  const L=mk("div","pmpfl");P.lista.forEach(z=>{const moId="pve:pmo:"+z.chave;
   L.append(mk("div","pmpfi",pmMoPrevia({arte:z.moldura?z.arte:null},z.moldura?moId:"","pmpfm")+"<span><small>"+escH(z.nome_mes)+"</small><b>“"+escH(z.titulo||"")+"”</b><small>"+(z.moldura?escH(pmNomeItem(moId)):"Moldura em breve")+"</small></span>"))});
  b.append(L);bt.append(b)};
 if(PM.pf)pinta(PM.pf);pmPerfilLer().then(pinta)}
{const _pp=pvPerfilBox;pvPerfilBox=function(w){_pp(w);try{pmPerfilBox(w)}catch(e){}}}

/* ---- ficha do personagem: os desafios dele no mês, quando está em destaque ---- */
function pvPersFicha(k,dt){if(!(G.scr==="c"||G.scr==="cf")||!dt||!cqOn())return;dt.dataset.pvk=k;
 const put=D=>{if(!D||!dt.isConnected||dt.dataset.pvk!==k)return;const o=dt.querySelector(".dsfchf");if(o)o.remove();
  const p=(D.pers||[]).find(x=>x.k===k);if(!p)return;
  dt.append(mk("div","chun dsfchf","<small>Destaque de "+escH(D.nome_mes)+" · "+p.des.filter(d=>d.feito).length+" de 3 desafios</small>"+pmDesHTML(p)))};
 if(PM.d&&Date.now()-PM.at<60000)put(PM.d);else pmLer().then(put)}

/* ---- encaixes: aviso de mês completo ao abrir o menu e o lobby ---- */
{const _sm=showMenu;showMenu=function(){const r=_sm.apply(this,arguments);try{if(cqOn()&&Date.now()-(PM.conf||0)>30000){PM.conf=Date.now();setTimeout(()=>pmConfere(1),600)}}catch(e){}return r}}
{const _sl=showLobby;showLobby=function(){const r=_sl.apply(this,arguments);try{if(cqOn()&&!PM.d&&!PM.em)pmLer().then(d=>{if(d&&G.scr=="lb"){const e=document.querySelector(".lbit[data-k='pm'] small");if(e)e.textContent=pmSub("")}})}catch(e){}
 try{if(cqOn()&&Date.now()-(PM.conf||0)>30000){PM.conf=Date.now();setTimeout(()=>pmConfere(1),600)}}catch(e){}return r}}

/* ---- painel de admin: Desafios do mês ---- */
const PMTIPOS=[["vit","Vencer N partidas"],["intacto","Vencer N sem o personagem cair"],["multi","N eliminações duplas ou triplas"],["dano","Causar N de dano"],["deb","Aplicar N debuffs"],["cura","Curar N de HP"]];
const PMCLS=["Tanque","Lutador","Assassino","Carregador","Blaster","Debuffer","Suporte"];
function pmAdmPainel(d){const box=mk("div","cqadm dsfadm pmadm");d.append(box);
 const msg=t=>{try{zToast(t)}catch(e){}};
 const erro=e=>String((e&&(e.message||e.msg||e.hint))||e||"erro").replace(/^.*?:\s*/,"").slice(0,140);
 const mesTxt=m=>{const x=String(m||"").slice(0,7).split("-");return x.length===2?PMMES[+x[1]-1]+" de "+x[0]:m};
 const somaMes=(m,n)=>{const x=String(m).slice(0,7).split("-").map(Number);const t=new Date(Date.UTC(x[0],x[1]-1+n,1));return t.toISOString().slice(0,10)};
 let A=null,MES=null;
 const carrega=async m=>{box.innerHTML="<p class='cfgnote'>Carregando os Desafios do mês…</p>";try{A=await O.db.rpc("adm_pm_ver",{p_mes:m||null});MES=String(A.mes).slice(0,10);pinta()}
  catch(e){box.innerHTML="<p class='cfgnote'>Desafios do mês: sem acesso ("+escH(erro(e))+")</p>"}};
 const pinta=()=>{box.innerHTML="";const atual=String(A.atual).slice(0,10),fut=MES>atual,pas=MES<atual;
  box.append(mk("div","cfgsub","Desafios do mês"));
  {const nav=mk("div","cqabt pmanav"),a=mk("button","lam","◀"),z=mk("button","lam","▶"),h=mk("button","lam","Mês atual");
   a.onclick=()=>carrega(somaMes(MES,-1));z.onclick=()=>carrega(somaMes(MES,1));h.onclick=()=>carrega(null);
   nav.append(a,mk("b","",escH(A.nome_mes)+(MES===atual?" (atual)":fut?" (futuro)":" (passado)")),z,h);box.append(nav)}
  box.append(mk("p","cfgnote",(A.definido?(A.origem==="painel"?"Definido no painel.":"Sorteado pelo servidor."):fut?"Ainda não definido: o servidor sorteia sozinho na virada (ou defina abaixo).":"Este mês não teve desafios.")
   +(A.definido?" · "+fnum(A.completaram||0)+" conta"+(A.completaram===1?"":"s")+" completaram.":"")
   +(A.forcado?"<br><b>Virada forçada para teste: "+escH(mesTxt(A.forcado[0]))+"</b> (vale para todas as contas até voltar ao calendário).":"")));
  /* personagens e desafios */
  const MD={};(A.modelos||[]).forEach(m=>MD[m.id]=m);const EL={};(A.elenco||[]).forEach(e=>EL[e.k]=e);
  const lin=mk("div","cqatb pmalin");
  const linha=(k,des)=>{const r=mk("div","cqarow pmarow");
   const sel="<select data-k='k'>"+(A.elenco||[]).map(e=>"<option value='"+e.k+"'"+(e.k===k?" selected":"")+">"+escH(e.nome)+"</option>").join("")+"</select>";
   r.innerHTML=sel+[0,1,2].map(i=>"<span class='pmades'><select data-i='"+i+"'></select><input type='number' min='1' max='100000' data-n='"+i+"' title='Meta'></span>").join("")+"<button class='lam pmarm' title='Tirar'>✕</button>";
   const ks=r.querySelector("[data-k]");
   const enche=(dd)=>{const ok=(EL[ks.value]||{}).modelos||[];[0,1,2].forEach(i=>{const s=r.querySelector("[data-i='"+i+"']"),n=r.querySelector("[data-n='"+i+"']");const cur=dd&&dd[i];
     s.innerHTML=ok.map(id=>"<option value='"+id+"'"+(cur&&cur.m===id?" selected":"")+">"+escH((MD[id]||{}).nome||id)+"</option>").join("");
     if(!cur&&ok[i])s.value=ok[i];n.value=cur?cur.n:((MD[s.value]||{}).n||1);s.onchange=()=>{n.value=(MD[s.value]||{}).n||1}})};
   ks.onchange=()=>enche(null);enche(des);r.querySelector(".pmarm").onclick=()=>r.remove();return r};
  (A.pers||[]).forEach(k=>lin.append(linha(k,(A.des||{})[k])));box.append(lin);
  if(!pas){const bx=mk("div","cqabt"),nv=mk("button","lam","+ Personagem"),sv=mk("button","lam lam-g","Salvar personagens e desafios");
   nv.onclick=()=>{if(lin.children.length>=10)return msg("No máximo 10 personagens.");lin.append(linha((A.elenco||[])[0]&&A.elenco[0].k,null))};
   sv.onclick=async()=>{const L=[...lin.children].map(r=>({k:r.querySelector("[data-k]").value,des:[0,1,2].map(i=>({m:r.querySelector("[data-i='"+i+"']").value,n:+r.querySelector("[data-n='"+i+"']").value||null}))}));
    if(MES===atual&&!(await confirmaAdm("Mudar os desafios do mês atual? O progresso dos desafios que mudarem volta a zero para todas as contas.")))return;
    try{await O.db.rpc("adm_pm_salva",{p_mes:MES,p_lista:L});msg("Mês salvo.");carrega(MES)}catch(e){msg("Não salvou: "+erro(e))}};
   bx.append(nv,sv);
   if(fut){const so=mk("button","lam","Sortear de novo");so.onclick=async()=>{try{await O.db.rpc("adm_pm_sorteia",{p_mes:MES});msg("Sorteado.");carrega(MES)}catch(e){msg("Não deu: "+erro(e))}};bx.append(so)}
   box.append(bx)}
  /* título e moldura */
  box.append(mk("div","cfgsub","Título e moldura de "+escH(A.nome_mes)));
  {const r=mk("div","cqacfg");
   r.append(mk("label","cqacf","<span>Nome do título (vazio: “"+escH("Desafios de "+A.nome_mes)+"”)</span><input data-t maxlength='40' value='"+escH(A.titulo||"")+"'>"));
   r.append(mk("label","cqacf","<span>Arte da moldura (chave da imagem no jogo; vazio: em breve)</span><input data-a maxlength='60' value='"+escH(A.arte||"")+"'>"));
   const av=mk("p","cfgnote",A.arte&&!IMG[A.arte]?"<b>Atenção:</b> esta arte não está neste arquivo do jogo; a moldura aparece como a padrão até o jogo ser atualizado.":"Quando a arte entra, quem completou o mês recebe a moldura sozinho.");
   const b=mk("button","lam lam-g","Salvar título e moldura");b.onclick=async()=>{try{const x=await O.db.rpc("adm_pm_titulo",{p_mes:MES,p_titulo:r.querySelector("[data-t]").value,p_arte:r.querySelector("[data-a]").value});
     msg("Salvo."+(x&&x.molduras_entregues?" Molduras entregues: "+x.molduras_entregues+".":""));pmNomesLer();carrega(MES)}catch(e){msg("Não salvou: "+erro(e))}};
   box.append(r,av,b)}
  /* quantidade e virada */
  box.append(mk("div","cfgsub","Sorteio e virada"));
  {const r=mk("label","cqacf","<span>Personagens por mês (sorteio automático)</span><input type='number' min='1' max='10' value='"+(A.qtd||5)+"'>");const b=mk("button","lam","Salvar");
   b.onclick=async()=>{try{await O.db.rpc("adm_pve_cfg",{p_chave:"pve_pm_qtd",p_valor:String(Math.max(1,Math.min(10,Math.floor(+r.querySelector("input").value||5))))});msg("Salvo. Vale nos próximos sorteios.");carrega(MES)}catch(e){msg("Não salvou: "+erro(e))}};r.append(b);box.append(r)}
  {const bx=mk("div","cqabt"),fv=mk("button","lam","Forçar virada (teste)"),vc=mk("button","lam","Voltar ao calendário");
   fv.onclick=async()=>{if(!(await confirmaAdm("Forçar a virada para o mês seguinte? Vale para TODAS as contas até você voltar ao calendário.")))return;
    try{await O.db.rpc("adm_pm_virada",{p_desfaz:false});msg("Virada forçada.");PM.d=null;carrega(null)}catch(e){msg("Não deu: "+erro(e))}};
   vc.onclick=async()=>{try{await O.db.rpc("adm_pm_virada",{p_desfaz:true});msg("De volta ao calendário.");PM.d=null;carrega(null)}catch(e){msg("Não deu: "+erro(e))}};
   bx.append(fv);if(A.forcado)bx.append(vc);box.append(bx)}
  /* pool de modelos */
  box.append(mk("div","cfgsub","Modelos de desafio (pool)"));
  box.append(mk("p","cfgnote","Texto com {n} (a meta) e {p} (o personagem). Classes: só quem tem uma delas (nenhuma marcada = todas). De fora: chaves dos personagens que não fazem aquilo, separadas por vírgula."));
  const pl=mk("div","cqatb pmapool");
  const lmod=x=>{const r=mk("div","cqarow pmamod");r.dataset.id=x.id;
   r.innerHTML="<label class='cqachk'><input type='checkbox' "+(x.ativo?"checked":"")+" data-k='ativo'>ativo</label>"
    +"<select data-k='tipo'>"+PMTIPOS.map(([k,t])=>"<option value='"+k+"'"+(k==x.tipo?" selected":"")+">"+t+"</option>").join("")+"</select>"
    +"<input data-k='nome' maxlength='90' value='"+escH(x.nome||"")+"'><input data-k='n' type='number' min='1' max='100000' value='"+(+x.n||1)+"' title='Meta'>"
    +"<input data-k='peso' type='number' min='0' max='100' value='"+(x.peso!=null?+x.peso:1)+"' title='Peso no sorteio'>"
    +"<span class='pmacls'>"+PMCLS.map(c=>"<label><input type='checkbox' data-c='"+c+"'"+((x.classes||[]).includes(c)?" checked":"")+">"+c+"</label>").join("")+"</span>"
    +"<input data-k='sem' maxlength='200' placeholder='De fora' value='"+escH((x.sem||[]).join(","))+"'>";return r};
  (A.modelos||[]).forEach(x=>pl.append(lmod(x)));box.append(pl);
  {const bx=mk("div","cqabt"),nv=mk("button","lam","+ Novo modelo"),sv=mk("button","lam lam-g","Salvar modelos");
   nv.onclick=()=>pl.append(lmod({id:"m"+Date.now().toString(36),tipo:"vit",nome:"Vença {n} partidas com {p}",n:5,peso:1,classes:[],sem:[],ativo:true}));
   sv.onclick=async()=>{const L=[...pl.children].map((r,i)=>{const g=k=>r.querySelector("[data-k='"+k+"']");return{id:r.dataset.id,ativo:g("ativo").checked,tipo:g("tipo").value,nome:g("nome").value.trim(),
     n:Math.max(1,Math.floor(+g("n").value||1)),peso:Math.max(0,Math.min(100,Math.floor(+g("peso").value||0))),classes:[...r.querySelectorAll("[data-c]")].filter(c=>c.checked).map(c=>c.dataset.c),
     sem:g("sem").value.split(",").map(x=>x.trim()).filter(Boolean),ord:i}});
    try{const x=await O.db.rpc("adm_pm_modelos",{p_lista:L});msg("Modelos salvos. Personagens com 3 desafios possíveis: "+((x&&x.aptos)||0)+".");carrega(MES)}catch(e){msg("Não salvou: "+erro(e))}};
   bx.append(nv,sv);box.append(bx)}
  /* dar ou tirar de uma conta */
  box.append(mk("div","cfgsub","Título e moldura de "+escH(A.nome_mes)+" numa conta"));
  const bs=mk("div","cqabus","<input placeholder='Nick da conta' maxlength='30'>");const bb=mk("button","lam","Procurar");bs.append(bb);box.append(bs);
  const res=mk("div","cqares");box.append(res);
  bb.onclick=async()=>{res.innerHTML="";try{const L=await O.db.rpc("adm_conta_busca",{p_txt:bs.querySelector("input").value.trim()});
    if(!L||!L.length){res.append(mk("p","cfgnote","Nenhuma conta."));return}
    L.forEach(x=>{const r=mk("div","cqacf","<span>"+escH(x.nick||"Jogador")+"</span>");
     const d1=mk("button","lam","Dar");d1.onclick=async()=>{try{await O.db.rpc("adm_pm_concede",{p_uid:x.uid,p_mes:MES,p_dar:true});msg("Dado: título e moldura de "+A.nome_mes+(A.arte?"":" (moldura quando a arte entrar)")+".")}catch(e){msg("Erro: "+erro(e))}};
     const t1=mk("button","lam","Tirar");t1.onclick=async()=>{if(!(await confirmaAdm("Tirar o título e a moldura de "+A.nome_mes+" desta conta?")))return;try{await O.db.rpc("adm_pm_concede",{p_uid:x.uid,p_mes:MES,p_dar:false});msg("Tirado.")}catch(e){msg("Erro: "+erro(e))}};
     r.append(d1,t1);res.append(r)})}catch(e){msg("Erro: "+erro(e))}}};
 carrega(null)}
{const _ap=pvAdmPainel;pvAdmPainel=function(d){_ap(d);try{pmAdmPainel(d)}catch(e){}}}
