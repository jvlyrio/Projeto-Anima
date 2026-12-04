const P=(tm)=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"x",intro:0,annB:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());G.g2v=0;RFZ=0};
const R={bot:[],jogador:null};
for(let n=0;n<12;n++){P([["none","gu","kir","lv"],["none","gu","a17","mg"]]);G.cur=1;G.ki[1]=2;G.zk[1]=3;G.u.forEach(u=>u.cd=u.cd.map(()=>0));
 try{plan(1)}catch(e){R.bot.push("erro "+e);continue}const sp=spent();R.bot.push({fila:G.q.map(a=>a.u.c+":"+C[a.u.c].sk[a.i].n),gasto:sp,tem:[G.ki[1],G.zk[1]],paga:sp[0]<=G.ki[1]&&sp[1]<=G.zk[1]});G.q=[]}
/* jogador: Kamehameha (Essência) e depois Chuva de Energia (grátis por ser a 2ª); trocar a ordem faria a Chuva custar 2 */
P([["none","mg","a17","gu"],["none","gu","a17","lv"]]);G.cur=0;G.ki[0]=1;G.zk[0]=3;const mg=G.u.find(u=>u.c=="mg"&&u.s==0);mg.cd=mg.cd.map(()=>0);
const iK=C.mg.sk.findIndex(k=>/Kaaa/.test(k.n)),iC=C.mg.sk.findIndex(k=>k.n=="Chuva de Energia");const alvo=G.u.find(u=>u.s==1);
pick(mg,iK);if(G.sel)try{tgClick(alvo)}catch(e){};const q1=G.q.map(a=>C.mg.sk[a.i].n);
if(G.q.length<1){qpush({u:mg,i:iK,t:alvo})}if(G.q.length<2)qpush({u:mg,i:iC,t:alvo});
const antes=G.q.map(a=>C.mg.sk[a.i].n),sp0=spent();openOrder();await new Promise(r=>setTimeout(r,200));
const bts=[...document.querySelectorAll('#qord .qoar button')];const r1=bts.find(b=>b.getAttribute('aria-label')=="Usar depois"&&!b.disabled);if(r1)r1.click();await new Promise(r=>setTimeout(r,200));
R.jogador={antes,gastoAntes:sp0,tem:[G.ki[0],G.zk[0]],depois:G.q.map(a=>C.mg.sk[a.i].n),gastoDepois:spent(),aviso:(document.querySelector('#qord .qoav')||{}).textContent||null};try{closeOrder()}catch(e){}
return R;
