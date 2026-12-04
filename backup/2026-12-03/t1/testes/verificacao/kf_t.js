/* vídeos dublados da Kefla: entrada, habilidade de campo, ultimate, línguas e Personalizada */
const {chromium}=require('playwright');const R=require('./rota');
const ok=(n,c,i)=>console.log((c?"OK    ":"FALHOU")+" "+n+(i!=null?"  -> "+i:""));
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:768}});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_tut_ok','za_rot','za_cfg1','za_nwoff'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push('pageerror '+String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error'&&!/file:\/\/\/_blob\//.test(m.text()))er.push('console '+m.text().slice(0,200))});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2600);
 const r=await p.evaluate(async()=>{const o={};window.__VP=[];window.vidPlay=function(src,cap,cb){__VP.push({src:vdub(src),cap:String(cap||"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()});if(cb)setTimeout(cb,20)};
  document.querySelectorAll('#pann,.avov').forEach(e=>e.remove());localStorage.setItem("za_dub","br");
  G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0});G.tm=[["kf","kf","gd","sak"],["none","gi","sas","nar"]];newGame();G.scr="p";G.intro=0;G.annB=1;render();
  await new Promise(z=>setTimeout(z,1500));o.entrada=__VP.slice();
  /* ultimate e campo pela linha do registro, como no jogo */
  __VP.length=0;G.t=3;G.zaSeen={};render();const kf=G.u.find(u=>u.c=="kf");
  log(C.kf.n+" usa "+C.kf.sk[3].n);render();await new Promise(z=>setTimeout(z,400));
  log(C.kf.n+" usa "+C.kf.sk[4].n);render();await new Promise(z=>setTimeout(z,400));render();await new Promise(z=>setTimeout(z,300));
  log(C.kf.n+" usa "+C.kf.sk[0].n);render();await new Promise(z=>setTimeout(z,300));
  o.luta=__VP.slice();
  /* línguas */
  const L=k=>(localStorage.setItem("za_dub",k),[vdub(ZAV.kfps),vdub(ZAV.kfcampo),vdub(ZAV.kfult),dubFalta(ZAV.kfps)]);
  o.br=L("br");o.ja=L("ja");localStorage.setItem("za_dub","pc");localStorage.setItem("za_dubc",JSON.stringify({kf:"ja"}));o.pc=[vdub(ZAV.kfps),dubFalta(ZAV.kfult)];
  o.mik=(localStorage.setItem("za_dub","ja"),vdub(ZAV.mikps))===ZAV.mikps&&(localStorage.setItem("za_dub","br"),vdub(ZAV.mikps))!==ZAV.mikps;
  o.temBr=dubTemBr("kf");o.lista=dubLista().find(x=>x.k=="kf");
  localStorage.setItem("za_dub","pc");const w=dubCustom();document.body.append(w);const row=[...w.querySelectorAll(".dbr")].find(r=>/Kefla/.test(r.textContent));
  o.pcUI=row?[...row.querySelectorAll(".dbo")].map(x=>x.dataset.v+(x.disabled?":tranc":"")+(x.classList.contains("on")?":on":"")+":"+x.title):null;w.remove();
  o.outrosUI=dubLista().filter(x=>x.so).map(x=>x.k);
  /* os arquivos abrem */
  o.dur={};for(const [n,s] of [["entrada",ZAV.kfps],["campo",ZAV.kfcampo],["ult",ZAV.kfult]]){const v=document.createElement("video");v.muted=true;v.src=s;document.body.append(v);
   o.dur[n]=await new Promise(z=>{v.onloadedmetadata=()=>z(Math.round(v.duration*10)/10);v.onerror=()=>z("erro");setTimeout(()=>z("tempo"),8000)});v.remove()}
  return o});
 const KP=await p.evaluate(()=>ZAV.kfps);const e=r.entrada.find(x=>x.src===KP);
 ok("entrada da Kefla toca no começo da luta",!!e,JSON.stringify(r.entrada.map(x=>x.cap)));
 const Z=await p.evaluate(()=>[ZAV.kfcampo,ZAV.kfult]);const cz=r.luta.find(x=>x.src===Z[0]),cu=r.luta.find(x=>x.src===Z[1]);
 ok("Aura Incontrolável toca o vídeo da habilidade de campo",!!cz,cz&&cz.cap);
 ok("ultimate toca o vídeo da ultimate",!!cu,cu&&cu.cap);
 ok("cada um toca uma vez e habilidade comum não toca vídeo",r.luta.length===2,JSON.stringify(r.luta.map(x=>x.cap)));
 ok("dublagem brasileira: os três vídeos, sem aviso de falta",r.br[0]===KP&&!r.br[3]);
 ok("japonês: toca o mesmo dublado, sem aviso",JSON.stringify(r.ja)===JSON.stringify(r.br),JSON.stringify(r.ja));
 ok("personalizada com Kefla em japonês guardado: toca o dublado",r.pc[0]===r.br[0]&&!r.pc[1]);
 ok("Mikasa continua igual (japonês x dublado)",r.mik);
 ok("Kefla conta como tendo dublagem brasileira",r.temBr&&r.lista&&r.lista.br&&r.lista.so,JSON.stringify(r.lista));
 ok("Personalizada: brasileira marcada, japonês trancado",r.pcUI&&/^br:on/.test(r.pcUI[0])&&/^ja:tranc:Ainda sem dublagem japonesa/.test(r.pcUI[1]),JSON.stringify(r.pcUI));
 ok("só aparecem como só dublado os personagens que só têm vídeo dublado (Kefla e Goku Instinto)",JSON.stringify(r.outrosUI.slice().sort())==='["gi","kf"]',JSON.stringify(r.outrosUI));
 ok("os três arquivos abrem",r.dur.entrada>25&&r.dur.campo>23&&r.dur.ult>9,JSON.stringify(r.dur));
 ok("sem erro no console",!er.length,JSON.stringify(er));await b.close()})();
