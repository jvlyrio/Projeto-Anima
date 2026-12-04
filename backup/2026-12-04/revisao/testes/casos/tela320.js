document.querySelectorAll('#bnr').forEach(e=>e.remove());showMenu();await new Promise(r=>setTimeout(r,600));
const b=[...document.querySelectorAll('b,button,span')].filter(e=>e.textContent.trim()=="Missões").map(e=>{const r=e.getBoundingClientRect();return [e.tagName,e.className,e.parentElement.className,Math.round(r.left),Math.round(r.right)]});
window.__s=1;
const b2=[...document.querySelectorAll('b,button,span')].filter(e=>e.textContent.trim()=="Missões").map(e=>{const r=e.getBoundingClientRect();return [e.tagName,e.className,e.parentElement.className,Math.round(r.left),Math.round(r.right)]});
return {menu:b,cfg:b2,W:innerWidth,sw:document.documentElement.scrollWidth}
