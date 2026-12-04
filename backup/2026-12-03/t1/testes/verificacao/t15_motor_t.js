/* Torre de 15 andares: efeitos dos modificadores dos chefes no motor */
const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const FILE=process.argv[2];const b=await chromium.launch();const c=await b.newContext();await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
 console.log(await p.evaluate(()=>{const out=[];const ok=(n,c,i)=>out.push((c?"OK    ":"FALHOU")+" "+n+(i!=null?"  -> "+i:""));
  let SN=null;{const _a=pveAplica;pveAplica=function(){_a();SN=G.u.map(u=>({s:u.s,c:u.c,sb:u.sb,hp:u.hp,mx:u.mx,br:u.br,imu:has(u,"IMUN"),arm:u.st.filter(x=>x.k==="ARM").map(x=>x.v+"/"+x.t).join()}))}}
  const monta=(bot,mods,bm,extra)=>{const L=Object.assign({id:"l:pvteste000002",modo:"torre",rodada:15,tm:[["none","sak","mik","nar"],["none"].concat(bot)],cur:0,campo:"cell",blv:4,mods,mut:null,car:null,ecos:false,chefe:"Chefe final",mnome:"x",bm},extra||{});pvComeca(JSON.parse(JSON.stringify(L)))};
  const B=()=>SN.filter(u=>u.s===1&&!u.sb);
  monta(["kf"],{hpm:200,imu:1},{kf:["esc","arm","cou"]});const k=B()[0];
  ok("andar 15: +200 de HP máximo",k.mx===C.kf.hp+200||k.mx>=300,k.hp+"/"+k.mx);
  ok("imune a debuffs",k.imu);ok("Escudo 40 de BARREIRA",k.br===40,k.br);ok("Armadura 15 a luta inteira",/^15\/99/.test(k.arm),k.arm);
  const u1=G.u.find(u=>u.s===1&&!u.sb);ok("Couraça 20% de REDUÇÃO",redSrc(u1).some(x=>x.v===20&&/Couraça/.test(x.src)),JSON.stringify(redSrc(u1)));
  monta(["kf","gi"],{},{kf:["fur","ira"]});{const sr=G.u.find(u=>u.s===1&&u.c==="kf");sr.hp=sr.mx;const a1=pveBmDano(sr,100);sr.hp=Math.floor(sr.mx*0.4);const a2=pveBmDano(sr,100);
   ok("Fúria +20% e Ira +30% abaixo de metade",Math.round(a1)===120&&Math.round(a2)===156,a1+" / "+a2);
   let vis=0,vj=0;const _d=pveBmDano;pveBmDano=(x,d)=>{if(x.s===1)vis++;else vj++;return _d(x,d)};const tg=G.u.find(u=>u.s===0&&!u.sb);tg.br=0;G.su=sr;G.cur=1;hit(sr,tg,20,"n");const tg2=G.u.find(u=>u.s===1&&u.c==="gi");G.su=tg;hit(tg,tg2,20,"n");pveBmDano=_d;
   ok("o golpe do chefe passa pela Fúria/Ira e o do jogador não",vis>=1&&vj===0,vis+" do chefe, "+vj+" do jogador")}
  monta(["kf","gi"],{},{kf:["vam"]});{const sr=G.u.find(u=>u.s===1&&u.c==="kf"),tg=G.u.find(u=>u.s===0&&!u.sb);sr.hp=50;tg.br=0;tg.st=[];G.su=sr;G.cur=1;const r=hit(sr,tg,20,"n");ok("Vampiro cura 30% do dano",sr.hp===50+Math.floor(r.d*0.3),"dano "+r.d+" hp 50 -> "+sr.hp)}
  monta(["kf","gi"],{},{kf:["reg"]});{const sr=G.u.find(u=>u.s===1&&u.c==="kf");sr.hp=50;pveInicio(1,G.ki[1]);ok("Regeneração +10 no começo do turno dele",sr.hp===60,sr.hp)}
  monta(["kf","gi"],{},{kf:["pre"]});{let n=0,t=0;for(let i=0;i<400;i++){const sr=G.u.find(u=>u.s===1&&u.c==="kf"),tg=G.u.find(u=>u.s===0&&!u.sb);tg.hp=tg.mx;tg.br=0;tg.st=[];G.su=sr;G.cur=1;const d=hit(sr,tg,20,"n").d;t++;if(d>=30)n++}ok("Precisão: ~25% de CRÍTICO",n>60&&n<140,n+" de "+t)}
  monta(["kf","gi"],{},{gi:["fur"]});{const sr=G.u.find(u=>u.s===0&&u.c==="sak");ok("modificador do chefe não vale para o jogador",!pveBm(sr,"fur"))}
  return out.join("\n")}));console.log('erros',er);await b.close()})()
