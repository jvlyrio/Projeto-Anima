/* Maestria nos Desafios: textos do resultado, do resumo, das Recompensas e da ajuda; resposta do servidor atualiza a cópia local */
const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const FILE=process.argv[2];const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:800}});await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1'].forEach(k=>localStorage.setItem(k,'1'))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
 const r=await p.evaluate(()=>{const o={};const P={ok:true,modo:"mut",estado:"v",rodada:1,turnos:11,xp:{ganho:100,pedido:100,hoje:160,semana:160,teto_dia:300,teto_semana:1500},recorde:{novo:true,valor:11},itens:[],mxg:{sak:45,mik:63,eren:45,jw:45}};
  o.resumo=pvResumo(P,1);pvResultado(P);const el=document.getElementById("surc");o.janela=el?el.innerText.replace(/\s+/g,' '):null;if(el)el.remove();
  o.semMx=pvResumo(Object.assign({},P,{mxg:{}}),1);o.velho=pvResumo(Object.assign({},P,{mxg:undefined}),1);
  /* a resposta com prog vira a cópia local (modo servidor) */
  prgAplica({xp:5100,nv:5,estrito:true,mx:{mik:{pt:163,j:3,v:2,d:1,mvp:1,svp:0,d10:0,m10:0}}});o.local=mxDe("mik").pt;
  const H={mut:{campo:"cell",regra:"sem_tanque",nome:"Sem tanques",descr:"x",time_bot:["none","gg","kir","jw"],ganhou:false},ranking:false};
  try{const cc=pvCartao("mut",H,()=>{});o.recomp=(cc.querySelector(".dsfpr")||{}).innerText}catch(e){o.recomp="erro "+e.message}
  const T=(typeof TUT!="undefined"?TUT:null);return o});
 console.log(JSON.stringify(r,null,1));
 const ajuda=await p.evaluate(()=>{const s=document.documentElement.innerHTML;return null});
 const src=require('fs').readFileSync(FILE,'utf8');console.log('ajuda nova:',src.includes('As lutas dos <b>Desafios</b> dão metade'));
 console.log('erros',er);await b.close()})()
