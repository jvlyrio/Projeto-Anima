# -*- coding: utf-8 -*-
"""Draft no PC sem rolagem: CSS do encaixe na altura da tela + dFitPC."""
import sys
F=sys.argv[1]
s=open(F,encoding='utf-8').read()
P='body.dm:not(.ph):not(.php)'
CSS=r'''
/* Draft no PC: tudo cabe na altura da tela e a pagina nao rola, entao o relogio fica sempre a vista.
   Os quadros das colunas encolhem; a grade encolhe os rostos; se ainda faltar espaco, o conteudo do
   miolo diminui (dFitPC). Em tela baixa (.dbody.dcmp/.dtop.dbx) fica mais enxuto. Celular (body.ph/.php)
   e janela estreita (<821px) ficam como eram. */
@media (min-width:821px){
P:has(#dr>.dtop) #dr{height:100vh;height:100dvh;min-height:0!important;display:flex!important;flex-direction:column;overflow:hidden}
P #dr>.dtop{flex:none}
P #dr>.dbody{flex:1 1 auto;min-height:0;grid-template-rows:minmax(0,1fr);padding-bottom:10px}
P #dr>.dbody>.dcol{max-height:100%;min-height:0;overflow:hidden}
P #dr>.dbody>.dcol>*{flex:none}
P #dr>.dbody>.dcol>.dslot{flex:0 1 auto;min-height:42px!important}
P #dr>.dbody>.dcen{max-height:100%;min-height:min(480px,100%)!important;overflow:hidden}
P #dr>.dbody>.dcen>*{flex:none}
P #dr>.dbody>.dcen>.dgrid{flex:0 1 auto;min-height:0;overflow-y:auto;grid-template-columns:repeat(auto-fill,minmax(var(--dtw,78px),1fr))}
P #dr>.dbody>.dcen>.dgrid.big{grid-template-columns:repeat(auto-fill,minmax(var(--dtw,140px),var(--dtx,180px)))}
P #dr>.dbody>.dcen.dfmed>.dgrid{flex:none;overflow:visible}
P #dr>.dbody>.dcen.drola{overflow-y:auto}
P #dr>.dbody.dcmp{grid-template-columns:minmax(196px,min(318px,18vw)) minmax(0,1fr) minmax(196px,min(318px,18vw))}
P #dr>.dbody.dcmp>.dcen{gap:8px;padding:10px}
P #dr>.dbody.dcmp .dhead{padding:5px 10px;font-size:12.5px}
P #dr>.dbody.dcmp .dtools{flex-direction:row;flex-wrap:wrap;align-items:center;gap:6px}
P #dr>.dbody.dcmp .dtools>input{order:0;flex:1 1 200px;width:auto;min-width:0;padding:6px 10px;font-size:13px}
P #dr>.dbody.dcmp .dtools>.dfx{order:1;flex:0 1 250px;width:auto}
P #dr>.dbody.dcmp .dtools>.dflts{order:2;flex:1 1 100%;gap:4px}
P #dr>.dbody.dcmp .dflt{padding:3px 8px!important;font-size:11.5px!important}
P #dr>.dbody.dcmp .dcf{padding:9px!important}
P #dr>.dbody.dcmp .dgrid{gap:8px 6px}
P #dr>.dbody.dcmp .dch span{margin-top:3px;font-size:10.5px}
P #dr>.dbody>.dcen.dl1 .dch span{-webkit-line-clamp:1}
P #dr>.dbody.dcmp .dfield{min-height:0}
P #dr>.dbody.dcmp .dfield>div{padding:6px 10px}
P #dr>.dbody.dcmp .dfield b{font-size:15px}
P #dr>.dbody.dcmp .dfield p{font-size:11.5px}
P #dr>.dbody.dcmp .dres{margin:0;padding:5px 8px}
P #dr>.dbody.dcmp .dres img{width:34px;height:34px}
P #dr>.dbody.dcmp .dres p{font-size:12px}
P #dr>.dbody.dcmp .sugb{margin:0;padding:6px 8px}
P #dr>.dbody.dcmp .sugh{margin-bottom:2px}
P #dr>.dbody.dcmp .sugi{padding:5px}
P #dr>.dbody.dcmp .sugi img{width:34px;height:34px}
P #dr>.dbody.dcmp .sugon{margin:0 auto}
P #dr>.dbody.dcmp .dfield>div{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:8px;padding:5px 10px}
P #dr>.dbody.dcmp .dfield small{display:none}
P #dr>.dbody.dcmp .sugi p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
P #dr>.dbody.dcmp .sugi p+p{display:none}
P #dr>.dbody.dcmp .dres p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
P #dr>.dbody.dcmp .fvg{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px}
P #dr>.dbody.dcmp .fvc{min-height:0!important}
P #dr>.dbody.dcmp .fvc .fvt{margin-top:clamp(52px,6vw,84px)!important;padding:7px 10px 9px!important;gap:3px}
P #dr>.dbody.dcmp .fvc .fvt b{font-size:15px!important}
P #dr>.dbody.dcmp .fvc .fvt small{font-size:12px!important;line-height:1.3}
P #dr>.dbody.dcmp .pcard{width:min(22%,124px)}
P #dr>.dbody.dcmp .prv{gap:8px}
P #dr>.dtop.dbx{padding-top:4px!important;padding-bottom:4px!important}
P #dr>.dtop.dbx .dtm{font-size:42px!important}
P #dr>.dtop.dbx .dban{width:38px!important;height:38px!important}
P #dr>.dbody>.dcol.dsl>.dslot small{top:3px!important;font-size:9.5px!important;padding:0 6px!important}
P #dr>.dbody>.dcol.dsl>.dslot b{bottom:3px!important;font-size:12.5px!important}
P #dr>.dbody>.dcol.dsl>.dslot b.qm{font-size:26px!important;top:50%!important;bottom:auto!important}
P #dr>.dbody>.dcol.l.dsl>.dslot b.qm{left:auto!important;right:16px!important}
P #dr>.dbody>.dcol.r.dsl>.dslot b.qm{right:auto!important;left:16px!important}
}'''.replace('P ',P+' ').replace('P:',P+':')
a1='#dr .cfbox h3.cfh span{min-width:0}'
assert s.count(a1)==1
s=s.replace(a1,a1+CSS)
JS=r'''
/* Draft no PC: faz tudo caber na altura da tela, sem rolar a pagina (o relogio fica sempre a vista).
   - tela baixa (menos de 800 px): o miolo fica enxuto (.dbody.dcmp; menos de 620 px, a barra de cima tambem: .dtop.dbx);
   - cada coluna termina acima das barras que flutuam no pe da tela (Render-se, Som, chat, amigos);
   - os quadros das colunas encolhem pelo CSS; se ainda sobrar, a coluna diminui por inteiro;
   - no miolo, a grade encolhe os rostos; se faltar espaco, o resto do miolo diminui um pouco,
     depois os rostos encolhem mais; so no fim a grade rola por dentro. */
function dPcFit(){const b=document.body;return !!(D&&b&&b.classList.contains("dm")&&!b.classList.contains("ph")&&!b.classList.contains("php")&&innerWidth>=821)}
function dFitPC(){try{const dr=document.getElementById("dr");if(!dr||!dr.querySelector(":scope>.dtop"))return;
 const cols=[...dr.querySelectorAll(":scope>.dbody>.dcol")],cen=dr.querySelector(":scope>.dbody>.dcen"),g=cen&&cen.querySelector(":scope>.dgrid"),
  kids=cen?[...cen.children].filter(x=>!x.matches(".dctop,.dgrid")):[],todos=cols.concat(cen?[cen]:[]);DFITS=dFitAss();
 todos.forEach(c=>{c.style.maxHeight="";[...c.children].forEach(x=>x.style.zoom="")});
 if(cen)cen.classList.remove("drola","dfmed","dl1");if(g){g.style.removeProperty("--dtw");g.style.removeProperty("--dtx")}
 const top=dr.querySelector(":scope>.dtop"),bod=dr.querySelector(":scope>.dbody");
 if(!dPcFit()){top.classList.remove("dbx");if(bod)bod.classList.remove("dcmp");cols.forEach(c=>c.classList.remove("dsl"));return}
 top.classList.toggle("dbx",innerHeight<620);if(bod)bod.classList.toggle("dcmp",innerHeight<800);
 /* o que flutua no pe da tela e passa por cima da coluna */
 const fl=[...document.querySelectorAll("#och,#ofr,.surfix,#sndb,#fsb")].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0&&r.height<170&&r.top>innerHeight*.45);
 todos.forEach(c=>{const r=c.getBoundingClientRect();let fim=innerHeight;fl.forEach(f=>{if(Math.min(f.right,r.right)-Math.max(f.left,r.left)>30)fim=Math.min(fim,f.top)});
  if(fim<innerHeight)c.style.maxHeight=Math.max(160,Math.floor(fim-8-r.top))+"px"});
 const sob=x=>x.scrollHeight-x.clientHeight;
 cols.forEach(c=>{c.classList.remove("dsl");const k=[...c.children];for(let z=1;sob(c)>1&&z>.6;){z=+(z-.05).toFixed(2);k.forEach(x=>x.style.zoom=z)}
  if([...c.querySelectorAll(":scope>.dslot")].some(x=>x.getBoundingClientRect().height<66))c.classList.add("dsl")});
 if(!cen)return;cen.classList.add("dfmed");
 let zz=1;const zk=ate=>{while(sob(cen)>1&&zz>ate){zz=+(zz-.05).toFixed(2);kids.forEach(x=>x.style.zoom=zz)}};
 if(g){const big=g.classList.contains("big");let w=big?180:78;
  const tile=ate=>{while(sob(cen)>1&&w>ate){w-=4;g.style.setProperty("--dtw",w+"px");if(big)g.style.setProperty("--dtx",w+"px")}};
  tile(big?110:58);if(sob(cen)>1)cen.classList.add("dl1");tile(big?96:52);zk(.85);tile(big?76:42);zk(.75);tile(big?72:38);zk(.7)}
 else zk(.7);
 cen.classList.remove("dfmed");if(!g&&sob(cen)>1)cen.classList.add("drola")}catch(e){}}
let DFITR=0;function dFitAgenda(){if(DFITR)return;DFITR=requestAnimationFrame(()=>{DFITR=0;if(G.scr=="d")dFitPC()})}
try{addEventListener("resize",dFitAgenda,{passive:true})}catch(e){}
/* o chat, os amigos e o Render-se aparecem e mudam de lugar depois do desenho: se mudarem, encaixa de novo */
let DFITS="";function dFitAss(){return [...document.querySelectorAll("#och,#ofr,.surfix,#sndb,#fsb")].map(e=>{const r=e.getBoundingClientRect();return Math.round(r.left)+","+Math.round(r.top)+","+Math.round(r.right)}).join("|")+"|"+innerWidth+"x"+innerHeight}
try{setInterval(()=>{try{if(G.scr=="d"&&D&&dPcFit()&&dFitAss()!==DFITS)dFitPC()}catch(e){}},600)}catch(e){}'''
a2='r.append(top,body);if(D.hide)r.append(passScreen());else phaseAnn(pkey())}'
assert s.count(a2)==1
s=s.replace(a2,'r.append(top,body);if(D.hide)r.append(passScreen());else phaseAnn(pkey());dFitPC()}'+JS)
a3='if(!g.children.length)g.append(mk("p","dnote","Nenhum personagem com esse filtro."))}'
assert s.count(a3)==1
s=s.replace(a3,'if(!g.children.length)g.append(mk("p","dnote","Nenhum personagem com esse filtro."));if(g.isConnected)dFitAgenda()}')
open(F,'w',encoding='utf-8').write(s)
print('ok')
