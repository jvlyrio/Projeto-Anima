/* ===== Temporada 1: demonstração (só no link de teste) =====
   Carregado pelo arquivo do jogo apenas quando não há window.ZA_VER (o build do site sempre define).
   Sem conta, ou com o servidor ainda sem o SQL novo, as molduras da Temporada 1 usam dados locais:
   um painel no Personalizar (abas Moldura e Borda) simula rank, progresso dos Desafios e o fim da temporada.
   Nada vai para o servidor: a moldura não é salva no perfil da conta e a borda fica só neste aparelho. */
(function(){
if(typeof T1!=="object"||window.ZA_VER)return;
const K="za_t1demo",NOVO=()=>({etapa:0,visto:0,ativa:true,v:{},tem:{},vpv:{},bo:""});
let D;try{D=Object.assign(NOVO(),JSON.parse(localStorage.getItem(K)||"null")||{})}catch(e){D=NOVO()}
const grava=()=>{try{localStorage.setItem(K,JSON.stringify(D))}catch(e){}};
const etapa=()=>Math.max(D.etapa,D.ativa?1:0);
const fn=async(f,a)=>{
 if(f==="t1rk_minha")return{sea:"2026-T4",ativa:D.ativa,etapa:etapa(),visto:D.visto};
 if(f==="t1rk_visto"){D.visto=Math.max(D.visto,Math.min(+a.p_etapa||0,etapa()));grava();return{ok:true,visto:D.visto}}
 if(f==="pve_t1")return{sea:"2026-T4",ativa:D.ativa,lista:T1PV.map(([m,nome,arte])=>({modo:m,id:"pve:t1_"+m,nome,arte,meta:T1META[m],valor:D.v[m]||0,tem:!!D.tem[m],visto:D.tem[m]?!!D.vpv[m]:true}))};
 if(f==="pve_t1_visto"){const m=String(a.p_item||"").replace("pve:t1_","");if(D.tem[m]){D.vpv[m]=1;grava()}return{ok:true}}
 throw new Error("demo")};
Object.defineProperty(T1,"demo",{configurable:true,get(){try{return(T1.off||!cqOn())?fn:null}catch(e){return fn}}});
Object.defineProperty(T1,"demoBo",{configurable:true,get(){return D.bo||""},set(v){D.bo=v||"";grava()}});
/* o que o servidor faria: rank sobe a etapa (nunca desce); progresso libera na meta, só na temporada */
function rank(r){if(D.ativa)D.etapa=Math.max(D.etapa,r);grava()}
function soma(m){if(!D.ativa)return;const passo={torre:5,sobre:5}[m]||1;D.v[m]=Math.min(T1META[m],(D.v[m]||0)+passo);if(D.v[m]>=T1META[m])D.tem[m]=1;grava()}
function painel(){const b=mk("div","t1demo");
 b.append(mk("div","t1dt","<b>Demonstração da Temporada 1</b><small>Só no link de teste. Nada vai para a conta.</small>"));
 const lin=(rot,els)=>{const r=mk("div","t1dl");r.append(mk("span","",rot));els.forEach(e=>r.append(e));b.append(r)};
 const bt=(t,f,on)=>{const x=mk("button","lam"+(on?" on":""),t);x.onclick=()=>{f();T1.atRk=0;T1.atPv=0;T1.av={};Promise.all([t1RkLer(1),t1PvLer(1)]).then(()=>{showPerfil(null,{ed:1,keep:1});t1Confere(1)})};return x};
 lin("Simular rank:",RKN.map((n,i)=>bt(n,()=>rank(i+1),D.etapa===i+1)));
 lin("Progresso:",T1PV.map(([m,nome])=>bt(nome+" +"+({torre:5,sobre:5}[m]||1),()=>soma(m))));
 lin("Temporada:",[bt(D.ativa?"Encerrar a Temporada 1":"Reabrir a Temporada 1",()=>{D.ativa=!D.ativa;grava()}),bt("Recomeçar do zero",()=>{D=NOVO();grava()})]);
 return b}
{const _pe=pfEditor;pfEditor=function(){const p=_pe.apply(this,arguments);try{if(T1.demo&&(PFTAB=="mo"||PFTAB=="bo")){const g=p.querySelector(".pfgr");p.insertBefore(painel(),g)}}catch(e){}return p}}
})();
