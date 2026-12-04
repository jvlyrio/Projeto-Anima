# COMANDO do dono (04/12/2026), PARTE A: efeitos de retorno visual da batalha (previa_efeitos_de_batalha.html).
# Só visual: nenhuma regra, número ou texto do jogo muda. Os eventos são anotados onde acontecem (ganchos que só
# anotam) e comparando o estado antes e depois de cada ação; nada é anotado em simulação (G.sim).
# Prefixo rvx em tudo (as prévias repetem nomes como .pt, .spr, .anel, FPS).
import sys
f = sys.argv[1]
s = open(f, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:100])
    s = s.replace(a, b)

ZFX = {"zfx_barreira": "f4b8fc17dfa189f0aa192705391e4fa6", "zfx_raio_vermelho": "094c8ee89838a196ee1cc7cdd158b2ed",
       "zfx_aura_vermelha": "fc11c5327cd70c2b2d2988cdef41f7f1", "zfx_aura_prata": "9fa0d5964181fbf30ad46718a0c88ef8",
       "zfx_corte_prata": "4c8d9da64d9c86208e525b7213d212a6", "zfx_portal_sombra": "21936885a04fcd2bd94879fe84903937",
       "zfx_aura_sombra": "996d4e4b924d42ccc13a39587fab105c"}

CSS = r'''/* ===== Efeitos de retorno visual da batalha (prévia do dono, PARTE A) =====
   Uma camada só, fixa, fora do #b (o render refaz o #b inteiro). Acima dos retratos e dos efeitos de habilidade,
   abaixo dos balões de fala (14), botões, dicas, janelas e telas de fim. Não pega clique. */
#rvxCam{position:fixed;inset:0;pointer-events:none;z-index:13;overflow:hidden}
#rvxCam>*{position:absolute}
.rvxIco{left:0;top:0;width:44px;height:44px;background-size:cover;background-position:center;border-radius:10px;will-change:transform}
.rvxPc{will-change:transform}
.rvxPc.rvxSeta{clip-path:polygon(50% 0,100% 50%,100% 85%,50% 35%,0 85%,0 50%)}
.rvxPc.rvxMais{clip-path:polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)}
.rvxPc.rvxEstrela{clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)}
.rvxPc.rvxCaco{clip-path:polygon(0 0,100% 30%,40% 100%)}
.rvxPc.rvxGota{border-radius:50% 50% 50% 50%/60% 60% 40% 40%;clip-path:polygon(50% 0,100% 65%,80% 100%,20% 100%,0 65%)}
.rvxVr{overflow:hidden;border-radius:10px}.rvxVr b{position:absolute;left:-20%;right:-20%;top:0;height:70%}
.rvxTg{border-radius:10px}
.rvxAnel{width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:3px solid var(--c);box-shadow:0 0 14px 3px var(--c)}
.rvxCanto{width:18px;height:18px;border:4px solid #dfe3ea;box-shadow:0 0 8px #fff8}
.rvxRisco{height:3px;width:26px;margin:-1px 0 0 0;background:linear-gradient(90deg,#fff,#fff0);transform-origin:0 50%}
.rvxPilar{background:linear-gradient(90deg,#fff0,#eafff2cc 35%,#fff 50%,#eafff2cc 65%,#fff0);transform-origin:50% 100%}
.rvxOrb{width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#5ab8ff 45%,#1b5fd0);box-shadow:0 0 10px 3px #5ab8ffaa}
.rvxOrb.rvxOrbZ{background:radial-gradient(circle at 35% 30%,#fff,#ffb35a 45%,#c2410c);box-shadow:0 0 10px 3px #ffb35aaa}
.rvxSpr{background-repeat:no-repeat;left:0;top:0}
.rvxGhx{border-radius:10px;border:2px solid #fff;background:#dfe9ff66;box-shadow:0 0 16px #cfe0ff}
.rvxFl{border-radius:5px;background:#fff}
/* números e rótulos no estilo do número de dano do jogo (.dpop) */
.rvxPop{transform:translate(-50%,0);font:900 italic 30px system-ui;color:#ff3b30;-webkit-text-stroke:2px #3a0000;paint-order:stroke fill;text-shadow:0 3px 6px #000;white-space:nowrap;text-align:center;line-height:1;animation:rvxPopA 1.5s ease-out both}
.rvxPop small{display:block;font:900 italic 14px system-ui;color:#ff5a4d;-webkit-text-stroke:0;letter-spacing:.05em}
.rvxPop.cr{font-size:40px;color:#ff9a3c;-webkit-text-stroke:2px #5a1f00}.rvxPop.hl{color:#3ee07a;-webkit-text-stroke:2px #04361a}
.rvxPop.ar{color:#dfe3ea;-webkit-text-stroke:2px #23262c;font-size:20px}.rvxPop.br{color:#6cbcff;-webkit-text-stroke:2px #06254a;font-size:20px}
.rvxPop.ar small,.rvxPop.br small{color:inherit}
.rvxPop.tk{font-size:18px}.rvxPop.tk.hl{color:#3ee07a}.rvxPop.tk.mn{color:#ff8a80}
.rvxPop.rt{font-size:14px;letter-spacing:.05em;color:#fff;-webkit-text-stroke:2px #000}
.rvxPop.rt.bom{color:#7dffa6;-webkit-text-stroke:2px #04361a}.rvxPop.rt.ruim{color:#ff8a80;-webkit-text-stroke:2px #3a0000}
@keyframes rvxPopA{0%{opacity:0;transform:translate(-50%,8px) scale(.5)}12%{opacity:1;transform:translate(-50%,0) scale(1.15)}22%{transform:translate(-50%,0) scale(1)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-26px)}}
@media (prefers-reduced-motion:reduce){.rvxPop{animation-duration:1.2s}}
'''
rep('/* habilidades de zona: hexágono (formato novo do dono)', CSS + '/* habilidades de zona: hexágono (formato novo do dono)')

JS = r'''
/* ===== Efeitos de retorno visual da batalha (PARTE A) =====
   Fila RVXQ: eventos anotados no motor (ganchos que só anotam, nunca mudam a partida) e pela comparação do
   estado antes e depois de cada ação. rvxTocar() mostra a fila depois do desenho da tela. Nada é anotado em
   simulação (G.sim). Online: quem recebe a jogada refaz o turno (oRefazTurno) e anota os mesmos eventos. */
Object.assign(IMG,{zfx_barreira:"/_blob/%(zfx_barreira)s",zfx_raio_vermelho:"/_blob/%(zfx_raio_vermelho)s",zfx_aura_vermelha:"/_blob/%(zfx_aura_vermelha)s",
 zfx_aura_prata:"/_blob/%(zfx_aura_prata)s",zfx_corte_prata:"/_blob/%(zfx_corte_prata)s",zfx_portal_sombra:"/_blob/%(zfx_portal_sombra)s",zfx_aura_sombra:"/_blob/%(zfx_aura_sombra)s"});
/* sprite sheets (CREDITOS.txt): grade, quadros, tamanho da célula, ponto de apoio; todas a 30 fps */
const RVXSP={barreira:{k:"zfx_barreira",c:8,r:5,n:40,w:128,h:128,px:.5,py:.5,loop:1},raio:{k:"zfx_raio_vermelho",c:8,r:7,n:56,w:112,h:200,px:.5,py:.917,loop:0},
 auraKf:{k:"zfx_aura_vermelha",c:8,r:5,n:40,w:112,h:200,px:.5,py:.935,loop:1},auraGi:{k:"zfx_aura_prata",c:8,r:5,n:40,w:112,h:200,px:.5,py:.9375,loop:1},
 corte:{k:"zfx_corte_prata",c:8,r:8,n:64,w:128,h:128,px:.5,py:.5,loop:0},portal:{k:"zfx_portal_sombra",c:8,r:8,n:64,w:128,h:128,px:.5,py:.5,loop:1},
 auraSombra:{k:"zfx_aura_sombra",c:8,r:5,n:40,w:112,h:200,px:.5,py:.935,loop:1}};
const RVXFPS=30;
let RVXQ=[],RVXREM=0,RVXTELA=0,RVXN=0;const RVXS={s:null,ctx:null,skip:new Set()},RVXT=[];
const rvxLeve=()=>{try{return document.body.classList.contains("lite")||matchMedia("(prefers-reduced-motion:reduce)").matches}catch(e){return false}};
const rvxSrc=k=>{try{const sk=SKI[k];return (sk?IMG[sk[0]]:IMG["st_"+k])||""}catch(e){return ""}};
const rvxDb=k=>{try{return DB.includes(k)||!!(SI[k]&&SI[k][1])}catch(e){return false}};
function rvxEv(u,t,o){try{if(G.sim)return;const i=typeof u=="number"?u:G.u.indexOf(u);if(i<0)return;
 const e=Object.assign({i,t,n0:++RVXN,rem:RVXREM},o||{});RVXQ.push(e);if(RVXQ.length>300)RVXQ.splice(0,RVXQ.length-300);
 if(t=="devolve"&&o&&o.para!=null)RVXS.skip.add(o.para+":"+o.k)}catch(e){}}
/* efeito que não entrou: IMUNIDADE segura debuff; ANTI-BUFF ou a Marca do Jiton seguram buff */
function rvxBloq(u,k){try{if(G.sim||!u||!u.st)return;const por=rvxDb(k)?(has(u,"IMUN")?"IMUN":null):(has(u,"JSELO")?"JSELO":has(u,"ANTIB")?"ANTIB":null);if(por)rvxEv(u,"bloq",{k,por})}catch(e){}}
/* dano: o número e o som continuam no fxShow; aqui vai a reação do retrato. No começo do turno é dano contínuo. */
let RVXDOT=null;
function rvxDotK(u){try{if(!RVXDOT){RVXDOT=["DILAC","FNOVA"].concat(Object.keys(SI).filter(k=>SI[k][1]&&/início/i.test(GL[SI[k][2]]||"")&&/DANO/.test(GL[SI[k][2]]||"")))}
 const y=u.st.find(z=>RVXDOT.includes(z.k));return y?y.k:null}catch(e){return null}}
function rvxDano(tg,d,cr,ab,brp){try{if(G.sim)return;const c=RVXS.ctx&&RVXS.ctx.k;
 if(c=="inicio"&&d>0){const k=rvxDotK(tg);rvxEv(tg,"pinga",{k,n:d,src:k?rvxSrc(k):""});return}
 if(c=="rep"&&d>0){rvxEv(tg,"pinga",{k:null,n:d,src:G.ic||""});return}
 rvxEv(tg,"dano",{n:d,cr:!!cr,ab:ab||0,b:brp>0?"b":"df"})}catch(e){}}
function rvxSnap(){return{u:G.u.map(x=>({hp:x.hp,mx:x.mx,ar:arm(x),br:x.br||0,al:!!x.alive,st:x.st.filter(y=>y.k!="ARM"&&y.k!="BRS").map(y=>({k:y.k,t:y.t,iv:y.iv,nr:y.nr?1:0}))})),ki:(G.ki||[0,0]).slice(),zk:(G.zk||[0,0]).slice()}}
function rvxRect(i,k){try{if(!RVXTELA)return null;const e=rvxIcone(i,k);if(!e)return null;const r=e.getBoundingClientRect();return r.width?{x:r.left,y:r.top,w:r.width,h:r.height}:null}catch(e){return null}}
/* começa um trecho novo sem comparar (ex.: o custo da habilidade já saiu) */
function rvxRe(ctx){try{if(G.sim)return;RVXS.s=rvxSnap();RVXS.ctx=ctx;RVXS.skip.clear()}catch(e){}}
/* fecha o trecho: compara com o estado de agora e anota o que mudou */
function rvxPasso(prox){try{if(G.sim)return;if(RVXS.s)rvxDif(RVXS.s,rvxSnap(),RVXS.ctx||{});if(prox)rvxRe(prox);else{RVXS.s=null;RVXS.ctx=null}}catch(e){RVXS.s=null}}
function rvxDif(A,B,ctx){const n=Math.min(A.u.length,B.u.length),sai=[],entra=[],out=[];
 for(let i=0;i<n;i++){const a=A.u[i],b=B.u[i];if(!a.al&&!b.al)continue;if(a.al&&!b.al)continue;
  a.st.forEach(y=>{if(!b.st.some(z=>z.k==y.k))sai.push({i,y})});
  b.st.forEach(y=>{const o=a.st.find(z=>z.k==y.k);if((!o||y.t>o.t)&&!RVXS.skip.has(i+":"+y.k))entra.push({i,y})})}
 const ladoU=i=>G.u[i]?G.u[i].s:0,ator=ctx.u!=null?ctx.u:null,ladoA=ator!=null&&G.u[ator]?G.u[ator].s:null,pur=!!(ctx.sk&&/PURIFIC/i.test(ctx.sk.t||""));
 /* roubado ou devolvido: o mesmo efeito sai de um e entra em outro no mesmo trecho */
 sai.forEach(r=>{const j=entra.findIndex(g=>g.y.k==r.y.k&&g.i!==r.i);if(j>=0){const g=entra.splice(j,1)[0];r.feito=1;out.push({i:r.i,t:"rouba",k:r.y.k,para:g.i,iv:r.y.iv,r:rvxRect(r.i,r.y.k)})}});
 const purL={};
 sai.forEach(r=>{if(r.feito)return;const k=r.y.k,db=rvxDb(k),r0=rvxRect(r.i,k);
  if(ctx.k=="exp")return out.push({i:r.i,t:"exp",k,iv:r.y.iv,r:r0});
  if(db&&ladoA!=null&&ladoU(r.i)==ladoA&&(pur||ctx.k=="acao")){(purL[r.i]=purL[r.i]||[]).push({k,r:r0,iv:r.y.iv});return}
  if(!db&&ladoA!=null&&ladoU(r.i)!=ladoA)return out.push({i:r.i,t:"remB",k,iv:r.y.iv,r:r0});
  out.push({i:r.i,t:"exp",k,iv:r.y.iv,r:r0})});
 Object.keys(purL).forEach(i=>out.push({i:+i,t:"purif",L:purL[i]}));
 entra.forEach(g=>{const k=g.y.k;out.push({i:g.i,t:rvxDb(k)?"debuff":"buff",k,iv:g.y.iv,tonto:k=="ATORD"||k=="PARAL"})});
 for(let i=0;i<n;i++){const a=A.u[i],b=B.u[i];if(!b.al)continue;
  if(b.ar>a.ar)out.push({i,t:"armG",n:b.ar-a.ar});else if(a.ar>0&&b.ar<=0)out.push({i,t:"armQ"});
  if(b.br>a.br)out.push({i,t:"barG",n:b.br-a.br});else if(a.br>0&&b.br<=0)out.push({i,t:"barQ"});
  /* SANGRAMENTO no começo do turno: o HP máximo cai (não passa pelo dano) */
  if(ctx.k=="inicio"&&b.mx<a.mx&&b.st.some(y=>y.k=="SANG"))out.push({i,t:"pinga",k:"SANG",n:a.mx-b.mx,mx:1,src:rvxSrc("SANG")})}
 /* Energia e Essência (o custo da habilidade não conta) */
 if(ctx.k!="custo")["ki","zk"].forEach(q=>{const da=[0,1].map(t=>(B[q][t]||0)-(A[q][t]||0));
  if(ctx.k=="acao"&&ladoA!=null){const o=1-ladoA;if(da[ladoA]>0&&da[o]<0){const m=Math.min(da[ladoA],-da[o]);out.push({i:null,s:o,t:"recRouba",q,n:m,para:ladoA});da[ladoA]-=m;da[o]+=m}
   if(da[ladoA]>0)out.push({i:null,s:ladoA,t:"recGanha",q,n:da[ladoA],de:ator})}
  [0,1].forEach(t=>{if(da[t]<0)out.push({i:null,s:t,t:"recPerde",q,n:-da[t]});else if(da[t]>0&&!(ctx.k=="acao"&&t===ladoA))out.push({i:null,s:t,t:"recGanha",q,n:da[t],de:null})})});
 for(let i=0;i<n;i++){const a=A.u[i],b=B.u[i];if(a.al&&!b.al)out.push({i,t:"derrota"});else if(!a.al&&b.al)out.push({i,t:"revive"})}
 out.forEach(e=>{if(e.i==null){RVXQ.push(Object.assign(e,{n0:++RVXN,rem:RVXREM}));return}rvxEv(e.i,e.t,e)})}

/* ---------- desenho ---------- */
function rvxCam(){let c=document.getElementById("rvxCam");if(!c){c=document.createElement("div");c.id="rvxCam";c.setAttribute("aria-hidden","true");document.body.append(c)}RVXTELA=1;return c}
function rvxLimpa(){RVXT.forEach(clearTimeout);RVXT.length=0;RVXQ.length=0;const c=document.getElementById("rvxCam");if(c)c.innerHTML=""}
const rvxR=(a,b)=>a+Math.random()*(b-a);
function rvxRet(i){const b=document.getElementById("b");if(!b)return null;return b.querySelector('.fw[data-bu="'+i+'"]')||b.querySelector('.fw[data-bu0="'+i+'"]')}
/* posições lidas uma vez por tarefa: ler depois de criar nós forçaria a página a recalcular o layout a cada leitura */
let RVXPC=null;
function rvxRc(e){if(!e)return null;if(!RVXPC){RVXPC=new Map();setTimeout(()=>{RVXPC=null},0)}let v=RVXPC.get(e);if(v!==undefined)return v;
 const r=e.getBoundingClientRect();v=r.width?{x:r.left,y:r.top,w:r.width,h:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2}:null;RVXPC.set(e,v);return v}
const rvxPr=i=>rvxRc(rvxRet(i)),rvxCard=i=>{const f=rvxRet(i);return f&&f.closest(".u")};
function rvxIcone(i,k){const c=rvxCard(i);return c&&c.querySelector('.ch .si[data-k="'+k+'"]')}
/* onde o ícone termina: no ícone real da fileira ou, se ela ainda não foi redesenhada, na ponta dela */
function rvxVaga(i,k){const e=rvxIcone(i,k);if(e)return rvxRc(e);const c=rvxCard(i),ch=c&&c.querySelector(".ch");if(!ch)return null;const r=ch.getBoundingClientRect(),L=ch.lastElementChild,q=L&&L.getBoundingClientRect(),s=q&&q.width?q.height:24;
 const x=q&&q.width?q.right+4+s/2:r.left+s/2;return{x:x-s/2,y:(q&&q.width?q.top:r.top),w:s,h:s,cx:x,cy:(q&&q.width?q.top:r.top)+s/2}}
const rvxBar=(i,b)=>{const c=rvxCard(i);return c&&c.querySelector(".bar."+b)};
const rvxLadoS=i=>{const u=G.u[i];if(!u)return 1;const eu=G.online?(G.me===1?1:0):0;return u.s===eu?1:-1};
let RVXPN=0;const RVXPMAX=45;/* partículas vivas ao mesmo tempo, no máximo */
const rvxSobra=()=>RVXPN<RVXPMAX;
function rvxNo(cls,css,html){const e=document.createElement("div");e.className=cls||"";e.style.cssText=css||"";if(html)e.innerHTML=html;rvxCam().append(e);return e}
function rvxAn(e,kf,o,fica){const a=e.animate(kf,Object.assign({duration:600,easing:"ease-out",fill:"both"},o));if(e.__p){RVXPN++;a.addEventListener("finish",()=>{RVXPN--});a.addEventListener("cancel",()=>{RVXPN--})}if(!fica)a.onfinish=()=>e.remove();return a}
const rvxPart=(cls,css)=>{const e=rvxNo(cls,css);e.__p=1;return e};
const rvxT=(x,y,s,r)=>"translate("+(x-22)+"px,"+(y-22)+"px) scale("+s+")"+(r?" rotate("+r+"deg)":"");
const rvxIco=(src,ex)=>rvxNo("rvxIco","background-image:url("+src+")"+(ex||""));
function rvxPulsa(e,s){if(e)try{e.animate([{transform:"scale(1)"},{transform:"scale("+(s||1.7)+")"},{transform:"scale(1)"}],{duration:420,easing:"ease-out"})}catch(x){}}
/* reações do retrato (só transform): o retrato real é animado; se a tela for redesenhada no meio, a reação some sem sobrar nada */
const RVXREA={recuo:[d=>[{},{transform:"translateX("+(-11*d)+"px) rotate("+(-3*d)+"deg)",offset:.25},{}],320],recuo2:[d=>[{},{transform:"translateX("+(-18*d)+"px) rotate("+(-6*d)+"deg) scale(.96)",offset:.15},{transform:"translateX("+(6*d)+"px)",offset:.45},{}],450],
 firme:[d=>[{},{transform:"scale(.95)",offset:.4},{}],250],tonto:[d=>[{},{transform:"rotate(-7deg)",offset:.15},{transform:"rotate(6deg)",offset:.35},{transform:"rotate(-4deg)",offset:.55},{transform:"rotate(3deg)",offset:.75},{}],700],
 desvio:[d=>[{},{transform:"translate("+(30*d)+"px,-16px)",offset:.3},{transform:"translate("+(30*d)+"px,-16px)",offset:.7},{}],550],
 queda:[d=>[{},{transform:"translateX(-6px)",offset:.1},{transform:"translateX(6px)",offset:.2},{transform:"translateX(-5px)",offset:.3},{transform:"translateX(4px)",offset:.4},{transform:"translateY(6px) rotate("+(-4*d)+"deg)"}],600]};
function rvxReage(i,t){const f=rvxRet(i),R=RVXREA[t];if(!f||!R)return;try{f.animate(R[0](rvxLadoS(i)),{duration:rvxLeve()?Math.min(R[1],300):R[1],easing:"ease-out"})}catch(e){}}
function rvxChuva(i,forma,cor,n,dir,o){if(rvxLeve())return;o=o||{};const p=rvxPr(i);if(!p)return;for(let k=0;k<n&&rvxSobra();k++){const s=o.s||rvxR(11,17),e=rvxPart("rvxPc "+forma,"left:"+(p.x+rvxR(.06,.94)*p.w-s/2)+"px;top:"+(p.y+(dir<0?rvxR(.55,1):rvxR(-.1,.35))*p.h-s/2)+"px;width:"+s+"px;height:"+s+"px;background:"+cor+(dir>0&&forma=="rvxSeta"?";rotate:180deg":""));
 rvxAn(e,[{transform:"translateY(0) scale(.4)",opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{transform:"translateY("+dir*p.h*rvxR(.5,.85)+"px) scale(1)",opacity:0}],{duration:rvxR(600,900),delay:k*45})}}
function rvxVarre(i,cor,dir,o){if(rvxLeve())return;o=o||{};const p=rvxPr(i);if(!p)return;const e=rvxNo("rvxVr","left:"+p.x+"px;top:"+p.y+"px;width:"+p.w+"px;height:"+p.h+"px"),b=document.createElement("b");b.style.background="linear-gradient("+cor+"00,"+cor+"cc 50%,"+cor+"00)";if(o.diag)b.style.rotate="-28deg";e.append(b);
 b.animate(dir<0?[{transform:"translateY(170%)"},{transform:"translateY(-110%)"}]:[{transform:"translateY(-110%)"},{transform:"translateY(170%)"}],{duration:o.t||520,easing:"ease-in-out",fill:"both"}).onfinish=()=>e.remove()}
function rvxTinge(i,cor,ms,op){const p=rvxPr(i);if(!p)return;rvxAn(rvxNo("rvxTg","left:"+p.x+"px;top:"+p.y+"px;width:"+p.w+"px;height:"+p.h+"px;background:"+cor),[{opacity:op||.6},{opacity:0}],{duration:ms||350})}
function rvxAnel(x,y,cor,k,ms){if(rvxLeve())return;const e=rvxNo("rvxAnel","left:"+x+"px;top:"+y+"px");e.style.setProperty("--c",cor);rvxAn(e,[{transform:"scale(.3)",opacity:1},{transform:"scale("+(k||3.4)+")",opacity:0}],{duration:ms||550})}
/* rótulo acima do retrato; se não couber, dentro dele */
function rvxPop(i,html,cls,dy){const p=rvxPr(i);if(!p)return;let y=p.y+p.h*(dy==null?.3:dy);if(y<4)y=p.y+p.h*.18;const e=rvxNo("rvxPop "+(cls||""),"left:"+p.cx+"px;top:"+y+"px",html);setTimeout(()=>e.remove(),1500)}
function rvxCacos(r,cor,n){if(rvxLeve()||!r)return;for(let k=0;k<n&&rvxSobra();k++){const s=rvxR(6,11),e=rvxPart("rvxPc rvxCaco","left:"+(r.x+rvxR(0,r.w))+"px;top:"+(r.y+rvxR(0,r.h))+"px;width:"+s+"px;height:"+s+"px;background:"+cor);
 rvxAn(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:"translate("+rvxR(-46,46)+"px,"+rvxR(-40,34)+"px) rotate("+rvxR(-300,300)+"deg)",opacity:0}],{duration:rvxR(500,800)})}}
/* barra que pisca: um brilho por cima dela (só opacidade) */
function rvxBarPisca(i,b,cor){const e=rvxBar(i,b),r=rvxRc(e);if(!r)return;rvxAn(rvxNo("rvxFl","left:"+r.x+"px;top:"+r.y+"px;width:"+r.w+"px;height:"+r.h+"px;background:"+(cor||"#fff")),[{opacity:.75},{opacity:0}],{duration:500})}
/* tocador único de sprite sheet (também usado pelas Zonas): def de RVXSP, ponto (x,y) no apoio, largura w */
function rvxSpr(def,x,y,w,o){o=o||{};const src=IMG[def.k];if(!src||document.hidden)return null;const h=w*def.h/def.w,e=rvxNo("rvxSpr "+(o.cls||""),"left:"+(x-w*def.px)+"px;top:"+(y-h*def.py)+"px;width:"+w+"px;height:"+h+"px;background-image:url("+src+");background-size:"+def.c*100+"% "+def.r*100+"%",o.html);
 if(o.par)o.par.append(e);const N=rvxLeve()||o.um?1:(o.n||def.n),f0=o.f0||(N==1?Math.floor(def.n/2):0),t0=performance.now();
 const quadro=f=>{f=f%def.n;e.style.backgroundPosition=(f%def.c)/(def.c-1)*100+"% "+Math.floor(f/def.c)/(def.r-1)*100+"%"};quadro(f0);
 if(N>1)(function q(t){if(!e.isConnected)return;let f=Math.floor((t-t0)*RVXFPS/1000);if(!def.loop&&!o.loop&&f>=N){if(o.fim!==false)e.remove();return}if(!o.loop&&f>=N-1)f=N-1;quadro(f0+f);requestAnimationFrame(q)})(t0);
 return e}

/* ---------- os efeitos da prévia ---------- */
function rvxIcoVoa(i,src,de,ate,o){/* ícone que voa (estoura no retrato e desce para a fileira) */const e=rvxIco(src);rvxAn(e,o.kf(de,ate),{duration:rvxLeve()?450:950,easing:o.ease||"ease-in-out"}).onfinish=()=>{e.remove();if(o.fim)o.fim()}}
function rvxBuff(e,muitos){const i=e.i,p=rvxPr(i),src=rvxSrc(e.k);if(!p||!src)return;if(muitos)return rvxPulsa(rvxIcone(i,e.k),1.4);
 rvxChuva(i,"rvxSeta","#4dff8a",5,-1);rvxVarre(i,"#4dff8a",-1);rvxAnel(p.cx,p.cy,"#4dff8a");const t=rvxVaga(i,e.k)||p,y=p.cy-p.h*.08;
 rvxIcoVoa(i,src,p,t,{kf:()=>[{transform:rvxT(p.cx,y,0),opacity:0},{transform:rvxT(p.cx,y,1.3),opacity:1,offset:.16},{transform:rvxT(p.cx,y,1),offset:.28},{transform:rvxT(p.cx,y,1),offset:.6},{transform:rvxT(t.cx,t.cy,t.w/44)}],fim:()=>rvxPulsa(rvxIcone(i,e.k),1.4)})}
function rvxDebuff(e,muitos){const i=e.i,p=rvxPr(i),src=rvxSrc(e.k);if(!p||!src)return;if(muitos)return rvxPulsa(rvxIcone(i,e.k),1.4);
 rvxChuva(i,"rvxSeta","#ff4a3c",5,1);rvxTinge(i,"#ff2a1c",420,.5);rvxReage(i,e.tonto?"tonto":"firme");const t=rvxVaga(i,e.k)||p,y=p.cy-p.h*.08;
 rvxIcoVoa(i,src,p,t,{ease:"ease-in",kf:()=>[{transform:rvxT(p.cx,y-p.h*.7,2.2,-25),opacity:0},{transform:rvxT(p.cx,y,1,0),opacity:1,offset:.18},{transform:rvxT(p.cx,y,1.15,0),offset:.24},{transform:rvxT(p.cx,y,1),offset:.3},{transform:rvxT(p.cx,y,1),offset:.62},{transform:rvxT(t.cx,t.cy,t.w/44)}],fim:()=>rvxPulsa(rvxIcone(i,e.k),1.4)})}
function rvxOnde(e){/* de onde sai um ícone que já não está na fileira: o lugar anotado ou a ponta da fileira */const r=e.r?{x:e.r.x,y:e.r.y,w:e.r.w,h:e.r.h,cx:e.r.x+e.r.w/2,cy:e.r.y+e.r.h/2}:rvxVaga(e.i,e.k);return r}
function rvxRemB(e){const i=e.i,p=rvxPr(i),src=rvxSrc(e.k),r=rvxOnde(e);if(!p||!src||!r)return;const y=p.y+p.h*.78;rvxChuva(i,"rvxSeta","#9aa0ab",4,1);
 [["inset(0 50% 0 0)",-1],["inset(0 0 0 50%)",1]].forEach(([c,d])=>rvxAn(rvxIco(src,";clip-path:"+c),[{transform:rvxT(r.cx,r.cy,r.w/44)},{transform:rvxT(p.cx,y,1),offset:.3},{transform:rvxT(p.cx,y,1),offset:.5},{transform:rvxT(p.cx+d*20,y+34,.9,d*28),opacity:0}],{duration:rvxLeve()?400:850}));
 if(!rvxLeve())setTimeout(()=>rvxAn(rvxNo("","left:"+(p.cx-1)+"px;top:"+(y-26)+"px;width:3px;height:52px;background:#fff"),[{opacity:1,transform:"scaleY(.2)"},{opacity:0,transform:"scaleY(1.2)"}],{duration:260}),300)}
function rvxRouba(e){const src=rvxSrc(e.k),r=rvxOnde(e),q=rvxPr(e.para);if(!src||!r||!q)return;const t=rvxVaga(e.para,e.k)||q;rvxChuva(e.i,"rvxSeta","#9aa0ab",4,1);
 const mx=(r.cx+q.cx)/2,my=Math.min(r.cy,q.cy)-70,el=rvxIco(src);rvxAn(el,[{transform:rvxT(r.cx,r.cy,r.w/44)},{transform:rvxT(mx,my,1.2),offset:.4},{transform:rvxT(q.cx,q.cy,1.1),offset:.7},{transform:rvxT(q.cx,q.cy,1),offset:.8},{transform:rvxT(t.cx,t.cy,t.w/44)}],{duration:rvxLeve()?600:1150,easing:"ease-in-out"}).onfinish=()=>{el.remove();rvxPulsa(rvxIcone(e.para,e.k),1.4)};
 setTimeout(()=>{const bom=!rvxDb(e.k);rvxChuva(e.para,"rvxSeta",bom?"#4dff8a":"#ff4a3c",5,bom?-1:1);if(bom)rvxVarre(e.para,"#4dff8a",-1);else rvxTinge(e.para,"#ff2a1c",350,.45)},650)}
function rvxPurif(e){const i=e.i,p=rvxPr(i);if(!p)return;rvxVarre(i,"#eafff2",-1,{t:650});rvxChuva(i,"rvxEstrela","#eafff2",8,-1);rvxAnel(p.cx,p.cy,"#eafff2",3.8);
 const ps=rvxSrc("PURIF")||IMG.st_PURIF;if(ps)rvxAn(rvxIco(ps),[{transform:rvxT(p.cx,p.cy,0),opacity:0},{transform:rvxT(p.cx,p.cy,1.25),opacity:1,offset:.2},{transform:rvxT(p.cx,p.cy,1),offset:.3},{transform:rvxT(p.cx,p.cy,1),offset:.75},{transform:rvxT(p.cx,p.cy-18,1.2),opacity:0}],{duration:900});
 (e.L||[]).forEach((x,n)=>{const src=rvxSrc(x.k),r=x.r?{x:x.r.x,y:x.r.y,w:x.r.w,h:x.r.h,cx:x.r.x+x.r.w/2,cy:x.r.y+x.r.h/2}:rvxVaga(i,x.k);if(!src||!r)return;
  rvxAn(rvxIco(src),[{transform:rvxT(r.cx,r.cy,r.w/44),opacity:1},{transform:rvxT(r.cx,r.cy-10,r.w/44*1.3),opacity:1,offset:.3},{transform:rvxT(r.cx,r.cy-34,r.w/44*1.9),opacity:0}],{duration:520,delay:200+n*90})})}
/* expirou: o ícone só encolhe e some, sem chamar atenção */
function rvxExp(e){const src=rvxSrc(e.k),r=rvxOnde(e);if(!src||!r)return;rvxAn(rvxIco(src),[{transform:rvxT(r.cx,r.cy,r.w/44),opacity:1},{transform:rvxT(r.cx,r.cy,r.w/44*.2),opacity:0}],{duration:300})}
function rvxBloqueia(e){const i=e.i,p=rvxPr(i),d=rvxLadoS(i),ps=rvxSrc(e.por),src=rvxSrc(e.k);if(!p)return;rvxPulsa(rvxIcone(i,e.por),1.8);rvxAnel(p.cx,p.cy,"#ffffff",3);rvxReage(i,"firme");
 if(ps)rvxAn(rvxIco(ps),[{transform:rvxT(p.cx,p.cy,0),opacity:0},{transform:rvxT(p.cx,p.cy,1.35),opacity:1,offset:.15},{transform:rvxT(p.cx,p.cy,1.1),offset:.28},{transform:rvxT(p.cx,p.cy,1.1),offset:.8},{transform:rvxT(p.cx,p.cy,1.3),opacity:0}],{duration:950});
 if(src)rvxAn(rvxIco(src),[{transform:rvxT(p.cx+d*110,p.cy-80,.9),opacity:0},{transform:rvxT(p.cx+d*26,p.cy-14,.8),opacity:1,offset:.32},{transform:rvxT(p.cx+d*130,p.cy-110,.7,d*240),opacity:0}],{duration:850,easing:"ease-in-out"});
 setTimeout(()=>rvxPop(i,e.por=="IMUN"?"IMUNE":e.por=="JSELO"?"MARCA DO JITON":"ANTI-BUFF","rt",-.22),260)}
function rvxCura(e){const i=e.i;if(e.rem)rvxPop(i,"+"+e.n,"hl");rvxChuva(i,"rvxMais","#3ee07a",7,-1);rvxVarre(i,"#3ee07a",-1);if(!rvxLeve())rvxBarPisca(i,"h","#7dffa6")}
function rvxCuraBloq(e){const i=e.i,p=rvxPr(i),src=rvxSrc("BCURA");if(!p)return;rvxChuva(i,"rvxMais","#8a8f99",6,1);rvxPulsa(rvxIcone(i,"BCURA"),1.9);rvxReage(i,"firme");
 if(src)rvxAn(rvxIco(src),[{transform:rvxT(p.cx,p.cy,0),opacity:0},{transform:rvxT(p.cx,p.cy,1.3),opacity:1,offset:.2},{transform:rvxT(p.cx-4,p.cy,1.1),offset:.35},{transform:rvxT(p.cx+4,p.cy,1.1),offset:.5},{transform:rvxT(p.cx,p.cy,1.1),offset:.8},{transform:rvxT(p.cx,p.cy,1.2),opacity:0}],{duration:900});rvxPop(i,"CURA BLOQUEADA","rt ruim",-.22)}
function rvxTreme(){if(rvxLeve())return;const b=document.getElementById("b");if(b)try{b.animate([{},{transform:"translate(-5px,3px)",offset:.2},{transform:"translate(5px,-3px)",offset:.4},{transform:"translate(-3px,-2px)",offset:.6},{transform:"translate(3px,2px)",offset:.8},{}],{duration:350})}catch(x){}}
function rvxDanoV(e){const i=e.i;if(!(e.n>0)){if(e.ab>0)return rvxAbsorve(e);return}rvxReage(i,e.cr?"recuo2":"recuo");rvxTinge(i,"#ff2a1c",e.cr?450:300,e.cr?.7:.5);
 if(e.rem)rvxPop(i,(e.cr?"<small>CRÍTICO!</small>":"")+"-"+e.n,e.cr?"cr":"");if(e.cr)rvxTreme()}
function rvxPinga(e){const i=e.i;rvxPulsa(e.k?rvxIcone(i,e.k):null,1.9);rvxTinge(i,"#ff2a1c",300,.3);rvxChuva(i,"rvxGota","#ff3b30",4,1,{s:9});if(e.mx)rvxPop(i,"-"+e.n+"<small>HP MÁXIMO</small>","tk",.62);else if(e.rem)rvxPop(i,"-"+e.n,"tk",.62)}
function rvxCantos(i,cai){if(rvxLeve())return;const p=rvxPr(i);if(!p)return;[[0,0,-1,-1,"border-right:0;border-bottom:0"],[1,0,1,-1,"border-left:0;border-bottom:0"],[0,1,-1,1,"border-right:0;border-top:0"],[1,1,1,1,"border-left:0;border-top:0"]].forEach(([ax,ay,dx,dy,b],n)=>{
  const e=rvxNo("rvxCanto","left:"+(p.x+ax*p.w-(ax?14:4))+"px;top:"+(p.y+ay*p.h-(ay?14:4))+"px;"+b);
  rvxAn(e,cai?[{transform:"translate(0,0)",opacity:1},{transform:"translate("+dx*4+"px,"+dy*4+"px)",opacity:1,offset:.2},{transform:"translate("+dx*rvxR(14,30)+"px,"+rvxR(40,70)+"px) rotate("+dx*rvxR(60,160)+"deg)",opacity:0}]:[{transform:"translate("+dx*18+"px,"+dy*18+"px)",opacity:0},{transform:"translate(0,0)",opacity:1,offset:.25},{transform:"translate(0,0)",opacity:1,offset:.75},{transform:"translate(0,0)",opacity:0}],{duration:cai?650:800,delay:cai?n*40:n*50})})}
function rvxArmG(e){const i=e.i;rvxCantos(i);rvxVarre(i,"#e6e9ef",1,{diag:1,t:560});rvxBarPisca(i,"df","#e6e9ef");rvxPop(i,"+"+e.n,"ar",.66)}
function rvxArmQ(e){const i=e.i;rvxCantos(i,1);rvxCacos(rvxRc(rvxBar(i,"df")),"#d5d8df",8);rvxReage(i,"firme")}
function rvxBolha(i){const p=rvxPr(i);if(!p)return;const w=p.w*1.75,el=rvxSpr(RVXSP.barreira,p.cx,p.cy,w,{n:30,fim:false});if(!el)return;
 rvxAn(el,[{transform:"scale(.5)",opacity:0},{transform:"scale(1.06)",opacity:1,offset:.2},{transform:"scale(1)",opacity:1,offset:.3},{transform:"scale(1)",opacity:1,offset:.8},{transform:"scale(1.08)",opacity:0}],{duration:rvxLeve()?500:1050})}
function rvxBarG(e){const i=e.i;rvxBolha(i);rvxBarPisca(i,"b","#6cbcff");rvxPop(i,"+"+e.n,"br",.66)}
function rvxBarQ(e){const i=e.i,p=rvxPr(i);if(!p)return;rvxTinge(i,"#cfe6ff",300,.6);rvxAnel(p.cx,p.cy,"#8fc7ff",4);
 if(!rvxLeve())for(let k=0;k<12&&rvxSobra();k++){const a=k/12*6.283+rvxR(-.2,.2),s=rvxR(10,18),el=rvxPart("rvxPc rvxCaco","left:"+(p.cx-s/2)+"px;top:"+(p.cy-s/2)+"px;width:"+s+"px;height:"+s+"px;background:linear-gradient(135deg,#fff,#6cbcffcc)");
  rvxAn(el,[{transform:"translate("+Math.cos(a)*p.w*.35+"px,"+Math.sin(a)*p.w*.35+"px) rotate(0)",opacity:1},{transform:"translate("+Math.cos(a)*p.w*1.1+"px,"+(Math.sin(a)*p.w*1.1+18)+"px) rotate("+rvxR(-260,260)+"deg)",opacity:0}],{duration:rvxR(500,750)})}
 rvxCacos(rvxRc(rvxBar(i,"b")),"#6cbcff",8)}
function rvxAbsorve(e){const i=e.i,p=rvxPr(i),d=rvxLadoS(i);if(!p)return;rvxReage(i,"firme");
 if(!rvxLeve())for(let k=0;k<6&&rvxSobra();k++){const a=(d>0?0:180)+rvxR(-55,55),el=rvxPart("rvxRisco","left:"+(p.cx+d*p.w*.5)+"px;top:"+(p.cy+rvxR(-10,10))+"px");rvxAn(el,[{transform:"rotate("+a+"deg) scaleX(.2)",opacity:1},{transform:"rotate("+a+"deg) translateX(16px) scaleX(1)",opacity:0}],{duration:rvxR(260,420)})}
 rvxBarPisca(i,e.b=="b"?"b":"df",e.b=="b"?"#6cbcff":"#e6e9ef");rvxPop(i,"<small>ABSORVIDO</small>0",e.b=="b"?"br":"ar",.3)}
function rvxEsq(e){const i=e.i,p=rvxPr(i);if(!p)return;if(!rvxLeve())rvxAn(rvxNo("rvxGhx","left:"+p.x+"px;top:"+p.y+"px;width:"+p.w+"px;height:"+p.h+"px"),[{opacity:.95},{opacity:0,transform:"scale(1.06)"}],{duration:650});
 rvxReage(i,"desvio");rvxPulsa(rvxIcone(i,"ESQ"),1.9);rvxPop(i,"ESQUIVA","rt bom",-.22);if(e.aoFim)e.aoFim(p)}
function rvxRefl(e){const i=e.i,p=rvxPr(i),q=rvxPr(e.f);if(!p)return;rvxVarre(i,"#ffffff",1,{diag:1,t:380});rvxPulsa(rvxIcone(i,"REFL"),1.9);if(!q||!(e.n>0))return;
 const el=rvxNo("rvxPop","left:0;top:0;animation:none","-"+e.n);rvxAn(el,[{transform:"translate("+p.cx+"px,"+p.cy+"px) translate(-50%,-50%) scale(.7)",opacity:0},{transform:"translate("+p.cx+"px,"+p.cy+"px) translate(-50%,-50%) scale(1)",opacity:1,offset:.15},{transform:"translate("+(p.cx+q.cx)/2+"px,"+(Math.min(p.cy,q.cy)-60)+"px) translate(-50%,-50%) scale(1.1)",opacity:1,offset:.55},{transform:"translate("+q.cx+"px,"+q.cy+"px) translate(-50%,-50%) scale(.9)",opacity:0}],{duration:700,delay:200,easing:"ease-in-out"})}
function rvxImort(e){const i=e.i,p=rvxPr(i),src=rvxSrc("IMORT");if(!p)return;rvxReage(i,"recuo2");rvxTinge(i,"#ff2a1c",350,.6);rvxPulsa(rvxIcone(i,"IMORT"),1.9);
 setTimeout(()=>{const p2=rvxPr(i)||p;rvxAnel(p2.cx,p2.cy,"#7dffa6",4);rvxTinge(i,"#7dffa6",450,.45);if(src)rvxAn(rvxIco(src),[{transform:rvxT(p2.cx,p2.cy,0),opacity:0},{transform:rvxT(p2.cx,p2.cy,1.5),opacity:1,offset:.2},{transform:rvxT(p2.cx,p2.cy,1.2),offset:.32},{transform:rvxT(p2.cx,p2.cy,1.2),offset:.8},{transform:rvxT(p2.cx,p2.cy,1.4),opacity:0}],{duration:1000});rvxPop(i,"IMORTAL","rt bom",-.22)},260)}
/* Energia e Essência: o contador do lado na tela */
function rvxChip(s,q){const eu=G.online?(G.me===1?1:0):0,lado=s===eu?0:1;const b=document.getElementById("b");if(!b)return null;return b.querySelector(".row.t"+lado+" .hd ."+(q=="zk"?"rsz":"rsk"))}
function rvxConta(s,q,v){const h=rvxChip(s,q),r=rvxRc(h);if(!r)return;rvxPulsa(h,1.15);const e=rvxNo("rvxPop tk "+(v>0?"hl":"mn"),"left:"+r.cx+"px;top:"+(r.y+r.h+2)+"px",(v>0?"+":"")+v);setTimeout(()=>e.remove(),1500)}
function rvxOrbe(x1,y1,x2,y2,d,q,fim){const e=rvxNo("rvxOrb"+(q=="zk"?" rvxOrbZ":""),"left:0;top:0");rvxAn(e,[{transform:"translate("+x1+"px,"+y1+"px) scale(.4)",opacity:0},{transform:"translate("+x1+"px,"+(y1-12)+"px) scale(1)",opacity:1,offset:.2},{transform:"translate("+(x1+x2)/2+"px,"+(Math.min(y1,y2)-50)+"px) scale(1.1)",offset:.6},{transform:"translate("+x2+"px,"+y2+"px) scale(.7)",opacity:1}],{duration:rvxLeve()?350:750,delay:d,easing:"ease-in-out"}).onfinish=()=>{e.remove();fim&&fim()}}
function rvxRecGanha(e){const h=rvxRc(rvxChip(e.s,e.q)),p=e.de!=null?rvxPr(e.de):null;if(!h)return;if(!p||rvxLeve())return rvxConta(e.s,e.q,e.n);
 for(let k=0;k<Math.min(e.n,6);k++)rvxOrbe(p.cx,p.cy,h.cx,h.cy,k*130,e.q,k==Math.min(e.n,6)-1?()=>rvxConta(e.s,e.q,e.n):null)}
function rvxRecPerde(e){rvxConta(e.s,e.q,-e.n)}
function rvxRecRouba(e){const a=rvxRc(rvxChip(e.s,e.q)),b=rvxRc(rvxChip(e.para,e.q));if(!a||!b)return;const vA=!rvxResEsc(e.s),vB=!rvxResEsc(e.para);if(vA)rvxConta(e.s,e.q,-e.n);
 for(let k=0;k<Math.min(e.n,6);k++)rvxOrbe(a.cx,a.cy,b.cx,b.cy,k*130,e.q,k==Math.min(e.n,6)-1&&vB?()=>rvxConta(e.para,e.q,e.n):null)}
const rvxResEsc=s=>{try{return typeof fogRes=="function"&&!!fogRes(s)}catch(x){return false}};
function rvxDerrota(e){const i=e.i,p=rvxPr(i);if(!p)return;rvxTinge(i,"#ffffff",260,.8);rvxReage(i,"queda");
 const c=rvxCard(i),ch=c&&c.querySelector(".ch");if(ch&&!rvxLeve())[...ch.children].forEach((x,n)=>{const r=rvxRc(x),im=x.querySelector("img");if(!r||!im)return;
  rvxAn(rvxIco(im.src),[{transform:rvxT(r.cx,r.cy,r.w/44),opacity:1},{transform:rvxT(r.cx,r.cy+22,r.w/44,rvxR(-40,40)),opacity:0}],{duration:400,delay:200+n*50})})}
function rvxRevive(e){const i=e.i,p=rvxPr(i),src=rvxSrc("REVV");if(!p)return;if(!rvxLeve())rvxAn(rvxNo("rvxPilar","left:"+(p.cx-p.w*.7)+"px;top:0;width:"+p.w*1.4+"px;height:"+(p.y+p.h)+"px"),[{transform:"scaleX(0)",opacity:0},{transform:"scaleX(1)",opacity:1,offset:.25},{transform:"scaleX(.8)",opacity:1,offset:.7},{transform:"scaleX(0)",opacity:0}],{duration:950});
 setTimeout(()=>{const p2=rvxPr(i)||p;rvxTinge(i,"#ffffff",500,.9);rvxAnel(p2.cx,p2.cy,"#eafff2",4.2);rvxChuva(i,"rvxEstrela","#eafff2",8,-1);rvxBarPisca(i,"h","#7dffa6");
  if(src)rvxAn(rvxIco(src),[{transform:rvxT(p2.cx,p2.cy,0),opacity:0},{transform:rvxT(p2.cx,p2.cy,1.5),opacity:1,offset:.2},{transform:rvxT(p2.cx,p2.cy,1.2),offset:.32},{transform:rvxT(p2.cx,p2.cy,1.2),offset:.8},{transform:rvxT(p2.cx,p2.cy-16,1.3),opacity:0}],{duration:1000})},rvxLeve()?0:330)}
const RVXF={buff:rvxBuff,debuff:rvxDebuff,remB:rvxRemB,rouba:rvxRouba,devolve:e=>rvxRouba({i:e.i,k:e.k,para:e.para,r:rvxRect(e.i,e.k)}),purif:rvxPurif,exp:rvxExp,bloq:rvxBloqueia,cura:rvxCura,curaBloq:rvxCuraBloq,
 dano:rvxDanoV,pinga:rvxPinga,armG:rvxArmG,armQ:rvxArmQ,barG:rvxBarG,barQ:rvxBarQ,esq:rvxEsq,refl:rvxRefl,imort:rvxImort,recGanha:rvxRecGanha,recPerde:rvxRecPerde,recRouba:rvxRecRouba,derrota:rvxDerrota,revive:rvxRevive};
/* o que o inimigo não pode ver (efeito INVISÍVEL, Energia e Essência escondidas) não aparece para ele */
function rvxVe(e){try{if(e.i==null)return e.t=="recRouba"?!(rvxResEsc(e.s)&&rvxResEsc(e.para)):!rvxResEsc(e.s);const u=G.u[e.i];if(!u)return false;
 if(e.iv!=null&&typeof fogHid=="function"&&fogHid(e.iv))return false;
 if(e.t=="purif"&&e.L)e.L=e.L.filter(x=>!(x.iv!=null&&fogHid(x.iv)));return true}catch(x){return true}}
/* fila: por personagem, 250 ms entre um evento e o próximo, na ordem em que aconteceram; personagens diferentes ao mesmo tempo */
function rvxTocar(){if(!RVXQ.length)return;const L=RVXQ.splice(0);if(G.scr!="p"||document.hidden||!document.body.classList.contains("bt"))return;rvxCam();
 const g=new Map();L.forEach(e=>{const k=e.i!=null?"u"+e.i:"s"+e.s+e.q;if(!g.has(k))g.set(k,[]);g.get(k).push(e)});
 let gi=0;g.forEach(arr=>{const muitos=arr.length>4,d0=(gi++)*40;arr.forEach((e,n)=>{RVXT.push(setTimeout(()=>{try{if(G.scr!="p")return;
   if(e.i!=null){const u=G.u[e.i];if(!u||(!u.alive&&e.t!="derrota"))return}/* personagem derrotado no meio da fila: o resto dele é descartado */
   if(!rvxVe(e))return;const f=RVXF[e.t];if(f)f(e,muitos&&(e.t=="buff"||e.t=="debuff"))}catch(x){}},d0+n*250))})});
 if(RVXT.length>400)RVXT.splice(0,RVXT.length-400)}
'''
for _k,_v in ZFX.items(): JS = JS.replace('%('+_k+')s', _v)
rep('\n/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre): o aviso entre o seu time e o do chefe */',
    JS + '\n/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre): o aviso entre o seu time e o do chefe */')

# ---------------- ganchos no motor (só anotam; não mudam nada da partida) ----------------
rep('log(C[tg.c].n+" esquivou");', 'log(C[tg.c].n+" esquivou");rvxEv(tg,"esq");')
rep('why(sr,"Reflexo de "+shn(tg.c)+" (DANO DIRETO)",IMG.st_REFL,-rr.d)}', 'why(sr,"Reflexo de "+shn(tg.c)+" (DANO DIRETO)",IMG.st_REFL,-rr.d);rvxEv(tg,"refl",{f:G.u.indexOf(sr),n:rr.d})}')
rep('else if(has(tg,"IMORT")&&sr.c!="tr")tg.hp=1;', 'else if(has(tg,"IMORT")&&sr.c!="tr"){tg.hp=1;rvxEv(tg,"imort")}')
rep('if(tg.hp<=0){if(tg.c=="black"&&!np(tg)&&!tg.im){tg.im=1;tg.hp=1;add(tg,"IMORT",1);', 'if(tg.hp<=0){if(tg.c=="black"&&!np(tg)&&!tg.im){tg.im=1;tg.hp=1;add(tg,"IMORT",1);rvxEv(tg,"imort");')
rep('if(!G.sim)(G.fx||(G.fx=[])).push({i:G.u.indexOf(tg),d,cr,m:/Corpo/.test(G.cl||"")});return{d,k}}',
    'if(!G.sim)(G.fx||(G.fx=[])).push({i:G.u.indexOf(tg),d,cr,m:/Corpo/.test(G.cl||"")});rvxDano(tg,d,cr,sxa,br0-tg.br);return{d,k}}')
rep('function heal(x,n){if(has(x,"BCURA")||!x.alive)return 0;', 'function heal(x,n){if(has(x,"BCURA")||!x.alive){if(x.alive&&n>0)rvxEv(x,"curaBloq");return 0}')
rep('(G.fx||(G.fx=[])).push({i:G.u.indexOf(x),h:g});', '(G.fx||(G.fx=[])).push({i:G.u.indexOf(x),h:g});rvxEv(x,"cura",{n:g});')
rep('if(!st){mkFlush(u);return}', 'if(!st){rvxBloq(u,k);mkFlush(u);return}')
rep('pst(u,"dev");add(sr,k,t,v);G.rf=0;return}', 'pst(u,"dev");add(sr,k,t,v);rvxEv(u,"devolve",{k,para:G.u.indexOf(sr)});G.rf=0;return}')
# trechos do turno: cada ação, as repetições, o fim dos efeitos e o começo do turno seguinte
rep('const s=G.cur;const hp0=G.u.map(x=>x.hp);run();', 'const s=G.cur;const hp0=G.u.map(x=>x.hp);rvxRe({k:"livre"});run();')
rep('G.q.forEach(a0=>{', 'G.q.forEach(a0=>{rvxPasso({k:"custo"});')
rep('log(C[u.c].n+" usa "+k.n);', 'rvxPasso({k:"acao",u:G.u.indexOf(u),sk:k});log(C[u.c].n+" usa "+k.n);')
rep('G.ski=null;fireReps(s);stPush();', 'G.ski=null;rvxPasso({k:"rep"});fireReps(s);rvxPasso({k:"livre"});stPush();')
rep('sasIkaz(s);\n G.u.filter(x=>x.s==s).forEach(x=>{x.st.forEach(y=>{if(y.f)y.f=0;else y.t--});brExp(x);x.st=x.st.filter(y=>y.t>0)});',
    'sasIkaz(s);\n rvxPasso({k:"exp"});G.u.filter(x=>x.s==s).forEach(x=>{x.st.forEach(y=>{if(y.f)y.f=0;else y.t--});brExp(x);x.st=x.st.filter(y=>y.t>0)});rvxPasso({k:"livre"});')
rep('G.cur=1-s;G.q=[];G.sel=null;G.kkc={};begin()}', 'G.cur=1-s;G.q=[];G.sel=null;G.kkc={};rvxPasso({k:"inicio"});begin();rvxPasso(null)}')
# online: quem recebe refaz o turno; os eventos anotados ali são do outro jogador (mostram também os números)
rep('function oRefazTurno(base,a,cx){', 'function oRefazTurno(base,a,cx){RVXREM=1;')
rep(' try{des(base)}catch(e){}FN.forEach(n=>{if(F0[n])window[n]=F0[n]});RFZ=rfz0}', ' try{des(base)}catch(e){}FN.forEach(n=>{if(F0[n])window[n]=F0[n]});RFZ=rfz0;RVXREM=0}')
# tela: a fila é mostrada depois do desenho; a fileira de efeitos ganha a chave de cada ícone
rep('hovRe();resTrack();fxShow();', 'hovRe();resTrack();fxShow();try{rvxTocar()}catch(e){}')
rep(';att(e,()=>skTip(x,u),tc);cs.append(e);return}', ';e.dataset.k=x.k;att(e,()=>skTip(x,u),tc);cs.append(e);return}')
rep('+GL[d[2]]+"</p>",tc);cs.append(e)});', '+GL[d[2]]+"</p>",tc);e.dataset.k=x.k;cs.append(e)});')
# sair da partida limpa a camada e os temporizadores
rep('function showMenu(){\n try{if(FALS.on||balAtivos.size)falIniPara()}catch(e){}', 'function showMenu(){\n try{if(FALS.on||balAtivos.size)falIniPara()}catch(e){}\n try{rvxLimpa()}catch(e){}')
# crédito obrigatório da licença dos efeitos, na tela de direitos autorais
rep('O conteúdo é removido assim que o pedido for confirmado.\n`,', 'O conteúdo é removido assim que o pedido for confirmado.\n\n# Efeitos visuais\nVFX: KanaWorks_AI (@KanaWorks_AI)\nhttps://github.com/kanaworksai-hue/kanaworks-sakuga-vfx\n`,')

open(f, 'w', encoding='utf-8').write(s); print('ok', len(s.encode()))
