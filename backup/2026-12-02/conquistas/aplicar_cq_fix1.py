# -*- coding: utf-8 -*-
"""Conquistas: o time do resumo da partida.
1) evLado pegava o lider (posicao 0 de G.tm) como se fosse personagem em campo.
2) PvP: no fim da partida o G.tm de cada aparelho nao e o time que jogou; o time vem das unidades do comeco da batalha."""
import sys
F=sys.argv[1]; s=open(F,encoding='utf-8').read()
def troca(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
troca('return{tm:((tm||[])[s]||[]).filter(k=>k&&k!=="none"&&C[k])','return{tm:((tm||[])[s]||[]).slice(1).filter(k=>k&&k!=="none"&&C[k])')
troca(' if(G.online)evNovo();else EVS={on:0};',' if(G.online){evNovo();EVS.tm=[0,1].map(s=>["none"].concat(G.u.filter(x=>x.s==s).map(x=>x.c)))}else EVS={on:0};')
troca(' const ev=evPartida(G.tm,EVS.rend==null?-1:EVS.rend);ev.eu=me;',' const ev=evPartida(EVS.tm||G.tm,EVS.rend==null?-1:EVS.rend);ev.eu=me;')
open(F,'w',encoding='utf-8').write(s); print('ok')
