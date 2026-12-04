/* decisão do dono: efeitos completos por padrão (pc e celular, mesmo lento); o jogador tira no menu ou no botão Som dentro da partida */
const {chromium,abre}=require('./aud_lib');
const Z=async p=>{await p.evaluate(()=>{G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"konoha",intro:0,annB:0});G.tm=[["none","kf","jw","gi"],["none","a17","ar","tr"]];newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi,#nws,#bnr').forEach(e=>e.remove());G.g2v=0;RFZ=0;G.cur=0;render();document.querySelectorAll('#dr>.mm2').forEach(e=>e.remove())});await p.waitForTimeout(600);
 await p.evaluate(()=>{const u=G.u.find(q=>q.c=="kf"),i=C.kf.sk.findIndex(k=>k.n=="Aura Incontrolável");G.ki[0]=20;G.zk[0]=20;u.cd[i]=0;G.q=[];qpush({u,i,t:u});RFZ=0;endTurn()})};
const st=p=>p.evaluate(()=>({lite:document.body.classList.contains('lite'),fx:localStorage.getItem('za_fx'),zonas:Object.keys(ZFX.at).join(',')}));
(async()=>{const b=await chromium.launch();const R={};
 for(const [nome,ctx,cpu,ant] of [["pc novo",{viewport:{width:1366,height:768}},0,null],["celular novo",{viewport:{width:844,height:390},isMobile:true,hasTouch:true},0,null],["celular lento (CPU 6x)",{viewport:{width:390,height:844},isMobile:true,hasTouch:true},6,null],["jogador antigo com za_perf=1 gravado pela medida",{viewport:{width:844,height:390},isMobile:true,hasTouch:true},0,"1"]]){
  const {c,p,er}=await abre(b,{arq:'index.html',ctx,lite:null,init:`localStorage.removeItem('za_fx');${ant?`localStorage.setItem('za_perf','${ant}')`:"localStorage.removeItem('za_perf')"}`});
  if(cpu){const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu})}
  const a=await st(p);await Z(p);await p.waitForTimeout(5000);R[nome]={abertura:a,depois_da_zona:await st(p),erros:er.slice(0,3)};await c.close()}
 /* tirar dentro da partida pelo botão Som, conferir o menu e voltar */
 {const {c,p,er}=await abre(b,{arq:'index.html',ctx:{viewport:{width:844,height:390},isMobile:true,hasTouch:true},lite:null,init:"localStorage.removeItem('za_fx')"});await Z(p);
  const r={};r.mm2_no_dr=await p.evaluate(()=>!!document.querySelector('#dr>.mm2'));r.hudmin=await p.evaluate(()=>document.body.classList.contains('hudmin'));if(r.hudmin)await p.click('#hudtg');await p.waitForTimeout(300);await p.click('#sndb');await p.waitForTimeout(300);r.painel=await p.evaluate(()=>[...document.querySelectorAll('#sndp label span')].map(x=>x.textContent));
  await p.locator('#sndp input[data-pf]').click();await p.waitForTimeout(400);r.depois_de_marcar=await st(p);
  await p.evaluate(()=>mmOpts('img'));await p.waitForTimeout(400);r.menu_marcado=await p.evaluate(()=>document.querySelector('.mmopt input[data-pf]').checked);
  await p.locator('.mmopt input[data-pf]').click();await p.waitForTimeout(300);r.desmarcado_no_menu=await st(p);r.painel_sincronizado=await p.evaluate(()=>document.querySelector('#sndp input[data-pf]').checked);
  await p.locator('.mmopt input[data-pf]').click();await p.reload();await p.waitForTimeout(4500);r.depois_de_recarregar=await st(p);
  await p.evaluate(()=>{document.querySelectorAll('.mmopt').forEach(e=>e.remove())});await Z(p);if(await p.evaluate(()=>document.body.classList.contains('hudmin')))await p.click('#hudtg');await p.waitForTimeout(300);await p.click('#sndb');await p.waitForTimeout(300);await p.locator('#sndp input[data-zf]').click();r.zona_desligada=await p.evaluate(()=>({ZFXON,za_zfx:localStorage.getItem('za_zfx')}));
  await p.screenshot({path:'/tmp/sndp_fx.png'});r.erros=er.slice(0,3);R.opcoes=r;await c.close()}
 console.log(JSON.stringify(R,null,1));await b.close()})();
