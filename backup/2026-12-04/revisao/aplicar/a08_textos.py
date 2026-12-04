"""Aprovado pelo dono em 04/12 (B06): os textos de habilidade deixam de citar o próprio personagem (padrão
"este personagem", que o jogo já usa). Só o texto muda; números e efeitos ficam iguais. Não entra na aba
Patch de Balanceamento (decisão do dono). Uso: python3 a08_textos.py entrada saida"""
import sys
s=open(sys.argv[1],encoding='utf8').read()
T=[
 ('A marca só termina se a Arale for derrotada em batalha.','A marca só termina se este personagem for derrotado em batalha.'),
 ('O efeito acaba se Kefla for derrotada.','O efeito acaba se este personagem for derrotado.'),
 ('O efeito acaba se Goku for derrotado.','O efeito acaba se este personagem for derrotado.'),
 ('Se Turles possuir BARREIRA ou ARMADURA','Se este personagem possuir BARREIRA ou ARMADURA'),
 ('Alterna entre Android 17 e Android 18.','Alterna entre as duas formas.'),
 ('Sasuke recebe INALVEJÁVEL por 1 turno.','este personagem recebe INALVEJÁVEL por 1 turno.'),
 ('A próxima habilidade de Sasuke custa −1 de Energia.','A próxima habilidade deste personagem custa −1 de Energia.'),
 ('troca as habilidades de Sasuke pelas do Susano.','troca as próprias habilidades pelas do Susano.'),
 ('Todas as habilidades de Naruto causam −10 de DANO','Todas as habilidades deste personagem causam −10 de DANO'),
 ('Todas as habilidades de Naruto custam −1 de Energia.','Todas as habilidades deste personagem custam −1 de Energia.'),
 ('Naruto recupera todo o HP,','Recupera todo o próprio HP,'),
 ('incluindo aliados (menos o próprio Eren).','incluindo aliados (menos ele mesmo).'),
 # texto atual dos Clones (troca de valores do balanceamento, com −5 escrito como \\u2212)
 ('S("nar",0,{t:"Todas as habilidades de Naruto causam \\u22125 de DANO','S("nar",0,{t:"Todas as habilidades deste personagem causam \\u22125 de DANO'),
 # Levi (mesmo padrão aprovado para o Sasuke; o texto está escrito com \\u00f3 e \\u2212)
 ('A pr\\u00f3xima habilidade de Levi custa \\u22121 de Energia.','A pr\\u00f3xima habilidade deste personagem custa \\u22121 de Energia.'),
]
# o texto do Turles aparece 2 vezes: no kit e na troca de valores do balanceamento (S("tu",3,...)); as duas mudam
DUAS={'Se Turles possuir BARREIRA ou ARMADURA'}
for a,b in T:
    n=s.count(a)
    assert n==(2 if a in DUAS else 1),(n,a)
    s=s.replace(a,b)
open(sys.argv[2],'w',encoding='utf8').write(s);print('ok',len(T))
