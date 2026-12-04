"""Manifesto: todo arquivo do site antes (original ec93712) e depois (trabalho), com tamanho, sha1 e situação."""
import os,hashlib,csv,sys
A,B,OUT='/home/claude/revisao/original/site','/home/claude/revisao/trabalho',sys.argv[1]
IGN={'jogo.html','PROGRESSO.md'}
def lista(r):
    d={}
    for p,ds,fs in os.walk(r):
        ds[:]=[x for x in ds if x not in('.git','rel','node_modules')]
        for f in fs:
            q=os.path.join(p,f);k=os.path.relpath(q,r)
            if k in IGN:continue
            b=open(q,'rb').read();d[k]=(len(b),hashlib.sha1(b).hexdigest()[:12])
    return d
a,b=lista(A),lista(B);rows=[];cont={'igual':0,'alterado':0,'novo':0,'removido':0}
for k in sorted(set(a)|set(b)):
    x,y=a.get(k),b.get(k)
    st='igual' if x and y and x[1]==y[1] else 'alterado' if x and y else 'novo' if y else 'removido'
    cont[st]+=1;rows.append([k,x[0] if x else '',x[1] if x else '',y[0] if y else '',y[1] if y else '',st])
with open(OUT,'w',newline='') as f:
    w=csv.writer(f,delimiter=';');w.writerow(['arquivo','bytes_antes','sha1_antes','bytes_depois','sha1_depois','situacao']);w.writerows(rows)
print(cont,'antes',round(sum(v[0] for v in a.values())/1048576,2),'MB depois',round(sum(v[0] for v in b.values())/1048576,2),'MB')
for r in rows:
    if r[5] in('removido',) or (r[5]=='alterado' and not r[0].startswith('media/')):print(r)
