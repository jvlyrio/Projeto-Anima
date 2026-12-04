const ROS=Object.keys(C).filter(k=>k!="none"&&C[k]&&C[k].sk&&C[k].sk.length&&!C[k].sb&&!C[k].hid&&!C[k].inv&&!C[k].npc&&k!="mg");
let sd=7;const rnd=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648};const pick=a=>a[Math.floor(rnd()*a.length)];
const P=(tm)=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"x",intro:0,annB:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0};
let ruim=0,n=0;const ex=[];
for(let i=0;i<120;i++){const a=pick(ROS);let b=pick(ROS);while(b==a)b=pick(ROS);P([["none",pick(ROS),pick(ROS.filter(x=>x)),pick(ROS)].map((x,j)=>j==0?"none":x).filter((x,j,arr)=>j==0||arr.indexOf(x)==j).concat([]).slice(0,4).length==4?["none",...[...new Set(Array.from({length:6},()=>pick(ROS)))].slice(0,3)]:["none","gu","kir","lv"],["none",a,b,"mg"]]);
 G.cur=1;G.ki[1]=Math.floor(rnd()*5);G.zk[1]=Math.floor(rnd()*6);G.u.forEach(u=>u.cd=u.cd.map(()=>0));
 try{plan(1)}catch(e){continue}n++;const sp=spent();if(!(sp[0]<=G.ki[1]&&sp[1]<=G.zk[1])){ruim++;if(ex.length<3)ex.push({fila:G.q.map(q=>q.u.c+":"+C[q.u.c].sk[q.i].n),gasto:sp,tem:[G.ki[1],G.zk[1]]})}G.q=[]}
return {planos:n,nao_pagam:ruim,ex};
