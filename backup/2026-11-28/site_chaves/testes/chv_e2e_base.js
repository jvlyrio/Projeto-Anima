// base dos testes de tela das chaves: site local + Supabase de mentira
const { chromium } = require('playwright');
const SB = 'https://fpntdutdeisbbgiyjvjk.supabase.co', MINI = 'http://localhost:54321', SITE = 'http://localhost:8765/';
async function contexto(b, vp, ip) {
  const c = await b.newContext({ viewport: vp || { width: 1366, height: 768 }, serviceWorkers: 'block', acceptDownloads: true });
  await c.addInitScript(() => { ['za_skipvid', 'za_tut_ok', 'za_rot', 'za_cfg1', 'za_nwoff'].forEach(k => localStorage.setItem(k, '1')); try { Object.keys(localStorage).forEach(k => { if (k.startsWith('za_bn_')) localStorage.setItem(k, '1') }); localStorage.setItem('za_bn_nw_gbk', '1') } catch (e) {} if (!localStorage.getItem('za_termos')) localStorage.setItem('za_termos', JSON.stringify({ v: '2026-11-27', at: Date.now(), srv: 0 })) });
  await c.route(SB + '/**', async (route) => {
    const rq = route.request(); const u = rq.url().replace(SB, MINI);
    try {
      const h = { ...rq.headers(), 'x-teste-ip': ip || '10.20.0.1' };
      const resp = await route.fetch({ url: u, headers: h, maxRedirects: 0 });
      await route.fulfill({ response: resp });
    } catch (e) { try { await route.abort() } catch (x) {} }
  });
  return c;
}
const google = (email) => fetch(MINI + '/__ctl/google', { method: 'POST', body: JSON.stringify({ email }) });
module.exports = { chromium, contexto, google, SITE, MINI };
