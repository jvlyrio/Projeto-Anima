# Maestria nos Desafios (03/12/2026): o servidor (pve_resultado + pve.mx_da) dá metade da Maestria da ranqueada
# em toda luta conferida; aqui o jogo mostra o ganho, atualiza a cópia local e explica nas telas.
import sys
f=sys.argv[1];s=open(f,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]
    s=s.replace(a,b)
# 1. resposta do servidor atualiza a Maestria e a EXP guardadas no aparelho
rep('if(PVE.fim&&PVE.fim.id===id){PVE.fim.r=r;PVE.fim.st=r?"ok":"erro"}',
    'try{if(r&&r.pve&&r.pve.prog)prgAplica(r.pve.prog)}catch(e){}if(PVE.fim&&PVE.fim.id===id){PVE.fim.r=r;PVE.fim.st=r?"ok":"erro"}')
# 2. texto do ganho (resumo do fim da luta e janela de resultado)
rep('function pvResumo(p,curto){',
    'const PVMX={vit:45,der:28,mvp:18,svp:13};/* só para os textos: quem decide é o servidor */\nfunction pvMxTxt(p){const g=p&&p.mxg;if(!g||typeof g!="object")return "";const L=Object.keys(g).filter(k=>C[k]&&g[k]>0);if(!L.length)return "";return L.map(k=>shn(k)+" +"+fnum(g[k])).join(", ")}\nfunction pvResumo(p,curto){')
rep(' if(p.recorde&&p.recorde.novo)L.push("Novo recorde!");',
    ' if(pvMxTxt(p))L.push("Maestria: "+pvMxTxt(p)+".");\n if(p.recorde&&p.recorde.novo)L.push("Novo recorde!");')
rep(' if(x.teto_dia)li.push("EXP dos Desafios hoje: "',
    ' if(pvMxTxt(p))li.push("<b>Maestria</b>: "+escH(pvMxTxt(p)));\n if(x.teto_dia)li.push("EXP dos Desafios hoje: "')
# 3. Recompensas de cada modo
rep('+"<h3>Recompensas</h3><p class=\'dsfpr\'>"+pr+"</p></div></div>";',
    '+"<h3>Recompensas</h3><p class=\'dsfpr\'>"+pr+"<br>Maestria em toda luta: "+PVMX.vit+" na vitória, "+PVMX.der+" na derrota, +"+PVMX.mvp+" para o MVP e +"+PVMX.svp+" para o SVP</p></div></div>";')
# 4. ajuda da Maestria
rep('"<p>Só a <b>fila ranqueada</b> dá Maestria. Treino, sala particular e tutorial não contam.</p>"',
    '"<p>Esses são os pontos da <b>fila ranqueada</b>. As lutas dos <b>Desafios</b> dão metade: 45 na vitória, 28 na derrota, +18 para o MVP e +13 para o SVP (esses não contam como destaque para o nível 10). Treino, partida comum contra o bot, sala particular e tutorial não contam.</p>"')
open(f,'w',encoding='utf-8').write(s)
print('ok',len(s.encode()))
