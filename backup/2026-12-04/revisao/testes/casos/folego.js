const P=(tm)=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"x",intro:0,annB:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0;G.cur=0};
P([["jw","tu","sak","gu"],["none","kf","a17","ar"]]);const t=G.u.find(u=>u.c=="tu"),k=G.u.find(u=>u.c=="kf");
t.rv=0;add(t,"PARAL",2);t.hp=5;G.su=k;hit(k,t,30);G.su=null;const a={jwFs:t.jwFs,alive:t.alive,hp:t.hp};
G.su=k;const r1=hit(k,t,30);G.su=null;const b={hit:r1,jwFs:t.jwFs,alive:t.alive,hp:t.hp,rv:t.rv};
const h=heal(t,20);const c={cura:h,hp:t.hp};
return {a,b,c,log:G.log.slice(0,8).map(x=>x.m)};
