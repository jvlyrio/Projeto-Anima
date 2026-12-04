// igual ao rota.js, mas respeita Range (206), como um servidor de verdade faz com vídeo
const fs=require('fs');const R=require('./rota');
const TIPOS={webp:'image/webp',png:'image/png',jpg:'image/jpeg',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',js:'text/javascript',ogg:'audio/ogg'};
async function liga(ctx){await ctx.route(/\/_blob\/[0-9a-f]{32}/,async r=>{const id=/_blob\/([0-9a-f]{32})/.exec(r.request().url())[1];const f=R.acha(id);
 if(!f)return r.fulfill({status:404,body:''});const buf=fs.readFileSync(f),ct=TIPOS[f.split('.').pop()]||'application/octet-stream';
 const rg=(await r.request().allHeaders())['range'];const m=rg&&/bytes=(\d+)-(\d*)/.exec(rg);
 if(!m)return r.fulfill({status:200,contentType:ct,headers:{'accept-ranges':'bytes'},body:buf});
 const a=+m[1],z=m[2]?Math.min(+m[2],buf.length-1):buf.length-1;
 return r.fulfill({status:206,contentType:ct,headers:{'accept-ranges':'bytes','content-range':`bytes ${a}-${z}/${buf.length}`},body:buf.subarray(a,z+1)})})}
module.exports={liga,acha:R.acha};
