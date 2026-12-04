/* carrega o motor como a Edge carrega (sem tela, com os mesmos stubs) e confere que o jogo sobe */
const fs=require('fs');const file=process.argv[2];const s=fs.readFileSync(file,'utf8');
let jogo=[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length)[0];
jogo=jogo.replace(/data:([a-z]+\/[a-z0-9.+-]+);base64,[A-Za-z0-9+/=]+/g,"data:$1;base64,");
function stub(){const f=function(){return P};const P=new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>"";if(k==="length")return 0;if(k===Symbol.iterator)return function*(){};if(k==="then")return undefined;if(k in t)return t[k];return P},set(){return true},apply(){return P},construct(){return P},has(){return true}});return P}
const g=globalThis,S=stub(),store={};const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i]||null,get length(){return Object.keys(store).length},clear(){}};
const doc=new Proxy({},{get(_t,k){if(k==="cookie")return"";if(k==="readyState")return"complete";if(k==="visibilityState")return"visible";if(["querySelectorAll","getElementsByClassName","getElementsByTagName"].includes(k))return()=>[];if(k==="createElement")return()=>stub();return S},set(){return true}});
const def=(k,v)=>{try{Object.defineProperty(g,k,{value:v,writable:true,configurable:true})}catch(e){}};
def("window",g);def("self",g);def("document",doc);def("localStorage",ls);def("sessionStorage",ls);def("location",{href:"https://x/",search:"",hash:"",protocol:"https:",host:"x",hostname:"x",pathname:"/",origin:"https://x",reload(){}});
def("matchMedia",()=>({matches:false,addEventListener(){},addListener(){}}));for(const k of ["Image","Audio","ResizeObserver","IntersectionObserver","MutationObserver","HTMLElement","Element","Node"])def(k,function(){return S});
def("requestAnimationFrame",()=>0);def("cancelAnimationFrame",()=>{});def("getComputedStyle",()=>S);def("scrollTo",()=>{});def("innerWidth",1366);def("innerHeight",800);def("devicePixelRatio",1);def("screen",{width:1366,height:800,orientation:{type:"landscape"}});
def("history",{replaceState(){},pushState(){}});def("alert",()=>{});def("confirm",()=>false);def("prompt",()=>null);const st=setTimeout;def("setTimeout",()=>0);def("setInterval",()=>0);def("clearTimeout",()=>{});def("clearInterval",()=>{});
if(typeof g.addEventListener!="function")def("addEventListener",()=>{});/* Deno tem addEventListener global */
try{(0,eval)(jogo+"\n;globalThis.__aqui=(s)=>eval(s);");console.log(file.split('/').pop(),"motor carregou: personagens",g.__aqui('Object.keys(C).length'),"srvConfere",g.__aqui('typeof srvConfere'),"falEscolhe",g.__aqui('typeof falEscolhe'))}catch(e){console.log("ERRO",e.message)}
