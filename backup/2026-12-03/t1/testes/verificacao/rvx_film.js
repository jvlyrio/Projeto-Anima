const {chromium,abre,partida}=require('./rvx_lib');
(async()=>{const b=await chromium.launch();const {c,p}=await abre(b);await partida(p,[["none","kf","gd","sak"],["none","a17","gi","ar"]]);
 const casos=[["debuff",3,"add(G.u[3],'FRAG',2)"],["barreira",1,"G.u[1].br+=25"],["purifica",2,"G.u[2].st=G.u[2].st.filter(y=>!DB.includes(y.k))"],["dano crítico",4,"hit(G.u[0],G.u[4],30,'c')"],["esquiva",5,"G.u[5].st=G.u[5].st.filter(y=>y.k!='ESQ');add(G.u[5],'ESQ',2);G.ar=0;hit(G.u[0],G.u[5],20)"]];
 let n=0;for(const [nome,i,op] of casos){await p.evaluate(()=>{G.u.forEach(u=>{u.br=0;u.st=u.st.filter(y=>!["ESQ","IMUN","FRAG","EXP","BCURA"].includes(y.k))});if(true){add(G.u[2],"FRAG",2);add(G.u[2],"EXP",2);add(G.u[2],"BCURA",2)}render();RVXQ.length=0});await p.waitForTimeout(200);
  await p.evaluate(([i,op])=>{const A=G.u[i<3?3:0];rvxRe({k:"acao",u:G.u.indexOf(i==2?G.u[0]:A),sk:{t:"PURIFICA"}});G.su=i==2?G.u[0]:A;eval(op);G.su=null;G.ar=0;rvxPasso(null);render()},[i,op]);
  const bb=await p.evaluate(i=>{const r=document.querySelector('#b .fw[data-bu="'+i+'"]').closest(".u").getBoundingClientRect();return{x:Math.max(0,r.left-40),y:Math.max(0,r.top-70),w:Math.min(innerWidth,r.width+80),h:Math.min(220,r.height+110)}},i);
  for(const t of [80,220,380,600,900]){await p.waitForTimeout(t-(t>80?[80,220,380,600,900][[80,220,380,600,900].indexOf(t)-1]:0));await p.screenshot({path:'/tmp/film_'+n+'_'+t+'.png',clip:{x:bb.x,y:bb.y,width:Math.min(bb.w,600),height:bb.h}})}
  await p.waitForTimeout(800);n++}
 await b.close()})();
