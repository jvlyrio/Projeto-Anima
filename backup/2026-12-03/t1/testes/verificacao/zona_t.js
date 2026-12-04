/* habilidades de zona em hexágono, ícones novos do Goku Instinto e da Kefla, ult dublada do Goku Instinto */
const {chromium}=require('playwright');const R=require('./rota2');
const ok=(n,c,i)=>console.log((c?"OK    ":"FALHOU")+" "+n+(i!=null?"  -> "+i:""));
(async()=>{const b=await chromium.launch();const ers=[];
 for(const [nome,vp] of [["computador",{width:1366,height:768}],["celular deitado",{width:844,height:390}]]){
  const c=await b.newContext({viewport:vp,isMobile:nome!="computador",hasTouch:nome!="computador",deviceScaleFactor:2});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
  await c.addInitScript(()=>{['za_nick_ok','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
  const p=await c.newPage();p.on('pageerror',e=>ers.push(String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error'&&!/file:\/\/\/_blob|404/.test(m.text()))ers.push(m.text().slice(0,200))});
  await p.goto('file://'+process.argv[2]);await p.waitForTimeout(4500);
  const r=await p.evaluate(async()=>{for(let i=0;i<3;i++){const b=[...document.querySelectorAll('button')].find(x=>/^(Fechar|Agora não|Entendi)$/.test(x.textContent.trim()));if(b)b.click()}document.querySelectorAll('#pann,.avov').forEach(e=>e.remove());
   G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0});G.tm=[["gd","gi","kf","sak"],["gu","a17","ar","tr"]];newGame();G.scr="p";G.intro=0;G.annB=0;G.cur=0;G.zk=[9,9];render();
   await new Promise(z=>setTimeout(z,2500));render();
   const L=[...document.querySelectorAll('#b .sk>.w.zn')].map(w=>{const ic=w.querySelector('.ic');return{c:w.dataset.c,antes:getComputedStyle(w,'::before').clipPath,ic:getComputedStyle(ic).clipPath,em:w.querySelector('em')?getComputedStyle(w.querySelector('em')).top:null,src:ic.src===IMG[w.dataset.c+"_3"]}});
   const w0=document.querySelector('#b .sk>.w.zn');if(w0)w0.scrollIntoView({block:"center"});return L});
  ok(nome+": habilidades de zona em hexágono na barra da batalha",r.length==2&&r.every(x=>/^polygon\(25% 6.7%, 75% 6.7%, 100% 50%/.test(x.antes)&&/^polygon\(28.5% 12.8%/.test(x.ic)&&x.src),JSON.stringify(r.map(x=>x.c+": "+x.antes.slice(0,40)+" | "+x.ic.slice(0,30))));
  await p.waitForTimeout(400);const w=await p.$('#b .sk>.w.zn');if(w){const bb=await w.boundingBox();await p.screenshot({path:'/tmp/zona_'+nome.replace(/ /g,'_')+'.png',clip:{x:Math.max(0,bb.x-260),y:Math.max(0,bb.y-40),width:Math.min(vp.width,560),height:150}})}
  if(nome=="computador"){
   const I=await p.evaluate(async()=>{const f=k=>new Promise(z=>{const im=new Image();im.onload=()=>{const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d');x.drawImage(im,0,0);z({w:im.width,h:im.height,canto:x.getImageData(1,1,1,1).data[3],meio:x.getImageData(36,36,1,1).data[3]})};im.src=IMG[k]});return{gi:await f('gi_3'),kf:await f('kf_3')}});
   ok("ícones novos: 72x72, hexágono com fundo transparente",['gi','kf'].every(k=>I[k].w==72&&I[k].canto==0&&I[k].meio==255),JSON.stringify(I));
   /* ult dublada do Goku Instinto Superior */
   const V=await p.evaluate(async()=>{const o={};window.__VP=[];const vp=vidPlay;window.vidPlay=function(src,cap,cb){__VP.push({src:vdub(src),cap:String(cap).replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()});if(cb)setTimeout(cb,10)};
    {const v=document.getElementById("g2v");if(v)v.remove()}G.g2v=0;RFZ=0;G.t=3;G.zaSeen={};render();log(C.gi.n+" usa "+C.gi.sk[4].n);render();await new Promise(z=>setTimeout(z,500));log(C.gi.n+" usa "+C.gi.sk[3].n);render();await new Promise(z=>setTimeout(z,400));o.luta=__VP.slice();window.vidPlay=vp;
    const L=k=>(localStorage.setItem("za_dub",k),[vdub(ZAV.giult),dubFalta(ZAV.giult)]);o.br=L("br");o.ja=L("ja");localStorage.setItem("za_dub","pc");localStorage.setItem("za_dubc",JSON.stringify({gi:"ja"}));o.pc=vdub(ZAV.giult);
    o.lista=dubLista().find(x=>x.k=="gi");const v=document.createElement("video");v.muted=true;v.src=ZAV.giult;document.body.append(v);
    o.dur=await new Promise(z=>{v.onloadedmetadata=()=>z(Math.round(v.duration*10)/10);v.onerror=()=>z("erro");setTimeout(()=>z("tempo"),8000)});return o});
   ok("ult do Goku Instinto (Jamais irei te perdoar!) toca o vídeo dublado; a zona não tem vídeo",V.luta.length==1&&V.luta[0].src===V.br[0]&&/Jamais irei te perdoar! Goku Instinto Superior Completo usa a ultimate/.test(V.luta[0].cap),JSON.stringify(V.luta));
   ok("dublagem japonesa e Personalizada: toca o dublado, sem aviso",V.ja[0]===V.br[0]&&!V.ja[1]&&!V.br[1]&&V.pc===V.br[0]&&V.lista&&V.lista.br&&V.lista.so,JSON.stringify({ja:V.ja,pc:V.pc,lista:V.lista}));
   ok("vídeo abre inteiro",V.dur>20,String(V.dur));
   /* página do personagem: o ícone da zona aparece em hexágono */
   await p.evaluate(()=>{try{showMenu()}catch(e){}});await p.waitForTimeout(800);
  }
  await c.close()}
 ok("sem erro no console",!ers.length,JSON.stringify(ers.slice(0,4)));await b.close()})();
