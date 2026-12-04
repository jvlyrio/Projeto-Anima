/* PARTE A: turnos reais (habilidades de verdade + Encerrar turno), purificar 1/3/6, fila, redesenho, invisível, online, sair, leve, crédito */
const {chromium,abre,partida,ok}=require('./rvx_lib');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ers=[];
 const {c,p,er}=await abre(b);
 /* 1) Kefla usa Dispersão Energética num inimigo com AURA: dano, buff removido, BLOQUEIO DE CURA da passiva */
 await partida(p,[["none","kf","gd","sak"],["none","a17","gi","ar"]]);
 let r=await p.evaluate(async()=>{const K=G.u.find(x=>x.c=="kf"&&x.s==0),T=G.u.find(x=>x.c=="a17");add(T,"AURA",3);G.ki=[6,6];render();RVXQ.length=0;__EV.length=0;
  G.q=[{u:K,i:1,t:T}];endTurn();render();await new Promise(z=>setTimeout(z,1500));return __EV.map(e=>e.t+":"+G.u[e.i!=null?e.i:0].c+(e.k?":"+e.k:"")+(e.s!=null?":s"+e.s:""))});
 ok("turno real: Dispersão Energética (dano, AURA removida, BLOQUEIO DE CURA)",r.includes("dano:a17")&&r.includes("remB:a17:AURA")&&r.includes("debuff:a17:BCURA"),JSON.stringify(r));
 /* 2) PURIFICA com 1, 3 e 6 debuffs (Goku SSJ Deus: Kamehameha Poder Total!) */
 for(const n of [1,3,6]){await partida(p,[["none","gd","kf","sak"],["none","a17","gi","ar"]]);
  r=await p.evaluate(async n=>{const D=G.u.find(x=>x.c=="gd"&&x.s==0),T=G.u.find(x=>x.c=="a17");for(const k of ["FRAG","EXP","BCURA","ANTIB","SOBR","DREN","MARC","CAOS","EXAU","PROV"]){if(D.st.filter(y=>DB.includes(y.k)).length>=n)break;add(D,k,3,k=="PROV"?T:undefined)}D.hp=70;G.ki=[6,6];render();RVXQ.length=0;__EV.length=0;
   const ant=D.st.filter(y=>DB.includes(y.k)).length;G.q=[{u:D,i:0,t:T}];endTurn();render();await new Promise(z=>setTimeout(z,1700));const pf=__EV.find(e=>e.t=="purif"&&G.u[e.i].c=="gd");return{ant,n:pf?pf.L.length:0,todos:__EV.map(e=>e.t+":"+G.u[e.i!=null?e.i:0].c+(e.k?":"+e.k:""))}},n);
  ok("PURIFICA com "+n+" debuff(s): cada debuff se solta",r.ant==n&&r.n==n,JSON.stringify(r))}
 /* 3) Android 17 dá BARREIRA a um aliado; fim do turno: efeitos que acabam; começo do turno do outro lado: Energia */
 await partida(p,[["none","a17","kf","sak"],["none","gd","gi","ar"]]);
 r=await p.evaluate(async()=>{const A=G.u.find(x=>x.c=="a17"&&x.s==0),S=G.u.find(x=>x.c=="sak"&&x.s==0);add(S,"AURA",1);S.st.find(y=>y.k=="AURA").f=0;G.ki=[6,2];render();RVXQ.length=0;__EV.length=0;
  const bi=C.a17.sk.findIndex(k=>/Barreira Giratória/.test(k.n));G.q=[{u:A,i:bi,t:S}];endTurn();render();await new Promise(z=>setTimeout(z,1500));return __EV.map(e=>e.t+":"+(e.i!=null?G.u[e.i].c:"lado"+e.s)+(e.k?":"+e.k:"")+(e.q?":"+e.q:""))});
 ok("turno real: BARREIRA ganha, efeito expirado no fim do turno e Energia no começo do outro",r.includes("barG:sak")&&r.some(x=>/^exp:sak:AURA/.test(x))&&r.some(x=>/^recGanha:lado1:ki/.test(x)),JSON.stringify(r));
 /* 4) muitos eventos no mesmo personagem: ordem, 250 ms entre eles, mais de 4 vira pulso */
 await partida(p,[["none","a17","kf","sak"],["none","gd","gi","ar"]]);
 r=await p.evaluate(async()=>{const u=G.u[3],A=G.u[0];const L=[];Object.keys(RVXF).forEach(k=>{const f=RVXF[k];RVXF[k]=(e,m)=>{L.push({t:k,i:e.i,n0:e.n0,m:!!m,at:performance.now()});return f(e,m)}});
  rvxRe({k:"acao",u:0,sk:{t:""}});G.su=A;["FRAG","EXP","BCURA","SOBR","DREN","ANTIB"].forEach(k=>add(u,k,2));hit(A,u,10);G.su=null;rvxPasso(null);render();await new Promise(z=>setTimeout(z,2600));
  const so=L.filter(x=>x.i==3);return{ord:so.map(x=>x.n0),dt:so.slice(1).map((x,j)=>Math.round(x.at-so[j].at)),pulso:so.filter(x=>x.t=="debuff").every(x=>x.m),n:so.length,trav:Math.round(performance.now())}});
 const crescente=r.ord.every((x,j)=>!j||x>r.ord[j-1]);ok("7 eventos no mesmo personagem: na ordem, 250 ms entre eles, debuffs viram pulso",crescente&&r.dt.every(d=>d>=235&&d<=330)&&r.pulso&&r.n==7,JSON.stringify(r));
 /* 5) redesenho no meio da animação: o ícone termina no ícone real */
 await partida(p,[["none","a17","kf","sak"],["none","gd","gi","ar"]]);
 r=await p.evaluate(async()=>{const u=G.u[1];rvxRe({k:"acao",u:0,sk:{t:""}});G.su=G.u[0];add(u,"AURA",2);G.su=null;rvxPasso(null);render();
  for(let k=0;k<6;k++){await new Promise(z=>setTimeout(z,120));render()}await new Promise(z=>setTimeout(z,600));
  const real=document.querySelector('#b .fw[data-bu="1"]').closest(".u").querySelector('.ch .si[data-k="AURA"]').getBoundingClientRect();
  const sobra=document.querySelectorAll('#rvxCam .rvxIco').length;return{real:[Math.round(real.left+real.width/2),Math.round(real.top+real.height/2)],sobra,ico:__NO.filter(n=>/rvxIco/.test(n.c)).length}});
 ok("redesenho no meio da animação: nada sobra na camada e o ícone real está no lugar",r.sobra==0&&r.ico>0,JSON.stringify(r));
 /* 6) efeito INVISÍVEL do inimigo continua invisível; o mesmo efeito visível aparece */
 await partida(p,[["none","a17","kf","sak"],["none","gd","gi","ar"]]);
 r=await p.evaluate(async()=>{const u=G.u[4];__NO.length=0;rvxRe({k:"acao",u:3,sk:{t:""}});G.su=G.u[3];add(u,"AURA",2);u.st.find(y=>y.k=="AURA").iv=1;G.su=null;rvxPasso(null);render();await new Promise(z=>setTimeout(z,1200));
  const a=__NO.length;__NO.length=0;rvxRe({k:"acao",u:3,sk:{t:""}});G.su=G.u[3];add(u,"RAIVA",2);G.su=null;rvxPasso(null);render();await new Promise(z=>setTimeout(z,1200));return{invisivel:a,visivel:__NO.length}});
 ok("efeito INVISÍVEL do inimigo: nada aparece; efeito comum aparece",r.invisivel==0&&r.visivel>0,JSON.stringify(r));
 /* 7) online: quem recebe refaz o turno e vê os mesmos eventos de quem jogou */
 await partida(p,[["none","kf","gd","sak"],["none","a17","gi","ar"]]);
 r=await p.evaluate(async()=>{const K=G.u.find(x=>x.c=="kf"&&x.s==0),T=G.u.find(x=>x.c=="a17");add(T,"AURA",3);G.ki=[6,6];render();
  G.q=[{u:K,i:1,t:T},{u:G.u.find(x=>x.c=="gd"&&x.s==0),i:0,t:T}];const base=ser(),a={k:"t",by:0,q:oAcQ(),pre:{}};
  RVXQ.length=0;const rr=oRefazTurno(base,a);const rem=RVXQ.splice(0).map(e=>e.t+":"+e.i+(e.k?":"+e.k:"")+(e.rem?"":"!"));
  /* o mesmo turno jogado aqui, a partir do mesmo estado */
  des(base);Object.assign(G,{online:0,bot:1,me:undefined,scr:"p",win:null});G.q=[{u:G.u[0],i:1,t:G.u[3]},{u:G.u[1],i:0,t:G.u[3]}];RVXQ.length=0;__EV.length=0;endTurn();
  const loc=__EV.concat(RVXQ.splice(0)).map(e=>e.t+":"+e.i+(e.k?":"+e.k:""));return{why:rr.why,rem,loc}});
 ok("online: o turno refeito por quem recebe gera os mesmos eventos (marcados como do outro jogador)",!r.why&&JSON.stringify(r.rem.map(x=>x.replace("!","")))===JSON.stringify(r.loc)&&!r.rem.some(x=>x.endsWith("!")),JSON.stringify(r));
 /* 8) sair da partida: camada e temporizadores limpos */
 await partida(p,[["none","a17","kf","sak"],["none","gd","gi","ar"]]);
 r=await p.evaluate(async()=>{rvxRe({k:"acao",u:3,sk:{t:""}});G.su=G.u[3];for(let i=0;i<3;i++)add(G.u[i],"FRAG",2);G.su=null;rvxPasso(null);render();await new Promise(z=>setTimeout(z,200));const antes=document.querySelectorAll('#rvxCam>*').length;
  showMenu();await new Promise(z=>setTimeout(z,900));return{antes,depois:document.querySelectorAll('#rvxCam>*').length,tm:RVXT.length}});
 ok("sair da partida no meio dos efeitos: camada vazia e sem temporizador",r.antes>0&&r.depois==0&&r.tm==0,JSON.stringify(r));
 /* 9) crédito na tela de direitos autorais */
 r=await p.evaluate(()=>{const h=termosHtml(TERMOS.direitos);return{t:/VFX: KanaWorks_AI \(@KanaWorks_AI\)/.test(h),u:h.includes("https://github.com/kanaworksai-hue/kanaworks-sakuga-vfx")}});
 ok("crédito VFX na tela de direitos autorais",r.t&&r.u,JSON.stringify(r));
 ers.push(...er);await c.close();
 /* 10) modo leve e redução de movimento: sem partículas, faixas, anéis e tremida; ícone, número e bolha de um quadro ficam */
 for(const [nome,o] of [["modo leve",{lite:1}],["redução de movimento",{ctx:{reducedMotion:"reduce"}}]]){const {c,p,er}=await abre(b,o);await partida(p,[["none","a17","kf","sak"],["none","gd","gi","ar"]]);
  r=await p.evaluate(async()=>{__NO.length=0;rvxRe({k:"acao",u:0,sk:{t:""}});G.su=G.u[0];add(G.u[1],"AURA",2);G.u[2].br+=25;hit(G.u[3],G.u[1],20,"c");G.su=null;rvxPasso(null);render();await new Promise(z=>setTimeout(z,1400));
   return{part:__NO.filter(n=>/rvxPc|rvxVr|rvxAnel|rvxCanto|rvxRisco|rvxPilar/.test(n.c)).length,ico:__NO.filter(n=>/rvxIco/.test(n.c)).length,pop:__NO.filter(n=>/rvxPop/.test(n.c)).length,spr:__NO.filter(n=>/rvxSpr/.test(n.c)).length,leve:rvxLeve()}});
  ok(nome+": sem partículas, faixas e anéis; ícone, números e bolha (um quadro) continuam",r.leve&&r.part==0&&r.ico>0&&r.pop>0&&r.spr>0,JSON.stringify(r));ers.push(...er);await c.close()}
 ok("sem erro no console",!ers.length,JSON.stringify(ers.slice(0,4)));await b.close()})();
