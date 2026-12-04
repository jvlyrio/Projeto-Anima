"""compara capturas de duas pastas: porcentagem de pixels diferentes (>24 de diferença em algum canal)"""
import sys,glob,os
from PIL import Image,ImageChops
a,b=sys.argv[1],sys.argv[2];R=[]
for f in sorted(glob.glob(a+'/*.png')):
    g=os.path.join(b,os.path.basename(f))
    if not os.path.exists(g):R.append((os.path.basename(f),'falta'));continue
    x,y=Image.open(f).convert('RGB'),Image.open(g).convert('RGB')
    if x.size!=y.size:R.append((os.path.basename(f),'tamanho %s %s'%(x.size,y.size)));continue
    d=ImageChops.difference(x,y).convert('L').point(lambda v:255 if v>24 else 0)
    n=sum(1 for v in d.getdata() if v);R.append((os.path.basename(f),round(100*n/(x.size[0]*x.size[1]),2)))
import json;print(json.dumps([r for r in R if r[1]!=0.0]));print('iguais:',sum(1 for r in R if r[1]==0.0),'de',len(R))
