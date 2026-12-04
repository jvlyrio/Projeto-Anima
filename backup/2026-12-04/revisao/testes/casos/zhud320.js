document.querySelectorAll('#bnr').forEach(e=>e.remove());showMenu();await new Promise(r=>setTimeout(r,600));
const z=document.getElementById('zhud');const b=z&&z.querySelector('button.zh.ms');const cs=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right),ml:s.marginLeft,pl:s.paddingLeft,pos:s.position,left:s.left,tr:s.transform,w:s.width}};
return {zhud:z&&cs(z),btn:b&&cs(b),pai:b&&cs(b.parentElement),paiCls:b&&b.parentElement.className,body:document.body.className,W:innerWidth};
