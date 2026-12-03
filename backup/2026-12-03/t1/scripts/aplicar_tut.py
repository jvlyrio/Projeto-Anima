# Aprender jogando (03/12/2026): o roteiro do 1º turno pedia Chega! (agora custa 2 de Energia) e mais duas habilidades,
# e o turno 1 só tem 2 de Energia: o guia travava no passo 3. Agora o 1º turno usa Ataque do dragão! (1) e
# Barreira Giratória (1), e os textos de dano, barreira e custo saem do kit em uso (não ficam velhos quando o kit mudar).
import sys
f=sys.argv[1];s=open(f,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:90]
    s=s.replace(a,b)
rep('const CSTEP=[\n',
 'const cTx=(c,i)=>{const t=String((C[c].sk[i]||{}).t||"").replace(/<[^>]+>/g,"").trim(),m=t.match(/^[^.]*\\./);return escH(m?m[0]:t)};\n'
 'const cCu=(c,i)=>{const k=C[c].sk[i],u=G.u.find(x=>x.s==0&&x.c==c);let n=k.ki||0;try{if(u)n=ck(u,k)}catch(e){}return n?"custa <b>"+n+" de Energia</b>":"<b>não custa Energia</b>"};\n'
 'const cNm=(c,i)=>escH(C[c].sk[i].n);\nconst cPt=(c,i)=>/[.!?]$/.test(C[c].sk[i].n)?" ":". ";\n'
 'const CSTEP=[\n')
rep('Na sua vez, cada lutador usa <b>1 habilidade</b>.",btn:"Começar"',
    'Na sua vez, cada lutador pode usar <b>1 habilidade</b>, se tiver Energia para pagar.",btn:"Começar"')
rep(''' {id:"sk1",el:()=>cSk("g2",0),t:()=>"<b>Passo 1 de 6</b> · Toque na habilidade que está brilhando no <b>Gohan SSJ2</b>: <b>Chega!</b> Ela causa <b>10 de dano</b> e <b>não custa Energia</b>.",done:()=>cS("g2",0)||cQ("g2")},''',
    ''' {id:"sk1",el:()=>cSk("g2",1),t:()=>"<b>Passo 1 de 4</b> · Toque na habilidade que está brilhando no <b>Gohan SSJ2</b>: <b>"+cNm("g2",1)+"</b>"+cPt("g2",1)+cTx("g2",1)+" Ela "+cCu("g2",1)+".",done:()=>cS("g2",1)||cQ("g2")},''')
rep('t:()=>"<b>Passo 2 de 6</b> · Agora toque num <b>inimigo</b>','t:()=>"<b>Passo 2 de 4</b> · Agora toque num <b>inimigo</b>')
rep('''t:()=>"<b>Passo 3 de 6</b> · Muito bem! Agora o <b>Android 17</b>: toque em <b>Barreira Giratória</b>. Ela dá <b>25 de BARREIRA</b> (um escudo) e custa <b>1 de Energia</b>.",''',
    '''t:()=>"<b>Passo 3 de 4</b> · Muito bem! Agora o <b>Android 17</b>: toque em <b>"+cNm("a17",2)+"</b>"+cPt("a17",2)+cTx("a17",2)+" A <b>BARREIRA</b> é um escudo. Ela "+cCu("a17",2)+".",''')
rep('t:()=>"<b>Passo 4 de 6</b> · Habilidades de ajuda','t:()=>"<b>Passo 4 de 4</b> · Habilidades de ajuda')
# o passo do Gohan Ultimate sai: com 2 de Energia no 1º turno não sobra para ele
a=s.find(' {id:"sk3",el:()=>cSk("gu",1)');b=s.find(' {id:"ki",',a)
assert a>0 and b>a and s.count(' {id:"sk3",el:()=>cSk("gu",1)')==1
s=s[:a]+s[b:]
rep('''t:()=>"Os três já têm um golpe. Aqui ficam os seus recursos. A <b>Energia</b> paga os golpes do dia a dia: você começou com 2 e gastou 2.''',
    '''t:()=>{let r=0;try{r=G.ki[0]-spent()[0]}catch(e){}return "Aqui ficam os seus recursos. A <b>Energia</b> paga os golpes do dia a dia: no primeiro turno você tem 2. "+(r>0?"Ainda sobra "+r+": se quiser, escolha um golpe para o <b>Gohan Ultimate</b>.":"Ela acabou, então o <b>Gohan Ultimate</b> fica sem golpe neste turno.")+"''')
rep(''' e só serve para as <b>ultimates</b>.",btn:"Entendi",done:T=>T.ki},''',''' e só serve para as <b>ultimates</b>."},btn:"Entendi",done:T=>T.ki},''')
rep('if(i<3&&cQ("g2"))i=Math.max(i,3);if(i<5&&cQ("a17"))i=Math.max(i,5);if(i<7&&(G.q||[]).filter(a=>a.u&&a.u.s==0).length>=3)i=Math.max(i,7);\n  if(i<9&&(document.getElementById("qord")||G.cur!=0))i=Math.max(i,9);',
    'if(i<3&&cQ("g2"))i=Math.max(i,3);if(i<5&&cQ("a17"))i=Math.max(i,5);\n  if(i<7&&(document.getElementById("qord")||G.cur!=0))i=Math.max(i,7);')
open(f,'w',encoding='utf-8').write(s);print('ok',len(s.encode()))
