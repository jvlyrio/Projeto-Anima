/* utilidades dos testes das Zonas (PARTE B) */
const L=require('./rvx_lib');
/* usa a habilidade de nome "nome" do personagem c do lado s e passa o turno (sem bot: G.bot=0) */
async function usa(p,s,c,nome,alvo){return p.evaluate(([s,c,nome,alvo])=>{const u=G.u.find(x=>x.s==s&&x.c==c&&x.alive);if(!u)return "sem "+c;const i=typeof nome=="number"?nome:C[c].sk.findIndex(k=>k.n==nome);if(i<0)return "sem habilidade "+nome;
  G.cur=s;G.ki[s]=20;G.zk[s]=20;u.cd[i]=0;G.q=[];G.sel=null;const k=C[c].sk[i];let t=u;if(alvo!=null)t=G.u[alvo];else if(k.tg=="e"||k.tg=="E")t=G.u.find(x=>x.s!=s&&x.alive);
  qpush({u,i,t});RFZ=0;G.g2v=0;endTurn();return "ok"},[s,c,nome,alvo==null?null:alvo])}
/* estado visual das zonas */
const vis=p=>p.evaluate(()=>{const r=id=>{const e=document.getElementById(id);return e?[...e.children].map(x=>x.className).join("|"):null};
 return {at:Object.keys(ZFX.at).map(k=>k+":"+ZFX.at[k].i+":"+ZFX.at[k].L[0].className),B:r("zfxB"),F:r("zfxF"),T:r("zfxT"),mk:Object.keys(ZFX.mk).sort().join(","),ch:!!ZFX.ch,kz:G.kz,kzu:G.kzu,zd:G.zd,zdu:G.zdu}});
module.exports=Object.assign({},L,{usa,vis});
