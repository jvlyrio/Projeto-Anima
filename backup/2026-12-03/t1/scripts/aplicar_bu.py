# Boss rush (03/12/2026, pedido do dono): modificador visível dentro da luta, cura de 50% do HP ao passar de fase
# (feita pelo servidor) e 1 melhoria entre 3 a cada chefe vencido, com 1 sorteio por fase. O servidor sorteia,
# grava e manda as melhorias em G.pve.up; aqui o jogo aplica os efeitos (a Edge refaz a luta com o mesmo motor).
import sys
f = sys.argv[1]; s = open(f, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:90]
    s = s.replace(a, b)

# ---------- motor ----------
# começo da luta: HP máximo antes do HP guardado; o resto depois do modificador do chefe
rep('function pveAplica(){const P=G.pve;if(!P)return;const m=P.mods||{},mut=P.mut||"";',
    'function pveAplica(){const P=G.pve;if(!P)return;const m=P.mods||{},mut=P.mut||"";const un=k=>pvUn(P,k);\n'
    ' /* Boss rush, Corpo resistente: +10 de HP máximo (e de HP) por vez, antes do HP guardado da luta anterior */\n'
    ' if(un("hpm"))G.u.forEach(u=>{if(u.s!==0||u.sb)return;u.mx+=10*un("hpm");u.hp+=10*un("hpm")});')
rep(' G.u.forEach(u=>{if(u.s!==1||u.sb)return;if(m.hpm>0){u.mx+=m.hpm;u.hp+=m.hpm}if(m.br>0)gvBr(u,m.br,99)})}\n/* começo de cada turno',
    ' G.u.forEach(u=>{if(u.s!==1||u.sb)return;if(m.hpm>0){u.mx+=m.hpm;u.hp+=m.hpm}if(m.br>0)gvBr(u,m.br,99)});\n'
    ' /* melhorias do Boss rush que valem no começo de cada luta */\n'
    ' G.u.forEach(u=>{if(u.sb)return;\n'
    '  if(u.s===0){if(un("esc"))gvBr(u,20*un("esc"),99);if(un("cou"))add(u,"ARM",3,10*un("cou"));if(un("imu"))add(u,"IMUN",1)}\n'
    '  else{if(un("cfr")){const d=15*un("cfr");u.mx=Math.max(1,u.mx-d);u.hp=Math.max(1,Math.min(u.mx,u.hp-d))}if(un("gol"))add(u,"EXP",1)}});\n'
    ' if(un("eng"))G.ki[0]=Math.min(KIMAX,G.ki[0]+un("eng"));if(un("ess"))G.zk[0]+=un("ess")}\n'
    '/* quantas vezes a melhoria foi escolhida (o servidor já limita; aqui só não passa do máximo) */\n'
    'function pvUn(P,k){const U=P&&P.up;if(!U)return 0;const v=U[k];return Number.isInteger(v)&&v>0?Math.min(v,PVUPMAX[k]||1):0}\n'
    '/* Boss rush, Força, Primeiro golpe e Carrasco: só nos golpes do jogador contra o time do chefe */\n'
    'function pveUpDano(sr,tg,d){const P=G.pve,f=pvUn(P,"for");if(f)d*=1+0.1*f;if(pvUn(P,"pri")&&G.cur===0&&G.tc[0]===1)d*=1.25;if(pvUn(P,"crr")&&tg.hp<=30)d+=10;return d}\n'
    '/* Boss rush, Abate revigorante: inimigo derrotado cura o time do jogador */\n'
    'function pveAbate(u){if(!G.pve||u.s!==1||u.sb||!pvUn(G.pve,"aba"))return;const su=G.su;G.su=null;\n'
    ' try{G.u.forEach(x=>{if(x.s===0&&x.alive&&!x.sb){const g=heal(x,10);if(g&&!G.sim)log(C[x.c].n+" recuperou "+g+" de HP (Abate revigorante)")}})}finally{G.su=su}}\n'
    '/* começo de cada turno')
rep(' if(s!==1)return;\n if(m.ki>0)G.ki[1]=',
    ' if(s===0&&P.up){const vv=G.u.filter(u=>u.s===0&&u.alive&&!u.sb),su=G.su;G.su=null;\n'
    '  try{const r=pvUn(P,"reg");if(r)vv.forEach(u=>{const g=heal(u,4*r);if(g&&!G.sim)log(C[u.c].n+" recuperou "+g+" de HP (Cura contínua)")});\n'
    '   if(pvUn(P,"soc")){const w=vv.filter(u=>u.hp<u.mx).sort((a,b)=>a.hp-b.hp||G.u.indexOf(a)-G.u.indexOf(b))[0];if(w){const g=heal(w,10);if(g&&!G.sim)log(C[w.c].n+" recuperou "+g+" de HP (Socorro)")}}\n'
    '   if(pvUn(P,"brt"))vv.forEach(u=>gvBr(u,5,1))}finally{G.su=su}}\n'
    ' if(s!==1)return;\n if(m.ki>0)G.ki[1]=')
rep('if(G.pve&&G.pve.mut==="dano20"&&!fx&&sr.s!=tg.s)d*=1.2;',
    'if(G.pve&&G.pve.mut==="dano20"&&!fx&&sr.s!=tg.s)d*=1.2;if(G.pve&&G.pve.up&&!fx&&sr.s===0&&tg.s===1)d=pveUpDano(sr,tg,d);')
rep('if(G.pve&&u.s===1&&G.pve.mods&&G.pve.mods.rd>0)L.push({v:G.pve.mods.rd,src:"Desafio: "+(G.pve.mnome||"Redução de dano")});',
    'if(G.pve&&u.s===1&&G.pve.mods&&G.pve.mods.rd>0)L.push({v:G.pve.mods.rd,src:"Desafio: "+(G.pve.mnome||"Redução de dano")});'
    'if(G.pve&&u.s===0&&pvUn(G.pve,"pel"))L.push({v:10*pvUn(G.pve,"pel"),src:"Melhoria: Pele dura"});')
rep(' try{knhQueda(u)}catch(e){}\n try{bnMarca(u,by,_bnd)}catch(e){}\n return 1}',
    ' try{knhQueda(u)}catch(e){}\n try{pveAbate(u)}catch(e){}\n try{bnMarca(u,by,_bnd)}catch(e){}\n return 1}')

# ---------- textos e telas ----------
rep('function pvMods(L){const it=[];if(!L)return "";const m=L.mods||{};',
    'const PVUP={fol:["ui_hpr","Fôlego extra","Cura agora +20% do HP máximo e soma +20% nas próximas curas entre fases."],\n'
    ' hpm:["ui_hpm","Corpo resistente","+10 de HP máximo (e de HP) para o time."],\n'
    ' reg:["ui_hpr","Cura contínua","O time recupera 4 de HP no começo de cada turno seu."],\n'
    ' soc:["ui_hpr","Socorro","O aliado com menos HP recupera 10 no começo de cada turno seu."],\n'
    ' sf:["ui_pers","Segundo fôlego","Um aliado caído volta agora, com 30% do HP."],\n'
    ' aba:["ui_dmg","Abate revigorante","Ao derrotar um inimigo, o time recupera 10 de HP."],\n'
    ' esc:["ui_bar","Escudo inicial","Começa cada luta com 20 de BARREIRA."],\n'
    ' brt:["ui_bar","Barreira contínua","+5 de BARREIRA no começo de cada turno seu (dura 1 turno)."],\n'
    ' cou:["ui_arm","Couraça","Começa cada luta com 10 de ARMADURA por 3 turnos."],\n'
    ' pel:["ui_arm","Pele dura","+10% de REDUÇÃO DE DANO."],\n'
    ' imu:["st_IMUN","Proteção inicial","O time começa cada luta com IMUNIDADE por 1 turno."],\n'
    ' for:["ui_dmg","Força","+10% de dano (máximo +30%)."],\n'
    ' crr:["ui_dmg","Carrasco","+10 de dano em inimigos com 30 de HP ou menos."],\n'
    ' pri:["ui_dmg","Primeiro golpe","+25% de dano no seu 1º turno de cada luta."],\n'
    ' gol:["st_EXP","Golpe certeiro","Os inimigos começam cada luta com EXPOSIÇÃO por 1 turno."],\n'
    ' eng:["ui_ki","Energia guardada","+1 de Energia no começo de cada luta."],\n'
    ' ess:["ui_zk","Essência guardada","+1 de Essência no começo de cada luta."],\n'
    ' ini:["ui_coroa","Iniciativa","Seu time começa a próxima luta."],\n'
    ' cfr:["ui_hpm","Chefe enfraquecido","O time do chefe tem 15 de HP máximo a menos."],\n'
    ' qr:["ui_coroa","Quebra-regra","O próximo chefe luta sem o modificador dele."]};\n'
    'const PVUPMAX={fol:3,hpm:3,reg:3,soc:1,sf:1,aba:1,esc:3,brt:1,cou:3,pel:3,imu:1,for:3,crr:1,pri:1,gol:1,eng:3,ess:3,ini:1,cfr:3,qr:1};\n'
    'const PVUPERR={ja_sorteou:"Você já sorteou de novo nesta fase.",sem_oferta:"Essa escolha já foi feita.",invalida:"Essa melhoria não está entre as opções.",sem_corrida:"A corrida já terminou.",rede:"Sem conexão. Tente de novo."};\n'
    '/* lista das melhorias da corrida (pré-luta e dica dentro da luta) */\n'
    'function pvUpLista(up){const ks=Object.keys(up||{}).filter(k=>PVUP[k]&&up[k]>0);if(!ks.length)return "";\n'
    ' return "<ul class=\'dsfmods\'>"+ks.map(k=>"<li>"+pvIc(PVUP[k][0],"dsfmi")+"<span><b>"+escH(PVUP[k][1])+(up[k]>1?" ×"+up[k]:"")+"</b>: "+escH(PVUP[k][2])+"</span></li>").join("")+"</ul>"}\n'
    '/* textos do modificador da luta (chefe, Sobrevivência, mutador) */\n'
    'function pvModsTxt(L){const o=[],m=(L&&L.mods)||{};if(!L)return o;Object.keys(PVMOD).forEach(k=>{if(m[k]>0)o.push([PVMOD[k][0],PVMOD[k][1](m[k])])});\n'
    ' if(L.mut&&PVREG[L.mut])o.push([PVREG[L.mut],(L.mnome||"Mutador")+(L.mdescr?": "+L.mdescr:"")]);if(L.qr)o.push(["ui_coroa","Sem modificador (Quebra-regra)"]);return o}\n'
    '/* dentro da luta: o modificador fica embaixo do nome do bot e as melhorias embaixo do seu */\n'
    'function pveChips(s){const P=G.pve;if(!P)return "";let t="";\n'
    ' if(s===1){const md=pvModsTxt(P);if(md.length)t="<span class=\'pvchip\' data-pv=\'1\'>"+pvIc(md[0][0],"pvchi")+"<b>"+escH(md.length>1?md.length+" modificadores":(P.mut&&PVREG[P.mut]?(P.mnome||"Mutador"):md[0][1]))+"</b></span>"}\n'
    ' else{const ks=Object.keys(P.up||{}).filter(k=>PVUP[k]&&P.up[k]>0);if(ks.length)t="<span class=\'pvchip pvchu\' data-pv=\'0\'>"+pvIc("ui_pve_boss_rush","pvchi")+"<b>"+ks.length+" melhoria"+(ks.length>1?"s":"")+"</b></span>"}\n'
    ' return t?"<span class=\'pvchips\'>"+t+"</span>":""}\n'
    'function pveChipTip(s){const P=G.pve;if(!P)return null;const sub=P.modo==="boss"?"Chefe "+P.rodada+" de 5":"Desafios";\n'
    ' if(s===1){const md=pvModsTxt(P);return md.length?"<b>Modificador</b><small>"+escH(sub)+"</small><p>"+md.map(x=>escH(x[1])).join("<br>")+"</p>":null}\n'
    ' const ks=Object.keys(P.up||{}).filter(k=>PVUP[k]&&P.up[k]>0);return ks.length?"<b>Melhorias</b><small>Valem até o fim da corrida</small><p>"+ks.map(k=>"<b>"+escH(PVUP[k][1])+(P.up[k]>1?" ×"+P.up[k]:"")+"</b>: "+escH(PVUP[k][2])).join("<br>")+"</p>":null}\n'
    '/* Boss rush: escolher 1 melhoria entre 3, com 1 sorteio novo por fase. done() segue para a próxima luta */\n'
    'function pvEscolheUp(D,done){const old=document.getElementById("surc");if(old)old.remove();\n'
    ' const ov=document.createElement("div");ov.id="surc";ov.className="avov cqov dsfov";const b=mk("div","surbox nim cqbox dsfup");let of=D.of,up=D.up||{},ocup=0;\n'
    ' const pinta=()=>{b.innerHTML="";b.append(pvTopo("boss"),mk("div","cqbadge","Boss rush"),mk("div","surt","Escolha uma melhoria"),\n'
    '   mk("p","surp","Chefe "+of.n+" de 5 vencido. A melhoria vale até o fim da corrida."));\n'
    '  const g=mk("div","dsfupg");(of.ops||[]).forEach(k=>{const d=PVUP[k];if(!d)return;const n=+up[k]||0;\n'
    '   const e=mk("button","dsfupc",pvIc(d[0],"dsfupi")+"<b>"+escH(d[1])+"</b><span>"+escH(d[2])+"</span>"+(n?"<small>Você já tem "+n+"×</small>":"")+"<em>"+((PVUPMAX[k]||1)>1?"acumula":k==="sf"||k==="ini"||k==="qr"?"uso único":"")+"</em>");\n'
    '   e.disabled=!!ocup;e.onclick=()=>escolhe(k);g.append(e)});b.append(g);\n'
    '  const bt=mk("div","qobt"),rr=mk("button","",of.rr?"Já sorteou nesta fase":"Sortear de novo (1×)"),dp=mk("button","","Escolher depois");\n'
    '  rr.disabled=!!of.rr||!!ocup;rr.onclick=sorteia;dp.onclick=()=>{ov.remove();try{if(G.scr==="pve")showDesafios("boss")}catch(e){}};bt.append(rr,dp);b.append(bt)};\n'
    ' const sorteia=async()=>{if(ocup)return;ocup=1;pinta();const r=await pvRpc("pve_melhoria",{p_acao:"sortear"});ocup=0;\n'
    '  if(r&&r.of){of=r.of;up=r.up||up}if(!r||!r.ok)zToast(PVUPERR[r&&r.motivo]||"Não deu para sortear agora.");pinta()};\n'
    ' const escolhe=async k=>{if(ocup)return;ocup=1;pinta();const r=await pvRpc("pve_melhoria",{p_acao:"escolher",p_k:k});ocup=0;\n'
    '  if(r&&r.ok){ov.remove();zToast(PVUP[k][1]+": escolhida.");if(done)done(r);return}\n'
    '  if(r&&r.motivo==="sem_oferta"){ov.remove();if(done)done(r);return}\n'
    '  zToast(PVUPERR[r&&r.motivo]||"Não deu para escolher agora. Tente de novo.");pinta()};\n'
    ' ov.append(b);document.body.append(ov);pinta()}\n'
    '/* continuar o Boss rush: se ainda falta escolher a melhoria desta fase, escolhe antes de lutar */\n'
    'async function pvBossSegue(){const r=await pvRpc("pve_melhoria",{p_acao:"ver"});\n'
    ' if(r&&r.ok&&r.of&&!r.of.esc&&r.of.n===r.n)pvEscolheUp(r,()=>pvLuta("boss",{}));else pvLuta("boss",{})}\n'
    'function pvMods(L){const it=[];if(!L)return "";const m=L.mods||{};')
rep(' if(L.mut&&PVREG[L.mut])it.push("<li>"+pvIc(PVREG[L.mut],"dsfmi")+"<span><b>"+escH(L.mnome||"Mutador")+"</b>"+(L.mdescr?" · "+escH(L.mdescr):"")+"</span></li>");\n return it.length?',
    ' if(L.mut&&PVREG[L.mut])it.push("<li>"+pvIc(PVREG[L.mut],"dsfmi")+"<span><b>"+escH(L.mnome||"Mutador")+"</b>"+(L.mdescr?" · "+escH(L.mdescr):"")+"</span></li>");\n'
    ' if(L.qr)it.push("<li>"+pvIc("ui_coroa","dsfmi")+"<span><b>Quebra-regra</b>: este chefe luta sem o modificador dele</span></li>");\n return it.length?')
rep('const md=pvMods(L);if(md)b.append(mk("div","dsfmodbox","<small>"+(L.mut?"Regra da semana":"Modificador")+"</small>"+md));',
    'const md=pvMods(L);if(md)b.append(mk("div","dsfmodbox","<small>"+(L.mut?"Regra da semana":"Modificador")+"</small>"+md));\n'
    ' {const uh=pvUpLista(L.up);if(uh)b.append(mk("div","dsfmodbox","<small>Suas melhorias</small>"+uh))}')
rep('+"<br>"+resChips(s)));row.append(hd);',
    '+"<br>"+resChips(s)+pveChips(s)));row.append(hd);hd.querySelectorAll(".pvchip").forEach(e=>att(e,()=>pveChipTip(+e.dataset.pv)));')
rep(' const C2=p.corrida;if(C2){if(C2.zerou)li.push(',
    ' const C2=p.corrida;if(C2&&C2.modo==="boss"&&p.estado==="v"&&!C2.fim)li.push("O time recuperou <b>"+(50+20*Math.min(3,(C2.up&&C2.up.fol)||0))+"% do HP máximo</b> para o próximo chefe.");\n'
    ' if(C2){if(C2.zerou)li.push(')
rep('if(C2&&!C2.fim&&p.estado==="v"){const nx=mk("button","",C2.modo==="torre"?"Próximo andar":C2.modo==="sobre"?"Próximo bot":"Próximo chefe");nx.onclick=()=>{ov.remove();pvLuta(C2.modo,{})};bt.append(nx)}',
    'if(C2&&!C2.fim&&p.estado==="v"){const esc=C2.modo==="boss"&&C2.of&&!C2.of.esc;const nx=mk("button","",esc?"Escolher melhoria":C2.modo==="torre"?"Próximo andar":C2.modo==="sobre"?"Próximo bot":"Próximo chefe");\n'
    '  nx.onclick=()=>{ov.remove();if(esc)pvEscolheUp(C2,()=>pvLuta("boss",{}));else pvLuta(C2.modo,{})};bt.append(nx)}')
rep('jogar("Continuar",()=>pvLuta("boss",{}),"lam-g")', 'jogar("Continuar",()=>pvBossSegue(),"lam-g")')
rep('.dsfaviso{margin-top:8px;font-size:12.5px;opacity:.8}\n',
    '.dsfaviso{margin-top:8px;font-size:12.5px;opacity:.8}\n'
    '.pvchips{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px;max-width:100%}\n'
    '.pvchip{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:2px 8px;border-radius:12px;background:#7a2d00e6;color:#fff;font:700 11px/1.3 system-ui;cursor:help;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n'
    '.pvchip b{overflow:hidden;text-overflow:ellipsis}\n'
    '.pvchip.pvchu{background:#1f5d3ae6}\n'
    '.pvchi{width:14px;height:14px;flex:none;object-fit:contain}\n'
    '.dsfupg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 14px 0}\n'
    '@media(max-width:560px){.dsfupg{grid-template-columns:1fr}}\n'
    '.dsfupc{display:flex;flex-direction:column;align-items:center;gap:5px;padding:12px 8px;background:#ffffff88;border:2px solid #331e2466;border-radius:10px;cursor:pointer;font:inherit;color:inherit;text-align:center}\n'
    '.dsfupc:hover:not(:disabled){border-color:#7a2d00;background:#fff}\n'
    '.dsfupc:disabled{opacity:.6;cursor:default}\n'
    '.dsfupc b{font:800 14px/1.2 system-ui}\n'
    '.dsfupc span{font:500 12.5px/1.35 system-ui}\n'
    '.dsfupc small{font:700 11px/1 system-ui;color:#1f5d3a}\n'
    '.dsfupc em{min-height:10px;font:700 10px/1 system-ui;text-transform:uppercase;letter-spacing:.06em;opacity:.7;font-style:normal}\n'
    '.dsfupi{width:36px;height:36px;object-fit:contain}\n')
open(f, 'w', encoding='utf-8').write(s); print('ok', len(s.encode()))
