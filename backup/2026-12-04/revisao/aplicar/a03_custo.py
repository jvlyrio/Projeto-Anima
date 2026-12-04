"""ETAPA 2, B03: mudar a ordem da fila podia deixar a Energia negativa (o 2º golpe do Mini Goku SSJ4 sai de graça,
então o custo depende da ordem). Vale para o bot Extremo (testa permutações da fila sem conferir o custo) e para o
jogador (janela "Ordem das habilidades"). Uso: python3 a03_custo.py entrada saida"""
import sys
s=open(sys.argv[1],encoding='utf8').read()
def troca(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b)
troca('function spent(){return G.q.reduce((a,x)=>{const k=C[x.u.c].sk[x.i];return[a[0]+ck(x.u,k,x),a[1]+cz(x.u,k,x)]},[0,0])}',
      'function spent(){return G.q.reduce((a,x)=>{const k=C[x.u.c].sk[x.i];return[a[0]+ck(x.u,k,x),a[1]+cz(x.u,k,x)]},[0,0])}\n/* a fila inteira, na ordem em que está, cabe na Energia e na Essência do lado s */\nfunction qPaga(s){const p=spent();return p[0]<=G.ki[s]&&p[1]<=G.zk[s]}')
troca('perms(x.q).slice(1).forEach(q=>{const S=snap();G.cur=P;G.q=q.slice();run();',
      'perms(x.q).slice(1).forEach(q=>{G.cur=P;G.q=q.slice();if(!qPaga(P))return;const S=snap();G.cur=P;G.q=q.slice();run();')
troca('const mv=(a,b)=>{if(b<0||b>=G.q.length||a===b){draw();return}const x=G.q.splice(a,1)[0];G.q.splice(b,0,x);G.q.forEach((q,k)=>q.o=k+1);G.qo=G.q.length;render();draw()};',
      'const mv=(a,b)=>{if(b<0||b>=G.q.length||a===b){draw();return}const ant=G.q.slice(),x=G.q.splice(a,1)[0];G.q.splice(b,0,x);\n  /* nessa ordem a fila custaria mais do que o time tem (ex.: o golpe grátis do Mini Goku SSJ4 mudou de lugar): volta como estava */\n  if(!qPaga(G.cur)){G.q=ant;draw();box.append(mk("p","qoe qoav","Nessa ordem falta Energia ou Essência para todas as habilidades."));return}\n  G.q.forEach((q,k)=>q.o=k+1);G.qo=G.q.length;render();draw()};')
troca('function botPlan(P,lv){lv=lv==null?blv():lv;if(lv>=4)return plan(P);',
      '/* o bot nunca entrega uma fila que não consegue pagar: se a ordem escolhida custar mais do que tem,\n   procura outra ordem dos mesmos golpes que caiba; se nenhuma couber, tira golpes do fim */\nfunction qAjusta(P){if(qPaga(P))return;const q0=G.q.slice();if(q0.length<=4)for(const q of perms(q0)){G.q=q;if(qPaga(P)){G.q.forEach((a,k)=>a.o=k+1);return}}\n let q=q0.slice();while(q.length){q.pop();G.q=q;if(qPaga(P))return}G.q=[]}\nfunction botPlan(P,lv){const r=botPlan0(P,lv);try{qAjusta(P==null?G.cur:P)}catch(e){}return r}\nfunction botPlan0(P,lv){lv=lv==null?blv():lv;if(lv>=4)return plan(P);')
open(sys.argv[2],'w',encoding='utf8').write(s);print('ok')
