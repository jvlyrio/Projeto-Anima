const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const c=await b.newContext({viewport:{width:1366,height:768}});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
await c.addInitScript(()=>{['za_nick_ok','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
const p=await c.newPage();await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelectorAll('#pann,.avov').forEach(e=>e.remove());pvComeca({id:"l:pvteste000005",modo:"torre",rodada:5,tm:[["gd","sak","mik","nar"],["none","gbk","bj","ar"]],cur:0,campo:"cell",blv:2,mods:{hpm:50},mut:null,car:null,ecos:false,chefe:"Chefe do andar 5",mnome:"x",bm:{gbk:["fur"],bj:["esc"],ar:["vam"]}})});
for(let i=0;i<200;i++){await p.waitForTimeout(100);if(await p.evaluate(()=>/p1/.test((document.getElementById('bba')||{}).className||'')))break}
await p.waitForTimeout(700);await p.screenshot({path:'/tmp/bba1.png'});await p.waitForTimeout(2300);await p.screenshot({path:'/tmp/bba2.png'});
console.log(await p.evaluate(()=>{const e=document.elementFromPoint(683,384);return (e.closest('#bba')?'#bba na frente':'outro: '+e.id+' '+e.className)+' | z '+getComputedStyle(document.getElementById('bba')).zIndex}));await b.close()})();
