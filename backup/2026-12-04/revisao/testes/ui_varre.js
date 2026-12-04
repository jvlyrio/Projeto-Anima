/* ETAPA 1 itens 1, 8 e 13: abre cada tela em vários tamanhos, procura conteúdo saindo da tela ou cortado,
   clica em cada botão e aba (menos os destrutivos) e junta erros do console e erros engolidos.
   Uso: node ui_varre.js <saida.json> [cliques=1] */
const {chromium,abre,agrupa}=require('./aud_lib');const fs=require('fs');const OUT=process.argv[2]||'/home/claude/revisao/rel/ui_varre.json',CLI=process.argv[3]!='0';
const TAM=[[320,568,1],[360,640,1],[390,844,1],[412,915,1],[844,390,1],[915,412,1],[768,1024,1],[1024,768,0],[1366,768,0],[1920,1080,0]];
const TELAS=[["menu","showMenu()"],["jogar","MSUB='play';MSEL=0;showMenu()"],["desafios","MSUB='dsf';MSEL=0;showMenu()"],["personagens","showChars()"],["patch","showPatch()"],["ecos","showInv()"],["perfil","showPerfil()"],["missoes","showMiss()"],["lobby","showLobby()"],["online","showOnline()"],["tutorial","showTut()"],
 ...["torre","sobre","boss","mut","dia","sorteio","espelho"].map(m=>["dsf_"+m,"showDesafios('"+m+"')"]),
 ...["cta","som","vid","img","fon","cur","dir","ter","par"].map(t=>["cfg_"+t,"showMenu();mmOpts('"+t+"')"]),
 ["montar","G.mode='t';G.bot=0;build()"],["draft","G.bot=1;startDraft()"],["ficha_gu","showFicha('gu')"]];
const LAYOUT=()=>{const W=innerWidth,H=innerHeight,R=[];const de=document.documentElement;if(de.scrollWidth>W+1)R.push("página rola na horizontal: "+de.scrollWidth+" > "+W);
 const vis=e=>{const s=getComputedStyle(e);if(s.display=="none"||s.visibility=="hidden"||+s.opacity==0)return 0;const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
 const rola=e=>{for(let p=e.parentElement;p&&p!=document.body;p=p.parentElement){const s=getComputedStyle(p);if(/(auto|scroll|hidden|clip)/.test(s.overflowX)||/(auto|scroll|hidden|clip)/.test(s.overflow))return p}return null};
 const nm=e=>(e.id?"#"+e.id:"")+(e.className&&typeof e.className=="string"?"."+e.className.trim().split(/\s+/).slice(0,2).join("."):e.tagName.toLowerCase());
 for(const e of document.querySelectorAll('#dr *, body > div:not(#dr) *')){if(e.closest('#rvxCam,#zfxB,#zfxT,#zfxF,.mmsky,.ivbg,canvas,svg'))continue;if(!vis(e))continue;const r=e.getBoundingClientRect();
  const txt=[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim().length>1);
  if((r.right>W+2||r.left<-2)&&!rola(e)&&r.width<W*1.5&&txt)R.push("sai da tela: "+nm(e)+" ["+Math.round(r.left)+","+Math.round(r.right)+"] "+e.textContent.trim().slice(0,30));
  if(txt){const s=getComputedStyle(e);if((s.overflow=="hidden"||s.overflowX=="hidden")&&s.textOverflow!="ellipsis"&&e.scrollWidth>e.clientWidth+3&&s.whiteSpace!="normal")R.push("texto cortado: "+nm(e)+" "+e.textContent.trim().slice(0,30)+" ("+e.scrollWidth+">"+e.clientWidth+")")}}
 return [...new Set(R)].slice(0,25)};
const PROIB=/^(Excluir|Sair|Desistir|Trocar nick|Criar sala|Entrar|Jogar|Novo draft|Revanche|Nova subida|Recomeçar|Começar|Continuar|Confirmar|Apagar|Zerar|Gerar|Revogar|Liberar|Aceitar|Recusar|Lutar|Fila|Procurar|Buscar partida|Comprar|Abrir baú|Sortear|Escolher|Equipar|Voltar ao padrão|Pular)/i;
(async()=>{const b=await chromium.launch();const OUTR={layout:{},cliques:{},erros:[],engolidos:[]};
 for(const [w,h,mob] of TAM){const tag=w+"x"+h;const {c,p,er,sw}=await abre(b,{ctx:{viewport:{width:w,height:h},isMobile:!!mob,hasTouch:!!mob},lite:1});
  for(const [t,js] of TELAS){try{await p.evaluate(js=>{document.querySelectorAll('.mmopt,#endov,#vsi,#pann,#bnr,#nws,#stv,#gpop').forEach(e=>e.remove());try{dClear()}catch(e){};G.scr="m";MSUB=null;eval(js)},js);await p.waitForTimeout(500);
    const L=await p.evaluate(LAYOUT);if(L.length)(OUTR.layout[t]=OUTR.layout[t]||{})[tag]=L;
    if(CLI&&(tag=="390x844"||tag=="1366x768")){const n=await p.evaluate(()=>{const els=[...document.querySelectorAll('button,[role=tab],.tab,.mmtab,.pgtab,select')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.disabled});window.__CL=els;return els.length});
     const feitos=[];for(let i=0;i<Math.min(n,30);i++){const r=await p.evaluate(([i,pro])=>{const e=__CL[i];if(!e||!e.isConnected)return null;const t=(e.textContent||e.getAttribute('aria-label')||e.className||"").trim().slice(0,40);if(new RegExp(pro,'i').test(t))return "pulado: "+t;try{e.click()}catch(x){return "erro "+x}return t},[i,PROIB.source]);if(r)feitos.push(r);await p.waitForTimeout(120)}
     OUTR.cliques[t+"@"+tag]=feitos.length;await p.evaluate(()=>{document.querySelectorAll('.mmopt,#stv,#gpop,#endov').forEach(e=>e.remove())})}
   }catch(e){OUTR.erros.push(tag+" "+t+": "+String(e).slice(0,160))}
   const E=er.splice(0);E.forEach(x=>OUTR.erros.push(tag+" "+t+": "+x))}
  OUTR.engolidos.push(...(await sw()).map(x=>Object.assign(x,{tam:tag})));await c.close();console.log(tag,"ok")}
 OUTR.engolidos_agrupados=agrupa(OUTR.engolidos).map(([k,v])=>[v.n,k,v.onde]);delete OUTR.engolidos;
 fs.writeFileSync(OUT,JSON.stringify(OUTR,null,1));console.log("layout:",Object.keys(OUTR.layout).length,"telas com aviso; erros:",OUTR.erros.length,"; engolidos:",OUTR.engolidos_agrupados.length);await b.close()})();
