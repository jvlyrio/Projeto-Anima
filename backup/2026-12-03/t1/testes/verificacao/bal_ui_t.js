/* balão: 6 lugares em 3 telas, tamanho do texto, fila, troca, cliques por baixo, menus, fim, leve, redução de movimento, derrota */
const {chromium,abre,ok}=require('./bal_lib');
const URL='http://127.0.0.1:8790/index.html';
const TELAS=[["computador",{viewport:{width:1366,height:768}}],["celular em pé",{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}],["celular deitado",{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2}]];
const TM=[["gd","nar","beast","sak"],["gu","gi","a17","ar"]];
async function batalha(p){await p.evaluate(tm=>{G.pve=null;Object.assign(G,{bot:1,online:0,mode:"d",sim:0,tutp:0});G.tm=tm;newGame();G.scr="p";G.intro=0;G.annB=0;G._falK=falChave();render()},TM);await p.waitForTimeout(600);await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Continuar em pé/.test(x.textContent));if(b)b.click()});await p.waitForTimeout(400)}
const mede=(i,tx,o)=>{balFechaTodos();const g=balaoFala(i,tx,o||{});if(!g)return{erro:"sem balão"};
 const n=g.n,r=n.getBoundingClientRect(),f=balRet(i).getBoundingClientRect(),rb=n.querySelector(".fbalRb").getBoundingClientRect(),t=n.querySelector(".fbalTx").getBoundingClientRect(),bx=n.classList.contains("fbalBaixo");
 const ponta=bx?rb.top:rb.bottom,cx=rb.left+rb.width/2;
 return{dentro:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,rabicho:cx>=f.left-2&&cx<=f.right+2&&(bx?Math.abs(ponta-f.bottom)<f.height*.5:Math.abs(ponta-f.top)<f.height*.5),
  cabe:t.left>=r.left-1&&t.right<=r.right+1&&t.top>=r.top-1&&t.bottom<=r.bottom+1,baixo:bx,w:Math.round(r.width),h:Math.round(r.height)}};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ers=[];
 for(const [nome,ctx] of TELAS){const {c,p,er}=await abre(b,{url:URL,ctx});await batalha(p);
  const R=await p.evaluate(m=>{const mede=eval("("+m+")");const L=[];for(let i=0;i<6;i++){balRet(i).scrollIntoView({block:"center"});L.push(Object.assign({i,c:G.u[i].c},mede(i,"Você chegou tarde demais. A luta já foi decidida.")))}balFechaTodos();return L},mede.toString());
  ok(nome+": balão nos 6 lugares, no rosto certo, dentro da tela",R.every(x=>x.dentro&&x.rabicho&&x.cabe),R.map(x=>x.i+":"+x.c+(x.dentro?"":" FORA")+(x.rabicho?"":" RABICHO")+(x.cabe?"":" TEXTO")+(x.baixo?" (embaixo)":"")).join(" "));
  const T=await p.evaluate(m=>{const mede=eval("("+m+")");balRet(1).scrollIntoView({block:"center"});const a=mede(1,"Sim.");balRet(4).scrollIntoView({block:"center"});const z=mede(4,"Eu também faço parte da equipe 7! Sou aluna de uma Sannin lendária! Vamos lá, pessoal, agora");balFechaTodos();return[a,z]},mede.toString());
  ok(nome+": fala de 1 palavra e de 90 caracteres cabem no balão",T.every(x=>x.cabe&&x.dentro),JSON.stringify(T.map(x=>x.w+"x"+x.h)));
  await p.screenshot({path:'/tmp/bal_'+nome.replace(/ /g,'_')+'.png'});
  await p.evaluate(()=>{balaoFala(2,"Você chegou tarde demais. A luta já foi decidida.");balaoFala(4,"Ainda nem comecei!!")});await p.waitForTimeout(900);await p.screenshot({path:'/tmp/bal_'+nome.replace(/ /g,'_')+'.png'});
  await p.evaluate(()=>balFechaTodos());ers.push(...er);await c.close()}
 const {c,p,er}=await abre(b,{url:URL});await batalha(p);
 /* fila e troca */
 const F=await p.evaluate(async()=>{balFechaTodos();const ev=[];const t0=performance.now();const ob=new MutationObserver(ms=>ms.forEach(m=>{m.addedNodes.forEach(n=>n.classList&&n.classList.contains("fbal")&&ev.push("abre:"+n.textContent.slice(0,6)+"@"+Math.round(performance.now()-t0)));m.removedNodes.forEach(n=>n.classList&&n.classList.contains("fbal")&&ev.push("fecha:"+n.textContent.slice(0,6)+"@"+Math.round(performance.now()-t0)))}));ob.observe(document.body,{childList:true,subtree:true});
  balaoFala(0,"Primeiro falou.");balaoFala(4,"Segundo espera.");await new Promise(z=>setTimeout(z,4500));balaoFala(4,"Troca agora.");await new Promise(z=>setTimeout(z,80));balaoFala(4,"Trocou na hora.");await new Promise(z=>setTimeout(z,200));ob.disconnect();balFechaTodos();return ev});
 const ia=F.findIndex(x=>/^fecha:Primei/.test(x)),ib=F.findIndex(x=>/^abre:Segund/.test(x));
 ok("duas falas de personagens diferentes: a segunda espera a primeira fechar",ia>=0&&ib>ia,F.join(" "));
 ok("fala nova do mesmo personagem troca a anterior na hora",F.some(x=>/^abre:Trocou/.test(x))&&F.findIndex(x=>/^fecha:Troca /.test(x))<F.findIndex(x=>/^abre:Trocou/.test(x)),F.slice(-4).join(" "));
 /* texto acima de 90: dois balões */
 const D=await p.evaluate(async()=>{balFechaTodos();const t="Eu também faço parte da equipe 7, e sou aluna de uma Sannin lendária. Não vou ficar para trás de vocês dois nesta luta!";const L=[];const ob=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.classList&&n.classList.contains("fbal")&&L.push(n.textContent))));ob.observe(document.body,{childList:true,subtree:true});
  balaoFala(2,t);await new Promise(z=>setTimeout(z,9000));ob.disconnect();balFechaTodos();return{len:t.length,L}});
 ok("fala de mais de 90 caracteres vira dois balões seguidos",D.L.length==2&&D.L.every(x=>x.length<=90),D.len+" → "+D.L.map(x=>x.length+": "+x).join(" | "));
 /* cliques por baixo: habilidade e Encerrar turno com balão aberto */
 const K=await p.evaluate(async()=>{balFechaTodos();G.cur=0;render();const u=G.u.findIndex(x=>x.s==0&&x.alive);balaoFala(u,"Clique por baixo de mim, o turno continua.",{manual:true});await new Promise(z=>setTimeout(z,200));
  const g=balAtivos.get(u),r=g.n.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  return{cobre:!!(e&&e.closest&&e.closest("#fbalCam")),pe:getComputedStyle(document.getElementById("fbalCam")).pointerEvents,cx:r.left+r.width/2,cy:r.top+r.height/2}});
 const sk=await p.$('#b .sk:not(.off):not(.dis)');let selOk=false;if(sk){await sk.click();selOk=await p.evaluate(()=>!!G.sel||G.q.length>0)}
 await p.evaluate(()=>{G.sel=null;G.q=[];render()});const et=await p.$('.endt');let qo=null;if(et){await et.click();await p.waitForTimeout(500);qo=await p.evaluate(()=>({janela:!!document.getElementById("qord")&&document.getElementById("qord").getClientRects().length>0,bal:balAtivos.size}))}
 ok("com balão aberto: clique passa por baixo, habilidade e Encerrar turno respondem",!K.cobre&&K.pe=="none"&&selOk&&qo&&qo.janela&&qo.bal==1,JSON.stringify({K,selOk,qo}));
 await p.evaluate(()=>{try{closeOrder()}catch(e){}G.sel=null;G.q=[];render()});
 /* menu aberto e fim da partida fecham o balão */
 await p.evaluate(()=>{balFechaTodos();G.win=null;G.cur=0;render();balaoFala(G.u.findIndex(x=>x.alive),"Abriu o menu?",{manual:true})});await p.waitForTimeout(200);
 const sb=await p.$('.skordb');if(sb)await sb.click();await p.waitForTimeout(450);const M=await p.evaluate(()=>({bal:document.querySelectorAll(".fbal").length,menu:!!document.getElementById("skordm")}));
 ok("abrir o menu Habilidades com balão aberto: o balão fecha",M.menu&&M.bal==0,JSON.stringify(M));
 await p.evaluate(()=>{const m=document.getElementById("skordm");if(m)m.remove();render();balaoFala(G.u.findIndex(x=>x.alive),"Vai se render?",{manual:true})});await p.waitForTimeout(200);
 const rs=await p.$('.surfix');if(rs)await rs.click();await p.waitForTimeout(450);const S=await p.evaluate(()=>({bal:document.querySelectorAll(".fbal").length,jan:!!document.getElementById("surc")}));
 ok("abrir o Render-se com balão aberto: o balão fecha",S.jan&&S.bal==0,JSON.stringify(S));
 await p.evaluate(()=>{const x=document.getElementById("surc");if(x)x.remove();render();balaoFala(G.u.findIndex(x=>x.alive),"Vai acabar.",{manual:true})});await p.waitForTimeout(200);
 await p.evaluate(()=>{bossAviso(()=>{})});await p.waitForTimeout(400);const BB=await p.evaluate(()=>document.querySelectorAll(".fbal").length);
 ok("aviso de chefe abrindo: o balão fecha",BB==0);await p.waitForTimeout(5500);
 await p.evaluate(()=>{render();balaoFala(G.u.findIndex(x=>x.alive),"Vai acabar.",{manual:true})});await p.waitForTimeout(200);await p.evaluate(()=>{G.win=0;render()});await p.waitForTimeout(400);
 ok("fim da partida com balão aberto: o balão fecha",await p.evaluate(()=>document.querySelectorAll(".fbal").length==0));
 /* derrotado */
 const Dr=await p.evaluate(async()=>{G.win=null;G.scr="p";render();const i=G.u.findIndex(x=>x.s==1&&x.alive),j=G.u.findIndex((x,k)=>x.s==1&&x.alive&&k!==i);balaoFala(i,"Ainda não acabou.",{manual:true});await new Promise(z=>setTimeout(z,200));
  G.u[i].alive=false;G.u[i].hp=0;render();await new Promise(z=>setTimeout(z,450));const a=balAtivos.has(i);balFechaTodos();
  balaoFala(i,"Fui derrotado...",{manual:true,derrota:true});await new Promise(z=>setTimeout(z,450));const d=balAtivos.has(i);balFechaTodos();G.u[i].alive=true;G.u[i].hp=100;render();return{fechou:!a,derrotaFica:d}});
 ok("personagem derrotado: o balão fecha, menos a fala de derrota",Dr.fechou&&Dr.derrotaFica,JSON.stringify(Dr));
 /* redimensionar com o balão aberto: acompanha */
 await p.evaluate(()=>{balFechaTodos();balaoFala(4,"Acompanho o retrato.",{manual:true})});await p.waitForTimeout(200);const r0=await p.evaluate(()=>{const g=balAtivos.get(4),f=balRet(4).getBoundingClientRect(),r=g.n.getBoundingClientRect();return Math.round((r.left+r.right)/2-(f.left+f.right)/2)});
 await p.setViewportSize({width:1000,height:700});await p.waitForTimeout(400);const r1=await p.evaluate(()=>{const g=balAtivos.get(4);if(!g)return "fechou";const f=balRet(4).getBoundingClientRect(),r=g.n.getBoundingClientRect(),rb=g.n.querySelector(".fbalRb").getBoundingClientRect(),cx=rb.left+rb.width/2;return{rab:cx>=f.left&&cx<=f.right,dentro:r.right<=innerWidth&&r.left>=0}});
 ok("tela redimensionada com balão aberto: o balão acompanha o retrato",r1==="fechou"||(r1.rab&&r1.dentro),JSON.stringify({r0,r1}));await p.setViewportSize({width:1366,height:768});
 ers.push(...er);await c.close();
 /* modo leve e redução de movimento */
 for(const [nome,o] of [["modo leve (body.lite)",{lite:1}],["redução de movimento",{ctx:{reducedMotion:"reduce"}}]]){const {c,p,er}=await abre(b,Object.assign({url:URL},o));await batalha(p);
  const L=await p.evaluate(()=>{const g=balaoFala(1,"Texto inteiro de uma vez, sem digitar.");const ls=g.n.querySelectorAll(".fbalTx i"),v=g.n.querySelectorAll(".fbalTx i.fbalV");const cs=getComputedStyle(g.n);return{tot:ls.length,vis:v.length,anim:cs.animationName,lite:document.body.classList.contains("lite")}});
  ok(nome+": texto inteiro de uma vez, sem tremor",L.tot==L.vis&&(L.anim=="none"),JSON.stringify(L));ers.push(...er);await c.close()}
 const e2=ers.filter(x=>!/404/.test(x));ok("sem erro no console",!e2.length,JSON.stringify(e2.slice(0,4)));await b.close()})();
