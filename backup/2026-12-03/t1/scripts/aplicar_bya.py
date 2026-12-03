# Conferência (servidor e online): aceita o Byakugou da Sakura ligado ou desligado pelo jogador antes de agir
# (clique na passiva, fora da fila). Só vale para a Sakura do lado que joga o turno e só 0 ou 1.
# A regra do Byakugou não muda: sakUse continua exigindo acúmulo para gastar.
import sys
f = sys.argv[1]; s = open(f, encoding='utf-8').read()
a = 'const OVPREU={bjp:1};'
b = 'for(const k of Object.keys(pre.u[i])){if(!OVPREU[k]){why="pre:u."+k;break}u[k]=pre.u[i][k]}if(why)break}'
a2 = 'const OVPREU={bjp:1,bya:1};'
b2 = ('for(const k of Object.keys(pre.u[i])){if(!OVPREU[k]){why="pre:u."+k;break}'
      'if(k==="bya"&&(u.c!=="sak"||u.s!==A.cur||![0,1].includes(pre.u[i][k]))){why="pre:u."+k;break}'
      'u[k]=pre.u[i][k]}if(why)break}')
assert s.count(a) == 1 and s.count(b) == 1, 'texto de origem não encontrado'
s = s.replace(a, a2).replace(b, b2)
open(f, 'w', encoding='utf-8').write(s)
print('ok')
