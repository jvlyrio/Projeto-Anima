"""cópia de diagnóstico: cada catch vazio registra o erro em window.__SWL. Uso: python3 faz_dbg.py entrada.html saida.html mapa.json"""
import re,sys,json,bisect
s=open(sys.argv[1],encoding='utf8').read();n=[0]
def rep(m):
    n[0]+=1;return 'catch(%s){window.__SW&&__SW(%s,%d)}'%(m.group(1),m.group(1),n[0])
s2=re.sub(r'catch\((\w+)\)\{\}',rep,s).replace('.catch(()=>{})','.catch(e=>{window.__SW&&__SW(e,-1)})')
s2=s2.replace('<head>','<head><script>window.__SWL=[];window.__SW=function(e,i){try{var t=new Error().stack.split("\\n");__SWL.push({i:i,m:String(e&&e.message||e).slice(0,160),onde:(e&&e.stack||"").split("\\n").slice(1,2).join("").trim().slice(0,160),em:(t[2]||"").trim().slice(0,120)})}catch(x){}}</script>',1)
open(sys.argv[2],'w',encoding='utf8').write(s2)
pos=[m.start() for m in re.finditer(r'catch\((\w+)\)\{\}',s)];fn=[(m.start(),m.group(1)) for m in re.finditer(r'function (\w+)\s*\(',s)];fs=[f[0] for f in fn]
json.dump({k:(fn[bisect.bisect_right(fs,p)-1][1] if bisect.bisect_right(fs,p)>0 else '?') for k,p in enumerate(pos,1)},open(sys.argv[3],'w'))
print(n[0])
