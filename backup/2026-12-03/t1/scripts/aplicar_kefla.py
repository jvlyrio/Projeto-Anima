# Vídeos dublados da Kefla (04/12/2026): entrada, Aura Incontrolável (habilidade de campo) e a ultimate
# "Você Não Conseguirá Desviar Nessa Distância!!". A Kefla não tem vídeo em japonês: decisão do dono, quem
# escolheu japonês também vê o dublado. Não mexe em regra de jogo nem no kit.
import sys
f = sys.argv[1]
s = open(f, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)

KFPS = "/_blob/412f921cd29d09bbfdd9c65501a283dd"
KFCAMPO = "/_blob/58c837609d950a6c2ec9bbd4e75a2704"
KFULT = "/_blob/dae9862fe28619fb3c684afe935b2a52"

# 1) vídeos no ZAV
rep('const ZAV={mikps:', 'const ZAV={kfps:"%s",kfcampo:"%s",kfult:"%s",mikps:' % (KFPS, KFCAMPO, KFULT))

# 2) DUBBR: os três apontam para eles mesmos (não existe outra versão) e DUBSO marca que só existe o dublado
rep(' /* Mikasa — introdução */ "/_blob/38aa715eca088c56c6a6fd9aea53b9bd":"/_blob/923483b4cbf8443386888091b2e73526"};',
    ' /* Mikasa — introdução */ "/_blob/38aa715eca088c56c6a6fd9aea53b9bd":"/_blob/923483b4cbf8443386888091b2e73526",\n'
    ' /* Kefla — entrada, Aura Incontrolável e ultimate: só existem dublados (o mesmo vídeo nas duas línguas) */\n'
    ' "%s":"%s","%s":"%s","%s":"%s"};\n'
    '/* vídeos que só existem dublados: contam como dublagem brasileira; quem escolheu japonês vê o dublado */\n'
    'const DUBSO=new Set(["%s","%s","%s"]);' % (KFPS, KFPS, KFCAMPO, KFCAMPO, KFULT, KFULT, KFPS, KFCAMPO, KFULT))
rep('function dubTemBr(c){try{return VPS.concat(ULTV.map(V=>[V.c,V.src]),[["g2",SUBV.pt]]).some(([k,v])=>k===c&&DUBBR[v]&&DUBBR[v]!==v)}',
    'function dubTemBr(c){try{return VPS.concat(ULTV.map(V=>[V.c,V.src]),[["g2",SUBV.pt]]).some(([k,v])=>k===c&&DUBBR[v]&&(DUBBR[v]!==v||DUBSO.has(v)))}')
# Personalizada: personagem só com dublado fica com o japonês trancado ("Ainda sem dublagem japonesa")
rep(' return ROS.filter(k=>C[k]&&m[k]).map(k=>({k,br:m[k].some(v=>DUBBR[v]&&DUBBR[v]!==v)}))',
    ' return ROS.filter(k=>C[k]&&m[k]).map(k=>({k,br:m[k].some(v=>DUBBR[v]&&(DUBBR[v]!==v||DUBSO.has(v))),so:m[k].every(v=>DUBSO.has(v))}))')
rep(' L.forEach(({k,br})=>{const r=mk("div","dbr"),cur=br?(C0[k]==="ja"?"ja":"br"):"ja";',
    ' L.forEach(({k,br,so})=>{const r=mk("div","dbr"),cur=so?"br":br?(C0[k]==="ja"?"ja":"br"):"ja";')
rep('   const tranc=v==="br"&&!br,b=mk(', '   const tranc=(v==="br"&&!br)||(v==="ja"&&so),b=mk(')
rep('b.title=(v==="br"&&!br)?"Ainda sem dublagem brasileira":n;\n   if(v==="br"&&!br)b.disabled=true;',
    'b.title=(v==="br"&&!br)?"Ainda sem dublagem brasileira":(v==="ja"&&so)?"Ainda sem dublagem japonesa":n;\n   if(tranc)b.disabled=true;')

# 3) entrada: na pré-carga (VPS) e na fila de entradas do começo da luta
rep('["eren",ZAV.ervolta],["mik",ZAV.mikps]];', '["eren",ZAV.ervolta],["mik",ZAV.mikps],["kf",ZAV.kfps]];')
rep('["jw",ZAV.jwps],["mik",ZAV.mikps]].filter(([c])=>G.u.some(u=>u.c==c))',
    '["jw",ZAV.jwps],["mik",ZAV.mikps],["kf",ZAV.kfps]].filter(([c])=>G.u.some(u=>u.c==c))')

# 4) ultimate e habilidade de campo pela linha do registro (mesmo caminho das ultimates)
rep('{c:"mik",re:/Mikasa Ackerman.* usa Se Eu Vencer, Eu Vivo/,src:ZAV.mikult,n:"Se Eu Vencer, Eu Vivo"}];',
    '{c:"mik",re:/Mikasa Ackerman.* usa Se Eu Vencer, Eu Vivo/,src:ZAV.mikult,n:"Se Eu Vencer, Eu Vivo"},'
    '{c:"kf",re:/Kefla SSJ2.* usa Você Não Conseguirá Desviar Nessa Distância/,src:ZAV.kfult,n:"Você Não Conseguirá Desviar Nessa Distância!!"},'
    '{c:"kf",id:"kfz",re:/Kefla SSJ2.* usa Aura Incontrolável/,src:ZAV.kfcampo,n:"Aura Incontrolável",sub:"usa a habilidade de campo"}];')
# a habilidade de campo tem contagem própria (não divide com a ultimate) e legenda própria
rep('const n=ix.length,kk=k+":"+W.c;', 'const n=ix.length,kk=k+":"+(W.id||W.c);')
rep(' if(V){const kk=k+":"+V.c;G.zaSeen[kk]++;', ' if(V){const kk=k+":"+(V.id||V.c);G.zaSeen[kk]++;')
rep('"</b><span>"+shn(V.c)+" usa a ultimate</span>"', '"</b><span>"+shn(V.c)+" "+(V.sub||"usa a ultimate")+"</span>"')

open(f, 'w', encoding='utf-8').write(s); print('ok', len(s.encode()))
