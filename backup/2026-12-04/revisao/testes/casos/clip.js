showMenu();await new Promise(r=>setTimeout(r,500));const f=s=>{const e=document.querySelector(s);if(!e)return [s,null];const c=getComputedStyle(e);return [s,c.overflow,c.clipPath.slice(0,40),c.position]};
const R=[f('#zhud .zhb'),f('.mmar')];
G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"x",intro:0,annB:0});G.tm=[["none","kf","jw","gi"],["none","a17","ar","tr"]];newGame();G.scr="p";G.intro=0;G.annB=0;try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());render();await new Promise(r=>setTimeout(r,500));
R.push(f('.endt'),f('.tgl'));const e=document.querySelector('.endt'),r=e.getBoundingClientRect();const viz=[document.elementFromPoint(r.left+r.width/2,r.top-6),document.elementFromPoint(r.left+r.width/2,r.bottom+6)].map(x=>x&&(x.className||x.tagName).toString().slice(0,30));
return {R,vizinhos_endt:viz};
