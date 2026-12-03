// todas as imagens novas carregam e encaixam: celular em pé, deitado e desktop (demonstração, sem conta)
const {chromium}=require('playwright');const R=require('./rota');
const SHOT='/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/IMG_';
(async()=>{const b=await chromium.launch();let falhas=0,n=0;const reg=(id,t,ok,i)=>{n++;if(!ok)falhas++;console.log((ok?'OK    ':'FALHOU')+' '+id+' '+t+(ok?'':'  -> '+JSON.stringify(i).slice(0,500)))};
 for(const [nm,vp] of [['pc',{width:1366,height:768}],['empe',{width:390,height:844}],['deitado',{width:844,height:390}]]){
  const c=await b.newContext({viewport:vp});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
  await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now(),srv:0}))});
  const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+process.argv[2]);await p.waitForTimeout(3000);
  const K=await p.evaluate(async()=>{const ks=[];for(let e=1;e<=7;e++){ks.push('pfm_t1_'+e,'pfc_t1_'+e);if(e>=3)ks.push('pfc_t1_'+e+'_brilho');if(e>=6)ks.push('pfc_t1_'+e+'_raio1','pfc_t1_'+e+'_raio2','pfc_t1_'+e+'_raio3')}
   const pv=['torre','sobrevivencia','boss_rush','mutadores','desafio_do_dia','sorteio_total','espelho','desafios_por_personagem'];pv.forEach(m=>ks.push('pfm_t1_pve_'+m,'pfc_t1_pve_'+m));
   ['pve_desafios','pve_torre','pve_sobrevivencia','pve_boss_rush','pve_mutadores','pve_desafio_do_dia','pve_sorteio_total','pve_espelho','pve_desafios_por_personagem','pvp_honra','pvp_serie_de_promocao','pvp_ranking_por_personagem','pvp_inatividade','pvp_conquistas','pvp_missoes_semanais','pvp_recompensa_de_temporada'].forEach(k=>ks.push('ui_'+k));
   const r=await Promise.all(ks.map(k=>new Promise(res=>{if(!IMG[k])return res([k,'sem chave']);const i=new Image();i.onload=()=>res([k,i.naturalWidth+'x'+i.naturalHeight]);i.onerror=()=>res([k,'erro']);i.src=IMG[k]})));return r});
  const ruins=K.filter(([k,v])=>!/^\d+x\d+$/.test(v));
  reg(nm+'.1','chaves e imagens: moldura ranqueada 7, bordas 7 (+brilho 3–7, raios 6–7), 8+8 dos Desafios, 16 ícones',K.length===57&&!ruins.length,ruins.length?ruins:K.length);
  if(nm==='pc'){const tam={};K.forEach(([k,v])=>{const g=k.replace(/_\d.*|_pve_.*/,'')+(/raio|brilho/.test(k)?'_fx':'');(tam[g]=tam[g]||new Set()).add(v)});console.log('tamanhos',JSON.stringify(Object.fromEntries(Object.entries(tam).map(([a,b])=>[a,[...b]]))))}
  for(const tab of ['mo','bo']){
   await p.evaluate(t=>{try{BQ=[];['bnr','nws','nkm'].forEach(i=>document.getElementById(i)?.remove())}catch(e){}document.getElementById('surc')?.remove();PFED=null;PFTAB=t;showPerfil(null,{ed:1})},tab);await p.waitForTimeout(1500);
   await p.evaluate(async()=>{const im=[...document.querySelectorAll('.pf img')];im.forEach(i=>i.loading='eager');await Promise.all(im.map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,8000)})))});
   const G=await p.evaluate(()=>{const gr=document.querySelector('.pfgr');const its=[...document.querySelectorAll('.pfgr .t1it')];const R=e=>e.getBoundingClientRect();
    const que=[...document.querySelectorAll('.pfgr .t1it img')].filter(i=>!(i.naturalWidth>0)).map(i=>i.getAttribute('src').slice(0,30));
    const fora=its.filter(e=>{const r=R(e),g=R(gr);return r.left<g.left-1||r.right>g.right+1}).length;
    const vaza=[...document.querySelectorAll('.pfgr .t1it')].filter(e=>{const r=R(e);return [...e.querySelectorAll('img')].some(i=>{const q=R(i);return q.width>0&&(q.left<r.left-r.width*.2||q.right>r.right+r.width*.2)})}).length;
    const box=document.querySelector('#surc .pf')||document.querySelector('.pf');
    return{n:its.length,que,fora,vaza,hscroll:document.scrollingElement.scrollWidth>innerWidth+1||(box&&box.scrollWidth>box.clientWidth+1),
     bloq:its.filter(e=>e.classList.contains('lk')||e.classList.contains('t1lk')).map(e=>({n:e.querySelector('b').textContent.replace('🔒',''),req:(e.querySelector('.pfetq small,.t1sub')||{}).textContent||'',pg:(e.querySelector('.t1pg small')||{}).textContent||''}))}});
   await p.screenshot({path:SHOT+nm+'_'+tab+'.png'});
   reg(nm+'.'+tab,(tab=='mo'?'Moldura':'Borda')+': itens da Temporada 1 sem imagem quebrada, dentro da grade, sem rolagem para o lado',G.n>=(tab=='mo'?9:9)&&!G.que.length&&!G.fora&&!G.vaza&&!G.hscroll,G);
   if(nm==='pc')reg(nm+'.'+tab+'b','bloqueadas mostram meta e barra de progresso',G.bloq.length>=8&&G.bloq.every(x=>x.req.length>3&&/\d+ \/ \d+/.test(x.pg)),G.bloq.slice(0,9))}
  reg(nm+'.Z','sem erro de página',!er.length,er);await c.close()}
 console.log(`\n${n-falhas}/${n} passaram`);await b.close()})()
