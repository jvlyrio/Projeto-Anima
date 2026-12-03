// serve /_blob/<id> a partir dos arquivos locais (repo do site e backups); o resto que não existe vira 404
const fs=require('fs'),path=require('path');
const DIRS=['/home/claude/z-arena/media','/home/claude/z-backup/backup/2026-12-02/desafios/icones/media','/home/claude/z-backup/backup/2026-12-02/desafios/espaco/media',process.env.ROTA_EXTRA||''].filter(Boolean);
const TIPOS={webp:'image/webp',png:'image/png',jpg:'image/jpeg',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',js:'text/javascript',ogg:'audio/ogg'};
function acha(id){for(const d of DIRS){try{for(const f of fs.readdirSync(d))if(f.startsWith(id))return path.join(d,f)}catch(e){}}return null}
async function liga(ctx){await ctx.route(/\/_blob\/[0-9a-f]{32}/,async r=>{const id=/_blob\/([0-9a-f]{32})/.exec(r.request().url())[1];const f=acha(id);
 if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:TIPOS[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)})})}
module.exports={liga,acha};
