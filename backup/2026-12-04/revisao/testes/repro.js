/* roda um trecho no jogo (arquivo arg 2, padrão dbg.html) e mostra o resultado. Uso: node repro.js arquivo.js [jogo.html] */
const {chromium,abre,agrupa}=require('./aud_lib');const fs=require('fs');
(async()=>{const code=fs.readFileSync(process.argv[2],'utf8');const b=await chromium.launch();const {c,p,er,sw}=await abre(b,{arq:process.argv[3]||'dbg.html',lite:1});
 const r=await p.evaluate(async code=>{const AF=Object.getPrototypeOf(async function(){}).constructor;return await new AF(code)()},code);
 console.log(JSON.stringify(r,null,1));const S=agrupa(await sw());if(er.length)console.log('ERROS',er);S.slice(0,15).forEach(([k,v])=>console.log('engolido',v.n,k,v.onde));await b.close()})();
