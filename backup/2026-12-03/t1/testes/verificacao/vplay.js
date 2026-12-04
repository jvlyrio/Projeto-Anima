const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage();await p.goto('file:///home/claude/fix/kf/');
 for(const f of process.argv.slice(2)){const r=await p.evaluate(async ([f,R])=>{const v=document.createElement('video');v.src='file://'+f;document.body.append(v);v.playbackRate=R;
  return await new Promise(z=>{v.onended=()=>z('fim ok '+v.currentTime.toFixed(1));v.onerror=()=>z('ERRO em '+v.currentTime.toFixed(2)+' '+(v.error&&v.error.message.slice(0,80)));v.play().catch(e=>z('play falhou '+e));setTimeout(()=>z('tempo '+v.currentTime.toFixed(1)),40000)})},[f,+(process.env.RATE||4)]);console.log(f.split('/').pop(),r)}
 await b.close()})();
