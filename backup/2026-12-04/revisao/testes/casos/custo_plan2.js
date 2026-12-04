const P=(tm)=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"x",intro:0,annB:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0};
let ruim=0,n=0;const ex=[];
for(const tm of [[["none","lv","sas","mg"],["none","gbk","a17","bo"]],[["none","gu","a17","mg"],["za","lv","kir","mik"]]])for(let ki=0;ki<=5;ki++)for(let zk=0;zk<=5;zk++){P([tm[1],tm[0]]);G.cur=1;G.ki[1]=ki;G.zk[1]=zk;G.u.forEach(u=>u.cd=u.cd.map(()=>0));
 try{plan(1)}catch(e){continue}n++;const sp=spent();if(!(sp[0]<=G.ki[1]&&sp[1]<=G.zk[1])){ruim++;if(ex.length<3)ex.push({fila:G.q.map(q=>q.u.c+":"+C[q.u.c].sk[q.i].n),gasto:sp,tem:[G.ki[1],G.zk[1]]})}G.q=[]}
return {planos:n,nao_pagam:ruim,ex};
