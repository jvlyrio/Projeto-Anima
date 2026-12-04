# Torre de Ânima com 15 andares (03/12/2026, pedido do dono). O servidor monta os chefes (andares 5, 10 e 15) com HP extra,
# modificadores por personagem (par.bm) e, no 15, imunidade a debuffs (mods.imu). Aqui o jogo aplica esses efeitos ao time
# do bot, mostra tudo na luta e na pré-luta, e a apresentação de chefe (Torre e Boss rush) ganha o PERIGO!!!! e o BOSS BATTLE.
import sys
f = sys.argv[1]; s = open(f, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:90]
    s = s.replace(a, b)

# ---------- motor: modificadores dos chefes da Torre (só no time do bot) ----------
rep('  else{if(un("cfr")){const d=15*un("cfr");u.mx=Math.max(1,u.mx-d);u.hp=Math.max(1,Math.min(u.mx,u.hp-d))}if(un("gol"))add(u,"EXP",1)}});',
    '  else{if(un("cfr")){const d=15*un("cfr");u.mx=Math.max(1,u.mx-d);u.hp=Math.max(1,Math.min(u.mx,u.hp-d))}if(un("gol"))add(u,"EXP",1);\n'
    '   /* chefes da Torre: imune a debuffs (andar 15), Escudo e Armadura */\n'
    '   if(m.imu>0)add(u,"IMUN",999);if(pveBm(u,"esc"))gvBr(u,40,99);if(pveBm(u,"arm"))add(u,"ARM",99,15)}});')
rep('function pvUn(P,k){',
    '/* modificador de um personagem do chefe da Torre (par.bm: {personagem: [modificadores]}) */\n'
    'function pveBm(u,k){const B=G.pve&&G.pve.bm;if(!B||!u||u.s!==1||u.sb)return false;const L=B[u.c];return Array.isArray(L)&&L.includes(k)}\n'
    '/* Fúria (+20%) e Ira (+30% com menos de metade do HP): golpes do chefe no time do jogador */\n'
    'function pveBmDano(sr,d){if(pveBm(sr,"fur"))d*=1.2;if(pveBm(sr,"ira")&&sr.hp*2<sr.mx)d*=1.3;return d}\n'
    'function pvUn(P,k){')
rep(' if(s!==1)return;\n if(m.ki>0)G.ki[1]=',
    ' if(s!==1)return;\n'
    ' /* Regeneração dos chefes da Torre */\n'
    ' if(P.bm){const su=G.su;G.su=null;try{G.u.forEach(u=>{if(u.s===1&&u.alive&&pveBm(u,"reg")){const g=heal(u,10);if(g&&!G.sim)log(C[u.c].n+" recuperou "+g+" de HP (Regeneração)")}})}finally{G.su=su}}\n'
    ' if(m.ki>0)G.ki[1]=')
rep('if(G.pve&&G.pve.up&&!fx&&sr.s===0&&tg.s===1)d=pveUpDano(sr,tg,d);',
    'if(G.pve&&G.pve.up&&!fx&&sr.s===0&&tg.s===1)d=pveUpDano(sr,tg,d);if(G.pve&&G.pve.bm&&!fx&&sr.s===1&&tg.s===0)d=pveBmDano(sr,d);')
rep('if(cr&&G.u.some(x=>x.s==tg.s&&x.alive&&cpn(x,"ta2")))',
    '/* Precisão dos chefes da Torre: 25% de chance de CRÍTICO */if(!cr&&!nb&&sr.s!=tg.s&&pveBm(sr,"pre")&&grnd()*100<25){cr=1;if(!G.sim)log(C[sr.c].n+" acertou um CRÍTICO (Precisão)")}'
    'if(cr&&G.u.some(x=>x.s==tg.s&&x.alive&&cpn(x,"ta2")))')
rep('if(G.pve&&u.s===0&&pvUn(G.pve,"pel"))L.push({v:10*pvUn(G.pve,"pel"),src:"Melhoria: Pele dura"});',
    'if(G.pve&&u.s===0&&pvUn(G.pve,"pel"))L.push({v:10*pvUn(G.pve,"pel"),src:"Melhoria: Pele dura"});'
    'if(pveBm(u,"cou"))L.push({v:20,src:"Chefe: Couraça"});')
# Vampiro: o chefe recupera 30% do dano que causa
rep('/* Boss rush, Abate revigorante:',
    '/* chefes da Torre, Vampiro: recupera 30% do dano que o golpe causou */\n'
    '{const _h=hit;hit=function(sr,tg,b,ty,nb){const r=_h(sr,tg,b,ty,nb);try{if(r&&r.d>0&&sr&&sr.alive&&tg&&tg.s!==sr.s&&pveBm(sr,"vam")){const su=G.su;G.su=null;\n'
    ' try{const g=heal(sr,r.d*0.3);if(g&&!G.sim)log(C[sr.c].n+" recuperou "+g+" de HP (Vampiro)")}finally{G.su=su}}}catch(e){}return r}}\n'
    '/* Boss rush, Abate revigorante:')

# ---------- textos dos modificadores ----------
rep('const PVMOD={br:["ui_bar",v=>"Começa com "+v+" de BARREIRA"],',
    'const PVMOD={imu:["st_IMUN",()=>"Imune a debuffs"],br:["ui_bar",v=>"Começa com "+v+" de BARREIRA"],')
rep('const PVUPMAX=',
    'const PVBM={fur:["ui_dmg","Fúria","+20% de dano"],cou:["ui_arm","Couraça","20% de REDUÇÃO DE DANO"],esc:["ui_bar","Escudo","começa com 40 de BARREIRA"],\n'
    ' reg:["ui_hpr","Regeneração","recupera 10 de HP no começo de cada turno dele"],arm:["ui_arm","Armadura","15 de ARMADURA a luta inteira"],\n'
    ' pre:["ui_dmg","Precisão","25% de chance de CRÍTICO"],vam:["ui_hpr","Vampiro","recupera 30% do dano que causa"],ira:["ui_dmg","Ira","com menos de metade do HP, +30% de dano"]};\n'
    '/* modificadores de cada personagem do chefe da Torre, em texto */\n'
    'function pvBmTxt(L){const B=(L&&L.bm)||{};return Object.keys(B).filter(k=>C[k]&&Array.isArray(B[k])).map(k=>[k,B[k].filter(x=>PVBM[x])])}\n'
    'const PVUPMAX=')
rep('if(L.qr)o.push(["ui_coroa","Sem modificador (Quebra-regra)"]);return o}',
    'if(L.qr)o.push(["ui_coroa","Sem modificador (Quebra-regra)"]);\n'
    ' pvBmTxt(L).forEach(([k,ms])=>o.push([PVBM[ms[0]]?PVBM[ms[0]][0]:"ui_dmg",shn(k)+": "+ms.map(x=>PVBM[x][1]+" ("+PVBM[x][2]+")").join(", ")]));return o}')
rep(' if(L.qr)it.push(',
    ' pvBmTxt(L).forEach(([k,ms])=>it.push("<li>"+pvFace(k,"dsfmf")+"<span><b>"+escH(shn(k))+"</b>: "+ms.map(x=>"<b>"+escH(PVBM[x][1])+"</b> ("+escH(PVBM[x][2])+")").join(", ")+"</span></li>"));\n'
    ' if(L.qr)it.push(')

# ---------- apresentação: PERIGO!!!! e BOSS BATTLE antes do time do chefe ----------
rep('side(0,()=>vs(()=>side(1,()=>{if(IN)IN.tm.push(setTimeout(inEnd,900))})))}',
    'side(0,()=>vs(()=>vsPerigo(()=>side(1,()=>{if(IN)IN.tm.push(setTimeout(inEnd,900))}))))}\n'
    '/* luta contra chefe (Boss rush e andares 5, 10 e 15 da Torre): PERIGO!!!! piscando a tela toda, depois BOSS BATTLE */\n'
    'function vsPerigo(k){const P=G.pve;if(!IN||!P||!(P.modo==="boss"||P.chefe))return k();\n'
    ' const d=mk("div","vdg","<b>PERIGO!!!!</b>");IN.o.append(d);try{sfx("ban");IN.tm.push(setTimeout(()=>sfx("ban"),700),setTimeout(()=>sfx("ban"),1400))}catch(e){}\n'
    ' IN.tm.push(setTimeout(()=>{if(!IN)return;d.className="vdg bb";d.innerHTML="<b>BOSS BATTLE</b>"+(P.chefe?"<small>"+escH(P.chefe)+"</small>":"")},2300),\n'
    '  setTimeout(()=>{d.remove();if(IN)k()},4000))}')
rep('.pvchi{width:14px;height:14px;flex:none;object-fit:contain}\n',
    '.pvchi{width:14px;height:14px;flex:none;object-fit:contain}\n'
    '.dsfmf{width:24px;height:24px;flex:none;border-radius:5px;object-fit:cover}\n'
    '#vsi .vdg{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;pointer-events:none;animation:vdgPisca .34s steps(2,jump-none) infinite}\n'
    '@keyframes vdgPisca{0%{background:#e0000099}100%{background:#2a000022}}\n'
    '#vsi .vdg b{font:italic 900 clamp(56px,15vw,190px)/1 system-ui;color:#ff1414;letter-spacing:.03em;text-shadow:0 0 28px #ff0000,0 0 70px #ff000099,0 7px 0 #4a0000;animation:vdgPulso .34s ease-in-out infinite alternate}\n'
    '@keyframes vdgPulso{from{transform:scale(1)}to{transform:scale(1.1)}}\n'
    '#vsi .vdg.bb{animation:none;background:radial-gradient(circle,#3a0000ee,#000000f2)}\n'
    '#vsi .vdg.bb b{color:#fff;font-size:clamp(48px,11vw,150px);text-shadow:0 0 30px #ff2a2a,0 0 80px #ff000088,0 7px 0 #7a0000;animation:vdgEntra .55s cubic-bezier(.2,1.6,.4,1) both}\n'
    '#vsi .vdg.bb small{font:800 clamp(16px,2.6vw,30px)/1 system-ui;color:#ffb3b3;letter-spacing:.12em;text-transform:uppercase;animation:vdgEntra .55s .25s both}\n'
    '@keyframes vdgEntra{from{transform:scale(2.4);opacity:0}to{transform:scale(1);opacity:1}}\n'
    '@media (prefers-reduced-motion:reduce){#vsi .vdg{animation:none;background:#b00000aa}#vsi .vdg b{animation:none}}\n')

# ---------- textos da Torre ----------
rep('torre:"Andares seguidos contra times de bots. O HP, a Energia e a Essência não voltam entre os andares, e quem cai fica fora até o fim da subida. Chefe a cada 10 andares, checkpoint a cada 5."',
    'torre:"15 andares seguidos contra times de bots. O HP, a Energia e a Essência não voltam entre os andares, e quem cai fica fora até o fim da subida. Chefes nos andares 5, 10 e 15, com HP extra e modificadores em cada personagem; checkpoint no 5 e no 10."')
rep('torre:"Suba andar por andar sem recuperar o time. Chefe a cada 10 andares."',
    'torre:"Suba os 15 andares sem recuperar o time. Chefes no 5, no 10 e no 15."')
rep(' por chefe · títulos nos andares 10, 25 e 50"',
    ' por chefe · títulos ao vencer os andares 5, 10 e 15 e baú ao zerar"')
rep('"pve:torre10":["Alpinista de Ânima","Torre de Ânima: andar 10"],"pve:torre25":["Desbravador da Torre","Torre de Ânima: andar 25"],\n "pve:torre50":["Senhor da Torre","Torre de Ânima: andar 50"]',
    '"pve:torre10":["Alpinista de Ânima","Torre de Ânima: vencer o andar 5"],"pve:torre25":["Desbravador da Torre","Torre de Ânima: vencer o andar 10"],\n "pve:torre50":["Senhor da Torre","Torre de Ânima: vencer o andar 15"]')
rep('const T1META={torre:25,', 'const T1META={torre:15,')
rep('function pvRodada(L){const m=L.modo;return m==="torre"?"Andar "+L.rodada+(L.chefe?" · Chefe":""):',
    '/* recorde da Torre: andar × 10000; quem zerou soma 9999 − turnos (o servidor grava assim) */\n'
    'function pvTorreRec(v){v=+v||0;if(v<10000)return{a:v,t:null};const a=Math.floor(v/10000);return{a,t:a>=15?9999-v%10000:null}}\n'
    'function pvTorreRecTx(v){const r=pvTorreRec(v);return r.t!=null?"zerada em "+fnum(r.t)+" turnos":"andar "+fnum(r.a)}\n'
    'function pvRodada(L){const m=L.modo;return m==="torre"?"Andar "+L.rodada+" de 15":')
rep('rec=T.rec?"Recorde da temporada: <b>andar "+fnum(T.rec)+"</b>":"Ainda sem recorde nesta temporada";',
    'rec=T.rec?"Recorde da temporada: <b>"+pvTorreRecTx(T.rec)+"</b>":"Ainda sem recorde nesta temporada";')
rep('if(T.rec_ant)rec+="<br><small>Temporada "+escH(T.rec_ant.sea)+": andar "+fnum(T.rec_ant.valor)+"</small>";',
    'if(T.rec_ant)rec+="<br><small>Temporada "+escH(T.rec_ant.sea)+": "+pvTorreRecTx(T.rec_ant.valor)+"</small>";')
rep('if(H.torre.rec)L.push(["ui_pve_torre","Torre de Ânima","Andar "+fnum(H.torre.rec)+" nesta temporada"]);',
    'if(H.torre.rec){const r=pvTorreRec(H.torre.rec);L.push(["ui_pve_torre","Torre de Ânima",(r.t!=null?"Zerada em "+fnum(r.t)+" turnos":"Andar "+fnum(r.a))+" nesta temporada"])}')
rep('if(p.corrida&&p.corrida.zerou)L.push("Boss rush zerado!");',
    'if(p.corrida&&p.corrida.zerou)L.push(p.corrida.modo==="torre"?"Torre de Ânima zerada!":"Boss rush zerado!");')
rep('if(C2.zerou)li.push("<b>Boss rush zerado</b> em "+fnum(C2.turnos)+" turnos.");',
    'if(C2.zerou)li.push("<b>"+(C2.modo==="torre"?"Torre de Ânima zerada":"Boss rush zerado")+"</b> em "+fnum(C2.turnos)+" turnos.");')
rep('const v=p.recorde.valor,u=p.modo==="torre"?["andar","andares"]:p.modo==="sobre"?["bot","bots"]:["turno","turnos"];',
    'const v=p.recorde.valor,u=p.modo==="torre"&&!(p.corrida&&p.corrida.zerou)?["andar","andares"]:p.modo==="sobre"?["bot","bots"]:["turno","turnos"];')
rep('const sub=P.modo==="boss"?"Chefe "+P.rodada+" de 5":"Desafios";',
    'const sub=P.modo==="boss"?"Chefe "+P.rodada+" de 5":P.modo==="torre"?"Andar "+P.rodada+" de 15":"Desafios";')
open(f, 'w', encoding='utf-8').write(s); print('ok', len(s.encode()))
