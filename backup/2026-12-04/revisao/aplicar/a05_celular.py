"""ETAPA 4 (celular). Uso: python3 a05_celular.py entrada saida
1) Efeitos completos por padrão no celular e no pc (decisão do dono, 04/12): o modo leve não liga mais sozinho
   (nem por ser celular, nem pela medida de quadros). Só o jogador liga, em Configurações > Imagem ou no painel do
   botão Som, que também abre dentro da partida (Modo desempenho e Efeitos de Zona).
2) Som e vídeo param quando o jogo vai para segundo plano e voltam quando ele volta.
3) Toque: sem puxar para recarregar nem rolagem elástica da página, sem zoom de toque duplo (pinça continua),
   sem menu do sistema ao segurar imagem, sem seleção de texto ao segurar na partida; setas do menu com área
   de toque maior; topo do menu cabe em 320 px."""
import sys
s=open(sys.argv[1],encoding='utf8').read()
def troca(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
import re as _re
_i=s.find('window.LITE=!!(window.matchMedia');_j=s.find('},1800);',_i)
assert _i>0 and _j>_i and s.count('window.LITE=!!(window.matchMedia')==1
s=s[:_i]+('/* decisão do dono (04/12): efeitos completos por padrão no celular e no pc. Só o jogador liga o modo leve,\n'
 '   na opção "Modo desempenho" (Configurações > Imagem ou no botão Som, dentro ou fora da partida).\n'
 '   A escolha fica em za_fx ("leve" ou "completo"); o za_perf antigo era gravado sozinho pela medida automática e não vale mais. */\n'
 'window.LITE=false;try{window.LITE=localStorage.getItem("za_fx")==="leve"}catch(e){}if(LITE&&document.body)document.body.classList.add("lite");\n'
 '/* liga ou desliga o modo leve (opção do jogador) */\n'
 'function fxLeve(v){window.LITE=!!v;document.body.classList.toggle("lite",!!v);try{localStorage.setItem("za_fx",v?"leve":"completo")}catch(e){}\n'
 ' document.querySelectorAll("input[data-pf]").forEach(x=>x.checked=!!v);try{zfxSync()}catch(e){}}')+s[_j+8:]
# segundo plano + CSS de toque
css='''<style id="revcel">/* revisão 04/12, celular */
html,body{overscroll-behavior:none}
html{touch-action:manipulation}
img{-webkit-touch-callout:none}
body.bt #dr{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
@media (pointer:coarse){#dr .mmar::before{content:"";position:absolute;left:0;right:0;top:-9px;bottom:-9px}}
@media (max-width:340px){#zhud{transform:scale(.93);transform-origin:top right}}
</style>'''
js='''<script>/* revisão 04/12: som e vídeo param em segundo plano e voltam junto com o jogo */
(function(){var L=[];document.addEventListener("visibilitychange",function(){try{if(document.hidden){L=[];document.querySelectorAll("video").forEach(function(v){if(!v.paused&&!v.ended){L.push(v);v.pause()}});
 if(typeof VOX!="undefined")VOX.forEach(function(a){if(!a.paused&&!a.ended)L.push(a)});L.forEach(function(a){try{a.pause()}catch(e){}})}
 else{var R=L;L=[];R.forEach(function(a){try{if(a.isConnected===false&&a.tagName=="VIDEO")return;var p=a.play();if(p&&p.catch)p.catch(function(){})}catch(e){}})}}catch(e){}})})();</script>'''
troca('<body><script>/* imagem que não carregou','<body>'+css+js+'<script>/* imagem que não carregou')
troca('pc.onchange=()=>{window.LITE=pc.checked;document.body.classList.toggle("lite",pc.checked);try{localStorage.setItem("za_perf",pc.checked?"1":"0")}catch(e){}document.querySelectorAll("input[data-pf]").forEach(x=>x.checked=pc.checked)};',
      'pc.onchange=()=>fxLeve(pc.checked);')
troca(''' sndRows(p);
 {const m=mk("button","sndt sndmais","⚙ Mais configurações");''',''' sndRows(p);
 /* efeitos: dá para tirar daqui também, no meio da partida */
 p.append(mk("b","sndfx","Efeitos visuais"));
 {const l=mk("label","sndsk"),c=mk("input");c.type="checkbox";c.checked=!!window.LITE;c.dataset.pf=1;c.onchange=()=>fxLeve(c.checked);l.append(c,mk("span","","Modo desempenho (menos animações, mais FPS)"));p.append(l)}
 {const l=mk("label","sndsk"),c=mk("input");c.type="checkbox";c.checked=(()=>{try{return localStorage.getItem("za_zfx")!=="0"}catch(e){return true}})();c.dataset.zf=1;c.onchange=()=>zfxLiga(c.checked);l.append(c,mk("span","","Efeitos de Zona"));p.append(l)}
 /* ao abrir o painel, as opções mostram o estado atual */
 b.addEventListener("click",()=>{try{p.querySelector("input[data-pf]").checked=!!window.LITE;p.querySelector("input[data-zf]").checked=ZFXON}catch(e){}});
 {const m=mk("button","sndt sndmais","⚙ Mais configurações");''')
open(sys.argv[2],'w',encoding='utf8').write(s);print('ok')
