# -*- coding: utf-8 -*-
"""Parte 1 do COMANDO da Temporada 1: os 16 ícones (138×138 png, arte do dono) com os nomes IMG.ui_pve_* / IMG.ui_pvp_*.
Os 12 que têm lugar no jogo trocam as chaves antigas (dsf_*, cq_ic_*); Honra, Série de promoção, Ranking por personagem
e Inatividade só ficam cadastrados (essas partes não existem no jogo). Roda depois de aplicar_t1_ui.py."""
import sys,re
F=sys.argv[1]
s=open(F,encoding='utf-8').read()
IDS=[l.split() for l in open('../ic138/ids.txt',encoding='utf-8') if l.strip()]
NOVO='Object.assign(IMG,{'+','.join(k+':"/_blob/'+i+'"' for k,f,i in IDS)+'});'
m=re.search(r'Object\.assign\(IMG,\{dsf_hub:.*?\}\);',s,re.S)
assert m and s.count('Object.assign(IMG,{dsf_hub:')==1
s=s[:m.start()]+NOVO+s[m.end():]
TROCA={'dsf_hub':'ui_pve_desafios','dsf_torre':'ui_pve_torre','dsf_sobre':'ui_pve_sobrevivencia','dsf_boss':'ui_pve_boss_rush',
 'dsf_mut':'ui_pve_mutadores','dsf_dia':'ui_pve_desafio_do_dia','dsf_sorteio':'ui_pve_sorteio_total','dsf_espelho':'ui_pve_espelho',
 'dsf_pers':'ui_pve_desafios_por_personagem','cq_ic_conq':'ui_pvp_conquistas','cq_ic_miss':'ui_pvp_missoes_semanais','cq_ic_temp':'ui_pvp_recompensa_de_temporada'}
for a,b in TROCA.items():
    n=s.count('"'+a+'"')+s.count('IMG.'+a)
    s=s.replace('"'+a+'"','"'+b+'"').replace('IMG.'+a,'IMG.'+b)
    assert n>0,a
def troca(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
# submenu Desafios: o ícone de cada modo vem do mapa dos modos; o menu aceita as chaves ui_pve_/ui_pvp_
troca('()=>showDesafios(m),i%7,"dsf_"+m]','()=>showDesafios(m),i%7,PVIC[m]]')
troca('/^dsf_/.test(ic)?glb(ic)','/^ui_pv[ep]_/.test(ic)?glb(ic)')
for a in TROCA:
    assert not re.search(r'\b'+a+r'\b',s),a
open(F,'w',encoding='utf-8').write(s)
print('ok')
