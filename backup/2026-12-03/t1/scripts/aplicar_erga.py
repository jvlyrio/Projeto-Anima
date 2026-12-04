#!/usr/bin/env python3
"""v692 -> v693: PARTE C, "Erga-se" (passiva Monarca das Sombras do Jin Woo).

Só visual. Toca junto com o som "Erga-se!" (sbSom), quando um inimigo derrotado se levanta como SOMBRA.
Desenha na camada de efeitos da PARTE A (#rvxCam, acima das Zonas e abaixo de balão, janelas, aviso de
chefe e telas de fim), com o tocador de sprite rvxSpr e o balão de fala do jogo. Prefixo erg.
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


CSS = r"""/* ===== Erga-se (PARTE C): a sombra sobe do portal embaixo do derrotado e voa até o Monarca. Na camada de efeitos (#rvxCam). ===== */
#rvxCam .ergEsc{inset:0;background:radial-gradient(120% 100% at 50% 50%,#0a061acc,#04020ef0)}
#rvxCam .ergSobe{overflow:hidden}
.ergSombra{position:absolute;left:0;bottom:0;border-radius:10px;overflow:hidden;background:#0b0820;box-shadow:0 0 18px 4px #7a5cff}
.ergSombra>img{width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.28) saturate(2.4) hue-rotate(215deg) contrast(1.3)}
.ergSombra:after{content:"";position:absolute;inset:0;background:linear-gradient(#5a3cff55,#0b082000 45%,#0b0820cc);border-radius:10px;box-shadow:inset 0 0 0 2px #a48bff}
#rvxCam .ergFumo{width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:radial-gradient(circle,#2a1a5acc,#0b082000 70%)}
#rvxCam .ergAnel{width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:3px solid #a48bff;box-shadow:0 0 18px 4px #7a5cff,inset 0 0 14px #7a5cff}
#rvxCam .ergAura{border-radius:14px;box-shadow:0 0 0 2px #a48bff,0 0 26px 8px #7a5cff}
"""

JS = r"""/* ===== Erga-se (PARTE C): passiva Monarca das Sombras =====
   ergaSe(monarca, derrotado, sombra): 2,3 s, começa junto com o som "Erga-se!". Só a aba da sombra (.sbt no cartão do
   Monarca) espera a chegada; a sombra já pode ser usada. Partida acabando ou tela mudando: cancela, limpa e a aba aparece. */
const ERG={t:[],n:[],esc:new Set(),gid:null};
const ergR=(a,b)=>a+Math.random()*(b-a);
function ergNo(cls,css,html){const e=rvxNo(cls,css,html);ERG.n.push(e);return e}
function ergAn(e,kf,o,fica){return rvxAn(e,kf,Object.assign({easing:"ease-out"},o),fica)}
function ergVale(){return G.scr=="p"&&G.win==null&&G.gid===ERG.gid&&document.body.classList.contains("bt")}
/* a aba da sombra fica escondida até a sombra chegar (o cartão é refeito a cada jogada) */
function ergMarca(){ERG.esc.forEach(j=>{const sh=G.u[j],jin=sh&&G.u.find(x=>x.s==sh.s&&x.c=="jw"&&!x.sb),c=jin&&rvxCard(G.u.indexOf(jin)),t=c&&c.querySelector(".sbt");if(t)t.style.visibility="hidden"})}
function ergAba(j){if(!ERG.esc.delete(j))return;const sh=G.u[j],jin=sh&&G.u.find(x=>x.s==sh.s&&x.c=="jw"&&!x.sb),c=jin&&rvxCard(G.u.indexOf(jin)),t=c&&c.querySelector(".sbt");
 if(t){t.style.visibility="";try{t.animate([{transform:"scale(.4)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:300,easing:"cubic-bezier(.3,1.7,.5,1)"})}catch(e){}}}
function ergLimpa(){ERG.t.forEach(clearTimeout);ERG.t=[];ERG.n.forEach(e=>{try{e.remove()}catch(x){}});ERG.n=[];const L=[...ERG.esc];ERG.esc.clear();
 L.forEach(j=>{const sh=G.u[j],jin=sh&&G.u.find(x=>x.s==sh.s&&x.c=="jw"&&!x.sb),c=jin&&rvxCard(G.u.indexOf(jin)),t=c&&c.querySelector(".sbt");if(t)t.style.visibility=""})}
/* cópia escurecida do rosto do derrotado, dentro de uma janela que termina na linha do portal */
function ergSombra(D,py,src){const base=py==null?D.y+D.h:py-D.h*.12,j=ergNo("ergSobe","left:"+(D.x-12)+"px;top:"+(base-D.h-30)+"px;width:"+(D.w+24)+"px;height:"+(D.h+30)+"px"),d=document.createElement("div");
 d.className="ergSombra";d.style.cssText="left:12px;width:"+D.w+"px;height:"+D.h+"px";const im=document.createElement("img");im.src=src;im.alt="";d.append(im);j.append(d);return{j,d}}
function ergaSe(mi,di,si){const M=zfxPr(mi),D=zfxPr(di);ERG.ult={M,D};const _=0,f=rvxRet(di),im=f&&f.querySelector(".f");if(!M||!D||!im)return ergAba(si);
 const src=im.src,t=(fn,ms)=>ERG.t.push(setTimeout(()=>{if(!ergVale())return ergLimpa();fn()},ms)),chega=()=>ergAba(si);
 try{balaoFala(mi,"Erga-se.",{tipo:"fala",dur:rvxLeve()?1200:1500})}catch(e){}
 if(rvxLeve()){const s=ergSombra(D,null,src);ergAn(s.j,[{transform:"translate(0,0)",opacity:0},{opacity:1,offset:.25},{transform:"translate("+(M.cx-D.cx)+"px,"+(M.cy-D.cy)+"px) scale(.5)",opacity:0}],{duration:700});t(chega,650);return}
 /* 1. a cena escurece e o Monarca acende */
 ergAn(ergNo("ergEsc"),[{opacity:0},{opacity:.72,offset:.12},{opacity:.72,offset:.8},{opacity:0}],{duration:2300});
 ergAn(ergNo("ergAura","left:"+(M.x-3)+"px;top:"+(M.y-3)+"px;width:"+(M.w+6)+"px;height:"+(M.h+6)+"px"),[{opacity:0},{opacity:1,offset:.1},{opacity:.6,offset:.5},{opacity:1,offset:.85},{opacity:0}],{duration:2300});
 /* 2. o portal abre no chão, embaixo do derrotado */
 const py=D.y+D.h*.98,pw=D.w*2.5,por=rvxSpr(RVXSP.portal,D.cx,py,pw,{loop:1});if(por){ERG.n.push(por);ergAn(por,[{transform:"scale(0)",opacity:0},{transform:"scale(1.12)",opacity:1,offset:.14},{transform:"scale(1)",offset:.2},{transform:"scale(1)",opacity:1,offset:.78},{transform:"scale(0)",opacity:0}],{duration:1750,delay:150,easing:"ease-in-out"})}
 /* 3. a sombra sobe pelo portal, com a aura escura e fumaça */
 t(()=>{const ah=D.w*3.2,dA=RVXSP.auraSombra,au=rvxSpr(dA,D.cx,py,ah*dA.w/dA.h,{loop:1});if(au){ERG.n.push(au);ergAn(au,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.75},{opacity:0}],{duration:1050})}
  const s=ergSombra(D,py,src);ergAn(s.d,[{transform:"translateY(105%)"},{transform:"translateY(-4%)",offset:.8},{transform:"translateY(0)"}],{duration:650,easing:"cubic-bezier(.2,.7,.3,1)"},1);
  for(let k=0;k<10;k++)ergAn(ergNo("ergFumo","left:"+(D.cx+ergR(-.6,.6)*D.w)+"px;top:"+(py+ergR(-6,6))+"px"),[{transform:"translateY(0) scale(.6)",opacity:0},{opacity:.9,offset:.25},{transform:"translateY("+-ergR(50,110)+"px) scale("+ergR(1.6,2.6)+")",opacity:0}],{duration:ergR(700,1100),delay:k*60});
  /* 4. a sombra voa em arco até o Monarca, deixando rastro */
  t(()=>{const dx=M.cx-D.cx,dy=M.cy-D.cy,my=Math.min(0,dy)-70;s.j.style.overflow="visible";
   const kf=[{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx*.5+"px,"+(dy*.5+my)+"px) scale(.75)",opacity:1,offset:.5},{transform:"translate("+dx+"px,"+dy+"px) scale(.45)",opacity:.9,offset:.92},{transform:"translate("+dx+"px,"+dy+"px) scale(.2)",opacity:0}];
   for(let k=1;k<=3;k++){const c=s.j.cloneNode(true);c.style.opacity=.4-k*.1;rvxCam().append(c);ERG.n.push(c);c.firstChild.style.transform="none";ergAn(c,kf.map(f=>Object.assign({},f,{opacity:(f.opacity||0)*(.45-k*.1)})),{duration:560,delay:k*55,easing:"ease-in"})}
   ergAn(s.j,kf,{duration:560,easing:"ease-in"})},800);
  /* 5. chega: anel roxo no Monarca e a aba da sombra aparece */
  t(()=>{ergAn(ergNo("ergAnel","left:"+M.cx+"px;top:"+M.cy+"px"),[{transform:"scale(.3)",opacity:1},{transform:"scale(4.2)",opacity:0}],{duration:550});chega()},1340)},480)}
/* chamado junto com o som "Erga-se!": a sombra mais nova, o Monarca do lado dela e o derrotado que ela copia */
function ergDispara(){if(G.sim||G.scr!="p"||G.win!=null)return;let si=-1;G.u.forEach((x,j)=>{if(x.sb&&x.alive)si=j});if(si<0)return;const sh=G.u[si];
 const mi=G.u.findIndex(x=>x.s==sh.s&&x.c=="jw"&&!x.sb);let di=-1;G.u.forEach((x,j)=>{if(x.s!=sh.s&&x.c==sh.c&&!x.alive&&!x.sb)di=j});if(mi<0||di<0)return;
 ergLimpa();ERG.gid=G.gid;ERG.esc.add(si);ergMarca();ergaSe(mi,di,si)}

"""

# 1) CSS e JS
troca('/* habilidades de zona: hexágono', CSS + '/* habilidades de zona: hexágono')
troca('/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre)', JS + '/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre)')

# 2) junto com o som "Erga-se!"
troca('if(n>G.sbSeen[k]){G.sbSeen[k]=n;sfx("ergase")}', 'if(n>G.sbSeen[k]){G.sbSeen[k]=n;sfx("ergase");try{ergDispara()}catch(e){}}')

# 3) o cartão é refeito a cada jogada: a aba continua escondida até a sombra chegar; sair limpa
troca('fxShow();try{rvxTocar()}catch(e){}try{zfxSync()}catch(e){}', 'fxShow();try{rvxTocar()}catch(e){}try{zfxSync()}catch(e){}try{if(ERG.esc.size||ERG.n.length){if(ergVale())ergMarca();else ergLimpa()}}catch(e){}')
troca('function rvxLimpa(){try{zfxLimpa()}catch(e){}', 'function rvxLimpa(){try{zfxLimpa()}catch(e){}try{ergLimpa()}catch(e){}')

open(dst, "w", encoding="utf8").write(s)
print("ok", len(s.encode("utf8")), "bytes")
