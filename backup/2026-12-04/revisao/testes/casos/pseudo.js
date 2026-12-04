showMenu();await new Promise(r=>setTimeout(r,500));
const q=s=>[...document.querySelectorAll(s)].slice(0,1).map(e=>{const a=getComputedStyle(e,'::after').content,b=getComputedStyle(e,'::before').content,r=e.getBoundingClientRect();return {s,txt:e.textContent.trim().slice(0,20),pos:getComputedStyle(e).position,after:a,before:b,w:Math.round(r.width),h:Math.round(r.height)}});
const R=[...q('.zhb'),...q('button.zh'),...q('.mmar')];
G.pve=null;Object.assign(G,{bot:0,online:0,mode:"d",sim:0,tutp:0,fd:"x",intro:0,annB:0});G.tm=[["none","kf","jw","gi"],["none","a17","ar","tr"]];newGame();G.scr="p";G.intro=0;G.annB=0;try{falTravaFim(1)}catch(e){};document.querySelectorAll('#pann,#g2v,#vsi').forEach(e=>e.remove());render();await new Promise(r=>setTimeout(r,500));
R.push(...q('.endt'),...q('.g'),...q('.tgl'),...q('.ch'),...q('.si'));
const small=[...document.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.width<30&&r.height>=40}).map(e=>({cls:e.className,txt:e.textContent.trim().slice(0,10),aria:e.getAttribute('aria-label'),pai:e.parentElement.className}));
return {R,small};
