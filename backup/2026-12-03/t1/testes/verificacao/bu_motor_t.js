/* Boss rush: efeitos das melhorias no motor e conferência (srvConfere com par.up) em lutas inteiras contra o chefe */
const {chromium}=require('playwright');const R=require('./rota');
(async()=>{const FILE=process.argv[2];const b=await chromium.launch();const c=await b.newContext();await R.liga(c);await c.addInitScript({path:'../mock3.js'});
 await c.addInitScript(()=>{['za_nick_ok','za_skipvid','za_tut_ok','za_rot','za_cfg1'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('za_termos',JSON.stringify({v:'2026-11-27',at:Date.now()}))});
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('file://'+FILE);await p.waitForTimeout(2600);
 const r=await p.evaluate(async()=>{const out=[];const ok=(n,c,i)=>out.push((c?"OK    ":"FALHOU")+" "+n+(i!=null?"  -> "+i:""));
  const base={id:"l:pvteste000001",modo:"boss",rodada:2,tm:[["gd","g2","a17","gu"],["gd","gi","gg","kf"]],cur:0,campo:"cell",blv:4,mods:{br:30},mut:null,car:{hp:{g2:80,a17:30,gu:100},ki:3,zk:2,mx:{g2:100,a17:100,gu:100}},ecos:false,chefe:"Deuses do Universo",mnome:"Começa com 30 de BARREIRA"};
  let SN=null;{const _a=pveAplica;pveAplica=function(){_a();SN={u:G.u.map(u=>({s:u.s,sb:u.sb,hp:u.hp,mx:u.mx,br:u.br})),ki:G.ki[0],zk:G.zk[0]}}}
  const monta=(up,extra)=>{const L=JSON.parse(JSON.stringify(Object.assign({},base,{up},extra||{})));pvComeca(L);return L};const S0=s=>SN.u.filter(u=>u.s===s&&!u.sb);
  const P0=s=>G.u.filter(u=>u.s===s&&!u.sb);
  /* sem melhorias: igual a antes */
  monta({});const h0=P0(0).map(u=>u.hp+"/"+u.mx).join(),b0=P0(0).map(u=>u.br).join(),k0=G.ki[0],z0=G.zk[0],bm0=P0(1).map(u=>u.mx).join(),bb0=P0(1).map(u=>u.br).join();
  ok("sem melhorias: HP do time vem da luta anterior",h0==="80/100,30/100,100/100",h0);
  ok("sem melhorias: chefe com 30 de BARREIRA",bb0==="30,30,30",bb0);
  /* começo da luta */
  monta({hpm:2,esc:1,cou:1,imu:1,eng:1,ess:2,cfr:1,gol:1});
  const h1=S0(0).map(u=>u.hp+"/"+u.mx).join();ok("Corpo resistente x2: HP máximo 120, HP guardado mantido",h1==="80/120,30/120,100/120",h1);
  ok("Escudo inicial: 20 de BARREIRA",S0(0).every(u=>u.br===20),S0(0).map(u=>u.br).join());
  ok("Couraça: ARMADURA 10",P0(0).every(u=>u.st.some(x=>x.k==="ARM"&&x.v===10)),JSON.stringify(P0(0)[0].st.filter(x=>x.k==="ARM")));
  ok("Proteção inicial: IMUNIDADE",P0(0).every(u=>has(u,"IMUN")));
  ok("Energia guardada +1",SN.ki===4,SN.ki);ok("Essência guardada x2 +2",SN.zk===4,SN.zk);
  ok("Chefe enfraquecido: -15 de HP máximo",P0(1).every(u=>u.mx===85&&u.hp===85),P0(1).map(u=>u.hp+"/"+u.mx).join());
  ok("Golpe certeiro: EXPOSIÇÃO nos inimigos",P0(1).every(u=>has(u,"EXP")));
  /* dano */
  const dano=(up,tc,hp)=>{monta(up);G.tc[0]=tc;const sr=P0(0)[0],tg=P0(1)[1];tg.br=0;tg.st=tg.st.filter(x=>x.k!=="EXP"&&x.k!=="BRS");if(hp)tg.hp=hp;const h=tg.hp;G.cur=0;G.su=sr;hit(sr,tg,20,"n");return h-tg.hp};
  const d0=dano({},2),dF=dano({for:2},2),dP=dano({pri:1},1),dP2=dano({pri:1},2),dC=dano({crr:1},2,30),dC0=dano({},2,30);
  ok("Força x2: +20%",dF===Math.floor(d0*1.2)||dF===Math.floor(d0*1.2)+0,d0+" -> "+dF);
  ok("Primeiro golpe: +25% só no 1º turno",dP===Math.floor(d0*1.25)&&dP2===d0,d0+" -> "+dP+" / "+dP2);
  ok("Carrasco: +10 com 30 de HP",dC===dC0+10||dC===Math.min(30,dC0+10),dC0+" -> "+dC);
  monta({pel:2});const rd=redSrc(P0(0)[0]).find(x=>/Pele dura/.test(x.src));ok("Pele dura x2: 20% de REDUÇÃO",rd&&rd.v===20,JSON.stringify(rd));
  /* começo do turno */
  monta({reg:1,soc:1,brt:1});P0(0).forEach(u=>{u.br=0;u.hp=[80,30,100][P0(0).indexOf(u)]});const hA=P0(0).map(u=>u.hp);pveInicio(0,G.ki[0]);const hB=P0(0).map(u=>u.hp);
  ok("Cura contínua +4 e Socorro +10 no de menos HP",hB.join()===[84,44,100].join(),hA.join()+" -> "+hB.join());
  ok("Barreira contínua +5",P0(0).every(u=>u.br===5),P0(0).map(u=>u.br).join());
  /* abate */
  monta({aba:1});const t=P0(1)[2];const hC=P0(0).map(u=>u.hp);die(t,P0(0)[0]);ok("Abate revigorante: +10 no time",P0(0).map(u=>u.hp).join()===hC.map(h=>Math.min(100,h+10)).join(),hC.join()+" -> "+P0(0).map(u=>u.hp).join());
  return out.join("\n")});
 console.log(r);console.log('erros',er);await b.close()})()
