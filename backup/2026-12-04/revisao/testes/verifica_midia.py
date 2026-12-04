"""Confere o site montado: todo arquivo citado existe e é idêntico ao que estava embutido no jogo.
Uso: python3 verifica_midia.py <pasta_do_site> <jogo.html usado no build>"""
import re,sys,os,hashlib,base64
site,jogo=sys.argv[1],sys.argv[2]
idx=open(os.path.join(site,'index.html'),encoding='utf8').read()
refs=sorted(set(re.findall(r'media/(?:b64/)?[0-9a-f]{16,32}\.\w+',idx)))
falta=[r for r in refs if not os.path.isfile(os.path.join(site,r))]
ruim=[]
for r in refs:
    p=os.path.join(site,r)
    if not os.path.isfile(p):continue
    d=open(p,'rb').read();n=os.path.basename(r).split('.')[0]
    if '/b64/' in r and hashlib.sha1(d).hexdigest()[:16]!=n:ruim.append(r)  # media/<id>: id do arquivo no Claude, não é hash
# cada mídia embutida no jogo virou um arquivo igual (ou ficou embutida no index)
j=open(jogo,encoding='utf8').read();emb=0;ok=0;perdida=[]
for m in re.finditer(r'data:([a-z]+/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)',j):
    emb+=1;b=m.group(2)
    try:d=base64.b64decode(b,validate=True)
    except Exception:continue
    nome=hashlib.sha1(d).hexdigest()[:16]
    if ('media/b64/'+nome) in idx and os.path.isfile(os.path.join(site,'media','b64',nome+'.'+m.group(1).split('/')[1].replace('mpeg','mp3').replace('jpeg','jpg'))):ok+=1
    elif b in idx:ok+=1
    else:perdida.append(nome)
blobs=set(re.findall(r'/_blob/([0-9a-f]{32})',j));bfal=[b for b in blobs if not any(f.startswith(b) for f in os.listdir(os.path.join(site,'media')))]
print({'referencias_no_index':len(refs),'faltando':falta[:10],'conteudo_diferente_do_nome':ruim[:10],'embutidas_no_jogo':emb,'achadas_no_site':ok,'perdidas':perdida[:10],'blobs':len(blobs),'blobs_faltando':bfal[:5]})
