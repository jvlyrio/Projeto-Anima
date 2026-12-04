"""ETAPA 2, B01 e B02: golpe e derrota em alvo já derrotado; cura e dano em quem está sem corpo (Fôlego final).
Uso: python3 a01_motor.py <entrada.html> <saida.html>"""
import sys
s=open(sys.argv[1],encoding='utf8').read()
def troca(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:80])
    s=s.replace(a,b)
# B01: hit() num alvo que já saiu (derrotado) não faz nada; idem para quem está sem corpo (Fôlego final)
troca('function hit(sr,tg,b,ty="n",nb){\n /* DANO FIXO e exatamente o numero da habilidade: nenhum buff soma, nenhum debuff tira */\n const fx=(ty==="f");\n',
      'function hit(sr,tg,b,ty="n",nb){\n /* DANO FIXO e exatamente o numero da habilidade: nenhum buff soma, nenhum debuff tira */\n const fx=(ty==="f");\n /* alvo já derrotado (o golpe continuou depois da queda) ou sem corpo no Fôlego final: nada acontece,\n    senão a derrota, o reviver e as recompensas de abate rodavam de novo */\n if(!tg||!tg.alive||tg.jwFs)return{d:0,k:0};\n')
# B01: die() de quem já está derrotado não roda de novo (reviver, sombra do Jin Woo, abate do Levi, melhoria do Boss rush)
troca('function die(u,by){','function die(u,by){if(!u||!u.alive)return 0;/* já derrotado: a derrota não roda duas vezes */')
# B02: quem está sem corpo (Fôlego final) não recebe cura
troca('function heal(x,n){if(has(x,"BCURA")||!x.alive){','function heal(x,n){if(x&&x.jwFs)return 0;/* sem corpo (Fôlego final): não recebe cura */if(has(x,"BCURA")||!x.alive){')
open(sys.argv[2],'w',encoding='utf8').write(s)
print('ok')
