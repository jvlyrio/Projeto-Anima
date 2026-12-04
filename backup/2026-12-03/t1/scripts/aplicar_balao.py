# COMANDO do dono (04/12/2026): balão de fala de mangá com digitação (prévia previa_balao_de_fala.html) e
# diálogos de voz no início da partida entre Naruto, Sasuke e Sakura. Não mexe em regra de combate, kit nem
# texto de fala que já existe. Vale em todos os modos com partida (a tela de batalha é a mesma).
# Nomes da prévia que já existiam no jogo (.bal, .pt, "tx", "bg") foram trocados pelo prefixo fbal.
import sys
f = sys.argv[1]
s = open(f, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:100])
    s = s.replace(a, b)

# ---------------------------------------------------------------- CSS do balão (da prévia, com prefixo)
CSS = r'''/* ===== Balão de fala de mangá (prévia do dono) =====
   Acima dos retratos e dos efeitos de habilidade (#b), abaixo dos botões, janelas e menus. Não pega clique. */
#fbalCam{position:fixed;inset:0;pointer-events:none;z-index:14;overflow:hidden}
.fbal{position:absolute;max-width:min(47vw,250px);min-width:74px;padding:16px 30px 17px;color:#0b0b0b;text-align:center;
 font:800 clamp(11px,1.9vh + .35vw,15px)/1.18 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.02em;
 transform-origin:var(--cx,50%) calc(100% + 14px);animation:fbalIn .2s cubic-bezier(.3,1.7,.5,1) both;filter:drop-shadow(0 3px 0 #0007)}
.fbal.fbalBaixo{transform-origin:var(--cx,50%) -14px}
.fbal.fbalSai{animation:fbalOut .14s ease-in both}
.fbal svg{position:absolute;overflow:visible}
.fbal .fbalBg{inset:0;width:100%;height:100%;left:0;top:0}
.fbal .fbalBg path{fill:#fff;stroke:#0b0b0b;stroke-width:3;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.fbal .fbalRb{left:var(--cx,50%);bottom:calc(var(--rby,0px) - 15px);width:22px;height:22px;margin-left:-11px}
.fbal.fbalBaixo .fbalRb{bottom:auto;top:calc(var(--rby,0px) - 15px);transform:scaleY(-1)}
.fbal .fbalRb path{fill:#fff;stroke:#0b0b0b;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
.fbal .fbalPt{position:absolute;inset:6% 9%;border-radius:50%;opacity:.16;pointer-events:none;
 background:radial-gradient(circle,#000 34%,transparent 38%) 0 0/5px 5px;
 -webkit-mask:linear-gradient(315deg,#000 0%,transparent 42%);mask:linear-gradient(315deg,#000 0%,transparent 42%)}
.fbal .fbalTx{position:relative;display:block;overflow-wrap:break-word}
.fbal .fbalTx i{font-style:normal;visibility:hidden}
.fbal .fbalTx i.fbalV{visibility:visible}
/* grito: balão de pontas, letra maior e tremida */
.fbal.fbalGrito{padding:26px 36px 27px;font-size:clamp(13px,2.3vh + .4vw,18px);font-weight:900;font-style:italic;letter-spacing:0}
.fbal.fbalGrito .fbalPt{display:none}
.fbal.fbalGrito .fbalRb{bottom:calc(var(--rby,0px) - 7px)}.fbal.fbalGrito.fbalBaixo .fbalRb{bottom:auto;top:calc(var(--rby,0px) - 7px)}
.fbal.fbalGrito.fbalDig{animation:fbalIn .2s cubic-bezier(.3,1.7,.5,1) both,fbalTr .09s linear .2s infinite}
/* sussurro: contorno tracejado, letra menor e cinza */
.fbal.fbalSussurro{color:#3a3a3a;font-weight:700;font-size:clamp(10px,1.7vh + .3vw,13px);text-transform:none}
.fbal.fbalSussurro .fbalBg path{stroke-dasharray:6 5;stroke-width:2.5}
.fbal.fbalSussurro .fbalPt{display:none}
@keyframes fbalIn{from{transform:scale(.25);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes fbalOut{to{transform:scale(.4);opacity:0}}
@keyframes fbalTr{0%{translate:0 0}25%{translate:1px -1px}50%{translate:-1px 1px}75%{translate:1px 1px}100%{translate:0 0}}
@media (prefers-reduced-motion:reduce){.fbal,.fbal.fbalSai{animation:none}.fbal.fbalGrito.fbalDig{animation:none}}
body.lite .fbal,body.lite .fbal.fbalSai,body.lite .fbal.fbalGrito.fbalDig{animation:none}
'''
rep('#bba{position:fixed;', CSS + '#bba{position:fixed;')

# ---------------------------------------------------------------- retrato de cada personagem marcado com o índice em G.u
rep('const fw=mk("div","fw"),f=mk("img","f");f.src=IMG[u.c+(u.fm?"_f2":"_f")];fw.append(f);',
    'const fw=mk("div","fw"),f=mk("img","f");f.src=IMG[u.c+(u.fm?"_f2":"_f")];fw.append(f);fw.dataset.bu=G.u.indexOf(u);fw.dataset.bu0=G.u.indexOf(u0);')

# ---------------------------------------------------------------- a fala do Black no começo: o diálogo espera ela terminar
rep('if(k=="battle"&&typeof AU!="undefined"&&AU.start){vox(AU.start);G.holdT=Date.now()+7200}',
    'if(k=="battle"&&typeof AU!="undefined"&&AU.start){const vh=vox(AU.start);G.holdT=Date.now()+7200;try{falIniDepois(vh)}catch(e){}}')

# ---------------------------------------------------------------- sair da partida para o menu: a voz para e o balão fecha antes de montar o menu
rep('function showMenu(){\n try{oInit()}catch(e){}', 'function showMenu(){\n try{if(FALS.on||balAtivos.size)falIniPara()}catch(e){}\n try{oInit()}catch(e){}')

# ---------------------------------------------------------------- JS
JS = r'''
/* ===== Balão de fala de mangá (prévia do dono) =====
   balaoFala(alvo, texto, {tipo:"fala"|"grito"|"sussurro", aoFim, dur, manual, derrota})
   alvo: índice do personagem em G.u (o balão acompanha o retrato mesmo quando a tela é redesenhada)
         ou um elemento. Uma fala por vez na tela: a de outro personagem espera; a do mesmo troca na hora.
   dur: tempo da digitação em ms (para acompanhar um áudio). manual: não fecha sozinho (quem chamou fecha).
   Texto com mais de 90 caracteres vira dois balões seguidos, cortando em ponto final ou vírgula. */
const BALF={fala:"M50,2 C79,0 98,21 98,50 C98,80 76,98 49,98 C21,99 2,78 2,50 C2,20 22,3 50,2Z",grito:(()=>{let s=7,r=()=>(s=(s*16807)%2147483647)/2147483647,p=[];
 for(let k=0;k<22;k++){const a=k/22*Math.PI*2-Math.PI/2,R=k%2?37+r()*4:49+r()*5;p.push((50+Math.cos(a)*R).toFixed(1)+","+(50+Math.sin(a)*R).toFixed(1))}return "M"+p.join(" L")+"Z"})()};
BALF.sussurro=BALF.fala;
const BALVEL={fala:30,grito:17,sussurro:48},BALMAX=90;
const balAtivos=new Map(),BALQ=[];let BALIV=0;
const balLeve=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches||document.body.classList.contains("lite")}catch(e){return false}};
function balRet(alvo){if(typeof alvo!=="number")return alvo&&alvo.isConnected?alvo:null;const b=document.getElementById("b");if(!b)return null;
 return b.querySelector('.fw[data-bu="'+alvo+'"]')||b.querySelector('.fw[data-bu0="'+alvo+'"]')}
/* janelas, menus, aviso de chefe, vídeo e telas de vitória/derrota: com qualquer um aberto não fica balão */
/* a confirmação de Encerrar turno e o painel de habilidades do inimigo fazem parte da jogada normal: não fecham */
const BALJAN="#endov,#bba:not([hidden]),#g2v,#surc,#cfg1,#mxrt,#nkm,#rotm,#tmov,#ctxov,#gpop,#ivad,#cpman,#skordm,#spz,#vsi,.pvov,#nws,#bnr,#chpop,.sndp,.fsbp";
function balBloq(){if(G.scr!="p"||G.win!=null)return true;try{for(const e of document.querySelectorAll(BALJAN)){if(e.getClientRects().length&&getComputedStyle(e).visibility!="hidden")return true}}catch(e){}return false}
function balDivide(t){t=String(t||"").trim();if(t.length<=BALMAX)return[t];const c=t.slice(0,BALMAX+1);
 let k=Math.max(c.lastIndexOf(". "),c.lastIndexOf("! "),c.lastIndexOf("? "),c.lastIndexOf("… "));if(k<20)k=c.lastIndexOf(", ");if(k<20)k=c.lastIndexOf(" ");if(k<1)k=BALMAX-1;
 return[t.slice(0,k+1).trim()].concat(balDivide(t.slice(k+1)))}
function balPos(g){const el=balRet(g.alvo);if(!el||!el.getClientRects().length)return false;const n=g.n,r=el.getBoundingClientRect();
 if(r.width<2||r.bottom<0||r.top>innerHeight)return false;
 const W=n.offsetWidth,H=n.offsetHeight,vw=innerWidth,vh=innerHeight,m=6,fx=r.left+r.width/2;
 let x=Math.max(m,Math.min(vw-W-m,fx-W/2)),y=r.top-H-10+r.height*.12,bx=0;
 if(y<m){y=r.bottom+10-r.height*.12;bx=1}
 y=Math.max(m,Math.min(vh-H-m,y));n.classList.toggle("fbalBaixo",!!bx);
 /* o rabicho fica em cima do rosto; perto da borda da tela ele anda até a curva do balão e sobe para encostar nela */
 const cx=Math.max(15,Math.min(85,(fx-x)/W*100)),e=(cx-50)/48,rby=(1-Math.sqrt(Math.max(0,1-e*e)))*H*.48;
 n.style.left=Math.round(x)+"px";n.style.top=Math.round(y)+"px";n.style.setProperty("--cx",cx+"%");n.style.setProperty("--rby",Math.round(rby)+"px");return true}
function balFecha(chave,agora){const g=balAtivos.get(chave);if(!g)return;clearTimeout(g.t);balAtivos.delete(chave);
 if(agora||balLeve()){g.n.remove()}else{g.n.classList.add("fbalSai");setTimeout(()=>g.n.remove(),160)}
 if(g.o.aoFimFecha)try{g.o.aoFimFecha()}catch(e){}setTimeout(balProx,0)}
function balFechaTodos(){BALQ.length=0;[...balAtivos.keys()].forEach(k=>balFecha(k,true))}
function balProx(){if(!BALQ.length)return;const a=BALQ[0],ch=typeof a[0]==="number"?a[0]:(a[2]&&a[2].chave)||a[0];if([...balAtivos.keys()].some(k=>k!==ch))return;BALQ.shift();balaoFala(a[0],a[1],a[2])}
function balVigia(){if(BALIV)return;BALIV=setInterval(()=>{
 if(!balAtivos.size&&!BALQ.length&&!FALS.on){clearInterval(BALIV);BALIV=0;return}
 if(FALS.on&&(G.scr!="p"||G.win!=null||falChave()!==FALS.k)){falIniPara();return}
 if(balBloq()){balFechaTodos();return}
 balAtivos.forEach((g,k)=>{if(typeof g.alvo==="number"){const u=G.u[g.alvo];if(!u||(!u.alive&&!g.o.derrota)){balFecha(k,true);return}}
  if(balPos(g))g.miss=0;else if(++g.miss>=3)balFecha(k,true)})},150)}
if(typeof addEventListener=="function")addEventListener("resize",()=>{balAtivos.forEach((g,k)=>{if(!balPos(g))balFecha(k,true)})});
/* no celular em pé a batalha rola: o balão acompanha a rolagem (retrato fora da tela = sem balão) */
let BALSC=0;if(typeof addEventListener=="function")addEventListener("scroll",()=>{if(!balAtivos.size||BALSC)return;BALSC=requestAnimationFrame(()=>{BALSC=0;balAtivos.forEach((g,k)=>{if(balPos(g))g.miss=0})})},{passive:true,capture:true});
function balaoFala(alvo,texto,o){o=o||{};if(alvo==null||!texto)return null;
 const ps=balDivide(texto);if(ps.length>1){const tot=ps.join("").length,o1=Object.assign({},o),o2=Object.assign({},o);
  if(o.dur){o1.dur=o.dur*ps[0].length/tot;o2.dur=o.dur-o1.dur}
  if(o.manual){/* com áudio: o segundo balão entra quando o primeiro terminou de digitar */o1.aoDigitar=()=>balaoFala(alvo,ps.slice(1).join(" "),o2)}
  else o1.aoFim=()=>balaoFala(alvo,ps.slice(1).join(" "),o2);
  return balaoFala(alvo,ps[0],o1)}
 const chave=typeof alvo==="number"?alvo:(o.chave||alvo);
 if(balBloq()){if(o.aoFim)setTimeout(o.aoFim,0);return null}
 if([...balAtivos.keys()].some(k=>k!==chave)){BALQ.push([alvo,texto,o]);balVigia();return null}
 balFecha(chave,true);
 const tipo=BALF[o.tipo]?o.tipo:(/!!\s*$/.test(texto)?"grito":"fala");
 let cam=document.getElementById("fbalCam");if(!cam){cam=document.createElement("div");cam.id="fbalCam";cam.setAttribute("aria-live","polite");document.body.append(cam)}
 const n=document.createElement("div");n.className="fbal fbal"+tipo[0].toUpperCase()+tipo.slice(1)+" fbalDig";
 n.innerHTML='<svg class="fbalBg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+BALF[tipo]+'"/></svg><svg class="fbalRb" viewBox="0 0 22 22"><path d="M3,0 Q9,10 5,20 Q15,13 19,0"/></svg><span class="fbalPt"></span><span class="fbalTx"></span>';
 const tx=n.querySelector(".fbalTx");
 /* o texto inteiro já ocupa o lugar (invisível): o balão nasce no tamanho final e não pula enquanto digita */
 texto.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){tx.appendChild(document.createTextNode(" "));return}
  const w=document.createElement("span");w.style.whiteSpace="nowrap";[...p].forEach(c=>{const i=document.createElement("i");i.textContent=c;w.appendChild(i)});tx.appendChild(w)});
 cam.appendChild(n);
 const g={n,t:0,alvo,o,miss:0};if(!balPos(g)){n.remove();if(o.aoFim)setTimeout(o.aoFim,0);return null}
 balAtivos.set(chave,g);balVigia();
 const ls=[...tx.querySelectorAll("i")],fim=()=>{n.classList.remove("fbalDig");if(o.aoDigitar)try{o.aoDigitar()}catch(e){}
  if(!o.manual)g.t=setTimeout(()=>{if(balAtivos.get(chave)!==g)return;balFecha(chave);o.aoFim&&o.aoFim()},1100+ls.length*42)};
 if(balLeve()){ls.forEach(i=>i.classList.add("fbalV"));if(o.manual&&o.dur&&o.aoDigitar)g.t=setTimeout(fim,o.dur);else fim();return g}
 const pausa=c=>/[.!?…]/.test(c)?260:/[,;:]/.test(c)?140:0;
 /* com dur, a digitação é esticada para terminar em dur (perto do fim da voz) */
 const esc=o.dur?o.dur/Math.max(1,ls.reduce((a,i)=>a+BALVEL[tipo]+pausa(i.textContent),0)):1;
 let k=0;(function passo(){if(balAtivos.get(chave)!==g)return;if(k>=ls.length){fim();return}
  const c=ls[k].textContent;ls[k++].classList.add("fbalV");
  g.t=setTimeout(passo,(BALVEL[tipo]+pausa(c))*esc)})();
 return g}

/* ===== Diálogos de voz no início da partida =====
   Para criar um diálogo novo, acrescente um item em FALINI. Não precisa mexer na lógica.
   - juntos: personagens que precisam estar no MESMO time (só os 3 ativos contam; o líder não).
   - semNoTime: quem não pode estar nesse time.
   - contra: [[time A], [time B]] para personagens em times adversários.
   - falas: na ordem em que tocam. quem = um dos nomes de FALFAM. audio = arquivo da voz.
     texto = o que vai no balão; partes = vários balões no mesmo áudio, cada um a partir de "em" segundos.
     tipo "grito" = balão de pontas. noTimeDe + opcional = só toca se esse personagem estiver no time de outro.
   A ordem da lista é a prioridade: o primeiro que se encaixar toca, e só um diálogo por partida.
   FALFAM reconhece o personagem pelo nome, então versões novas (ex.: "Naruto com Kurama") entram sozinhas. */
const FALFAM={naruto:/\bNaruto\b/i,sasuke:/\bSasuke\b/i,sakura:/\bSakura\b/i};
const FALINI=[
 {id:"equipe7_completa",juntos:["sakura","sasuke","naruto"],falas:[
  {quem:"sakura",audio:"/_blob/01b253fa412c08532ca6868f11e1bfa7",partes:[
   {em:0,texto:"Você acha que eu sou uma mulher fraca? Que não dá conta de acompanhar vocês dois?"},
   {em:3.95,texto:"Eu também faço parte da equipe 7! Sou aluna de uma Sannin lendária!"}]},
  {quem:"naruto",audio:"/_blob/6c2b1362a10e12b44f928340cdd2eb47",texto:"Beleza! A equipe 7 está finalmente de volta, só mais uma vez!"}]},
 {id:"naruto_e_sasuke_juntos",juntos:["sasuke","naruto"],semNoTime:["sakura"],falas:[
  {quem:"sasuke",audio:"/_blob/7bb6d2e9960beda2716bcd1d251c5d71",texto:"Tudo bem, Naruto? Escuta aqui, ô cabeça oca, vê se toma mais cuidado agora."},
  {quem:"naruto",tipo:"grito",audio:"/_blob/196c1142347c83f423733d4b76078e12",texto:"Some daqui, Sasuke! Não dá pra derrotar ele agora! Você tem que fugir sem mim!"},
  {quem:"sasuke",audio:"/_blob/bed51f778f8dc189d7936feaccc42404",texto:"Eu vou ficar impotente sem ter você por perto."}]},
 {id:"naruto_contra_sasuke",contra:[["naruto"],["sasuke"]],falas:[
  {quem:"naruto",audio:"/_blob/2a13b328a72076d6af76cda07deea609",texto:"Qual é, Sasuke? A Sakura é nossa companheira da equipe 7, lembra disso?"},
  {quem:"sasuke",audio:"/_blob/7e1b8a79771fe7e8f26f2ca11d6b0132",texto:"Eu não sou da sua equipe. Você quis dizer... ex-companheira."},
  {quem:"sakura",noTimeDe:"naruto",opcional:true,audio:"/_blob/30c715de50f609a7190b54351d707069",texto:"Obrigada, Naruto."}]}];
/* versão japonesa das vozes, quando existir: FALJA["/_blob/dublado"]="/_blob/japones" (como o DUBBR dos vídeos).
   Enquanto não existir, toca o dublado também com a dublagem japonesa escolhida. */
const FALJA={};
const FALGAP=300;
const FALS={on:0,k:null,tm:[],h:null};
/* id da partida: online = id da sala; offline com registro = id do registro (os dois servem para não repetir ao
   voltar para a partida); sem id próprio, o contador de partidas desta aba */
const falChave=()=>G.online&&G.gid?"o:"+G.gid:(G.rsOff&&G.gid?"l:"+G.gid:"n"+((typeof BN!="undefined"&&BN.n)||0));
function falFam(c,f){try{return !!(C[c]&&FALFAM[f]&&FALFAM[f].test(C[c].n))}catch(e){return false}}
/* unidade (índice em G.u) do personagem da família f no time s, fora as já usadas */
function falAcha(s,f,usa){const T=(G.tm&&G.tm[s]||[]).slice(1);for(const c of T){if(!falFam(c,f))continue;
 const i=G.u.findIndex((u,j)=>u.s==s&&u.c==c&&!u.sb&&!usa.has(j));if(i>=0)return i}return -1}
function falEscolhe(){if(!G.tm||!G.u||!G.u.length)return null;
 for(const D of FALINI){for(const s of [0,1]){const usa=new Set(),pap={};let ok=true;
   const liga=(f,ss)=>{const i=falAcha(ss,f,usa);if(i<0)return false;usa.add(i);pap[f]={s:ss,i};return true};
   if(D.juntos){ok=D.juntos.every(f=>liga(f,s))&&!(D.semNoTime||[]).some(f=>falAcha(s,f,usa)>=0)}
   else if(D.contra){ok=D.contra[0].every(f=>liga(f,s))&&D.contra[1].every(f=>liga(f,1-s))}else ok=false;
   if(!ok)continue;
   const L=[];for(const F of D.falas){let p=pap[F.quem];
    if(F.noTimeDe){const ref=pap[F.noTimeDe];const i=ref?falAcha(ref.s,F.quem,usa):-1;p=i>=0?{s:ref.s,i}:null;if(p)usa.add(p.i)}
    if(!p){if(F.opcional)continue;ok=false;break}L.push(Object.assign({u:p.i},F))}
   if(ok)return{id:D.id,falas:L}}}
 return null}
function falSrc(src,c){try{let l=dubGet();if(l==="pc")l=dubCGet()[c]==="ja"?"ja":"br";return l==="ja"&&FALJA[src]?FALJA[src]:src}catch(e){return src}}
function falVisto(k,marca){try{const m=JSON.parse(localStorage.getItem("za_falini")||"{}")||{};if(!marca)return !!m[k];m[k]=Date.now();
 const ks=Object.keys(m).sort((a,b)=>m[b]-m[a]).slice(0,40),n={};ks.forEach(x=>n[x]=m[x]);localStorage.setItem("za_falini",JSON.stringify(n))}catch(e){return false}}
function falIniPara(){FALS.on=0;FALS.tm.forEach(clearTimeout);FALS.tm=[];try{FALS.h&&FALS.h.pause&&FALS.h.pause()}catch(e){}FALS.h=null;
 balFechaTodos()}
/* chamada logo depois da fala do Black no começo da partida: o diálogo entra quando a voz dele terminar */
function falIniDepois(vh){if(G.sim||G.scr!="p"||G.t>1)return;const k=falChave();if(FALS.k===k||G._falK===k)return;
 const fixa=k[0]!=="n";if(fixa&&falVisto(k))return;
 const D=falEscolhe();G._falK=k;if(!D)return;if(fixa)falVisto(k,1);
 FALS.k=k;D.falas.forEach(F=>{try{vbuf(falSrc(F.audio,G.u[F.u].c)).catch(()=>{})}catch(e){}});
 let foi=0;const vai=()=>{if(foi)return;foi=1;if(falChave()!==k||G.scr!="p"||G.win!=null)return;FALS.on=1;balVigia();falToca(D,0,k)};
 if(vh&&!vh.ended){const a=vh.onended,b=vh.onerror;vh.onended=function(){try{a&&a.apply(this,arguments)}catch(e){}setTimeout(vai,FALGAP)};
  vh.onerror=function(){try{b&&b.apply(this,arguments)}catch(e){}setTimeout(vai,FALGAP)};
  /* trava de segurança caso a voz do Black não avise o fim (nada toca antes dela, só se ela travar) */
  setTimeout(vai,20000)}
 else setTimeout(vai,FALGAP)}
function falToca(D,n,k){if(!FALS.on||falChave()!==k)return;if(n>=D.falas.length){FALS.on=0;return}
 const F=D.falas[n],u=G.u[F.u];if(!u||!u.alive)return falToca(D,n+1,k);
 const src=falSrc(F.audio,u.c),txt=F.partes||[{em:0,texto:F.texto}];let fim=0;
 /* o balão fecha logo depois da voz e a próxima fala entra 0,3 s depois do fim desta */
 const prox=()=>{if(fim)return;fim=1;FALS.h=null;FALS.tm.push(setTimeout(()=>balFecha(F.u),120),setTimeout(()=>falToca(D,n+1,k),FALGAP))};
 const comeca=dur=>{if(!FALS.on||falChave()!==k)return;let h=null;
  if(dur){try{h=vox(src)}catch(e){h=null}}else dur=Math.max(1500,txt.reduce((a,p)=>a+p.texto.length,0)*65)/1000;
  FALS.h=h;
  txt.forEach((p,j)=>{const ini=p.em*1000,ate=(j+1<txt.length?txt[j+1].em:dur)*1000;
   FALS.tm.push(setTimeout(()=>{if(!FALS.on||falChave()!==k)return;balaoFala(F.u,p.texto,{tipo:F.tipo,dur:Math.max(300,(ate-ini)*.92),manual:true})},ini))});
  if(h){h.onended=prox;h.onerror=()=>FALS.tm.push(setTimeout(prox,Math.max(0,dur*1000)))}
  FALS.tm.push(setTimeout(prox,dur*1000+1500))};
 vbuf(src).then(bf=>comeca(bf&&bf.duration),()=>comeca(0))}
'''
rep('\n/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre): o aviso entre o seu time e o do chefe */',
    JS + '\n/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre): o aviso entre o seu time e o do chefe */')

open(f, 'w', encoding='utf-8').write(s); print('ok', len(s.encode()))
