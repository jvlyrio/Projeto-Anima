# Pedido do dono (04/12/2026): habilidades de zona no formato hexágono; ícones novos da zona do Goku Instinto
# Superior (A verdadeira luta começa agora) e da Kefla SSJ2 (Aura Incontrolável); ult dublada do Goku Instinto
# Superior (Jamais irei te perdoar!). Não mexe em regra, kit nem texto.
import sys, base64
f = sys.argv[1]
s = open(f, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:100])
    s = s.replace(a, b)
def troca_img(k, arq):
    global s
    a = '"' + k + '":"data:image/webp;base64,'
    assert s.count(a) == 1, k
    i = s.find(a) + len(a); j = s.find('"', i)
    s = s[:i] + base64.b64encode(open(arq, 'rb').read()).decode() + s[j:]

# 1) ícones novos (hexágono com contorno escuro e fundo transparente, 72x72 como os outros ícones de habilidade)
troca_img('gi_3', '/home/claude/fix/zona/gi_3.webp')
troca_img('kf_3', '/home/claude/fix/zona/kf_3.webp')

# 2) formato hexágono das habilidades de zona na barra da batalha (antes triângulo; pentágono a partir de 900 px)
CSS = r'''/* habilidades de zona: hexágono (formato novo do dono), em todas as larguras de tela */
body.bt .sk>.w.zn::before{clip-path:polygon(25% 6.7%,75% 6.7%,100% 50%,75% 93.3%,25% 93.3%,0% 50%)!important}
body.bt .sk>.w.zn .ic,body.bt .sk>.w.zn:has(.ic.q)::after{clip-path:polygon(28.5% 12.8%,71.5% 12.8%,93% 50%,71.5% 87.2%,28.5% 87.2%,7% 50%)!important}
body.bt .sk>.w.zn em{top:0!important}
'''
rep('/* ===== Balão de fala de mangá (prévia do dono) =====\n   Acima dos retratos', CSS + '/* ===== Balão de fala de mangá (prévia do dono) =====\n   Acima dos retratos')

# 3) ult dublada do Goku Instinto Superior (só existe dublada: toca também com a dublagem japonesa, como a Kefla)
GIULT = "/_blob/6f929c275b8d874f8b566471b4b46830"
rep('const ZAV={kfps:', 'const ZAV={giult:"%s",kfps:' % GIULT)
rep(' "/_blob/412f921cd29d09bbfdd9c65501a283dd":"/_blob/412f921cd29d09bbfdd9c65501a283dd",',
    ' /* Goku Instinto Superior — ultimate: só existe dublada */ "%s":"%s",\n "/_blob/412f921cd29d09bbfdd9c65501a283dd":"/_blob/412f921cd29d09bbfdd9c65501a283dd",' % (GIULT, GIULT))
rep('const DUBSO=new Set(["/_blob/412f921cd29d09bbfdd9c65501a283dd",', 'const DUBSO=new Set(["%s","/_blob/412f921cd29d09bbfdd9c65501a283dd",' % GIULT)
rep('{c:"kf",id:"kfz",re:/Kefla SSJ2.* usa Aura Incontrolável/,src:ZAV.kfcampo,n:"Aura Incontrolável",sub:"usa a habilidade de campo"}];',
    '{c:"kf",id:"kfz",re:/Kefla SSJ2.* usa Aura Incontrolável/,src:ZAV.kfcampo,n:"Aura Incontrolável",sub:"usa a habilidade de campo"},'
    '{c:"gi",re:/Goku Instinto Superior Completo.* usa Jamais irei te perdoar/,src:ZAV.giult,n:"Jamais irei te perdoar!"}];')

open(f, 'w', encoding='utf-8').write(s); print('ok', len(s.encode()))
