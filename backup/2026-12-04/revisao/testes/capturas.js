/* ETAPA 0/3: captura de cada tela em 3 tamanhos (para comparar depois). Uso: node capturas.js <pasta_saida> */
const {chromium,abre,partida,usa}=require('/home/claude/fix/men/zfx_lib');
const OUT=process.argv[2]||'/home/claude/revisao/capturas/base';require('fs').mkdirSync(OUT,{recursive:true});
const TELAS=[["menu_banner","showMenu()"],["menu","window.bnShow=function(){};document.querySelectorAll('#bnr').forEach(e=>e.remove());showMenu()"],["personagens","showChars()"],["ficha","showFicha('gu')"],["patch","showPatch()"],["ecos","showInv()"],["perfil","showPerfil()"],["missoes","showMiss()"],["desafios","MSUB='dsf';MSEL=0;showMenu()"],["desafio_torre","showDesafios('torre')"],["lobby","showLobby()"],["online","showOnline()"],["tutorial","showTut()"],["estatisticas","showStats()"],
 ["cfg_conta","showMenu();mmOpts('cta')"],["cfg_som","showMenu();mmOpts('som')"],["cfg_video","showMenu();mmOpts('vid')"],["cfg_imagem","showMenu();mmOpts('img')"],["cfg_fonte","showMenu();mmOpts('fon')"],["cfg_cursor","showMenu();mmOpts('cur')"],["cfg_direitos","showMenu();mmOpts('dir')"],["cfg_termos","showMenu();mmOpts('ter')"],["cfg_partida","showMenu();mmOpts('par')"],
 ["montar_times","G.mode='t';G.bot=0;build()"],["draft","G.bot=1;startDraft()"]];
(async()=>{const b=await chromium.launch();const R={};
 for(const [nome,ctx] of [["pc",{}],["cel_pe",{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],["cel_deitado",{viewport:{width:844,height:390},isMobile:true,hasTouch:true}]]){
  const {c,p,er}=await abre(b,{ctx});await p.evaluate(()=>{document.querySelectorAll('#rotm,.rotm').forEach(e=>e.remove())});
  for(const [t,js] of TELAS){const n0=er.length;try{await p.evaluate(js=>{document.querySelectorAll('.mmopt,#endov,#vsi,#pann,'+(js.includes('bnShow')||window.bnShow.length==0?'#bnr,':'')+'#nws,#stv,#gpop,.pnov,.ivov').forEach(e=>e.remove());try{dClear()}catch(e){};G.scr="m";MSUB=null;try{eval(js)}catch(e){window.__terr=String(e)}},js);await p.waitForTimeout(900);
    await p.screenshot({path:OUT+'/'+nome+'_'+t+'.png'})}catch(e){er.push('captura '+t+': '+String(e).slice(0,100))}
   (R[nome]=R[nome]||{})[t]=er.slice(n0)}
  /* batalha com as duas Zonas e o Erga-se */
  await p.evaluate(()=>document.querySelectorAll('.mmopt,#endov').forEach(e=>e.remove()));
  await partida(p,[["none","kf","jw","gi"],["none","a17","ar","tr"]],{bot:0,fd:"konoha"});await usa(p,0,"kf","Aura Incontrolável");await p.waitForTimeout(1400);await p.screenshot({path:OUT+'/'+nome+'_batalha_kf.png'});
  await usa(p,1,"a17",await p.evaluate(()=>C.a17.sk.findIndex(k=>k.tg=="S"||k.tg=="s")));await p.waitForTimeout(500);await usa(p,0,"gi","A verdadeira luta começa agora");await p.waitForTimeout(1600);await p.screenshot({path:OUT+'/'+nome+'_batalha_duas.png'});
  await p.evaluate(()=>{const at=G.u.findIndex(x=>x.c=="kf");rvxRe({k:"acao",u:at,sk:{t:""}});G.su=G.u[at];hit(G.u[at],G.u[3],999,"f",1);G.su=null;rvxPasso(null);render()});await p.waitForTimeout(1100);await p.screenshot({path:OUT+'/'+nome+'_batalha_ergase.png'});
  await p.waitForTimeout(1500);await p.evaluate(()=>{G.win=0;render();try{endScreen()}catch(e){}});await p.waitForTimeout(1500);await p.screenshot({path:OUT+'/'+nome+'_fim.png'});
  R[nome].erros_finais=er.slice();await c.close()}
 require('fs').writeFileSync(OUT+'/erros.json',JSON.stringify(R,null,1));console.log(JSON.stringify(Object.fromEntries(Object.entries(R).map(([k,v])=>[k,Object.entries(v).filter(([t,e])=>e.length&&t!="erros_finais").map(([t,e])=>t+": "+e.join(" | ").slice(0,200))])),null,1));await b.close()})();
