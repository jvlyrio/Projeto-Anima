
/* ===== Desafios: hub do modo Offline (tela) =====
   Quem sorteia, confere, conta e guarda tudo é o servidor (pve_*). Aqui só se desenha o que ele manda
   e se abre a luta com os parâmetros que vieram de lá (G.pve). Sem arte nova: retratos, ícones de
   habilidades e efeitos e os mapas que o jogo já tem. */
const PVE={hub:null,pers:null,fim:null,em:0,erro:""};
const pvOn=()=>cqOn()||!!PVE.dm;
const PVN={torre:"Torre de Ânima",sobre:"Sobrevivência",boss:"Boss rush",mut:"Mutador da semana",dia:"Desafio do dia",sorteio:"Sorteio total",espelho:"Modo Espelho",pers:"Desafios por personagem"};
const PVD={
 torre:"Andares seguidos contra times de bots. O HP, a Energia e a Essência não voltam entre os andares, e quem cai fica fora até o fim da subida. Chefe a cada 10 andares, checkpoint a cada 5.",
 sobre:"Fila sem fim de bots, cada um mais difícil que o anterior, sempre com o mesmo time. A cada 5 bots vencidos, os personagens de pé recuperam 15% do HP máximo.",
 boss:"Os 5 times especiais em sequência, sem pausa, cada um com o seu modificador. Um time só, montado antes, e o HP não volta entre as lutas.",
 mut:"Uma regra nova toda segunda-feira (Brasília), igual para todos, contra o bot no nível Extremo. Vale o menor número de turnos seus para vencer.",
 dia:"Um time fixo contra um time fixo de bot, iguais para todos, com uma meta do dia. A primeira tentativa do dia vale EXP; as outras são só para jogar.",
 sorteio:"Os dois times são sorteados na hora e você joga contra o bot no nível Extremo. Dá para sortear de novo uma vez antes de aceitar.",
 espelho:"O bot joga com exatamente o mesmo time e o mesmo líder que você montar, no nível Extremo.",
 pers:"Três metas para cada personagem: 10 vitórias com ele, uma eliminação tripla dele e 3 vitórias sem ele ser derrotado. Cada meta dá pontos de Maestria uma vez."};
const PVMS=["torre","sobre","boss","mut","dia","sorteio","espelho","pers"];
const PVS={torre:"Suba andar por andar sem recuperar o time. Chefe a cada 10 andares.",sobre:"Quantos bots seguidos o seu time aguenta?",
 boss:"Os 5 chefes em sequência, cada um com o seu modificador.",mut:"Uma regra nova toda segunda-feira, igual para todos, com ranking.",
 dia:"Os mesmos times para todos, uma meta por dia e sequência de dias.",sorteio:"Os dois times sorteados na hora, contra o bot no Extremo.",
 espelho:"O bot joga com o seu time e o seu líder.",pers:"Três metas para cada personagem, com pontos de Maestria."};
const PVC={
 torre:["Monte o time uma vez: líder e 3 personagens. Ele vale até o fim da subida.","HP, Energia e Essência passam de um andar para o outro; quem cai fica fora.",
  "Andares 1 a 10 no nível Médio, 11 a 25 no Difícil, 26 em diante no Extremo.","A cada 10 andares, um chefe fixo com modificador.",
  "A cada 5 andares, um checkpoint: se o time cair, dá para recomeçar dele com o time recuperado, uma vez por dia.","O recorde é o andar mais alto da temporada."],
 sobre:["Fila sem fim de bots com o mesmo time, sem recuperar entre as lutas.","Bots 1 a 3 no Médio, 4 a 7 no Difícil, 8 em diante no Extremo.",
  "A cada 5 bots vencidos, quem está de pé recupera 15% do HP máximo.","Do bot 11 em diante, o bot ganha REDUÇÃO DE DANO: +5% a cada 5 bots, até 30%.","O recorde é o número de bots vencidos."],
 boss:["Os 5 chefes em ordem: Guerreiros Z, Deuses do Universo, Vila da Folha, Tropa de Exploração e Convidados.","Cada chefe tem um modificador, mostrado antes da luta. Todos no Extremo.",
  "Um time só, montado antes, sem recuperar entre as lutas.","O recorde é o menor total de turnos para vencer os 5."],
 mut:["Toda segunda-feira à 0h (Brasília) entra uma regra nova, igual para todos.","A regra vale para os dois times. O bot joga no Extremo.",
  "Pode jogar quantas vezes quiser: vale o menor número de turnos seus para vencer.","Os 20 melhores da semana ficam no ranking."],
 dia:["Um time seu e um time do bot, iguais para todos, mudam todo dia à 0h (Brasília).","Cada dia tem uma meta. O bot joga no Difícil.",
  "A primeira tentativa do dia vale EXP; as outras são só para jogar.","Vencer dias seguidos forma uma sequência, com bônus em 3, 7, 14 e 30 dias. Uma falta por semana não quebra a sequência."],
 sorteio:["Os dois times são sorteados na hora, com líder.","Dá para sortear de novo uma vez antes de aceitar.","O bot joga no Extremo. A primeira vitória do dia vale EXP."],
 espelho:["Você monta o time e o bot joga com o mesmo time e o mesmo líder.","Líderes iguais se anulam, como no draft. O bot joga no Extremo.","A primeira vitória do dia vale EXP."],
 pers:["Cada personagem tem 3 metas: 10 vitórias com ele, uma eliminação tripla dele e 3 vitórias sem ele ser derrotado.",
  "Contam as lutas dos Desafios, as partidas contra o bot no Extremo e o PvP.","Cada meta concluída dá pontos de Maestria daquele personagem, uma vez."]};
const PVCAMPO={torre:"carth",sobre:"maria",boss:"makai",sorteio:"konoha",espelho:"aincrad",pers:"cell"};
/* ícones dos Desafios (arte do dono; ficam no armazenamento do link de teste e em media/ no site) */
Object.assign(IMG,{dsf_hub:"/_blob/7a72d71592eb39ee7e9319053fdc3ec9",dsf_torre:"/_blob/f5b3ff7c82d7e59ad31548c229496eb7",dsf_sobre:"/_blob/11d3e48c316e61b7b2a77b6f96c25006",
 dsf_boss:"/_blob/90def38df54c4fb167c9a42d211e06ef",dsf_mut:"/_blob/49e611bf4fbb55feae30e24cee613cb8",dsf_dia:"/_blob/29cea59216cb916e9cc1c6c234ff1250",
 dsf_sorteio:"/_blob/65a930de9d5a63e1145c8f4850c89503",dsf_espelho:"/_blob/81a25de11220b504758a6e385073f6ba",dsf_pers:"/_blob/d986718d903936f2a6f727bff4761679",
 cq_ic_conq:"/_blob/f36c0d04bf8397d1b0df0a81e7dd3afb",cq_ic_miss:"/_blob/92278ffb586bb385b264870afc56f817",cq_ic_temp:"/_blob/1d51334d0aaec7c7d43830f71b1a05f0"});
const PVIC={torre:"dsf_torre",sobre:"dsf_sobre",boss:"dsf_boss",mut:"dsf_mut",dia:"dsf_dia",sorteio:"dsf_sorteio",espelho:"dsf_espelho",pers:"dsf_pers"};
/* o ícone do modo no alto das janelas */
const pvTopo=m=>mk("div","dsfpopi",pvIc(PVIC[m]||"dsf_hub","dsfpopim"));
/* modificadores de chefe e regras de mutador: o ícone do efeito que o jogo já usa */
const PVMOD={br:["ui_bar",v=>"Começa com "+v+" de BARREIRA"],rd:["ui_arm",v=>"+"+v+"% de REDUÇÃO DE DANO"],ki:["ui_ki",v=>"+"+v+" de Energia por turno"],cura:["ui_hpr",v=>"Recupera "+v+" de HP por turno"],hpm:["ui_hpm",v=>"+"+v+" de HP máximo"]};
const PVREG={meia_energia:"ui_ki",campo:"ui_tt_campo",um_anime:"ui_pers",sem_tanque:"ui_cls_tanque",meio_hp:"ui_hpm",recarga:"st_EXAU",dano20:"ui_dmg"};
const PVMT={v10:"Vença 10 partidas com ele",tripla:"Faça uma eliminação tripla com ele",intacto3:"Vença 3 partidas sem ele ser derrotado"};
const PVMOT={time:"Monte o time com o líder e 3 personagens.",personagem:"Esse personagem não está disponível.",repetido:"O mesmo personagem não pode entrar duas vezes.",lider:"O líder não pode ser um dos 3 personagens.",
 um_anime:"Pelo mutador da semana, os 4 do time têm de ser do mesmo anime.",sem_tanque:"Pelo mutador da semana, nenhum Tanque pode entrar.",em_andamento:"Já existe uma corrida em andamento.",
 sem_checkpoint:"Não há checkpoint para recomeçar.",checkpoint_usado:"O checkpoint já foi usado hoje.",sem_sorteio:"Sorteie os times primeiro.",limite:"Muitas lutas na última hora. Espere um pouco.",
 desligado:"Os Desafios estão desligados agora.",termos:"Aceite os Termos de Uso para jogar.",
 sem_corrida:"Não há corrida em andamento. Se a última luta ficou aberta, ela contou como derrota.",ja_rerolou:"Você já sorteou de novo uma vez.",fim:"Esta corrida já terminou."};
const pvIc=(k,cls)=>IMG[k]?"<img class='"+(cls||"dsfic")+"' src='"+IMG[k]+"' alt=''>":"";
const pvFace=(k,cls)=>k&&k!=="none"&&C[k]?"<img class='dsff"+(cls?" "+cls:"")+"' src='"+IMG[k+"_f"]+"' alt='"+escH(shn(k))+"' title='"+escH(C[k].n)+"'>":"<span class='dsff dsff0"+(cls?" "+cls:"")+"' title='Sem líder'></span>";
const pvCampo=k=>{const f=FDS.find(x=>x.k===k);return f?f.n:"Sem campo"};
/* um time: líder (menor, com a coroa do texto) e os 3 personagens, com o HP que sobrou quando tem */
function pvTime(t,hp){t=t||[];const L=t[0];let h="<div class='dsftm'><span class='dsfld' title='Líder'>"+pvFace(L,"dsffl")+"<small>Líder</small></span>";
 t.slice(1).forEach(k=>{const v=hp&&hp[k]!=null?"<i class='dsfhp'>"+fnum(hp[k])+" HP</i>":"";h+="<span class='dsfat'>"+pvFace(k)+v+"</span>"});return h+"</div>"}
function pvMods(L){const it=[];if(!L)return "";const m=L.mods||{};
 Object.keys(PVMOD).forEach(k=>{if(m[k]>0)it.push("<li>"+pvIc(PVMOD[k][0],"dsfmi")+"<span>"+escH(PVMOD[k][1](m[k]))+"</span></li>")});
 if(L.mut&&PVREG[L.mut])it.push("<li>"+pvIc(PVREG[L.mut],"dsfmi")+"<span><b>"+escH(L.mnome||"Mutador")+"</b>"+(L.mdescr?" · "+escH(L.mdescr):"")+"</span></li>");
 return it.length?"<ul class='dsfmods'>"+it.join("")+"</ul>":""}
const pvBlv=v=>"<b style='color:"+BLVC[v]+"'>"+BLVN[v]+"</b>";
const pvErro=r=>PVMOT[r&&r.motivo]||"Não deu para começar agora. Confira a conexão e tente de novo.";
const pvVal=k=>((PVE.hub&&PVE.hub.xp&&PVE.hub.xp.valores)||{})[k]||0;

/* ---- servidor ---- */
async function pvHubLer(){if(!cqOn()){PVE.erro="conta";return null}if(PVE.em)return PVE.hub;PVE.em=1;
 try{const r=await O.db.rpc("pve_hub",{});if(r&&r.ok){PVE.hub=r;PVE.erro=""}else PVE.erro=(r&&r.motivo)||"servidor"}
 catch(e){/* sem as funções dos Desafios no servidor (SQL ainda não aplicado): fica como desligado */
  PVE.erro=/could not find|schema cache|PGRST202|does not exist/i.test(String((e&&(e.message||e.code||e.hint))||e))?"desligado":"servidor"}finally{PVE.em=0}return PVE.hub}
async function pvRpc(f,a){try{return await O.db.rpc(f,a||{})}catch(e){return{ok:false,motivo:"rede"}}}

/* ---- o hub ---- */
function showDesafios(m){m=m||PVE.modo;if(!PVN[m]){MSUB="dsf";MSEL=0;showMenu();return}PVE.modo=m;G.scr="pve";MSUB=null;
 const w=pgShell(PVN[m],"msn dsfn"),bd=mk("div","msbd mxms dsfbd");
 {const bg=mk("div","ivbg");bg.style.backgroundImage="url('"+IMG.ui_ivbg+"')";const sky=w.querySelector(".mmsky");w.insertBefore(bg,sky?sky.nextSibling:w.firstChild)}
 {const bk=w.querySelector(".pgbk");if(bk){bk.textContent="◀ Desafios";bk.onclick=()=>{MSUB="dsf";MSEL=Math.max(0,PVMS.indexOf(m));showMenu()}}}
 w.append(bd);zHud();const corpo=mk("div","mscorpo dsfcorpo");bd.append(corpo);
 const pinta=()=>{corpo.innerHTML="";
  if(!pvOn()){corpo.append(mk("div","mxmsvz","<b>Entre com a sua conta</b><p>Os Desafios, os recordes e as recompensas ficam guardados no servidor, na sua conta.</p>"));return}
  const H=PVE.hub;
  if(!H){corpo.append(mk("div","mxmsvz",PVE.erro==="desligado"?"<b>Os Desafios estão desligados agora</b>":PVE.erro?"<b>Desafios indisponíveis agora</b><p>Confira a conexão e abra de novo.</p>":"<b>Carregando…</b>"));return}
  corpo.append(pvCartao(m,H,pinta))};
 pinta();if(pvOn())(async()=>{try{await pvReenvia()}catch(e){}await pvHubLer();if(corpo.isConnected)pinta()})()}
function pvCartao(m,H,repinta){const c=mk("div","dsfc dsfpg dsf-"+m),cp=m==="mut"?H.mut.campo:m==="dia"?H.dia.campo:PVCAMPO[m];
 const ic=PVIC[m];
 let rec="",info="",pr="",bt=[];
 const jogar=(t,f,cl)=>bt.push([t,f,cl||""]);
 if(m==="torre"){const T=H.torre;rec=T.rec?"Recorde da temporada: <b>andar "+fnum(T.rec)+"</b>":"Ainda sem recorde nesta temporada";
  if(T.rec_ant)rec+="<br><small>Temporada "+escH(T.rec_ant.sea)+": andar "+fnum(T.rec_ant.valor)+"</small>";
  if(T.corrida){info="<p class='dsfst'>Subida em andamento: <b>andar "+(T.corrida.n+1)+"</b>"+(T.corrida.ck?" · checkpoint no "+T.corrida.ck:"")+"</p>"+pvTime([T.corrida.time[0]].concat(T.corrida.vivos),T.corrida.car&&T.corrida.car.hp);
   jogar("Continuar subida",()=>pvLuta("torre",{}),"lam-g");jogar("Encerrar subida",()=>pvEncerra("torre",repinta))}
  else{jogar("Nova subida",()=>pvEscolhe("torre",null,t=>pvLuta("torre",{time:t})),"lam-g");
   if(T.ck_pode)jogar("Recomeçar do andar "+(T.ck+1),()=>pvLuta("torre",{checkpoint:true}));else if(T.ck)info="<p class='dsfst'>Checkpoint do andar "+T.ck+" já usado hoje.</p>"}
  pr=fnum(pvVal("torre_andar"))+" de EXP por andar e "+fnum(pvVal("torre_chefe"))+" por chefe · títulos nos andares 10, 25 e 50"}
 else if(m==="sobre"){const S=H.sobre;rec=S.rec?"Recorde: <b>"+fnum(S.rec)+" bots</b>":"Ainda sem recorde";
  if(S.corrida){info="<p class='dsfst'>Corrida em andamento: <b>"+fnum(S.corrida.n)+" bots vencidos</b></p>"+pvTime([S.corrida.time[0]].concat(S.corrida.vivos),S.corrida.car&&S.corrida.car.hp);
   jogar("Continuar",()=>pvLuta("sobre",{}),"lam-g");jogar("Encerrar corrida",()=>pvEncerra("sobre",repinta))}
  else jogar("Começar",()=>pvEscolhe("sobre",null,t=>pvLuta("sobre",{time:t})),"lam-g");
  pr=fnum(pvVal("sobre_bot"))+" de EXP por bot · títulos em 10, 25 e 50 bots"}
 else if(m==="boss"){const B=H.boss;rec=B.rec?"Recorde: <b>"+fnum(B.rec)+" turnos</b> para zerar":"Ainda sem recorde";
  info="<div class='dsfchefes'>"+(B.chefes||[]).map((x,i)=>"<span class='"+(B.corrida&&i<B.corrida.n?"ok":"")+"' title='"+escH(x.nome+": "+x.mnome)+"'>"+pvFace(x.time[1])+"<small>"+escH(x.nome)+"</small></span>").join("")+"</div>";
  if(B.corrida){info+="<p class='dsfst'>Em andamento: <b>"+B.corrida.n+" de 5</b> · "+fnum(B.corrida.turnos)+" turnos</p>";jogar("Continuar",()=>pvLuta("boss",{}),"lam-g");jogar("Desistir",()=>pvEncerra("boss",repinta))}
  else jogar("Começar",()=>pvEscolhe("boss",null,t=>pvLuta("boss",{time:t})),"lam-g");
  pr=fnum(pvVal("boss_luta"))+" de EXP por chefe e "+fnum(pvVal("boss_zerar"))+" ao zerar · título ao zerar"}
 else if(m==="mut"){const M=H.mut;rec=M.rec!=null?"Seu recorde da semana: <b>"+fnum(M.rec)+" turnos</b>"+(M.pos?" · "+M.pos+"º lugar":""):"Ainda sem vitória nesta semana";
  info="<div class='dsfreg'>"+pvIc(PVREG[M.regra]||"ui_coroa","dsfmi")+"<span><b>"+escH(M.nome)+"</b><br>"+escH(M.descr)+"</span></div>"
   +"<p class='dsfst'>"+(M.regra==="campo"?"Campo da semana: <b>"+escH(pvCampo(M.campo))+"</b>":"Campo sorteado a cada luta")+" · bot "+pvBlv(4)+"</p>"+pvTime(M.time_bot);
  jogar(M.ganhou?"Melhorar o recorde":"Jogar",()=>pvEscolhe("mut",M.regra,t=>pvLuta("mut",{time:t})),"lam-g");
  if(H.ranking)jogar("Ranking da semana",pvRanking);
  pr=(M.ganhou?"EXP da semana já recebida":fnum(pvVal("mut_vitoria"))+" de EXP na primeira vitória da semana")+(H.ranking?" · título para o 1º lugar da semana":"")}
 else if(m==="dia"){const D=H.dia,sq=D.seq||{};rec="Sequência: <b>"+fnum(sq.n||0)+" dia"+((sq.n||0)===1?"":"s")+"</b>"+(sq.melhor?" · melhor "+fnum(sq.melhor):"")+(sq.folga?" · dia de folga disponível nesta semana":"");
  info="<p class='dsfst'>Meta: <b>"+escH((D.meta&&D.meta.texto)||"")+"</b></p><div class='dsfvs'>"+pvTime(D.time_jog)+"<i>VS</i>"+pvTime(D.time_bot)+"</div>"
   +"<p class='dsfst'>Campo: "+escH(pvCampo(D.campo))+" · bot "+pvBlv(3)+" · "+(D.tent?D.tent+" tentativa"+(D.tent>1?"s":"")+" hoje":"nenhuma tentativa hoje")+"</p>";
  jogar(D.tent?"Jogar de novo (sem recompensa)":"Jogar",()=>pvLuta("dia",{}),"lam-g");
  pr="Primeira tentativa do dia: "+fnum(pvVal("dia_meta"))+" de EXP com a meta ("+fnum(pvVal("dia_vitoria"))+" só com a vitória) · bônus nas sequências de 3, 7, 14 e 30 dias · títulos em 7 e 30"}
 else if(m==="sorteio"){const S=H.sorteio;rec=S.premio?"Recompensa de hoje já recebida":"Recompensa de hoje disponível";
  if(S.atual){info="<div class='dsfvs'>"+pvTime(S.atual.tm[0])+"<i>VS</i>"+pvTime(S.atual.tm[1])+"</div>";jogar("Aceitar e jogar",()=>pvLuta("sorteio",{}),"lam-g");
   if(!S.atual.rerol)jogar("Sortear de novo",async()=>{const r=await pvRpc("pve_sorteio",{p_novo:true});if(r&&r.ok){(PVE.hub||H).sorteio.atual={tm:r.tm,rerol:true};repinta()}else zToast(pvErro(r))})}
  else jogar("Sortear os times",async()=>{const r=await pvRpc("pve_sorteio",{p_novo:false});if(r&&r.ok){(PVE.hub||H).sorteio.atual={tm:r.tm,rerol:!!r.rerol};repinta()}else zToast(pvErro(r))},"lam-g");
  pr=fnum(pvVal("sorteio"))+" de EXP na primeira vitória do dia"}
 else if(m==="espelho"){const E=H.espelho;rec=E.premio?"Recompensa de hoje já recebida":"Recompensa de hoje disponível";
  jogar("Montar o time",()=>pvEscolhe("espelho",null,t=>pvLuta("espelho",{time:t})),"lam-g");pr=fnum(pvVal("espelho"))+" de EXP na primeira vitória do dia"}
 else{rec=fnum((H.pers&&H.pers.feitas)||0)+" metas concluídas";jogar("Ver as metas",pvPersAbre,"lam-g");pr=fnum((H.pers&&H.pers.bonus)||0)+" pontos de Maestria por meta, uma vez cada"}
 const X=H.xp||{};
 c.innerHTML="<div class='dsfban'><div class='dsfbg' style=\"background-image:url('"+(IMG["fd_"+cp]||"")+"')\"></div>"+pvIc(ic,"dsfbi")
  +"<div class='dsfbx'><small>Desafios</small><b>"+PVN[m]+"</b><p class='dsfd'>"+PVD[m]+"</p>"
  +"<div class='mxmsct'><span>EXP dos Desafios hoje <b>"+fnum(X.hoje||0)+" / "+fnum(X.teto_dia||0)+"</b></span><span>Semana <b>"+fnum(X.semana||0)+" / "+fnum(X.teto_semana||0)+"</b></span></div></div></div>"
  +"<div class='dsfsecs'><div class='dsfsec'><h3>Seus pontos</h3><p class='dsfrec'>"+rec+"</p>"+(info?"<div class='dsfagora'>"+info+"</div>":"")+"</div>"
  +"<div class='dsfsec'><h3>Como funciona</h3><ul class='dsfcf'>"+(PVC[m]||[]).map(x=>"<li>"+escH(x)+"</li>").join("")+"</ul>"
  +"<h3>Recompensas</h3><p class='dsfpr'>"+pr+"</p></div></div>";
 const row=mk("div","dsfbt");bt.forEach(([t,f,cl])=>{const b=mk("button","lam "+cl,t);b.onclick=f;row.append(b)});c.querySelector(".dsfbx").append(row);return c}
async function pvEncerra(m,repinta){if(!(await confirmaAdm(m==="torre"?"Encerrar a subida? O recorde fica, e o checkpoint pode ser usado uma vez por dia.":"Encerrar a corrida? O recorde fica.")))return;
 await pvRpc("pve_encerra",{p_modo:m});await pvHubLer();repinta()}

/* ---- montar o time: líder + 3, com a regra do mutador quando tem ---- */
function pvEscolhe(m,regra,ok){const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";const b=mk("div","surbox nim cqbox dsfesc");
 let T=(()=>{try{const v=JSON.parse(localStorage.getItem("za_pve_time")||"null");return Array.isArray(v)&&v.length===4?v.map(k=>k&&C[k]?k:null):[null,null,null,null]}catch(e){return[null,null,null,null]}})();
 const pode=k=>{if(!C[k]||T.includes(k))return false;if(regra==="sem_tanque"&&cls(k).includes("Tanque"))return false;
  if(regra==="um_anime"){const u=T.find(x=>x);if(u&&cqUni(u)!==cqUni(k))return false}return true};
 if(T.some(k=>k&&!(()=>{const t=T;T=T.map(x=>x===k?null:x);const p=pode(k);T=t;return p})()))T=[null,null,null,null];
 b.append(pvTopo(m),mk("div","cqbadge",PVN[m]),mk("div","surt","Monte o seu time"));
 const nota=regra==="sem_tanque"?"Mutador da semana: nenhum Tanque.":regra==="um_anime"?"Mutador da semana: os 4 do time do mesmo anime.":m==="espelho"?"O bot vai jogar com este mesmo time e o mesmo líder.":"O time vale até o fim da corrida.";
 b.append(mk("p","surp",nota));
 const sl=mk("div","dsfslots"),gr=mk("div","dsfgrade"),bt=mk("div","qobt");
 const pinta=()=>{sl.innerHTML="";["Líder","Personagem 1","Personagem 2","Personagem 3"].forEach((n,i)=>{const k=T[i];const e=mk("button","dsfslot"+(k?"":" e"),(k?"<img src='"+IMG[k+"_f"]+"' alt=''>":"")+"<small>"+n+(k?"<br><b>"+escH(shn(k))+"</b>":"")+"</small>");
   e.onclick=()=>{T[i]=null;pinta()};sl.append(e)});
  gr.innerHTML="";ROS.filter(k=>C[k]).forEach(k=>{const p=pode(k),e=mk("button","dsfpk"+(p?"":" off")+(T.includes(k)?" on":""),"<img src='"+IMG[k+"_f"]+"' alt=''><small>"+escH(shn(k))+"</small>");
   e.title=C[k].n+" · "+cls(k).join("/");e.disabled=!p;e.onclick=()=>{const i=T.indexOf(null);if(i<0)return;T[i]=k;pinta()};gr.append(e)});
  go.disabled=T.some(x=>!x)};
 const go=mk("button","","Confirmar time"),f=mk("button","","Voltar");
 go.onclick=()=>{if(T.some(x=>!x))return;try{localStorage.setItem("za_pve_time",JSON.stringify(T))}catch(e){}ov.remove();ok(T.slice())};f.onclick=()=>ov.remove();
 bt.append(go,f);b.append(sl,gr,bt);ov.append(b);document.body.append(ov);pinta()}

/* ---- antes da luta: o que o servidor sorteou ---- */
async function pvLuta(m,args){if(!pvOn())return zToast("Entre com a sua conta para jogar os Desafios.");
 if(PVE.ab)return;PVE.ab=1;
 try{/* a luta anterior ainda está sendo conferida: espera (começar outra antes faria a anterior contar como abandono) */
  for(let i=0;i<40&&PVE.fim&&PVE.fim.st==="conf";i++)await new Promise(z=>setTimeout(z,500));
  if(PVE.fim&&PVE.fim.st==="conf")return zToast("Ainda conferindo a última luta. Tente de novo em instantes.");
  await pvReenvia();
  const r=await pvRpc("pve_inicia",{p_modo:m,p_args:args||{}});
  if(!r||!r.ok){zToast(pvErro(r));if(r&&r.motivo==="sem_corrida"){PVE.hub=null;if(G.scr==="pve")showDesafios()}return}pvPre(r.luta,r)}
 finally{PVE.ab=0}}
function pvRodada(L){const m=L.modo;return m==="torre"?"Andar "+L.rodada+(L.chefe?" · Chefe":""):m==="sobre"?"Bot "+L.rodada:m==="boss"?"Chefe "+L.rodada+" de 5":m==="dia"?"Tentativa "+L.rodada:m==="mut"?"Semana de "+escH(L.semana||""):""}
function pvPre(L,r){const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";const b=mk("div","surbox nim cqbox dsfpre");
 b.append(pvTopo(L.modo),mk("div","cqbadge",PVN[L.modo]),mk("div","surt",pvRodada(L)+(L.chefe?"<br><small>"+escH(L.chefe)+"</small>":"")));
 b.append(mk("p","surp","Nível do bot: "+pvBlv(L.blv)+" · Campo: <b>"+escH(pvCampo(L.campo))+"</b> · "+(L.cur===0?"Você começa":"O bot começa")));
 const md=pvMods(L);if(md)b.append(mk("div","dsfmodbox","<small>"+(L.mut?"Regra da semana":"Modificador")+"</small>"+md));
 if(L.modo==="dia"&&L.mtexto)b.append(mk("p","surp","Meta do dia: <b>"+escH(L.mtexto)+"</b>"+(r&&r.premiada===false?" · esta tentativa não vale recompensa":"")));
 b.append(mk("div","dsfvs dsfvsg",pvTime(L.tm[0],L.car&&L.car.hp)+"<i>VS</i>"+pvTime(L.tm[1])));
 if(L.car&&(L.car.ki||L.car.zk))b.append(mk("p","surp dsfcar",pvIc("ui_ki","dsfmi")+" "+fnum(L.car.ki||0)+" de Energia · "+pvIc("ui_zk","dsfmi")+" "+fnum(L.car.zk||0)+" de Essência guardadas da luta anterior"));
 b.append(mk("p","surp dsfaviso","Sair no meio da luta ou fechar o jogo conta como derrota."));
 const bt=mk("div","qobt"),go=mk("button","","Lutar"),f=mk("button","","Voltar");
 go.onclick=async()=>{go.disabled=true;const c=await pvRpc("pve_comeca",{p_id:L.id});if(!c||!c.ok){go.disabled=false;zToast("Não deu para começar a luta. Confira a conexão.");return}ov.remove();pvComeca(L)};
 f.onclick=()=>ov.remove();bt.append(go,f);b.append(bt);ov.append(b);document.body.append(ov)}
/* abre a batalha com o que veio do servidor */
function pvComeca(L){PVE.fim=null;G.pve=JSON.parse(JSON.stringify(L));G._pveNovo=1;
 G.tm=JSON.parse(JSON.stringify(L.tm));G.bot=1;G.online=0;G.mode="d";G.tutp=0;G.sim=0;G.rkm=null;G.csm=null;G.rkBlv=null;
 const l0=L.tm[0][0],l1=L.tm[1][0];G.ann=(l0&&l0!=="none"&&l0===l1)?1:0;G.intro=1;
 /* o campo e quem começa vêm do servidor (G.fd fica: é o campo desta batalha) */
 G.fd=L.campo;G.curF=L.cur;try{newGame()}finally{G.curF=null}}

/* ---- fim da luta: o servidor confere e devolve o resultado ---- */
function pvFila(){try{const a=JSON.parse(localStorage.getItem("za_pveq")||"[]");return Array.isArray(a)?a:[]}catch(e){return[]}}
function pvFilaGrava(a){try{localStorage.setItem("za_pveq",JSON.stringify(a.slice(-8)))}catch(e){}}
function pveFimLuta(id){PVE.fim={id,st:"conf",r:null};pvFilaGrava(pvFila().filter(x=>x!==id).concat([id]));
 (async()=>{let r=null;for(let i=0;i<4&&!r;i++){try{r=await recConfere(id)}catch(e){r=null;await new Promise(z=>setTimeout(z,2500*(i+1)))}}
  if(PVE.fim&&PVE.fim.id===id){PVE.fim.r=r;PVE.fim.st=r?"ok":"erro"}if(r)pvFilaGrava(pvFila().filter(x=>x!==id));PVE.hub=null;
  try{if(G.scr==="p"&&G.win!=null)endScreen();
   /* já saiu da tela final para o hub: o resultado aparece lá */
   else if(G.scr==="pve"&&PVE.fim&&PVE.fim.id===id&&!PVE.fim.visto&&r&&r.pve){PVE.fim.visto=1;showDesafios();setTimeout(()=>pvResultado(r.pve),250)}}catch(e){}})()}
/* lutas que terminaram sem internet: manda de novo quando o hub abre */
async function pvReenvia(){if(PVE.env)return;PVE.env=1;
 try{for(const id of pvFila()){if(PVE.fim&&PVE.fim.id===id&&PVE.fim.st==="conf")continue;
  if(!recLer(id)){pvFilaGrava(pvFila().filter(x=>x!==id));continue}try{const r=await recConfere(id);if(r)pvFilaGrava(pvFila().filter(x=>x!==id))}catch(e){}}}
 finally{PVE.env=0}}
function pveFimTxt(){const F=PVE.fim;if(!F)return "";if(F.st==="conf")return "Conferindo a luta no servidor…";if(F.st==="erro")return "Sem resposta do servidor. A luta fica guardada e é conferida quando a conexão voltar.";
 const p=F.r&&F.r.pve;if(!p)return F.r&&F.r.ok===false?"A luta não passou na conferência do servidor e não valeu.":"";
 if(p.estado==="invalida")return p.motivo==="rapida"?"A luta acabou rápido demais para o número de turnos e não valeu.":"A luta não passou na conferência do servidor e não valeu.";
 return pvResumo(p,1)}
function pveBotoesFim(){return[["Continuar",pveDepois,"go"]]}
function pveDepois(){const F=PVE.fim;endClose();showDesafios();if(F&&F.r&&F.r.pve&&!F.visto){F.visto=1;setTimeout(()=>pvResultado(F.r.pve),250)}}
/* o resultado em texto (tela final) */
function pvResumo(p,curto){const L=[];const x=p.xp||{};
 if(p.estado==="v")L.push("Vitória conferida.");else if(p.estado==="d")L.push("Derrota.");else if(p.estado==="e")L.push("Empate.");else if(p.estado==="abandono")L.push("A luta contou como derrota (saída no meio).");
 if(x.ganho>0)L.push("+"+fnum(x.ganho)+" de EXP"+(x.pedido>x.ganho?" (limite dos Desafios)":"")+".");else if(x.pedido>0)L.push("Limite de EXP dos Desafios alcançado.");
 if(p.recorde&&p.recorde.novo)L.push("Novo recorde!");
 if(p.corrida&&p.corrida.fim&&p.estado!=="v")L.push(p.corrida.modo==="torre"?"A subida acabou no andar "+(p.corrida.n+1)+".":"A corrida acabou.");
 if(p.corrida&&p.corrida.zerou)L.push("Boss rush zerado!");
 return L.join(" ")}
function pvResultado(p){if(!p||document.getElementById("surc"))return;const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";const b=mk("div","surbox nim cqbox dsfres");
 const t=p.estado==="v"?"Vitória":p.estado==="d"?"Derrota":p.estado==="e"?"Empate":p.estado==="abandono"?"Derrota":"Não valeu";
 b.append(pvTopo(p.modo),mk("div","cqbadge",PVN[p.modo]||"Desafios"),mk("div","surt",t+(p.modo==="torre"?" · andar "+p.rodada:p.modo==="sobre"?" · bot "+p.rodada:p.modo==="boss"?" · chefe "+p.rodada+" de 5":"")));
 const li=[];const x=p.xp||{};
 if(p.estado==="invalida")li.push(p.motivo==="rapida"?"A luta acabou rápido demais para o número de turnos e não valeu.":"A luta não passou na conferência do servidor e não valeu.");
 if(x.ganho>0)li.push("<b>+"+fnum(x.ganho)+" de EXP</b> de conta"+(x.pedido>x.ganho?" (o resto passou do limite dos Desafios)":""));else if(x.pedido>0)li.push("Limite de EXP dos Desafios alcançado: a luta valeu só para recorde e título.");
 if(x.teto_dia)li.push("EXP dos Desafios hoje: "+fnum(x.hoje)+" / "+fnum(x.teto_dia)+" · semana: "+fnum(x.semana)+" / "+fnum(x.teto_semana));
 if(p.recorde){const v=p.recorde.valor,u=p.modo==="torre"?["andar","andares"]:p.modo==="sobre"?["bot","bots"]:["turno","turnos"];li.push((p.recorde.novo?"<b>Novo recorde:</b> ":"Recorde: ")+fnum(v)+" "+u[v===1?0:1])}
 if(p.meta)li.push("Meta do dia ("+escH(p.meta.texto)+"): "+(p.meta.cumpriu?"<b>cumprida</b>":"não cumprida")+(p.premiada===false?" · tentativa sem recompensa":""));
 if(p.seq&&p.seq.novo)li.push("Sequência: <b>"+fnum(p.seq.n)+" dia"+(p.seq.n===1?"":"s")+"</b>"+(p.seq.folga?" (usou o dia de folga da semana)":""));
 (p.pers||[]).forEach(z=>li.push("Meta de "+escH(shn(z.k))+" concluída: "+escH(PVMT[z.meta]||z.meta)+" · <b>+"+fnum(z.mx)+" de Maestria</b>"));
 const C2=p.corrida;if(C2){if(C2.zerou)li.push("<b>Boss rush zerado</b> em "+fnum(C2.turnos)+" turnos.");
  else if(C2.fim&&p.estado!=="v")li.push(C2.modo==="torre"?"O time caiu: a subida acabou."+(C2.ck_pode?" Dá para recomeçar do andar "+(C2.ck+1)+" uma vez hoje.":""):"O time caiu: a corrida acabou.");}
 b.append(mk("ul","dsflis",li.map(z=>"<li>"+z+"</li>").join("")));
 if(p.itens&&p.itens.length){b.append(mk("div","cqprm",cqPremioHTML(p.itens)))}
 const bt=mk("div","qobt");
 if(C2&&!C2.fim&&p.estado==="v"){const nx=mk("button","",C2.modo==="torre"?"Próximo andar":C2.modo==="sobre"?"Próximo bot":"Próximo chefe");nx.onclick=()=>{ov.remove();pvLuta(C2.modo,{})};bt.append(nx)}
 if(C2&&C2.modo==="torre"&&C2.ck_pode){const ck=mk("button","","Recomeçar do andar "+(C2.ck+1));ck.onclick=()=>{ov.remove();pvLuta("torre",{checkpoint:true})};bt.append(ck)}
 const eq=(p.itens||[]).find(i=>["ti","mo","ic","ba"].includes(i.tipo));if(eq){const e=mk("button","","Equipar");e.onclick=async()=>{await cqCosmLer();cqEquipa(eq)};bt.append(e)}
 const f=mk("button","","Fechar");f.onclick=()=>{ov.remove();const g=document.querySelector(".dsfcorpo");if(g)showDesafios()};bt.append(f);b.append(bt);ov.append(b);document.body.append(ov)}

/* ---- ranking do mutador ---- */
async function pvRanking(){const r=await pvRpc("pve_ranking",{p_semana:null});const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";const b=mk("div","surbox nim cqbox");
 b.append(pvTopo("mut"),mk("div","cqbadge","Ranking da semana"),mk("div","surt",escH((PVE.hub&&PVE.hub.mut&&PVE.hub.mut.nome)||"Mutador")));
 const ol=mk("ol","cqhall");if(r&&r.off)ol.append(mk("li","","<span>O ranking público está desligado: valem os recordes pessoais.</span>"));
 else (r&&r.lista||[]).forEach(x=>ol.append(mk("li",x.eu?"eu":"","<b>"+x.pos+"º</b><span>"+escH(x.nick)+"</span><small>"+fnum(x.turnos)+" turnos</small>")));
 if(r&&!r.off&&!(r.lista||[]).length)ol.append(mk("li","","<span>Ninguém venceu nesta semana ainda.</span>"));
 b.append(ol);const bt=mk("div","qobt"),f=mk("button","","Fechar");f.onclick=()=>ov.remove();bt.append(f);b.append(bt);ov.append(b);ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.append(ov)}

/* ---- desafios por personagem ---- */
async function pvPersLer(){if(!cqOn())return null;try{const r=await O.db.rpc("pve_pers",{});if(r&&Array.isArray(r.lista)){PVE.pers=r;PVE.persAt=Date.now()}}catch(e){}return PVE.pers}
function pvPersBloco(k,P){const x=(P&&P.lista||[]).find(y=>y.k===k)||{v:0,tri:0,intacto:0,feitas:[]};const bon=(P&&P.bonus)||0;
 const lin=[["v10",x.v,10],["tripla",x.tri,1],["intacto3",x.intacto,3]].map(([m,v,meta])=>{const ok=(x.feitas||[]).includes(m),pc=Math.min(100,100*Math.min(v,meta)/meta);
  return "<div class='msc dsfmt"+(ok?" ok":"")+"'><b>"+PVMT[m]+"</b><div class='cqbar'><i style='width:"+pc.toFixed(0)+"%'></i></div><div class='cqrod'><span>"+fnum(Math.min(v,meta))+" / "+meta+"</span><span class='cqpr'>"+(ok?"Concluída · ":"")+"+"+fnum(bon)+" de Maestria</span></div></div>"}).join("");
 return "<div class='dsfpers'>"+lin+"</div>"}
async function pvPersAbre(){const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";const b=mk("div","surbox nim cqbox dsfpl");
 b.append(pvTopo("pers"),mk("div","cqbadge",PVN.pers),mk("div","surt","Metas de cada personagem"),mk("p","surp","Contam nas lutas dos Desafios, nas partidas contra o bot no nível Extremo e no PvP."));
 const L=mk("div","dsfplist","<p class='surp'>Carregando…</p>");b.append(L);const bt=mk("div","qobt"),f=mk("button","","Fechar");f.onclick=()=>ov.remove();bt.append(f);b.append(bt);ov.append(b);document.body.append(ov);
 const P=await pvPersLer();L.innerHTML="";if(!P){L.append(mk("p","surp","Não deu para carregar agora."));return}
 ROS.filter(k=>C[k]).forEach(k=>{const x=P.lista.find(y=>y.k===k)||{feitas:[]};const it=mk("details","dsfpi","<summary>"+pvFace(k)+"<b>"+escH(C[k].n)+"</b><small>"+(x.feitas||[]).length+" de 3</small></summary>"+pvPersBloco(k,P));L.append(it)})}

/* ---- recordes no perfil (o meu) ---- */
function pvPerfilBox(w){if(!w||!w.isConnected||!cqOn())return;const bt=w.querySelector(".pfbot");if(!bt)return;
 const pinta=H=>{if(!H||!bt.isConnected)return;const o=bt.querySelector(".dsfpf");if(o)o.remove();
  const L=[];if(H.torre.rec)L.push(["dsf_torre","Torre de Ânima","Andar "+fnum(H.torre.rec)+" nesta temporada"]);if(H.sobre.rec)L.push(["dsf_sobre","Sobrevivência",fnum(H.sobre.rec)+" bots"]);
  if(H.boss.rec)L.push(["dsf_boss","Boss rush","Zerado em "+fnum(H.boss.rec)+" turnos"]);if(H.mut.rec!=null)L.push(["dsf_mut","Mutador da semana",fnum(H.mut.rec)+" turnos"+(H.mut.pos?" · "+H.mut.pos+"º":"")]);
  if(H.dia.seq&&H.dia.seq.melhor)L.push(["dsf_dia","Desafio do dia","Sequência "+fnum(H.dia.seq.n)+" · melhor "+fnum(H.dia.seq.melhor)]);
  if(!L.length)return;const b=mk("div","dsfpf");b.append(mk("h3","","Recordes dos Desafios"));L.forEach(([i,n,v])=>b.append(mk("div","dsfpfi",pvIc(i,"dsfmi")+"<span><b>"+n+"</b><small>"+v+"</small></span>")));bt.append(b)};
 if(PVE.hub)pinta(PVE.hub);pvHubLer().then(pinta)}

/* ---- metas do personagem na ficha (tela Personagens: ficha nova e a antiga) ---- */
function pvPersFicha(k,dt){if(!(G.scr==="c"||G.scr==="cf")||!dt||!cqOn())return;dt.dataset.pvk=k;
 const put=P=>{if(!P||!dt.isConnected||dt.dataset.pvk!==k)return;const o=dt.querySelector(".dsfchf");if(o)o.remove();
  const x=(P.lista||[]).find(y=>y.k===k)||{feitas:[]};
  dt.append(mk("div","chun dsfchf","<small>Desafios do personagem · "+(x.feitas||[]).length+" de 3</small>"+pvPersBloco(k,P)))};
 if(PVE.pers&&Date.now()-(PVE.persAt||0)<60000)put(PVE.pers);else pvPersLer().then(put)}

/* ---- painel de admin: Desafios ---- */
const PVREGN={meia_energia:"Energia escassa",campo:"Campo fixo",um_anime:"Um anime só",sem_tanque:"Sem tanques",meio_hp:"Meia vida",recarga:"Recarga lenta",dano20:"Fúria"};
const PVXPN={torre_andar:"Torre: por andar",torre_chefe:"Torre: por chefe",sobre_bot:"Sobrevivência: por bot",boss_luta:"Boss rush: por chefe",boss_zerar:"Boss rush: ao zerar",
 mut_vitoria:"Mutador: 1ª vitória da semana",dia_meta:"Desafio do dia: vitória com a meta",dia_vitoria:"Desafio do dia: só a vitória",sorteio:"Sorteio total (1 vez por dia)",
 espelho:"Espelho (1 vez por dia)",seq3:"Sequência de 3 dias",seq7:"Sequência de 7 dias",seq14:"Sequência de 14 dias",seq30:"Sequência de 30 dias"};
function pvAdmPainel(d){const box=mk("div","cqadm dsfadm");d.append(box);
 const msg=t=>{try{zToast(t)}catch(e){}};
 const erro=e=>String((e&&(e.message||e.msg||e.hint))||e||"erro").replace(/^.*?:\s*/,"").slice(0,120);
 const hoje=()=>{try{return new Date(Date.now()-3*3600e3).toISOString().slice(0,10)}catch(e){return ""}};
 let A=null;
 const carrega=async()=>{box.innerHTML="<p class='cfgnote'>Carregando os Desafios…</p>";try{A=await O.db.rpc("adm_pve_resumo",{});pinta()}catch(e){box.innerHTML="<p class='cfgnote'>Desafios: sem acesso ("+escH(erro(e))+")</p>"}};
 const cfg=async(k,v,ok)=>{try{await O.db.rpc("adm_pve_cfg",{p_chave:k,p_valor:String(v)});msg(ok||"Salvo.");carrega()}catch(e){msg("Não salvou: "+erro(e))}};
 const pinta=()=>{box.innerHTML="";const C0=A.cfg||{};
  box.append(mk("div","cfgsub","Desafios (PvE)"));
  const cf=mk("div","cqacfg");
  [["pve_ligado","Desafios ligados"],["pve_ranking","Ranking público do Mutador"]].forEach(([k,t])=>{const on=(C0[k]||"on")==="on";
   const r=mk("label","cqacf","<span>"+t+"</span><b>"+(on?"sim":"não")+"</b>");const b=mk("button","lam",on?"Desligar":"Ligar");b.onclick=()=>cfg(k,on?"off":"on");r.append(b);cf.append(r)});
  [["pve_xp_dia","Teto de EXP dos Desafios por dia",300],["pve_xp_semana","Teto de EXP dos Desafios por semana",1500],["pve_mx_meta","Maestria por meta de personagem",300],["pve_seg_turno","Segundos mínimos por turno (conferência)",2]].forEach(([k,t,p])=>{
   const r=mk("label","cqacf","<span>"+t+"</span><input type='number' min='0' max='100000' value='"+(C0[k]!=null?+C0[k]:p)+"'>");const b=mk("button","lam","Salvar");
   b.onclick=()=>cfg(k,Math.max(0,Math.floor(+r.querySelector("input").value||0)));r.append(b);cf.append(r)});
  box.append(cf);
  /* EXP de cada recompensa */
  box.append(mk("div","cfgsub","EXP de cada recompensa"));
  let X={};try{X=JSON.parse(C0.pve_xp||"{}")}catch(e){X={}}
  const xg=mk("div","cqacfg");Object.keys(PVXPN).forEach(k=>xg.append(mk("label","cqacf","<span>"+PVXPN[k]+"</span><input type='number' min='0' max='10000' data-k='"+k+"' value='"+(+X[k]||0)+"'>")));
  const xs=mk("button","lam lam-g","Salvar valores de EXP");xs.onclick=()=>{const o={};xg.querySelectorAll("input").forEach(i=>{o[i.dataset.k]=Math.max(0,Math.min(10000,Math.floor(+i.value||0)))});cfg("pve_xp",JSON.stringify(o),"Valores de EXP salvos.")};
  box.append(xg,xs);
  /* mutadores */
  box.append(mk("div","cfgsub","Mutadores (pool)"));
  const mt=mk("div","cqatb");
  const lmut=x=>{const r=mk("div","cqarow");r.dataset.id=x.id;
   r.innerHTML="<label class='cqachk'><input type='checkbox' "+(x.ativo?"checked":"")+" data-k='ativo'>ativo</label>"
    +"<select data-k='regra'>"+Object.keys(PVREGN).map(k=>"<option value='"+k+"'"+(k==x.regra?" selected":"")+">"+PVREGN[k]+"</option>").join("")+"</select>"
    +"<input data-k='nome' maxlength='40' value='"+escH(x.nome||"")+"'><input data-k='descr' maxlength='140' value='"+escH(x.descr||"")+"'>";return r};
  (A.muts||[]).forEach(x=>mt.append(lmut(x)));box.append(mt);
  {const bx=mk("div","cqabt"),nv=mk("button","lam","+ Novo mutador"),sv=mk("button","lam lam-g","Salvar mutadores");
   nv.onclick=()=>mt.append(lmut({id:"m"+Date.now().toString(36),regra:"dano20",nome:"Novo mutador",descr:"Descreva a regra em uma frase.",ativo:true}));
   sv.onclick=async()=>{const L=[...mt.children].map((r,i)=>{const g=k=>r.querySelector("[data-k='"+k+"']");return{id:r.dataset.id,ativo:g("ativo").checked,regra:g("regra").value,nome:g("nome").value.trim(),descr:g("descr").value.trim(),ord:i}});
    try{await O.db.rpc("adm_pve_mut_salva",{p_lista:L});msg("Mutadores salvos. Valem para as próximas semanas sorteadas.");carrega()}catch(e){msg("Não salvou: "+erro(e))}};
   bx.append(nv,sv);box.append(bx)}
  /* metas do desafio do dia */
  box.append(mk("div","cfgsub","Metas do Desafio do dia"));
  const me=mk("div","cqatb"),TPM=[["turnos","Vencer em até N turnos"],["sem_baixa","Vencer sem perder ninguém"],["hp","Vencer com N de HP somado"]];
  const lmeta=x=>{const r=mk("div","cqarow");r.dataset.id=x.id;
   r.innerHTML="<label class='cqachk'><input type='checkbox' "+(x.ativa?"checked":"")+" data-k='ativa'>ativa</label>"
    +"<select data-k='tipo'>"+TPM.map(([k,t])=>"<option value='"+k+"'"+(k==x.tipo?" selected":"")+">"+t+"</option>").join("")+"</select>"
    +"<input data-k='texto' maxlength='80' value='"+escH(x.texto||"")+"'><input data-k='n' type='number' min='0' max='1000' value='"+(+x.n||0)+"'>";return r};
  (A.metas||[]).forEach(x=>me.append(lmeta(x)));box.append(me);
  {const bx=mk("div","cqabt"),nv=mk("button","lam","+ Nova meta"),sv=mk("button","lam lam-g","Salvar metas");
   nv.onclick=()=>me.append(lmeta({id:"d"+Date.now().toString(36),tipo:"turnos",texto:"Vença em até 9 turnos seus",n:9,ativa:true}));
   sv.onclick=async()=>{const L=[...me.children].map((r,i)=>{const g=k=>r.querySelector("[data-k='"+k+"']");return{id:r.dataset.id,ativa:g("ativa").checked,tipo:g("tipo").value,texto:g("texto").value.trim(),n:Math.max(0,Math.min(1000,+g("n").value||0)),ord:i}});
    try{await O.db.rpc("adm_pve_meta_salva",{p_lista:L});msg("Metas salvas. Valem para os próximos dias sorteados.");carrega()}catch(e){msg("Não salvou: "+erro(e))}};
   bx.append(nv,sv);box.append(bx)}
  /* forçar mutador e desafio do dia */
  const S=A.semana||{},D=A.dia||{};
  box.append(mk("div","cfgsub","Semana e dia"));
  box.append(mk("p","cfgnote","Mutador desta semana: <b>"+escH((A.muts||[]).find(m=>m.id===S.mut)?((A.muts||[]).find(m=>m.id===S.mut).nome):(S.mut||""))+"</b>"+(S.forcado?" (forçado)":"")
   +" · Meta de hoje: <b>"+escH(((A.metas||[]).find(m=>m.id===D.meta)||{}).texto||D.meta||"")+"</b>"+(D.forcado?" (forçada)":"")));
  {const r=mk("div","cqabus","<input type='date' value='"+hoje()+"'><select>"+(A.muts||[]).map(m=>"<option value='"+escH(m.id)+"'>"+escH(m.nome)+"</option>").join("")+"</select>");
   const b=mk("button","lam","Forçar mutador da semana");b.onclick=async()=>{try{const x=await O.db.rpc("adm_pve_forca_mut",{p_semana:r.querySelector("input").value||null,p_mut:r.querySelector("select").value});msg("Mutador forçado para a semana de "+(x&&x.semana||""));carrega()}catch(e){msg("Não deu: "+erro(e))}};r.append(b);box.append(r)}
  {const r=mk("div","cqabus","<input type='date' value='"+hoje()+"'><select>"+(A.metas||[]).map(m=>"<option value='"+escH(m.id)+"'>"+escH(m.texto)+"</option>").join("")+"</select>");
   const b=mk("button","lam","Forçar desafio do dia");b.onclick=async()=>{try{await O.db.rpc("adm_pve_forca_dia",{p_dia:r.querySelector("input").value||null,p_meta:r.querySelector("select").value});msg("Desafio do dia forçado (times novos).");carrega()}catch(e){msg("Não deu: "+erro(e))}};r.append(b);box.append(r)}
  /* recordes de uma conta: zerar e tirar do ranking */
  box.append(mk("div","cfgsub","Recordes de uma conta"));
  const bs=mk("div","cqabus","<input placeholder='Nick da conta' maxlength='30'>");const bb=mk("button","lam","Procurar");bs.append(bb);box.append(bs);
  const res=mk("div","cqares");box.append(res);
  const conta=async(uid)=>{res.innerHTML="";let c=null;try{c=await O.db.rpc("adm_pve_conta",{p_uid:uid})}catch(e){return msg("Erro: "+erro(e))}
   res.append(mk("p","cfgnote","<b>"+escH((c&&c.nick)||"Jogador")+"</b>"));const L=(c&&c.rec)||[];if(!L.length)res.append(mk("p","cfgnote","Sem recordes nos Desafios."));
   L.forEach(x=>{const r=mk("div","cqacf","<span>"+escH(PVN[x.modo]||x.modo)+" · "+escH(x.chave)+"</span><b>"+fnum(x.valor)+(x.oculto?" (fora do ranking)":"")+"</b>");
    if(x.modo==="mut"&&!x.oculto){const b=mk("button","lam","Tirar do ranking");b.onclick=async()=>{if(!(await confirmaAdm("Tirar esta conta do ranking da semana "+x.chave+"? O recorde fica guardado.")))return;
      try{await O.db.rpc("adm_pve_rank_apaga",{p_semana:x.chave,p_uid:uid});msg("Saiu do ranking.");conta(uid)}catch(e){msg("Erro: "+erro(e))}};r.append(b)}
    res.append(r)});
   const zr=mk("div","cqabt");["torre","sobre","boss","mut"].forEach(m=>{const b=mk("button","lam","Zerar "+PVN[m]);b.onclick=async()=>{if(!(await confirmaAdm("Zerar o recorde de "+PVN[m]+" desta conta? A corrida em andamento também acaba.")))return;
     try{const x=await O.db.rpc("adm_pve_reset",{p_uid:uid,p_modo:m});msg("Recordes apagados: "+((x&&x.apagados)||0));conta(uid)}catch(e){msg("Erro: "+erro(e))}};zr.append(b)});res.append(zr)};
  bb.onclick=async()=>{res.innerHTML="";try{const L=await O.db.rpc("adm_conta_busca",{p_txt:bs.querySelector("input").value.trim()});
    if(!L||!L.length){res.append(mk("p","cfgnote","Nenhuma conta."));return}
    L.forEach(x=>{const b=mk("button","cqaconta",escH(x.nick||"Jogador"));b.onclick=()=>conta(x.uid);res.append(b)})}catch(e){msg("Erro: "+erro(e))}}};
 carrega()}
/* modo demonstração dos Desafios: só no link de teste (o site sempre tem window.ZA_VER e não carrega) */
if(!window.ZA_VER)try{const s=document.createElement("script");s.src="/_bl"+"ob/7da935a5f17cde06720a1de2e8fd57a1";document.head.append(s)}catch(e){}
