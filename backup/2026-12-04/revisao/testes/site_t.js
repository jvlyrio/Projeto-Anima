/* site montado: abre, tira a tela de chave (#nkm), passa pelas telas, joga uma partida inteira contra o bot e
   compara capturas estáveis (sem animação) entre o site original e o novo. Uso: node site_t.js <porta_orig> <porta_novo> <pasta> */
const {chromium}=require('playwright');const fs=require('fs');const [PO,PN,OUT]=[process.argv[2],process.argv[3],process.argv[4]||'/home/claude/revisao/capturas/site'];fs.mkdirSync(OUT,{recursive:true});
const INI=()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}));localStorage.setItem('za_nick','Teste');localStorage.setItem('za_perf','1');
 let s=42;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}};
const CSS='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important} #nkm,#bnr,video{display:none!important}';
const TELAS=[["menu","showMenu()"],["jogar","MSUB='play';MSEL=0;showMenu()"],["personagens","showChars()"],["ficha","showFicha('kf')"],["patch","showPatch()"],["perfil","showPerfil()"],["missoes","showMiss()"],["tutorial","showTut()"],["desafios","MSUB='dsf';MSEL=0;showMenu()"],["torre","showDesafios('torre')"],["cfg_som","showMenu();mmOpts('som')"],["cfg_img","showMenu();mmOpts('img')"],["cfg_dir","showMenu();mmOpts('dir')"],["montar","G.mode='t';G.bot=0;build()"]];
(async()=>{const b=await chromium.launch();const R={};
 for(const [tag,vp,mob] of [['pc',{width:1366,height:768},0],['pe',{width:390,height:844},1],['deitado',{width:844,height:390},1]])for(const [lado,port] of [['orig',PO],['novo',PN]]){
  const c=await b.newContext({viewport:vp,isMobile:!!mob,hasTouch:!!mob});await c.addInitScript(INI);const p=await c.newPage();const er=[],r404=[];
  p.on('pageerror',e=>er.push(String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|supabase|ERR_|net::/i.test(m.text()))er.push('console '+m.text().slice(0,200))});
  p.on('response',r=>{if(r.url().includes('127.0.0.1')&&r.status()>=400)r404.push(r.status()+' '+r.url().slice(22,100))});
  await p.goto('http://127.0.0.1:'+port+'/index.html');await p.waitForFunction(()=>typeof G!="undefined"&&G.scr=="m",null,{timeout:90000});await p.addStyleTag({content:CSS});await p.waitForTimeout(2500);
  for(const [t,js] of TELAS){await p.evaluate(js=>{document.querySelectorAll('.mmopt,#endov,#vsi,#pann,#bnr,#nws,#stv,#gpop').forEach(e=>e.remove());try{dClear()}catch(e){};G.scr="m";MSUB=null;try{eval(js)}catch(e){}},js);
   await p.waitForTimeout(1600);await p.screenshot({path:OUT+'/'+lado+'_'+tag+'_'+t+'.png'})}
  /* partida inteira contra o bot */
  const fim=await p.evaluate(async()=>{document.querySelectorAll('.mmopt,#vsi').forEach(e=>e.remove());G.bot=1;G.mode='d';G.tm=[['none','kf','gi','jw'],['none','black','gbk','g2']];G.cur=0;G.fd='cell';newGame();G.scr='p';let g=0;
   while(G.win==null&&g<200){g++;const l=G.cur;G.q=[];G.sel=null;if(l==1){botPlan(1)}else{G.sim=1;let q;try{q=greedy(0)}finally{G.sim=0}G.q=q}RFZ=0;G.g2v=0;G.scr='p';endTurn();RFZ=0;G.g2v=0;document.querySelectorAll('#g2v').forEach(e=>e.remove());await new Promise(z=>setTimeout(z,40))}
   return {win:G.win,turnos:g}});await p.waitForTimeout(1500);
  const img=await p.evaluate(()=>[...document.images].filter(i=>i.complete&&i.naturalWidth==0&&i.getAttribute('src')).map(i=>i.getAttribute('src').slice(0,60)).slice(0,5));
  (R[tag]=R[tag]||{})[lado]={fim,erros:er.slice(0,8),r404:r404.slice(0,8),imgQuebradas:img};await c.close()}
 console.log(JSON.stringify(R,null,1));await b.close()})();
