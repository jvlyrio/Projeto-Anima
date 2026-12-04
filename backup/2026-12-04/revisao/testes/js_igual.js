/* confere que o JS minificado do site calcula igual ao motor legível (o mesmo que a Edge usa):
   joga partidas no site novo (bot de verdade, relógio de verdade), grava o registro e confere com o motor/<versao>.js no Node.
   Uso: node js_igual.js <porta> <pasta_site> <partidas> */
const {chromium}=require('playwright');const fs=require('fs');const [PORT,SITE,N]=[process.argv[2],process.argv[3],+process.argv[4]||6];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:768}});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}));localStorage.setItem('za_perf','1')});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('http://127.0.0.1:'+PORT+'/index.html');await p.waitForFunction(()=>typeof G!="undefined"&&G.scr=="m",null,{timeout:90000});await p.waitForTimeout(1500);
 const recs=[];const TIMES=[['none','kf','gi','jw'],['mik','g2','tu','sak'],['jw','mg','lv','sas'],['none','gu','a17','ar'],['nar','beast','black','gd'],['none','bo','kir','eren']];
 for(let n=0;n<N;n++){const r=await p.evaluate(async([n,T])=>{document.querySelectorAll('#nkm,#bnr,.mmopt,#vsi').forEach(e=>e.remove());
   G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0});G.tm=[T[n%T.length],T[(n+3)%T.length]];G.cur=0;G.fd=["cell","konoha","carth","maria","aincrad","makai"][n%6];try{blvSet(1+n%4)}catch(e){}newGame();G.scr='p';G.intro=0;G.annB=0;try{falTravaFim(1)}catch(e){}document.querySelectorAll('#vsi,#pann').forEach(e=>e.remove());
   let g=0;while(G.win==null&&g<400){g++;if(G.cur==0&&!G.inOn){G.sim=1;let q;try{q=greedy(0)}finally{G.sim=0}G.q=q;RFZ=0;G.g2v=0;G.scr='p';endTurn();document.querySelectorAll('#g2v').forEach(e=>e.remove())}await new Promise(z=>setTimeout(z,250))}
   const id=G.gid;try{recGuarda(id)}catch(e){}const pk=recLer(id);const sv=srvConfere(JSON.parse(JSON.stringify(pk)),{gid:pk.id});return {pk,win:G.win,turnos:g,naPagina:{ok:sv.ok,motivo:sv.motivo||null}}},[n,TIMES]);
  recs.push(r);console.log('partida',n,'vencedor',r.win,'turnos',r.turnos,'conferida na página:',JSON.stringify(r.naPagina))}
 await b.close();
 /* motor legível no Node, como a Edge */
 const v=JSON.parse(fs.readFileSync(SITE+'/versao.json','utf8')).v;const html='/tmp/motor_js_igual.html';fs.writeFileSync(html,'<script>'+fs.readFileSync(SITE+'/motor/'+v+'.js','utf8')+'</script>');
 process.argv[2]=html;require('/home/claude/fix/men/motor_carga.js');
 let ok=0;for(const r of recs){const sv=globalThis.__aqui('srvConfere')(JSON.parse(JSON.stringify(r.pk)),{gid:r.pk.id});const igual=sv.ok&&sv.ok===r.naPagina.ok;if(igual)ok++;else console.log('DIFERENTE',JSON.stringify({node:{ok:sv.ok,motivo:sv.motivo},pagina:r.naPagina}).slice(0,300))}
 console.log('motor legível (Node) aceitou igual à página:',ok,'de',recs.length,'| erros na página:',er.length,er.slice(0,3))})();
