const P=(tm)=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"x",intro:0,annB:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0;G.cur=0};
const T=[];const d0=window.die,h0=window.hit,a0=window.add;
window.die=function(u,by){T.push("die("+u.c+") alive="+u.alive+" hp="+u.hp+" np="+np(u)+" rv="+u.rv+" st="+u.st.map(x=>x.k));const r=d0.apply(this,arguments);T.push(" -> die ret="+r+" alive="+u.alive+" hp="+u.hp);return r};
window.hit=function(sr,tg,b,ty,nb){T.push("hit("+sr.c+"→"+tg.c+","+b+","+ty+") alive="+tg.alive+" hp="+tg.hp);const r=h0.apply(this,arguments);T.push(" -> hit "+JSON.stringify(r)+" alive="+tg.alive+" hp="+tg.hp);return r};
window.add=function(u,k){T.push("add("+u.c+","+k+") alive="+u.alive);return a0.apply(this,arguments)};
P([["mik","kf","gu","sak"],["none","g2","a17","ar"]]);const k=G.u.find(u=>u.c=="kf"),g=G.u.find(u=>u.c=="g2");g.hp=3;a0(g,"PARAL",2);T.length=0;
G.su=k;C.kf.sk.find(s=>s.n=="Impacto Veloz!").fn(k,g);G.su=null;window.die=d0;window.hit=h0;window.add=a0;
return {T,g2:{alive:g.alive,hp:g.hp}};
