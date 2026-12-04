# COMANDO do dono (03/12/2026): aviso de chefe com a arte e os tempos da prévia dele (aviso_boss_battle.html) e o som
# "bossalerta" (sinal_boss_battle_torre_anima.mp3, 4,8 s) tocando junto. Só em luta de chefe (Boss rush e andares 5,
# 10 e 15 da Torre). Volume = 80% do volume de efeitos; efeitos em 0 = sem som; tocar na tela pula e corta o som
# com 150 ms de fade. Não mexe em regra de jogo.
import sys, base64
f, mp3 = sys.argv[1], sys.argv[2]
s = open(f, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:90]
    s = s.replace(a, b)
som = "data:audio/mpeg;base64," + base64.b64encode(open(mp3, 'rb').read()).decode()

# 1) som cadastrado junto dos outros (AU, mp3 em data:, decodificado pelo sload no começo)
rep('const SSRC=()=>Object.assign({ban:AU.ban,cd10:AU.cd10,achou:AU.achou,ergase:AU.ergase,',
    '/* aviso de chefe: sirene + pancada grave aos 2,3 s (som original do dono) */\n'
    'AU.bossalerta="' + som + '";\n'
    'const SSRC=()=>Object.assign({ban:AU.ban,cd10:AU.cd10,achou:AU.achou,ergase:AU.ergase,bossalerta:AU.bossalerta,')

# 2) aviso + som
old_i = s.find('/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre): PERIGO!!!! piscando a tela toda, depois BOSS BATTLE */\nfunction vsPerigo(k){')
old_j = s.find('\nfunction lgFill(){', old_i)
assert old_i > 0 and old_j > old_i
novo = r'''/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre): o aviso entre o seu time e o do chefe */
function vsPerigo(k){const P=G.pve;if(!IN||!P||!(P.modo==="boss"||P.chefe))return k();bossAviso(()=>{if(IN)k()})}
/* aviso de chefe (arte e tempos do dono): PERIGO!!! pisca 4 vezes, BOSS BATTLE aos 2,3 s, some aos 4,7 s.
   Tocar na tela pula. O som "bossalerta" começa no mesmo instante; pular corta o som com 150 ms de fade. */
function bossAviso(aoFim){let el=document.getElementById("bba");
 if(!el){el=document.createElement("div");el.id="bba";el.hidden=true;el.setAttribute("role","alert");el.setAttribute("aria-live","assertive");
  el.innerHTML="<div class='fundo'></div><div class='pisca'></div><div class='vig'></div><div class='fx c'></div><div class='fx b'></div>"
   +"<div class='cena'><div class='perigo'>PERIGO!!!</div><div class='boss'><b>BOSS</b><small></small><b>BATTLE</b></div></div><div class='clarao'></div>";
  document.body.append(el)}
 let fim=false;const T=[],quando=(ms,f)=>T.push(setTimeout(f,ms));
 const reduz=(()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches}catch(e){return false}})();
 const som=bossSom();
 const encerra=pulou=>{if(fim)return;fim=true;T.forEach(clearTimeout);if(pulou&&som)som.para();el.classList.add("p3");
  setTimeout(()=>{el.hidden=true;el.className="";el.onclick=null;if(aoFim)aoFim()},reduz?0:450)};
 el.className="";el.hidden=false;void el.offsetWidth;el.onclick=()=>encerra(true);el.classList.add("p1");
 quando(reduz?1200:2300,()=>{el.classList.remove("p1");el.classList.add("p2")});
 quando(reduz?3200:4700,()=>encerra(false))}
/* o som do aviso: 80% do volume de efeitos (o BUS já segue o controle de efeitos). Efeitos em 0, sem áudio no
   navegador ou áudio bloqueado: não toca e não dá erro. Se o som ainda não foi decodificado, entra assim que
   ficar pronto, no ponto certo, para a pancada continuar caindo no BOSS BATTLE. */
function bossSom(){try{if(vol("e")<=0)return null;const c=acx();if(!c||c.state!=="running")return null;
 const t0=c.currentTime,H={s:null,g:null,fim:0,para(){}};
 const toca=bf=>{if(H.fim||!bf||bf===1)return;const off=Math.max(0,c.currentTime-t0);if(off>=bf.duration-.05)return;
  const s=c.createBufferSource(),g=c.createGain();s.buffer=bf;g.gain.setValueAtTime(.8,c.currentTime);s.connect(g);g.connect(BUS);
  s.onended=()=>{H.fim=1};s.start(c.currentTime,off);H.s=s;H.g=g};
 H.para=()=>{if(H.fim)return;H.fim=1;try{if(H.s){const n=c.currentTime;H.g.gain.cancelScheduledValues(n);H.g.gain.setValueAtTime(H.g.gain.value,n);
  H.g.gain.linearRampToValueAtTime(0,n+.15);H.s.stop(n+.16)}}catch(e){}};
 const bf=SBUF.bossalerta;if(bf&&bf!==1)toca(bf);else decAud(AU.bossalerta).then(b=>{SBUF.bossalerta=b;toca(b)},()=>{});
 return H}catch(e){return null}}
/* deixa o som decodificado antes da luta (chamado na tela de apresentação da luta de chefe) */
function bossPre(){try{if(!acx())return;const b=SBUF.bossalerta;if(b&&b!==0)return;SBUF.bossalerta=1;
 decAud(AU.bossalerta).then(x=>{SBUF.bossalerta=x},()=>{SBUF.bossalerta=0})}catch(e){}}'''
s = s[:old_i] + novo + s[old_j:]

# 3) carrega o som na tela de apresentação da luta de chefe
rep(' const md=pvMods(L);if(md)b.append',
    ' if(L.modo==="boss"||L.chefe)bossPre();\n const md=pvMods(L);if(md)b.append')

# 4) CSS da prévia do dono (com #bba na frente de tudo e acima da apresentação #vsi, que fica em 90)
ci = s.find('#vsi .vdg{'); cj = s.find('@media (prefers-reduced-motion:reduce){#vsi .vdg', ci); cj = s.find('\n', cj) + 1
assert ci > 0 and cj > ci
css = r'''#bba{position:fixed;inset:0;z-index:95;overflow:hidden;display:grid;place-items:center;cursor:pointer;
  --verm:#e0142a;--vermesc:#6b0612;--ouro:#f4dc9b;--ouro2:#d9ab4d;--roxo:#2a1832}
#bba[hidden]{display:none}
#bba .pisca{position:absolute;inset:0;background:radial-gradient(ellipse at center,#ff2a3f 0%,#c2091f 45%,#4a0410 100%);opacity:0}
#bba.p1 .pisca{animation:bbpisca .5s ease-in-out 4}
@keyframes bbpisca{0%{opacity:.08}18%{opacity:.92}100%{opacity:.08}}
#bba .fundo{position:absolute;inset:0;background:#0c0610;opacity:0;transition:opacity .25s}
#bba.p1 .fundo,#bba.p2 .fundo{opacity:.55}
#bba .vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 45%,#000d 100%);pointer-events:none}
#bba .fx{position:absolute;left:-10%;width:120%;height:clamp(34px,7vh,64px);opacity:0;
  background:repeating-linear-gradient(-45deg,#14080a 0 22px,var(--verm) 22px 44px);border-block:3px solid var(--ouro2);box-shadow:0 0 24px #000c}
#bba .fx.c{top:9%}#bba .fx.b{bottom:9%}
#bba.p1 .fx{opacity:1;animation:bbfx .9s linear infinite}
#bba.p1 .fx.b{animation-direction:reverse}
@keyframes bbfx{to{background-position:88px 0}}
#bba.p2 .fx{opacity:.35;transition:opacity .4s}
#bba .cena{position:relative;display:grid;place-items:center;text-align:center;width:100%;padding:0 4vw}
#bba .cena>*{grid-area:1/1}
#bba .perigo{font:900 min(14vw,36vh)/.9 Georgia,'Times New Roman',serif;letter-spacing:.03em;color:#fff3dc;
  -webkit-text-stroke:clamp(4px,.7vw,10px) #3a0208;paint-order:stroke fill;
  text-shadow:0 0 .12em #ff2a3f,0 0 .35em #ff2a3f,0 .05em 0 #7a0a18,0 .1em .18em #000;opacity:0;white-space:nowrap}
#bba.p1 .perigo{animation:bbperigo .22s cubic-bezier(.2,1.6,.4,1) forwards,bbtrem .09s linear .22s 20}
@keyframes bbperigo{from{opacity:0;transform:scale(2.6)}to{opacity:1;transform:scale(1)}}
@keyframes bbtrem{0%{translate:0 0}25%{translate:-.012em .01em}50%{translate:.012em -.01em}75%{translate:-.01em -.012em}100%{translate:0 0}}
#bba.p2 .perigo{opacity:0}
#bba .boss{display:grid;gap:.08em;justify-items:center;opacity:0}
#bba .boss b{display:block;font:900 min(20vw,30vh)/.92 Georgia,'Times New Roman',serif;letter-spacing:.06em;white-space:nowrap;
  color:var(--ouro);background:linear-gradient(180deg,#fff6d6 0%,#f4dc9b 34%,#d9ab4d 62%,#8a5d17 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  filter:drop-shadow(0 .03em 0 #2a1608) drop-shadow(0 0 .02em #2a1608) drop-shadow(0 .1em .14em #000d) drop-shadow(0 0 .3em #ff2a3f88)}
#bba .boss small{display:block;width:min(70%,900px);height:clamp(3px,.5vw,6px);border-radius:4px;background:linear-gradient(90deg,transparent,#ff2a3f 20%,#fff3dc 50%,#ff2a3f 80%,transparent);box-shadow:0 0 18px #ff2a3f}
#bba.p2 .boss{opacity:1}
#bba.p2 .boss b:nth-child(1){animation:bbbate1 .45s cubic-bezier(.15,1.4,.4,1) both}
#bba.p2 .boss small{animation:bblinha .5s .25s ease-out both}
#bba.p2 .boss b:nth-child(3){animation:bbbate2 .45s .18s cubic-bezier(.15,1.4,.4,1) both}
@keyframes bbbate1{from{opacity:0;transform:translateX(-60vw) scale(1.3)}to{opacity:1;transform:none}}
@keyframes bbbate2{from{opacity:0;transform:translateX(60vw) scale(1.3)}to{opacity:1;transform:none}}
@keyframes bblinha{from{transform:scaleX(0);opacity:0}to{transform:scaleX(1);opacity:1}}
#bba .clarao{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
#bba.p2 .clarao{animation:bbclarao .35s ease-out}
@keyframes bbclarao{0%{opacity:.75}100%{opacity:0}}
#bba.p3{animation:bbsai .45s ease-in forwards}
@keyframes bbsai{to{opacity:0;transform:scale(1.06)}}
@media(prefers-reduced-motion:reduce){
  #bba.p1 .pisca{animation:none;opacity:.55}
  #bba.p1 .perigo,#bba.p2 .boss b,#bba.p2 .boss small{animation:none;opacity:1}
  #bba .fx{animation:none!important}#bba.p2 .clarao{animation:none;opacity:0}
}
'''
s = s[:ci] + css + s[cj:]
open(f, 'w', encoding='utf-8').write(s); print('ok', len(s.encode()))
