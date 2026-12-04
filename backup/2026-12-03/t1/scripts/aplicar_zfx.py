#!/usr/bin/env python3
"""v691 -> v692: PARTE B (Zonas) + item 14 (opção "Efeitos de Zona").

Só visual. Prefixo zfx em tudo (classes, keyframes, funções, variáveis).
Três camadas fixas: #zfxB (atrás dos retratos, por cima do campo), #zfxT (o tom
da zona, em soft-light) e #zfxF (na frente dos retratos). Os efeitos (#rvxCam,
da PARTE A) ficam na frente das três. Mesmo tocador de sprite da PARTE A (rvxSpr).
"""
import sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding="utf8").read()


def troca(velho, novo, n=1):
    global s
    c = s.count(velho)
    if c != n:
        sys.exit("esperava %d ocorrência(s), achei %d: %r" % (n, c, velho[:100]))
    s = s.replace(velho, novo)


CSS = r"""/* ===== Zonas (PARTE B): camada de trás (#zfxB, atrás dos retratos e por cima do campo), tom da zona (#zfxT) e camada da frente (#zfxF).
   Os efeitos da PARTE A (#rvxCam) ficam na frente das três. Nada aqui recebe clique. */
#zfxB,#zfxT,#zfxF{position:fixed;inset:0;pointer-events:none;overflow:hidden}#zfxB{z-index:0}#zfxT{z-index:12;mix-blend-mode:soft-light}#zfxF{z-index:12}
body:not(.bt) #zfxB,body:not(.bt) #zfxT,body:not(.bt) #zfxF{display:none}
#zfxB *,#zfxT *,#zfxF *{pointer-events:none}
.zfxL,.zfxL>*{position:absolute;inset:0}
#zfxB .rvxSpr,#zfxF .rvxSpr{position:absolute}
/* marcas dentro do retrato: atrás da moldura e do rosto (a borda prateada fica por cima do rosto) */
.zfxMk{position:absolute;pointer-events:none;z-index:-1}.zfxMk.zfxBd{z-index:2;box-sizing:border-box}.zfxAuS{background-repeat:no-repeat}
.zfxL>*{clip-path:circle(0px at var(--ox) var(--oy))}
.zfxL.abre>*{animation:zfxAbre 1.15s cubic-bezier(.25,.6,.3,1) forwards}
.zfxL.cheia>*{clip-path:none}
.zfxL.fecha>*{animation:zfxFecha .75s cubic-bezier(.6,0,.9,.4) forwards}
@keyframes zfxAbre{from{clip-path:circle(0px at var(--ox) var(--oy))}to{clip-path:circle(125vmax at var(--ox) var(--oy))}}
@keyframes zfxFecha{from{clip-path:circle(125vmax at var(--ox) var(--oy))}to{clip-path:circle(0px at var(--ox) var(--oy))}}
.zfxL.hE>*{clip-path:polygon(0 0,56% 0,44% 100%,0 100%)}.zfxL.hD>*{clip-path:polygon(56% 0,100% 0,100% 100%,44% 100%)}
.zfxL.mE>*{animation:zfxME .5s ease-out forwards}.zfxL.mD>*{animation:zfxMD .5s ease-out forwards}
.zfxL.eE>*{animation:zfxEE .6s ease-out forwards}.zfxL.eD>*{animation:zfxED .6s ease-out forwards}
.zfxL.sE>*{animation:zfxEE .5s ease-in reverse forwards}.zfxL.sD>*{animation:zfxED .5s ease-in reverse forwards}
.zfxL.vE>*{animation:zfxME .5s ease-in reverse forwards}.zfxL.vD>*{animation:zfxMD .5s ease-in reverse forwards}
@keyframes zfxME{from{clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}to{clip-path:polygon(0 0,56% 0,44% 100%,0 100%)}}
@keyframes zfxMD{from{clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}to{clip-path:polygon(56% 0,100% 0,100% 100%,44% 100%)}}
@keyframes zfxEE{from{clip-path:polygon(0 0,0 0,0 100%,0 100%)}to{clip-path:polygon(0 0,56% 0,44% 100%,0 100%)}}
@keyframes zfxED{from{clip-path:polygon(100% 0,100% 0,100% 100%,100% 100%)}to{clip-path:polygon(56% 0,100% 0,100% 100%,44% 100%)}}
/* celular em pé (um time em cima do outro): a divisão fica deitada, metade de cima (C) e de baixo (B) */
.zfxL.hC>*{clip-path:polygon(0 0,100% 0,100% 44%,0 56%)}.zfxL.hB>*{clip-path:polygon(0 56%,100% 44%,100% 100%,0 100%)}
.zfxL.mC>*{animation:zfxMC .5s ease-out forwards}.zfxL.mB>*{animation:zfxMB .5s ease-out forwards}
.zfxL.eC>*{animation:zfxEC .6s ease-out forwards}.zfxL.eB>*{animation:zfxEB .6s ease-out forwards}
.zfxL.sC>*{animation:zfxEC .5s ease-in reverse forwards}.zfxL.sB>*{animation:zfxEB .5s ease-in reverse forwards}
.zfxL.vC>*{animation:zfxMC .5s ease-in reverse forwards}.zfxL.vB>*{animation:zfxMB .5s ease-in reverse forwards}
@keyframes zfxMC{from{clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}to{clip-path:polygon(0 0,100% 0,100% 44%,0 56%)}}
@keyframes zfxMB{from{clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}to{clip-path:polygon(0 56%,100% 44%,100% 100%,0 100%)}}
@keyframes zfxEC{from{clip-path:polygon(0 0,100% 0,100% 0,0 0)}to{clip-path:polygon(0 0,100% 0,100% 44%,0 56%)}}
@keyframes zfxEB{from{clip-path:polygon(0 100%,100% 100%,100% 100%,0 100%)}to{clip-path:polygon(0 56%,100% 44%,100% 100%,0 100%)}}
.zfxCh{position:absolute;left:50%;top:50%;width:4px;background:#fff;box-shadow:-7px 0 20px 3px #ff3b30,7px 0 20px 3px #cfe0ff;animation:zfxCh .5s step-end infinite}
.zfxCh.zfxChG{box-shadow:-7px 0 20px 3px #cfe0ff,7px 0 20px 3px #ff3b30}
@keyframes zfxCh{0%{opacity:1}40%{opacity:.55}70%{opacity:.9}}
.zfxVin{box-shadow:inset 0 0 110px 26px var(--c)}
.zfxPt i{position:absolute;bottom:-14px;width:var(--s);height:var(--s);border-radius:50%;animation:zfxSobe var(--d) linear var(--a) infinite}
@keyframes zfxSobe{0%{transform:translateY(0);opacity:0}10%{opacity:1}85%{opacity:1}100%{transform:translateY(-105vh);opacity:0}}
/* Aura Incontrolável: tempestade vermelha */
.zfxKfCeu{background:linear-gradient(#0d0404f5 0,#3d0c0ce6 22%,#2b0d0bd0 23%,#150606e0 100%)}
.zfxKfNuv b{position:absolute;left:-20%;right:-20%;top:-6%;height:26%;background:radial-gradient(ellipse 18% 70% at 12% 40%,#0c0303,#0000),radial-gradient(ellipse 22% 80% at 38% 30%,#160606,#0000),radial-gradient(ellipse 20% 75% at 63% 45%,#0c0303,#0000),radial-gradient(ellipse 22% 80% at 88% 30%,#160606,#0000);animation:zfxNuv 9s ease-in-out infinite alternate}
@keyframes zfxNuv{to{transform:translateX(9%)}}
.zfxFa i{background:#ffd9c2;box-shadow:0 0 6px 2px #ff3b30}
.zfxAu{position:absolute;border-radius:18px;opacity:.55;animation:zfxAu 1s ease-in-out infinite}
.zfxAu.kf{background:radial-gradient(closest-side,#ffc2b0 40%,#ff3b30aa 70%,#ff3b3000)}
.zfxAu.gi{background:radial-gradient(closest-side,#fff 40%,#bcd3ffaa 70%,#bcd3ff00);animation-duration:1.8s}
@keyframes zfxAu{50%{transform:scale(1.14);opacity:.7}}
/* A verdadeira luta começa agora: calma prateada */
.zfxGiPb{-webkit-backdrop-filter:grayscale(.92) brightness(1.1) contrast(.94);backdrop-filter:grayscale(.92) brightness(1.1) contrast(.94);background:linear-gradient(#e6eeff40,#8ea6d42e)}
.zfxGiPf{-webkit-backdrop-filter:grayscale(.6);backdrop-filter:grayscale(.6)}
.zfxMo i{background:#fff;filter:blur(1.5px);box-shadow:0 0 10px 3px #cfe0ffaa;opacity:.8}
.zfxBd{position:absolute;border-radius:10px;border:2px solid #eaf1ff;box-shadow:0 0 14px #cfe0ff}
.zfxGh{position:absolute;border-radius:10px;border:2px solid #eaf1ff;background:#cfe0ff33;opacity:0}
.zfxGh.g1{animation:zfxGh1 1.8s ease-in-out infinite}.zfxGh.g2{animation:zfxGh2 1.8s ease-in-out infinite}
@keyframes zfxGh1{0%,100%{transform:translateX(calc(var(--s)*-5px));opacity:.5}50%{transform:translateX(calc(var(--s)*-10px));opacity:.3}}
@keyframes zfxGh2{0%,100%{transform:translateX(calc(var(--s)*-11px));opacity:.25}50%{transform:translateX(calc(var(--s)*-20px));opacity:.1}}
.zfxCl{inset:0;background:var(--c)}
.zfxFlip{transform:scaleX(-1)}
.rvxPop.zfx20{font-size:24px;color:#eaf1ff;-webkit-text-stroke:2px #1a2440;text-shadow:0 0 8px #9fc0ff,0 2px 0 #000}
/* modo leve e redução de movimento: sem partículas, nuvens, backdrop-filter e laços; abertura e fim por esmaecimento */
.zfxLv .zfxPt,.zfxLv .zfxKfNuv{display:none}
/* no modo leve o tom da zona é uma película comum: o soft-light em tela cheia era o que mais pesava no celular fraco */
#zfxT.zfxLv{mix-blend-mode:normal;opacity:.35}
.zfxLv .zfxGiPb{-webkit-backdrop-filter:none;backdrop-filter:none;background:#c6cedeb8}
.zfxLv .zfxGiPf{-webkit-backdrop-filter:none;backdrop-filter:none;background:#dfe7f633}
.zfxLv .zfxAu,.zfxLv .zfxCh{animation:none}
.zfxLv .zfxGh.g1{animation:none;opacity:.4;transform:translateX(calc(var(--s)*-7px))}.zfxLv .zfxGh.g2{animation:none;opacity:.2;transform:translateX(calc(var(--s)*-14px))}
.zfxLv .zfxL.abre>*{clip-path:none;animation:zfxEntra .3s both}.zfxLv .zfxL.fecha>*{clip-path:none;animation:zfxEntra .3s reverse both}
@keyframes zfxEntra{from{opacity:0}}
"""

JS = r"""/* ===== Zonas (PARTE B) =====
   O visual segue o estado da partida (G.kz/G.kzu: Aura Incontrolável; G.zd/G.zdu: A verdadeira luta começa agora).
   Abertura e fim vêm da fila da PARTE A (eventos zAbre/zFecha anotados pelo rvxDif), na ordem do turno; o resto
   (recarregar, reconectar, voltar da aba, desfazer, girar ou redimensionar) é acertado pelo zfxSync sem animação.
   Opção "Efeitos de Zona" (za_zfx): desligada, nenhuma camada de Zona aparece; os efeitos da PARTE A continuam. */
let ZFXON=(()=>{try{return localStorage.getItem("za_zfx")!=="0"}catch(e){return true}})();
const ZFX={at:{},pend:{},mk:{},ch:null,t1:0,ru:{},rz:0,tq:0};
const zfxOk=()=>ZFXON&&G.scr=="p"&&!G.sim&&document.body.classList.contains("bt");
const zfxR=(a,b)=>a+Math.random()*(b-a);
function zfxCam(id){let c=document.getElementById(id);if(!c){c=document.createElement("div");c.id=id;c.setAttribute("aria-hidden","true");document.body.append(c)}c.classList.toggle("zfxLv",rvxLeve());return c}
const zfxParts=(n,c,d0,d1,s0,s1)=>'<div class="zfxPt '+c+'">'+Array.from({length:n},()=>'<i style="left:'+zfxR(0,100).toFixed(1)+'%;--d:'+zfxR(d0,d1).toFixed(2)+'s;--a:-'+zfxR(0,d1).toFixed(2)+'s;--s:'+zfxR(s0,s1).toFixed(1)+'px"></i>').join("")+'</div>';
/* cada zona: [trás, tom (soft-light), frente] */
const ZFXN={kf:{cor:"#ff5a4a",cl:"#ffb3a6",au:"auraKf",m:()=>['<div class="zfxKfCeu"></div><div class="zfxKfNuv"><b></b></div><div class="zfxKfAmb"></div>','<div style="background:#ff4a3c;opacity:.3"></div>',zfxParts(18,"zfxFa",1.6,3.6,2,4)+'<div class="zfxVin" style="--c:#6b1212"></div>']},
 gi:{cor:"#eaf1ff",cl:"#ffffff",au:"auraGi",m:()=>['<div class="zfxGiPb"></div>','<div style="background:#d5e4ff;opacity:.5"></div>','<div class="zfxGiPf"></div>'+zfxParts(14,"zfxMo",7,12,4,9)+'<div class="zfxVin" style="--c:#0a1638"></div>']}};
const zfxOutra=k=>k=="kf"?"gi":"kf";
/* posição do rosto (a imagem dentro do retrato): é nela que ficam a aura, a borda, o rastro e a origem da zona */
const zfxPr=i=>{const f=rvxRet(i);return rvxRc(f&&f.querySelector(".f")||f)};
const zfxPos=i=>zfxPr(i)||{x:innerWidth/2-40,y:innerHeight/2-40,w:80,h:80,cx:innerWidth/2,cy:innerHeight/2};
function zfxModo(z,m){z.L.forEach(e=>e.className="zfxL "+m)}
/* com as duas ativas: a do Goku fica na metade da tela do time dele, a Aura fica com a outra metade.
   Times lado a lado: esquerda (E) e direita (D). Um time em cima do outro (celular em pé): cima (C) e baixo (B). */
function zfxLados(){const g=ZFX.at.gi,p=g&&zfxPos(g.i);let v=false;if(g){const o=G.u.findIndex(u=>u.s!==G.u[g.i].s&&u.alive),q=o>=0&&zfxPr(o);if(p&&q)v=Math.abs(q.cy-p.cy)>Math.abs(q.cx-p.cx)}
 const e=v?(!p||p.cy<innerHeight/2?"C":"B"):(!p||p.cx<innerWidth/2?"E":"D");return{gi:e,kf:{E:"D",D:"E",C:"B",B:"C"}[e],v}}
function zfxChoque(on){if(ZFX.ch){ZFX.ch.remove();ZFX.ch=null}if(!on)return;const W=innerWidth,H=innerHeight,Ld=zfxLados(),L=(Ld.v?Math.hypot(W,.12*H):Math.hypot(.12*W,H))+20,c=document.createElement("i");
 c.className="zfxCh"+(Ld.gi=="E"||Ld.gi=="C"?" zfxChG":"");c.style.cssText="height:"+L+"px;margin:"+(-L/2)+"px 0 0 -2px;transform:rotate("+(Ld.v?Math.atan2(W,.12*H):Math.atan2(.12*W,H))+"rad)";zfxCam("zfxF").append(c);ZFX.ch=c}
function zfxClarao(cor){const e=rvxNo("zfxCl","--c:"+cor);rvxAn(e,[{opacity:.75},{opacity:0}],{duration:450})}
/* sprite que toca uma vez; no modo leve fica um quadro só e some esmaecendo */
function zfxUma(def,x,y,w,o){const e=rvxSpr(def,x,y,w,o);if(e&&rvxLeve())rvxAn(e,[{opacity:1},{opacity:1,offset:.4},{opacity:0}],{duration:600});return e}
const zfxRaio=(x,y,alt,par)=>{const d=RVXSP.raio;return zfxUma(d,x,y,alt*d.w/d.h,{par})};
/* zfxAbre(k, dono, semAnim): semAnim = zona que já estava ativa (voltar para a partida, reconectar, girar a tela) */
function zfxAbre(k,i,sem){if(!zfxOk())return;if(ZFX.at[k])zfxTira(k);const lv=rvxLeve(),p=zfxPos(i),M=ZFXN[k].m(),C3=[zfxCam("zfxB"),zfxCam("zfxT"),zfxCam("zfxF")],z={k,i,O:p,L:C3.map((c,n)=>{const e=document.createElement("div");e.innerHTML=M[n];e.style.setProperty("--ox",p.cx+"px");e.style.setProperty("--oy",p.cy+"px");c.append(e);return e})};
 ZFX.at[k]=z;const o=ZFX.at[zfxOutra(k)];
 if(o){const L=zfxLados();z.l=L[k];o.l=L[o.k];zfxModo(o,(sem||lv?"h":"m")+o.l);zfxModo(z,(sem||lv?"h":"e")+z.l);zfxChoque(1)}
 else zfxModo(z,sem?"cheia":"abre");
 if(!sem){rvxAnel(p.cx,p.cy,ZFXN[k].cor,60,1100);zfxClarao(ZFXN[k].cl);if(k=="kf"){rvxTreme();zfxRaio(p.cx,p.cy+p.w*.45,p.w*4.2)}}
 /* raios soltos atrás dos retratos (nem no modo leve, nem com a aba escondida); um a cada 0,65 s (a prévia usava 0,43 s) */
 if(k=="kf")z.tm=setInterval(()=>{if(!zfxOk()){if(G.scr!="p")zfxLimpa();return}if(rvxLeve()||document.hidden)return;const a=z.L[0].querySelector(".zfxKfAmb");if(a)zfxRaio(zfxR(.04,.96)*innerWidth,zfxR(.38,.98)*innerHeight,innerHeight*zfxR(.3,.52),a)},650);
 z.mt=setTimeout(()=>{z.mon=1;zfxMarca()},sem?0:450);if(sem)z.mon=1}
/* tira na hora, sem animação (desfazer, opção desligada, sair, girar a tela) */
function zfxTira(k){const z=ZFX.at[k];if(!z)return;clearInterval(z.tm);clearTimeout(z.mt);z.L.forEach(e=>e.remove());delete ZFX.at[k];zfxChoque(0);const o=ZFX.at[zfxOutra(k)];if(o)zfxModo(o,"cheia");zfxMarca()}
/* zfxFecha(k): o dono foi derrotado; o campo volta em círculo para ele */
function zfxFecha(k){const z=ZFX.at[k];if(!z)return;clearInterval(z.tm);clearTimeout(z.mt);delete ZFX.at[k];zfxMarca();const o=ZFX.at[zfxOutra(k)],lv=rvxLeve(),p=zfxPos(z.i);
 z.L.forEach(e=>{e.style.setProperty("--ox",p.cx+"px");e.style.setProperty("--oy",p.cy+"px")});
 if(o){zfxChoque(0);if(lv){z.L.forEach(e=>e.remove());zfxModo(o,"cheia");return}zfxModo(z,"s"+z.l);zfxModo(o,"v"+o.l)}
 else{zfxModo(z,"fecha");if(!lv){const a=rvxNo("rvxAnel","left:"+p.cx+"px;top:"+p.cy+"px");a.style.setProperty("--c",ZFXN[k].cor);rvxAn(a,[{transform:"scale(60)",opacity:0},{opacity:1,offset:.8},{transform:"scale(.2)",opacity:1}],{duration:750,easing:"cubic-bezier(.6,0,.9,.4)"})}}
 setTimeout(()=>{z.L.forEach(e=>e.remove());if(!o)zfxClarao(ZFXN[k].cl);else if(ZFX.at[o.k]===o)zfxModo(o,"cheia")},o?520:760)}
/* marcas presas aos retratos: aura atrás do dono; com a calma prateada, borda prateada no time do dono e rastro em quem tem a ESQUIVA da Zona.
   Ficam dentro do próprio retrato (.fw), atrás do rosto e da moldura; o #b é refeito a cada jogada, então a marca é a mesma e só muda de lugar. */
function zfxQuadro(e,f){const d=e.__d;f%=d.n;e.style.backgroundPosition=(f%d.c)/(d.c-1)*100+"% "+Math.floor(f/d.c)/(d.r-1)*100+"%"}
function zfxTique(t){let n=0;for(const key in ZFX.mk){const e=ZFX.mk[key];if(!e.__d)continue;n++;if(rvxLeve()||document.hidden)continue;const f=Math.floor((t-e.__t0)*RVXFPS/1000)%e.__d.n;if(f!==e.__f){e.__f=f;zfxQuadro(e,f)}}ZFX.tq=n?requestAnimationFrame(zfxTique):0}
function zfxMarca(){try{const want=new Map();
 for(const k in ZFX.at){const z=ZFX.at[k],o=G.u[z.i];if(!z.mon||!o||!o.alive)continue;want.set("gl"+k,{i:z.i,t:"gl",k});want.set("au"+k,{i:z.i,t:"au",k});
  if(k=="gi")G.u.forEach((u,j)=>{if(u.s!==o.s||!u.alive||u.sb)return;want.set("bd"+j,{i:j,t:"bd"});if(j!==z.i&&u.st.some(y=>y.k=="ESQ"&&y.zi)){want.set("g1"+j,{i:j,t:"g1"});want.set("g2"+j,{i:j,t:"g2"})}})}
 for(const key in ZFX.mk)if(!want.has(key)){ZFX.mk[key].remove();delete ZFX.mk[key]}
 want.forEach((m,key)=>{const fw=rvxRet(m.i),im=fw&&fw.querySelector(".f");let e=ZFX.mk[key];
  if(!e){e=document.createElement("i");e.className="zfxMk "+(m.t=="au"?"zfxAuS":m.t=="bd"?"zfxBd":m.t=="gl"?"zfxAu "+m.k:"zfxGh "+m.t);
   if(m.t=="au"){const d=e.__d=RVXSP[ZFXN[m.k].au];e.__t0=performance.now();e.style.backgroundImage="url("+IMG[d.k]+")";e.style.backgroundSize=d.c*100+"% "+d.r*100+"%";zfxQuadro(e,Math.floor(d.n/2))}ZFX.mk[key]=e}
  if(!im){e.remove();return}if(e.parentNode!==fw)fw.prepend(e);
  const x=im.offsetLeft,y=im.offsetTop,w=im.offsetWidth,h=im.offsetHeight;let r;
  if(m.t=="au"){const d=e.__d,H=w*4.6,W=H*d.w/d.h;r=[x+w/2-W*d.px,y+h*1.12-H*d.py,W,H]}
  else if(m.t=="gl")r=[x-w*.3,y-h*.3,w*1.6,h*1.6];else if(m.t=="bd")r=[x-2,y-2,w+4,h+4];else r=[x,y,w,h];
  Object.assign(e.style,{left:r[0]+"px",top:r[1]+"px",width:r[2]+"px",height:r[3]+"px"});if(m.t=="g1"||m.t=="g2")e.style.setProperty("--s",rvxLadoS(m.i))});
 if(!ZFX.tq&&Object.keys(ZFX.mk).some(k=>ZFX.mk[k].__d))ZFX.tq=requestAnimationFrame(zfxTique)}catch(e){}}
const zfxQuer=k=>k=="kf"?(G.kz&&G.kzu!=null&&G.u[G.kzu]?G.kzu:null):(G.zd&&(G.zd[0]||G.zd[1])&&G.zdu!=null&&G.u[G.zdu]?G.zdu:null);
/* acerta o visual com o estado da partida, sem animação (a abertura e o fim que estão na fila ficam com a fila) */
function zfxSync(){try{const ok=zfxOk();["kf","gi"].forEach(k=>{if(ZFX.pend[k]&&Date.now()-ZFX.pend[k]<6000)return;const q=ok?zfxQuer(k):null,z=ZFX.at[k];
  if(q==null){if(z)zfxTira(k)}else if(!z||z.i!==q){if(z)zfxTira(k);zfxAbre(k,q,1)}});
 ["zfxB","zfxT","zfxF"].forEach(id=>{const c=document.getElementById(id);if(c)c.classList.toggle("zfxLv",rvxLeve())});zfxMarca()}catch(e){}}
function zfxLimpa(){["kf","gi"].forEach(k=>{const z=ZFX.at[k];if(z){clearInterval(z.tm);clearTimeout(z.mt);z.L.forEach(e=>e.remove());delete ZFX.at[k]}});ZFX.pend={};zfxChoque(0);for(const key in ZFX.mk){ZFX.mk[key].remove();delete ZFX.mk[key]}}
/* eventos da fila (PARTE A) */
function zfxEvAbre(e){ZFX.pend[e.k]=0;if(!zfxOk())return zfxSync();zfxAbre(e.k,e.i,0)}
function zfxEvFecha(e){ZFX.pend[e.k]=0;if(!ZFX.at[e.k])return;if(e.troca||!zfxOk())zfxTira(e.k);else zfxFecha(e.k)}
/* Aura Incontrolável no início do turno: além da quebra da PARTE A, um raio em quem perdeu ARMADURA ou BARREIRA */
function zfxRaioEm(i){if(!zfxOk()||!ZFX.at.kf)return;const n=Date.now();if(n-(ZFX.ru[i]||0)<500)return;ZFX.ru[i]=n;const p=zfxPr(i);if(!p)return;zfxRaio(p.cx,p.cy+p.w*.45,p.w*3.6);
 if(n-ZFX.t1>800){ZFX.t1=n;const o=zfxPr(ZFX.at.kf.i);if(o)rvxAnel(o.cx,o.cy,"#ffb3a6",60,700);rvxTreme()}}
/* ESQUIVA pela Zona: o corte prateado passa pelo aliado, virado para o lado de onde vem o golpe */
function zfxCorte(i){const p=zfxOk()&&zfxPr(i);if(!p)return;zfxUma(RVXSP.corte,p.cx,p.cy,p.w*2.4,{cls:p.cx>innerWidth/2?"zfxFlip":""})}
/* +20 da calma prateada ao lado do número de dano (vale com a opção desligada: é da PARTE A) */
function zfx20(i){const p=rvxPr(i);if(!p)return;const e=rvxNo("rvxPop zfx20","left:"+(p.cx+Math.max(34,p.w*.46))+"px;top:"+(p.y+p.h*.3)+"px","+20");setTimeout(()=>e.remove(),1500)}
Object.assign(RVXF,{zAbre:zfxEvAbre,zFecha:zfxEvFecha,
 esq:(f=>e=>{if(e.zi)e.aoFim=()=>zfxCorte(e.i);f(e)})(RVXF.esq),
 armQ:(f=>e=>{if(e.kf)zfxRaioEm(e.i);f(e)})(RVXF.armQ),barQ:(f=>e=>{if(e.kf)zfxRaioEm(e.i);f(e)})(RVXF.barQ),
 dano:(f=>e=>{f(e);if(e.z20&&e.n>0)zfx20(e.i)})(RVXF.dano)});
/* estado da zona entre dois momentos do turno: abriu (zAbre no dono) ou acabou (zFecha no dono, depois do "derrotado") */
function zfxDif(A,B,out){[["kf","kz"],["gi","gz"]].forEach(([k,q])=>{const a=A[q],b=B[q];if(a===b||a===undefined||b===undefined)return;if(a!=null)out.push({i:a,t:"zFecha",k,troca:b!=null?1:0});if(b!=null)out.push({i:b,t:"zAbre",k})})}
/* opção "Efeitos de Zona": vale na hora, só nesta tela */
function zfxLiga(v){ZFXON=!!v;try{localStorage.setItem("za_zfx",v?"1":"0")}catch(e){}document.querySelectorAll("input[data-zf]").forEach(x=>x.checked=ZFXON);if(!ZFXON)zfxLimpa();else zfxSync()}
try{if(typeof addEventListener=="function"&&typeof document!="undefined"&&document.addEventListener){
 addEventListener("resize",()=>{clearTimeout(ZFX.rz);ZFX.rz=setTimeout(()=>{if(!Object.keys(ZFX.at).length)return;["kf","gi"].forEach(k=>{if(ZFX.at[k]&&!ZFX.pend[k])zfxTira(k)});zfxSync()},150)});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)zfxSync()})}}catch(e){}

"""

# 1) CSS antes do hexágono das zonas (fim do CSS da PARTE A)
troca('/* habilidades de zona: hexágono', CSS + '/* habilidades de zona: hexágono')

# 2) JS antes da luta contra chefe (logo depois do rvxTocar da PARTE A)
troca('/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre)', JS + '/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre)')

# 3) estado da zona na foto do rvx
troca(',ki:(G.ki||[0,0]).slice(),zk:(G.zk||[0,0]).slice()}}',
      ',ki:(G.ki||[0,0]).slice(),zk:(G.zk||[0,0]).slice(),kz:G.kz&&G.kzu!=null?G.kzu:null,gz:G.zd&&(G.zd[0]||G.zd[1])&&G.zdu!=null?G.zdu:null}}')

# 4) quebra de ARMADURA/BARREIRA no início do turno com a Aura ativa ganha o raio
troca('else if(a.ar>0&&b.ar<=0)out.push({i,t:"armQ"});', 'else if(a.ar>0&&b.ar<=0)out.push({i,t:"armQ",kf:ctx.k=="inicio"&&A.kz!=null?1:0});')
troca('else if(a.br>0&&b.br<=0)out.push({i,t:"barQ"});', 'else if(a.br>0&&b.br<=0)out.push({i,t:"barQ",kf:ctx.k=="inicio"&&A.kz!=null?1:0});')

# 5) abertura e fim da zona entram na fila, depois do resto do trecho
troca('\n out.forEach(e=>{if(e.i==null){RVXQ.push(Object.assign(e,{n0:++RVXN,rem:RVXREM}));return}rvxEv(e.i,e.t,e)})}',
      '\n zfxDif(A,B,out);\n out.forEach(e=>{if(e.i==null){RVXQ.push(Object.assign(e,{n0:++RVXN,rem:RVXREM}));return}rvxEv(e.i,e.t,e)})}')

# 6) fila: o fim da zona toca mesmo com o dono derrotado; abertura/fim na fila ficam marcados como pendentes
troca('if(e.i!=null){const u=G.u[e.i];if(!u||(!u.alive&&e.t!="derrota"))return}',
      'if(e.i!=null){const u=G.u[e.i];if(!u||(!u.alive&&e.t!="derrota"&&e.t!="zFecha"))return}')
troca('const g=new Map();L.forEach(e=>{const k=e.i!=null?"u"+e.i:"s"+e.s+e.q;',
      'const g=new Map();L.forEach(e=>{if(e.t=="zAbre"||e.t=="zFecha")ZFX.pend[e.k]=Date.now();const k=e.i!=null?"u"+e.i:"s"+e.s+e.q;')

# 7) ESQUIVA pela Zona e +20 da calma prateada (só anotam)
troca('log(C[tg.c].n+" esquivou");rvxEv(tg,"esq");',
      'log(C[tg.c].n+" esquivou");rvxEv(tg,"esq",{zi:tg.st.some(y=>y.k=="ESQ"&&y.zi)?1:0});')
troca('rvxDano(tg,d,cr,sxa,br0-tg.br);return{d,k}}',
      'rvxDano(tg,d,cr,sxa,br0-tg.br,!nb&&!fx&&G.ar&&G.zd&&G.zd[1-sr.s]&&sr.s!=tg.s);return{d,k}}')
troca('function rvxDano(tg,d,cr,ab,brp){', 'function rvxDano(tg,d,cr,ab,brp,z20){')
troca('rvxEv(tg,"dano",{n:d,cr:!!cr,ab:ab||0,b:brp>0?"b":"df"})', 'rvxEv(tg,"dano",{n:d,cr:!!cr,ab:ab||0,b:brp>0?"b":"df",z20:z20?1:0})')

# 8) render acerta a zona com o estado; sair limpa tudo
troca('fxShow();try{rvxTocar()}catch(e){}', 'fxShow();try{rvxTocar()}catch(e){}try{zfxSync()}catch(e){}')
troca('function rvxLimpa(){RVXT.forEach(clearTimeout);', 'function rvxLimpa(){try{zfxLimpa()}catch(e){}RVXT.forEach(clearTimeout);')

# 9) opção "Efeitos de Zona" junto das outras opções visuais (Imagem)
troca('pf.append(pc,mk("span","","Modo desempenho (menos animações, mais FPS)"));p.append(pf);',
      'pf.append(pc,mk("span","","Modo desempenho (menos animações, mais FPS)"));p.append(pf);\n'
      ' const zf=mk("label","sndsk"),zc=mk("input");zc.type="checkbox";zc.checked=ZFXON;zc.dataset.zf=1;zc.onchange=()=>zfxLiga(zc.checked);zf.append(zc,mk("span","","Efeitos de Zona"));\n'
      ' p.append(zf,mk("p","cfgnote","Mostra a mudança do campo quando uma habilidade de Zona está ativa."));')

# 10) (conserto da PARTE A) o começo do turno redesenha a tela dentro do begin(), antes de o trecho "inicio" ser comparado:
#     os efeitos do início do turno (dano contínuo, Energia, quebra pela Aura) ficavam esperando a próxima jogada. Agora tocam logo depois.
troca('rvxPasso({k:"inicio"});begin();rvxPasso(null)}',
      'rvxPasso({k:"inicio"});begin();rvxPasso(null);if(!G.sim&&!RVXREM&&RVXQ.length)setTimeout(()=>{try{rvxTocar()}catch(e){}},0)}')

open(dst, "w", encoding="utf8").write(s)
print("ok", len(s.encode("utf8")), "bytes")
