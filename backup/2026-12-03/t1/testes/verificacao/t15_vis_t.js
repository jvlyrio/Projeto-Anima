/* apresentação de chefe (PERIGO!!!! e BOSS BATTLE) e a luta do andar 15 */
const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const FILE=process.argv[2],SH=process.argv[3];const b=await chromium.launch();
 for(const [nome,vp,mob] of [["pc",{width:1366,height:768},false],["deitado",{width:844,height:390},true]]){
 const c=await b.newContext({viewport:vp,isMobile:mob,hasTouch:mob});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
 await p.evaluate(()=>{document.getElementById('rotm')?.remove();const L={id:"l:pvteste000003",modo:"torre",rodada:10,tm:[["gd","sak","mik","nar"],["none","gbk","bj"]],cur:0,campo:"cell",blv:3,mods:{hpm:100},mut:null,car:null,ecos:false,chefe:"Chefe do andar 10",mnome:"+100 de HP máximo e 2 modificadores por personagem",bm:{gbk:["arm","ira"],bj:["fur","cou"]}};pvComeca(L)});
 const vistos={};const t0=Date.now();
 while(Date.now()-t0<40000){await p.waitForTimeout(250);const st=await p.evaluate(()=>{document.getElementById('rotm')?.remove();const d=document.querySelector('#vsi .vdg');return d?(d.classList.contains('bb')?'bb':'pg'):document.getElementById('vsi')?'vsi':'fim'});
  if((st==='pg'||st==='bb')&&!vistos[st]){vistos[st]=1;await p.waitForTimeout(st==='bb'?700:150);await p.screenshot({path:SH+'_'+nome+'_'+st+'.png'})}
  if(st==='vsi'&&vistos.bb&&!vistos.dep){vistos.dep=1;await p.waitForTimeout(2500);await p.screenshot({path:SH+'_'+nome+'_inimigos.png'})}
  if(st==='fim')break}
 await p.waitForTimeout(1500);await p.screenshot({path:SH+'_'+nome+'_luta.png'});
 console.log(nome,JSON.stringify(vistos),'chips',await p.evaluate(()=>[...document.querySelectorAll('.pvchip')].map(e=>e.textContent).join(' | ')),'tip',await p.evaluate(()=>(pveChipTip(1)||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')),'erros',er);await c.close()}
 await b.close()})()
