/* Minifica o JS e o CSS embutidos no index.html do site (chamado pelo build.py).
   Uso: node src/minifica.js entrada.html saida.html
   Seguro por padrão: não renomeia nada global (as funções do jogo continuam com o nome),
   não reordena contas e não remove código que pode ser chamado. */
const fs=require('fs'),path=require('path');
const req=m=>{for(const p of [path.join(__dirname,'..','node_modules'),process.env.MINI_MODULOS||'',path.join(process.env.HOME||'','revisao','ferr','node_modules'),'/home/claude/revisao/ferr/node_modules']){if(!p)continue;try{return require(require.resolve(m,{paths:[p]}))}catch(e){}}return require(m)};
const {minify}=req('terser'),csso=req('csso');
(async()=>{let s=fs.readFileSync(process.argv[2],'utf8');const t0=s.length;
 const OPC={ecma:2020,compress:{passes:1,keep_fargs:true,keep_fnames:true,keep_classnames:true,toplevel:false,unsafe:false,pure_getters:false,reduce_funcs:false,hoist_funs:false,inline:1},
  mangle:{toplevel:false,keep_fnames:true,keep_classnames:true},format:{comments:false,inline_script:true}};
 const partes=[];let jsA=0,jsD=0,csA=0,csD=0;
 for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))partes.push({i:m.index,len:m[0].length,t:'js',c:m[1]});
 /* <style> só fora dos <script>: o jogo cita "<style id=...>" num comentário do JS, e a busca casava dali até o
    </style> seguinte, engolindo blocos inteiros de CSS (ctzk, cdef, cdef2 sumiam do site) */
 {const js=partes.slice(),re=/<style([^>]*)>([\s\S]*?)<\/style>/g;let m;
  while((m=re.exec(s))){const J=js.find(p=>m.index>p.i&&m.index<p.i+p.len);if(J){re.lastIndex=J.i+J.len;continue}partes.push({i:m.index,len:m[0].length,t:'css',a:m[1],c:m[2]})}}
 partes.sort((a,b)=>b.i-a.i);/* do fim para o começo, para os índices não mudarem */
 for(const p of partes){let novo;
  if(p.t=='js'){if(p.c.length<200){continue}const r=await minify(p.c,OPC);novo='<script>'+r.code+'</script>';jsA+=p.c.length;jsD+=r.code.length}
  else{/* csso sem reestruturar: tira espaço e comentário, mas não muda a ordem das propriedades
      (o lightningcss mudava: o atalho font passava para depois de font-variant-numeric e desfazia o efeito) */
   const c=csso.minify(p.c,{restructure:false,forceMediaMerge:false,comments:false}).css;novo='<style'+(p.a||'')+'>'+c+'</style>';csA+=p.c.length;csD+=c.length}
  s=s.slice(0,p.i)+novo+s.slice(p.i+p.len)}
 fs.writeFileSync(process.argv[3],s);
 console.log('minificado: JS '+jsA+' -> '+jsD+' | CSS '+csA+' -> '+csD+' | HTML '+t0+' -> '+s.length)})().catch(e=>{console.error(e&&e.stack||e);process.exit(1)});
