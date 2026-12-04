/* Gohan SSJ2 com 3 de HP e PARALISIA leva Impacto Veloz da Kefla, com a Mikasa líder do outro lado */
const P=(tm)=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"x",intro:0,annB:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0;G.cur=0};
const R={};
for(const [nome,lider,paral] of [["mikasa líder + paralisia","mik",1],["sem líder + paralisia","none",1],["mikasa líder sem paralisia","mik",0]]){
 P([[lider,"kf","gu","sak"],["none","g2","a17","ar"]]);const k=G.u.find(u=>u.c=="kf"),g=G.u.find(u=>u.c=="g2");g.hp=3;if(paral)add(g,"PARAL",2);G.log.length=0;
 G.su=k;C.kf.sk.find(s=>s.n=="Impacto Veloz!").fn(k,g);G.su=null;
 R[nome]={g2:{alive:g.alive,hp:g.hp,rv:g.rv,st:g.st.map(x=>x.k)},log:G.log.map(x=>x.m).reverse()}}
return R;
