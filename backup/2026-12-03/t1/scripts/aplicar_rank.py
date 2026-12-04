# Rankings dos Desafios (03/12/2026, pedido do dono): botão Ranking em cada Desafio com os 100 primeiros que completaram
# no período (ordem de chegada, vinda do servidor em pve_rank). Os 15 bots são os 15 mais fortes da população da
# ranqueada (o servidor manda só o número 0..14; o nome sai daqui). Mestre do Mutador para quem vence. Textos de
# "Como funciona" da Torre (15 andares) e do Boss rush (cura e melhorias) atualizados.
import sys
f = sys.argv[1]; s = open(f, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:90]
    s = s.replace(a, b)

# ---------- tela do ranking ----------
rep('async function pvRanking(){',
    'const PVRKD={torre:["Quem zerou os 15 andares","nesta temporada"],sobre:["Quem venceu 25 bots numa corrida","nesta temporada"],\n'
    ' boss:["Quem zerou os 5 chefes","nesta temporada"],mut:["Quem venceu o mutador","nesta semana"],dia:["Quem cumpriu a meta","hoje"],\n'
    ' sorteio:["Quem venceu no Sorteio total","hoje"],espelho:["Quem venceu no Espelho","hoje"],pm:["Quem completou todos os Desafios por personagem","neste mês"]};\n'
    '/* os 15 bots do ranking: os 15 mais fortes da população da ranqueada desta temporada (mesmos nomes do Top 100) */\n'
    'function pvRkBots(){try{const B=rkPopBase().L;return B.filter(x=>x.ent===0).sort((a,b)=>b.hab-a.hab||a.i-b.i).slice(0,15).map(x=>x.nome)}catch(e){return []}}\n'
    'function pvRkHora(at){try{const d=new Date(at),o={timeZone:"America/Sao_Paulo"};const dia=d.toLocaleDateString("pt-BR",o),hj=new Date().toLocaleDateString("pt-BR",o);\n'
    ' const h=d.toLocaleTimeString("pt-BR",Object.assign({hour:"2-digit",minute:"2-digit"},o));return dia===hj?"hoje, "+h:dia.slice(0,5)+", "+h}catch(e){return ""}}\n'
    'async function pvRank(m){if(document.getElementById("surc"))return;const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";const b=mk("div","surbox nim cqbox dsfrk");\n'
    ' const D=PVRKD[m]||["Quem completou",""];b.append(pvTopo(m==="pm"?"pers":m),mk("div","cqbadge","Ranking"),mk("div","surt",escH(m==="pm"?"Desafios por personagem":PVN[m]||"Desafios")));\n'
    ' b.append(mk("p","surp",escH(D[0])+" "+escH(D[1])+", na ordem de chegada. Mostra os 100 primeiros."));\n'
    ' const ol=mk("ol","cqhall dsfrkl");ol.append(mk("li","","<span>Carregando…</span>"));b.append(ol);\n'
    ' b.append(mk("p","surp dsfaviso","A posição não muda nada: todo mundo que completa ganha as mesmas recompensas."));\n'
    ' const bt=mk("div","qobt"),f=mk("button","","Fechar");f.onclick=()=>ov.remove();bt.append(f);b.append(bt);ov.append(b);ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.append(ov);\n'
    ' const r=await pvRpc("pve_rank",{p_modo:m});ol.innerHTML="";\n'
    ' if(!r||!r.ok){ol.append(mk("li","","<span>Não deu para carregar agora. Tente de novo.</span>"));return}\n'
    ' if(r.off){ol.append(mk("li","","<span>O ranking público está desligado agora.</span>"));return}\n'
    ' const N=pvRkBots();(r.lista||[]).forEach(x=>{const nm=x.nick!=null?x.nick:(N[x.bot]||"Jogador");\n'
    '  ol.append(mk("li",x.eu?"eu":"","<b>"+x.pos+"º</b><span>"+escH(nm)+"</span><small>"+escH(pvRkHora(x.at))+"</small>"))});\n'
    ' if(!(r.lista||[]).length)ol.append(mk("li","","<span>Ninguém completou ainda. Pode ser você o primeiro.</span>"));\n'
    ' if(r.eu&&r.eu.pos>100)ol.append(mk("li","eu","<b>"+r.eu.pos+"º</b><span>Você</span><small>"+escH(pvRkHora(r.eu.at))+"</small>"))}\n'
    'async function pvRanking(){')
# botão Ranking em todos os Desafios do hub (o do Mutador substitui o "Ranking da semana")
import re
n0 = len(s); s = re.sub(r'\s*if\(H\.ranking\)jogar\("Ranking da semana",pvRanking\);', '', s, count=1); assert len(s) < n0
rep(' const X=H.xp||{};\n c.innerHTML="<div class=\'dsfban\'>',
    ' if(H.ranking!==false&&PVRKD[m])jogar("Ranking",()=>pvRank(m));\n const X=H.xp||{};\n c.innerHTML="<div class=\'dsfban\'>')
rep('+" para o MVP e +"+PVMX.svp+" para o SVP</p></div></div>";',
    '+" para o MVP e +"+PVMX.svp+" para o SVP"+(PVRKD[m]?"<br>Ranking dos 100 primeiros que completaram: a posição não muda as recompensas":"")+"</p></div></div>";')
# Desafios por personagem: botão no painel do mês
rep(' rol.append(g);t.append(rol);\n clearInterval(PM.tick);',
    ' rol.append(g);t.append(rol);\n {const rb=mk("button","lam","Ranking do mês");rb.onclick=()=>pvRank("pm");const w=mk("div","pmrkbt");w.append(rb);t.append(w)}\n clearInterval(PM.tick);')
# Mutador: título para quem vence, sem posição por turnos
rep('+(H.ranking?" · título para o 1º lugar da semana":"")}', '+" · título Mestre do Mutador ao vencer"}')
rep('rec=M.rec!=null?"Seu recorde da semana: <b>"+fnum(M.rec)+" turnos</b>"+(M.pos?" · "+M.pos+"º lugar":""):"Ainda sem vitória nesta semana";',
    'rec=M.rec!=null?"Seu recorde da semana: <b>"+fnum(M.rec)+" turnos</b>":"Ainda sem vitória nesta semana";')
rep('L.push(["ui_pve_mutadores","Mutador da semana",fnum(H.mut.rec)+" turnos"+(H.mut.pos?" · "+H.mut.pos+"º":"")]);',
    'L.push(["ui_pve_mutadores","Mutador da semana",fnum(H.mut.rec)+" turnos"]);')
rep('"pve:mut1":["Mestre do Mutador","1º lugar no Mutador da semana (vale durante a semana seguinte)"]',
    '"pve:mut1":["Mestre do Mutador","Vencer um Mutador da semana"]')
rep('"Pode jogar quantas vezes quiser: vale o menor número de turnos seus para vencer.","Os 20 melhores da semana ficam no ranking."]',
    '"Pode jogar quantas vezes quiser: o seu recorde é o menor número de turnos para vencer.","Quem vence ganha o título Mestre do Mutador e entra no ranking da semana, na ordem de chegada."]')
# Como funciona: Torre de 15 andares e Boss rush com cura e melhorias
rep('"Andares 1 a 10 no nível Médio, 11 a 25 no Difícil, 26 em diante no Extremo.","A cada 10 andares, um chefe fixo com modificador.",\n'
    '  "A cada 5 andares, um checkpoint: se o time cair, dá para recomeçar dele com o time recuperado, uma vez por dia.","O recorde é o andar mais alto da temporada."]',
    '"São 15 andares: 1 a 4 no nível Médio, 6 a 9 no Difícil, 11 a 14 no Extremo.",\n'
    '  "Chefes no andar 5 (3 personagens, +50 de HP, 1 modificador cada), no 10 (2 personagens, +100 de HP, 2 modificadores cada) e no 15 (1 personagem, +200 de HP, imune a debuffs, 3 modificadores). Os chefes mudam a cada subida.",\n'
    '  "Checkpoint no andar 5 e no 10: se o time cair, dá para recomeçar dele com o time recuperado, uma vez por dia.","O recorde é o andar mais alto da temporada; quem zera fica com o menor número de turnos."]')
rep('"Um time só, montado antes, sem recuperar entre as lutas.","O recorde é o menor total de turnos para vencer os 5."]',
    '"Um time só, montado antes. Ao vencer um chefe, quem está de pé recupera 50% do HP máximo; quem caiu fica fora.",\n'
    '  "Depois de cada chefe vencido, escolha 1 melhoria entre 3 (dá para sortear de novo 1 vez). Ela vale até o fim da corrida.","O recorde é o menor total de turnos para vencer os 5."]')
rep('.dsfupi{width:36px;height:36px;object-fit:contain}\n',
    '.dsfupi{width:36px;height:36px;object-fit:contain}\n'
    '.dsfrkl{max-height:min(52vh,460px);overflow:auto;margin:10px 16px 0}\n'
    '.pmrkbt{display:flex;justify-content:flex-end;margin-top:10px}\n')
open(f, 'w', encoding='utf-8').write(s); print('ok', len(s.encode()))
