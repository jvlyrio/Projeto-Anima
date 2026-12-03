// utilidades das baterias de tela (réplica local, contas de teste)
const { contexto, google, SITE } = require('./chv_e2e_base');
const { Pool } = require('pg');
const db = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'local', database: 'anima' });
const q = async (s, v) => (await db.query(s, v)).rows;
const W = (ms) => new Promise(r => setTimeout(r, ms));
const VET = '22222222-2222-4222-8222-222222222222', DONO = '11111111-1111-4111-8111-111111111111';
async function espera(p, fn, arg, ms) { try { await p.waitForFunction(fn, arg, { timeout: ms || 15000 }); return true } catch (e) { return false } }
async function pagina(b, vp, ip) {
  const c = await contexto(b, vp || { width: 1366, height: 768 }, ip); const p = await c.newPage(); p._e = [];
  p.on('pageerror', x => p._e.push(x.message.slice(0, 200)));
  await p.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p, () => !!document.querySelector('#nkm .zlja'), null, 30000);
  return { c, p };
}
async function contaVelha(b, email, ip, vp) {
  const P = await pagina(b, vp, ip);
  await P.p.click('#nkm .zlja'); await google(email); await P.p.click('#nkm .zl-google');
  await espera(P.p, () => window.ZSB_U && !!window.ZSB_U(), null, 25000); await W(4500);
  return P;
}
async function limpaTela(p) {
  await p.evaluate(() => { try { BQ = []; ['bnr', 'nws'].forEach(i => document.getElementById(i)?.remove()) } catch (e) {} document.getElementById('surc')?.remove() });
}
module.exports = { pagina, contaVelha, limpaTela, espera, W, q, db, DONO, VET };
