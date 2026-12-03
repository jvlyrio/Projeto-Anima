// modo demonstração dos Desafios no arquivo do link de teste (sem conta, sem servidor)
const {chromium}=require('playwright');const R=require('./rota');
const SHOT='/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/DEMO_';
(async()=>{const b=await chromium.launch();const out=[];let falhas=0;const reg=(id,t,ok,i)=>{if(!ok)falhas++;out.push((ok?'OK    ':'FALHOU')+' '+id+' '+t+'  -> '+i)};
 for(const [nm,vp] of [['pc',{width:1366,height:768}],['cel',{width:390,height:844}]]){
 const c=await b.newContext({viewport:vp});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));if(!localStorage.getItem('za_termos'))localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));
 await p.goto('file://'+(process.argv[2]||'/mnt/user-data/outputs/z-arena.html'));await p.waitForTimeout(2500);
 await p.addScriptTag({path:'./pve_demo.js'});
 const W=ms=>p.waitForTimeout(ms);const ev=(f,a)=>p.evaluate(f,a);
 const esp=async(f,ms)=>{try{await p.waitForFunction(f,null,{timeout:ms||10000});return true}catch(e){return false}};
 await ev(()=>{try{BQ=[];['bnr','nws','nkm'].forEach(i=>document.getElementById(i)?.remove())}catch(e){}MSUB='off';MSEL=0;showMenu()});await W(800);
 await ev(()=>[...document.querySelectorAll('.mmit')].find(x=>/Desafios/.test(x.textContent)).click());await W(900);
 const sub=await ev(()=>({t:document.querySelector('.mmhd h1').textContent,it:[...document.querySelectorAll('.mmit')].map(x=>x.textContent+':'+((x.querySelector('img')||{}).getAttribute?x.querySelector('img').getAttribute('src').slice(0,16):''))}));
 reg(nm+'.0','Desafios abre um menu igual ao principal com os 7 modos e Voltar (sem Desafios por personagem)',sub.t==='Desafios'&&sub.it.length===8&&sub.it.slice(0,7).every(x=>/_blob/.test(x))&&!sub.it.some(x=>/por personagem/.test(x)),sub.it.join(' | '));
 await p.screenshot({path:SHOT+nm+'_menu.png'});
 await ev(()=>[...document.querySelectorAll('.mmit')].find(x=>/Torre/.test(x.textContent)).click());
 const okHub=await esp(()=>!!document.querySelector('.dsfpg.dsf-torre .dsfcf')&&!!document.querySelector('.dsfdemo'));
 const pg=await ev(()=>[...document.querySelectorAll('.dsfsec h3')].map(x=>x.textContent).join(',')+' · '+document.querySelector('.pghd h1').textContent);
 reg(nm+'.1','Cada modo abre a sua tela: faixa, Seus pontos, Como funciona e Recompensas (demonstração sem conta)',okHub&&/Seus pontos/.test(pg)&&/Como funciona/.test(pg)&&/Recompensas/.test(pg),pg);
 await p.screenshot({path:SHOT+nm+'_torre.png'});
 for(const m of ['sobre','boss','mut','dia','sorteio','espelho']){await ev(m=>showDesafios(m),m);await W(400);await p.screenshot({path:SHOT+nm+'_'+m+'.png'})}
 await ev(()=>document.querySelector('.pgbk').click());await W(600);
 const volta=await ev(()=>document.querySelector('.mmhd h1').textContent+':'+MSEL);reg(nm+'.1b','Voltar da tela do modo leva ao menu Desafios',/^Desafios/.test(volta),volta);
 const monta=async(sel,btn,T)=>{await ev(m=>showDesafios(m),sel.slice(5));await W(400);await ev(([s,b])=>[...document.querySelectorAll(s+' button')].find(x=>x.textContent.startsWith(b)).click(),[sel,btn]);await esp(()=>!!document.querySelector('.dsfesc'));
  await ev(T=>{[...document.querySelectorAll('.dsfslot')].forEach(s=>{if(!s.classList.contains('e'))s.click()});T.forEach(k=>{const b=[...document.querySelectorAll('.dsfpk')].find(x=>x.querySelector('img').getAttribute('src')===IMG[k+'_f']);if(b&&!b.disabled)b.click()});[...document.querySelectorAll('.dsfesc button')].find(x=>x.textContent==='Confirmar time').click()},T);
  return esp(()=>!!document.querySelector('.dsfpre'))};
 const lutar=async()=>{await ev(()=>[...document.querySelectorAll('.dsfpre button')].find(x=>x.textContent==='Lutar').click());return esp(()=>G.scr==='p'&&!!G.pve&&G.u.length>0)};
 const joga=async(render)=>{let n=0;const t0=Date.now();while(Date.now()-t0<300000){if(await ev(()=>G.win!=null))break;
   if(render&&n>=render){await ev(()=>document.querySelector('.surfix')?.click());await W(500);await ev(()=>document.querySelector('#surc .qok')?.click());await W(1500);continue}
   const minha=await ev(()=>G.cur===0&&G.win==null&&!G.g2v&&!document.getElementById('g2v')&&!document.getElementById('vsi'));
   if(minha){await ev(()=>{document.querySelector('.g2sk')?.click();G.q=[];G.sel=null;const b0=G.bp,s0=G.sim;try{botPlan(0,4)}finally{G.bp=b0;G.sim=s0}G.cur=0;render();endTurn()});n++}
   else await ev(()=>{document.querySelector('.g2sk')?.click();if(document.getElementById('vsi'))try{inEnd()}catch(e){}});await W(900)}return n};
 const fim=async()=>{await esp(()=>!!document.getElementById('endov')&&PVE.fim&&PVE.fim.st==='ok',30000);const t=await ev(()=>document.getElementById('endov').textContent);
  await ev(()=>[...document.querySelectorAll('#endov button')].find(x=>/Continuar/.test(x.textContent)).click());await esp(()=>!!document.querySelector('.dsfres'));
  return{t,pop:await ev(()=>(document.querySelector('.dsfres')||{}).textContent||''),p:await ev(()=>PVE.fim&&PVE.fim.r.pve)}};
 const fecha=()=>ev(()=>{const b=[...document.querySelectorAll('#surc button')].find(x=>x.textContent==='Fechar');if(b)b.click();else document.getElementById('surc')?.remove()});
 const T1=['tu','gu','nar','sas'];
 if(nm==='pc'){
  // Torre: joga o andar 1 inteiro
  let ok=await monta('.dsf-torre','Nova subida',T1);reg('pc.2','Torre: montar o time e ver o andar 1',ok,await ev(()=>document.querySelector('.dsfpre').textContent.slice(0,90)));
  await p.screenshot({path:SHOT+'pc_pre.png'});
  ok=await lutar();await ev(()=>G.u.filter(u=>u.s===1).forEach(u=>{u.hp=1}));/* só no teste: inimigos com 1 de HP para ver o caminho da vitória */const st=await ev(()=>({id:G.pve.id,gid:G.gid,fd:G.fd,blv:blv(),tm:G.tm}));reg('pc.3','A luta abre com os dados da demonstração',ok&&st.gid===st.id&&st.blv===2,JSON.stringify(st).slice(0,160));
  const n=await joga();const F=await fim();reg('pc.4','Fim da luta: resultado na tela, sem servidor',F.p&&['v','d'].includes(F.p.estado)&&/Vitória|Derrota/i.test(F.pop),n+' turnos · '+F.pop.slice(0,120));
  await p.screenshot({path:SHOT+'pc_res.png'});
  if(F.p.estado==='v'){await ev(()=>[...document.querySelectorAll('.dsfres button')].find(x=>/Próximo andar/.test(x.textContent)).click());await esp(()=>!!document.querySelector('.dsfpre'));
   const pre2=await ev(()=>document.querySelector('.dsfpre').textContent);await lutar();const hp=await ev(()=>G.u.filter(u=>u.s===0&&!u.sb).map(u=>u.c+':'+u.hp));
   reg('pc.5','Andar 2 começa com o HP que sobrou',/Andar 2/.test(pre2)&&hp.length>0&&JSON.stringify(F.p.corrida.car.hp)===JSON.stringify(Object.fromEntries(hp.map(x=>[x.split(':')[0],+x.split(':')[1]]))),hp.join(' ')+' · '+JSON.stringify(F.p.corrida.car.hp));
   await joga(1);await fim();await fecha()} else {reg('pc.5','Andar 2 (só com vitória no 1)',true,'perdeu o andar 1: pulado');await fecha()}
  // Boss rush: chefe 1 com modificador, rende
  
  ok=await monta('.dsf-boss','Começar',T1);const pb=await ev(()=>document.querySelector('.dsfpre').textContent);reg('pc.6','Boss rush: chefe 1 de 5 com o modificador',ok&&/Chefe 1 de 5/.test(pb)&&/Energia/.test(pb),pb.slice(0,120));
  await lutar();const mods=await ev(()=>G.pve.mods);await joga(1);const FB=await fim();reg('pc.7','Boss rush: modificador na luta e derrota encerra',mods&&mods.ki===1&&FB.p.corrida&&FB.p.corrida.fim,JSON.stringify(mods)+' · '+FB.pop.slice(0,80));await fecha();
  // Mutador: troca de regra e Meia vida
  
  await ev(()=>showDesafios('mut'));await W(300);for(let i=0;i<7;i++){const r=await ev(()=>PVE.hub.mut.regra);if(r==='meio_hp')break;await ev(()=>[...document.querySelectorAll('.dsfdemo button')].find(x=>/Trocar o mutador/.test(x.textContent)).click());await W(300)}
  ok=await monta('.dsf-mut','Jogar',T1);await lutar();const meio=await ev(()=>({r:G.pve.mut,hp:G.u.filter(u=>!u.sb).map(u=>u.hp+'/'+u.mx)}));reg('pc.8','Mutador da semana (Meia vida) vale na luta',ok&&meio.r==='meio_hp'&&meio.hp.every(x=>+x.split('/')[0]<=Math.ceil(+x.split('/')[1]/2)),JSON.stringify(meio));
  await joga(1);await fim();await fecha();
  // Desafio do dia, Sorteio, Espelho
  
  await ev(()=>showDesafios('dia'));await W(300);await ev(()=>[...document.querySelectorAll('.dsf-dia button')][0].click());await esp(()=>!!document.querySelector('.dsfpre'));const pd=await ev(()=>document.querySelector('.dsfpre').textContent);
  reg('pc.9','Desafio do dia com a meta',/Meta do dia/.test(pd),pd.slice(0,120));await ev(()=>[...document.querySelectorAll('.dsfpre button')].find(x=>x.textContent==='Voltar').click());
  await ev(()=>showDesafios('sorteio'));await W(300);await ev(()=>[...document.querySelectorAll('.dsf-sorteio button')].find(x=>/Sortear os times/.test(x.textContent)).click());await W(500);
  const s1=await ev(()=>JSON.stringify(PVE.hub.sorteio.atual));await ev(()=>[...document.querySelectorAll('.dsf-sorteio button')].find(x=>/Sortear de novo/.test(x.textContent)).click());await W(500);
  const s2=await ev(()=>JSON.stringify(PVE.hub.sorteio.atual)),sem=await ev(()=>![...document.querySelectorAll('.dsf-sorteio button')].some(x=>/Sortear de novo/.test(x.textContent)));
  await ev(()=>[...document.querySelectorAll('.dsf-sorteio button')].find(x=>/Aceitar/.test(x.textContent)).click());await esp(()=>!!document.querySelector('.dsfpre'));await lutar();
  const tm=await ev(()=>JSON.stringify(G.tm));reg('pc.10','Sorteio: troca uma vez e luta com os times sorteados',s1!==s2&&sem&&tm===JSON.stringify(JSON.parse(s2).tm),tm);await joga(1);await fim();await fecha();
  
  ok=await monta('.dsf-espelho','Montar o time',T1);await lutar();const esp2=await ev(()=>({tm:G.tm,ann:G.ann}));reg('pc.11','Espelho: mesmo time e mesmo líder',ok&&JSON.stringify(esp2.tm[0])===JSON.stringify(esp2.tm[1])&&esp2.ann===1,JSON.stringify(esp2));
  await joga(1);await fim();await fecha();
  // treino depois: sem nada dos Desafios
  await ev(()=>{G.bot=1;G.online=0;G.mode='t';G.fd=null;G.tm=[['tu','gu','nar','sas'],['none','mik','kir','tr']];newGame();G.intro=0;G.scr='p';render()});
  const tr=await ev(()=>({pve:G.pve,cheio:G.u.filter(u=>!u.sb).every(u=>u.hp===u.mx)}));reg('pc.12','Treino depois da demonstração sem regra dos Desafios',tr.pve===null&&tr.cheio,JSON.stringify(tr));
 } else {
  await monta('.dsf-espelho','Montar o time',T1);await p.screenshot({path:SHOT+'cel_pre.png'});
  const bx=await ev(()=>{const r=document.querySelector('.dsfpre').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth});reg('cel.2','Celular: janela de antes da luta cabe na tela',bx,String(bx));
 }

 // ---- Desafios do mês na demonstração (lobby da ranqueada) ----
 const lob=async()=>{await ev(()=>{document.getElementById('surc')?.remove();try{endClose()}catch(e){}LBM='pm';showLobby()});return esp(()=>!!document.querySelector('.pmpan .pmgr .pmpc')&&!!document.querySelector('.pmdemo'),15000)};
 let okL=await lob();const L0=await ev(()=>({k:PM.d.pers.map(x=>x.k),c:document.querySelector('.pmcont b').textContent,n:document.querySelectorAll('.pmpc .pmdl li').length,
   inc:PM.d.pers.filter(p=>p.des.some(d=>(d.tipo==='cura'&&!cls(p.k).includes('Suporte'))||(d.tipo==='deb'&&!cls(p.k).includes('Debuffer'))||((d.tipo==='dano'||d.tipo==='multi')&&!cls(p.k).some(c=>['Assassino','Blaster','Lutador','Carregador'].includes(c))))).map(p=>p.k)}));
 reg(nm+'.m1','Lobby: Desafios do mês na demonstração (5 personagens, 15 desafios, 0/15, nenhum desafio fora da classe)',okL&&L0.k.length===5&&L0.n===15&&L0.c==='0/15'&&!L0.inc.length,JSON.stringify(L0));
 await p.screenshot({path:SHOT+nm+'_pm_lobby.png'});
 if(nm==='pc'){
  // uma luta dos Desafios com um personagem em destaque conta no mês (dano, debuffs ou cura pelas estatísticas da luta)
  const k0=L0.k[0],resto=['tu','gu','nar','sas','kir','tr','ab','lv'].filter(k=>!L0.k.includes(k));const T2=[resto[0],k0,resto[1],resto[2]];
  const ok2=await monta('.dsf-espelho','Montar o time',T2);await lutar();await ev(()=>G.u.filter(u=>u.s===1).forEach(u=>{u.hp=1}));await joga();const F2=await fim();
  await fecha();await lob();const L1=await ev(k=>PM.d.pers.find(x=>x.k===k).des.map(d=>d.tipo+':'+d.valor),k0);
  reg('pc.m2','Luta dos Desafios com personagem em destaque conta no mês',ok2&&L1.some(x=>+x.split(':')[1]>0),T2.join(',')+' · '+F2.p.estado+' · '+L1.join(' '));
  // completar tudo: aviso de mês completo (moldura em breve)
  let parcial='';for(let i=0;i<16;i++){const c=await ev(()=>document.querySelector('.pmcont b')?.textContent);if(c==='15/15')break;if(c==='9/15')parcial=await ev(()=>({sem:!document.querySelector('#surc .pmok'),txt:document.querySelector('.pmrc p')?.textContent}));
   await ev(()=>[...document.querySelectorAll('.pmdemo button')].find(x=>/Completar um desafio/.test(x.textContent)).click());await W(500)}
  reg('pc.m2b','9 de 15: sem aviso e recompensa ainda bloqueada',parcial&&parcial.sem&&/Complete os 15/.test(parcial.txt||''),JSON.stringify(parcial));
  const okC=await esp(()=>!!document.querySelector('#surc .pmok'),8000);
  const C1=await ev(()=>document.querySelector('#surc')?.innerText||'');reg('pc.m3','Todos os desafios: aviso com título e moldura em breve',okC&&/em breve/i.test(C1)&&/Desafios de/i.test(C1),C1.slice(0,160));
  await p.screenshot({path:SHOT+'pc_pm_completo.png'});await fecha();
  await ev(()=>[...document.querySelectorAll('.pmdemo button')].find(x=>/Virar o mês/.test(x.textContent)).click());await W(800);await lob();
  const L2=await ev(()=>({k:PM.d.pers.map(x=>x.k),c:document.querySelector('.pmcont b').textContent,m:PM.d.nome_mes}));
  reg('pc.m4','Virada: personagens novos (nenhum do mês anterior) e progresso zerado',L2.c==='0/15'&&L2.k.every(k=>!L0.k.includes(k)),JSON.stringify(L2)+' antes '+L0.k.join(','));
  await ev(()=>[...document.querySelectorAll('.pmdemo button')].find(x=>/Zerar/.test(x.textContent)).click());await W(600);
 }
 reg(nm+'.Z','Console sem erro de script',er.length===0,er.slice(0,3).join(' | ')||'nenhum');await c.close()}
 console.log(out.join('\n'));console.log('falhas: '+falhas);await b.close()})();
