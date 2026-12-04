"""ETAPA 3: arquivo de imagem que falha ao carregar (rede ruim, publicação ainda chegando) não deixa buraco:
o jogo tenta de novo 3 vezes (1,5 s, 4 s e 9 s) e mostra um aviso curto na primeira falha.
Uso: python3 a04_midia.py entrada saida"""
import sys
s=open(sys.argv[1],encoding='utf8').read()
a='<body><main><h1>Projeto Ânima</h1>'
assert s.count(a)==1
js=r'''<script>/* imagem que não carregou: tenta de novo e avisa (revisão 04/12) */
(function(){var N=new WeakMap(),T=0,ESP=[1500,4000,9000];
function aviso(){var n=Date.now();if(n-T<30000)return;T=n;try{var d=document.getElementById("midErr");if(!d){d=document.createElement("div");d.id="midErr";d.setAttribute("role","status");d.style.cssText="position:fixed;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99999;background:#2a1d33;color:#f3e9e4;border:1px solid #bc4267;border-radius:8px;padding:8px 14px;font:600 13px/1.3 system-ui,sans-serif;box-shadow:0 4px 14px #0008;pointer-events:none;max-width:calc(100vw - 24px);text-align:center";document.body.appendChild(d)}d.textContent="Algumas imagens não carregaram. Tentando de novo…";clearTimeout(d._t);d._t=setTimeout(function(){try{d.remove()}catch(e){}},4000)}catch(e){}}
addEventListener("error",function(e){var el=e.target;if(!el||el.tagName!=="IMG")return;var src=el.getAttribute("src")||"";if(!/(^|\/)(media\/|_blob\/)/.test(src))return;var n=N.get(el)||0;if(n>=ESP.length)return;N.set(el,n+1);if(n===0)aviso();
 setTimeout(function(){if(!el.isConnected||el.getAttribute("src")!==src)return;var b=src.replace(/[?&]r=\d+$/,"");el.setAttribute("src",b+(b.indexOf("?")<0?"?":"&")+"r="+(n+1))},ESP[n])},true)})();</script>'''
s=s.replace(a,'<body>'+js+'<main><h1>Projeto Ânima</h1>')
open(sys.argv[2],'w',encoding='utf8').write(s);print('ok')
