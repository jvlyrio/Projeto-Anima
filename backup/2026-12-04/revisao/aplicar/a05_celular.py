"""ETAPA 4 (celular). Uso: python3 a05_celular.py entrada saida
1) Modo leve: deixa de ligar sozinho em todo celular (toque ou tela até 820 px). Liga sozinho só quando o aparelho
   mostra que não aguenta: a medida de quadros na abertura (que já existia no pc) e uma segunda medida quando uma
   Zona abre na partida. Quem escolheu na opção "Modo desempenho" manda (za_perf), como antes.
2) Som e vídeo param quando o jogo vai para segundo plano e voltam quando ele volta.
3) Toque: sem puxar para recarregar nem rolagem elástica da página, sem zoom de toque duplo (pinça continua),
   sem menu do sistema ao segurar imagem, sem seleção de texto ao segurar na partida; setas do menu com área
   de toque maior; topo do menu cabe em 320 px."""
import sys
s=open(sys.argv[1],encoding='utf8').read()
def troca(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
troca('window.LITE=!!(window.matchMedia&&(matchMedia("(pointer:coarse)").matches||matchMedia("(max-width:820px)").matches));',
      '/* revisão 04/12: o modo leve não liga mais só por ser celular; liga se o aparelho medir lento (abaixo) */window.LITE=false;')
# segunda medida: quando uma Zona abre em modo normal, sem escolha do jogador
troca('function zfxAbre(k,i,sem){if(!zfxOk())return;',
      '''/* medida de quadros com uma Zona aberta: aparelho que não aguenta passa para o modo leve sozinho
   (só se o jogador nunca escolheu na opção "Modo desempenho") */
function liteProva(){if(window.LITE||window.__lpz||document.hidden)return;let pf=null;try{pf=localStorage.getItem("za_perf")}catch(e){}if(pf!=null)return;window.__lpz=1;
 let n=0,lento=0;const t0=performance.now();let l=t0;const f=t=>{n++;if(t-l>50)lento++;l=t;if(document.hidden)return;if(t-t0<2500)requestAnimationFrame(f);else{const fps=n/((t-t0)/1000);
  if(fps<35||lento>15){window.LITE=true;window.LITESLOW=1;document.body.classList.add("lite");try{localStorage.setItem("za_perf","1")}catch(e){}try{zfxSync()}catch(e){}}}};
 setTimeout(()=>requestAnimationFrame(f),900)}
function zfxAbre(k,i,sem){if(!zfxOk())return;try{liteProva()}catch(e){}''')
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
open(sys.argv[2],'w',encoding='utf8').write(s);print('ok')
