const P=(tm)=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"x",intro:0,annB:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0;G.cur=0};
const R=[];
for(const modo of ["greedy","botPlan"]){P([["bo","gu","gd","g2"],["none","gg","sas","gi"]]);
 for(let i=0;i<4;i++){const l=G.cur;G.q=[];G.sel=null;
  if(modo=="greedy"||l==0){const b0=G.bp;G.bp=1;try{greedy(l)}finally{G.bp=b0}}else{G.cur=l;try{botBj()}catch(e){};botPlan(l)}
  const q=G.q.map(a=>a.u.c+":"+C[a.u.c].sk[a.i].n);RFZ=0;G.g2v=0;G.scr="p";endTurn();
  R.push({modo,t:G.t,lado:l,fila:q,usos:G.log.filter(x=>x.t==G.t-1&&/ usa /.test(x.m)).map(x=>x.m)})}}
return R;
