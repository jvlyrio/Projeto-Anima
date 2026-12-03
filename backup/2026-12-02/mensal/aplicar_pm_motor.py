# Desafios do mês: o resumo por personagem ganha dano, debuffs, cura e eliminações duplas/triplas.
# Só observa a partida (lê u.sx e a lista de eliminações). Nenhuma regra de combate muda.
import sys
F=sys.argv[1]; s=open(F,encoding='utf-8').read()
def troca(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
troca('''/* por personagem: eliminação tripla feita por ele e se ele caiu (Desafios por personagem) */
function evPc(s,K){const o={},gr={};(K||[]).forEach(x=>{const u=G.u[x.b];if(!u||u.sb)return;const g=x.b+"|"+x.t;gr[g]=(gr[g]||0)+1});
 G.u.forEach((x,i)=>{if(x.s!==s||x.sb||!C[x.c])return;let tri=0;Object.keys(gr).forEach(g=>{if(+g.split("|")[0]===i&&gr[g]>=3)tri++});o[x.c]={tri,caiu:(!x.alive||x.ks)?1:0}});return o}''',
'''/* por personagem (Desafios do mês): eliminações duplas/triplas feitas por ele (mk; tri = só triplas), se ele caiu,
   dano causado, debuffs aplicados e HP curado (as estatísticas da tela de fim, u.sx) */
function evPc(s,K){const o={},gr={};(K||[]).forEach(x=>{const u=G.u[x.b];if(!u||u.sb)return;const g=x.b+"|"+x.t;gr[g]=(gr[g]||0)+1});
 G.u.forEach((x,i)=>{if(x.s!==s||x.sb||!C[x.c])return;let tri=0,mk=0;Object.keys(gr).forEach(g=>{if(+g.split("|")[0]!==i)return;if(gr[g]>=3)tri++;if(gr[g]>=2)mk++});
  o[x.c]={tri,mk,caiu:(!x.alive||x.ks)?1:0,dano:Math.round(sv(x,"dmg")),deb:Math.round(sv(x,"deb")),cura:Math.round(sv(x,"heal"))}});return o}''')
open(F,'w',encoding='utf-8').write(s); print('ok')
