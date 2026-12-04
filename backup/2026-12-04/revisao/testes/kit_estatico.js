/* ETAPA 1 item 3 (parte estática): textos e ícones de cada habilidade. Uso: node kit_estatico.js <jogo.html> */
const fs=require('fs');const s=fs.readFileSync(process.argv[2],'utf8');
process.argv[2]=process.argv[2];const L=fs.readFileSync('/home/claude/fix/men/motor_carga.js','utf8');
// reaproveita o carregador do motor (mesmos stubs da Edge)
eval(L.split('\n').filter(l=>!l.startsWith('try{(0,eval)')).join('\n')+'\n(0,eval)(jogo+"\\n;globalThis.__aqui=(s)=>eval(s);");');
const C=globalThis.__aqui('C'),IMG=globalThis.__aqui('IMG'),shn=globalThis.__aqui('typeof shn=="function"?shn:(k=>C[k].n)');
const R={nomeNoTexto:[],semIcone:[],iconeEmoji:[],variantesNaoRemovido:{},textoVazio:[],semCusto:[],personagens:0,habilidades:0};
const strip=t=>String(t||"").replace(/“[^”]*”|"[^"]*"|«[^»]*»/g,"");
for(const k of Object.keys(C)){const c=C[k];if(!c||!c.sk||k=="none")continue;R.personagens++;
 const nomes=[c.n,shn(k)].filter(Boolean).flatMap(n=>[n,n.split(/[ (]/)[0]]).filter(n=>n&&n.length>2);
 const todas=[...(c.sk||[]),...(c.ps?[c.ps]:[]),...(c.ult||[])];
 c.sk.forEach((x,i)=>{R.habilidades++;const t=strip(x.t);if(!x.t)R.textoVazio.push(k+"#"+i);
  for(const n of new Set(nomes)){if(new RegExp("(^|[^\\wÀ-ú])"+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"($|[^\\wÀ-ú])").test(t)){R.nomeNoTexto.push(k+"#"+i+" '"+x.n+"': ..."+t.slice(Math.max(0,t.indexOf(n)-40),t.indexOf(n)+40)+"...");break}}
  const ic=IMG[k+"_"+i];if(ic==null)R.semIcone.push(k+"#"+i+" "+x.n);else if(typeof ic=="string"&&!/^(data:image|\/_blob\/|https?:|media\/|blob:)/.test(ic))R.iconeEmoji.push(k+"#"+i+" "+String(ic).slice(0,20));
  for(const m of String(x.t||"").matchAll(/\(?n[ãa]o pode[m]? ser removid[oa]s?\)?|\(?irremov[ií]vel\)?|permanente/gi))R.variantesNaoRemovido[m[0]]=(R.variantesNaoRemovido[m[0]]||0)+1;
 })}
console.log(JSON.stringify(R,null,1));
