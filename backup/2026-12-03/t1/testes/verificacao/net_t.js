// console e rede nas telas novas, com conta de teste (site local + réplica)
const { chromium } = require('./chv_e2e_base');const { contaVelha, limpaTela, W } = require('./cq_e2e');
(async()=>{const b=await chromium.launch();let falhas=0;
 for(const vp of [{width:1366,height:768},{width:390,height:844},{width:844,height:390}]){
  const P=await contaVelha(b,'t.veterano@teste.local','10.50.0.'+vp.width%200,vp);const p=P.p;const ruins=[],cons=[];
  p.on('requestfailed',r=>ruins.push('falhou '+r.url().slice(0,90)+' '+(r.failure()||{}).errorText));
  p.on('response',r=>{if(r.status()>=400)ruins.push(r.status()+' '+r.request().method()+' '+r.url().slice(0,100))});
  p.on('console',m=>{if(m.type()==='error')cons.push(m.text().slice(0,140))});
  const passo=async(n,f)=>{await limpaTela(p);try{await p.evaluate(f)}catch(e){p._e.push(n+': '+e.message.slice(0,100))}await W(1800)};
  await passo('menu dsf',()=>{MSUB='dsf';MSEL=0;showMenu()});
  for(const m of ['torre','sobre','boss','mut','dia','sorteio','espelho'])await passo(m,m=>showDesafios(m));
  await passo('molduras',()=>{PFED=null;PFTAB='mo';showPerfil(null,{ed:1})});
  await passo('bordas',()=>{document.getElementById('surc')?.remove();PFED=null;PFTAB='bo';showPerfil(null,{ed:1})});
  await passo('lobby pm',()=>{document.getElementById('surc')?.remove();LBM='pm';showLobby()});
  await passo('conquistas',()=>{document.getElementById('surc')?.remove();if(typeof showConquistas=='function')showConquistas();else if(typeof cqAbre=='function')cqAbre()});
  await passo('perfil',()=>{document.getElementById('surc')?.remove();showPerfil(null)});
  const r={vp:vp.width+'x'+vp.height,erros_js:p._e,console:cons.filter(x=>!/favicon|realtime\/v1\/websocket/.test(x)),ws:cons.filter(x=>/realtime/.test(x)).length,rede:ruins};const ok=!r.erros_js.length&&!r.console.length&&!r.rede.length;if(!ok)falhas++;
  console.log((ok?'OK    ':'FALHOU')+' '+JSON.stringify(r).slice(0,900));await P.c.close()}
 console.log('falhas',falhas);await b.close();process.exit(0)})()
