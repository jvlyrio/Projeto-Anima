// Desafios do mês, caminho inteiro: luta dos Desafios pela tela -> Edge Function refaz a luta -> pve_resultado
// conta no mês -> o painel do lobby mostra. Réplica local, conta de teste Veterano.
const { chromium, contexto, google, SITE } = require('./chv_e2e_base');
const { Pool } = require('pg');
const db = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'local', database: 'anima' });
const q = async (s, v) => (await db.query(s, v)).rows;
const W = (ms) => new Promise(r => setTimeout(r, ms));
const VET = '22222222-2222-4222-8222-222222222222';
let falhas = 0, total = 0; const reg = (id, t, ok, i) => { total++; if (!ok) falhas++; console.log((ok ? 'OK    ' : 'FALHOU') + ' ' + id + ' ' + t + '  -> ' + String(i).slice(0, 300)) };
async function espera(p, fn, arg, ms) { try { await p.waitForFunction(fn, arg, { timeout: ms || 15000 }); return true } catch (e) { return false } }
(async () => {
  await q("insert into public.termos_aceite(uid, versao) select uid, (select valor from public.cfg where chave='termos_versao') from public.profiles where uid = $1 on conflict do nothing", [VET]);
  await q("update public.progresso set xp = 6000 where uid=$1", [VET]);
  await q("delete from public.conta_sessao where uid=$1", [VET]);
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await contexto(b, { width: 1366, height: 768 }, '10.20.0.41'); const p = await c.newPage(); p._e = []; p.on('pageerror', x => p._e.push(x.message.slice(0, 200)));
  await p.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p, () => !!document.querySelector('#nkm .zlja'), null, 30000);
  await p.click('#nkm .zlja'); await google('t.veterano@teste.local'); await p.click('#nkm .zl-google');
  await espera(p, () => window.ZSB_U && !!window.ZSB_U(), null, 25000); await W(5000);
  await p.evaluate(() => { try { BQ = []; ['bnr', 'nws'].forEach(i => document.getElementById(i)?.remove()); ABND.ms = 900000; ABND.av = 600000 } catch (e) {} });
  const D = await p.evaluate(async () => { PM.d = null; const d = await pmLer(1); return d && d.pers.map(x => ({ k: x.k, des: x.des.map(y => y.tipo + ':' + y.n) })) });
  // time do Espelho com 2 personagens em destaque (vitória conta nos dois)
  const ord = D.slice().sort((a, b) => (b.des.some(d => /^(dano|deb|cura)/.test(d)) ? 1 : 0) - (a.des.some(d => /^(dano|deb|cura)/.test(d)) ? 1 : 0));
  const k0 = ord[0].k, k1 = ord[1].k, outro = ['tu', 'gu', 'nar', 'sas', 'kir', 'tr', 'lv', 'ab'].find(k => !D.some(x => x.k === k));
  const T = [outro, k0, k1, ['tu', 'gu', 'nar', 'sas', 'kir', 'tr', 'lv', 'ab'].find(k => k !== outro && !D.some(x => x.k === k))];
  await p.evaluate((tm) => { try { tm.slice(1).forEach(k => eqSet(k, capRecEq(k))) } catch (e) {} }, T);
  const antes = await q("select k, i, valor from pve.pm_prog where uid=$1", [VET]);
  const r0 = await p.evaluate(async (tm) => { localStorage.setItem('za_pve_time', JSON.stringify(tm)); showDesafios('espelho'); await new Promise(r => setTimeout(r, 2500)); return !!document.querySelector('.dsf-espelho') }, T);
  await p.evaluate(() => [...document.querySelectorAll('.dsf-espelho .dsfbt button')].find(x => /Montar o time/.test(x.textContent)).click());
  await espera(p, () => !!document.querySelector('.dsfesc'), null, 8000);
  await p.evaluate(() => [...document.querySelectorAll('.dsfesc button')].find(x => x.textContent === 'Confirmar time').click());
  const pre = await espera(p, () => !!document.querySelector('.dsfpre'), null, 15000);
  await p.evaluate(() => [...document.querySelectorAll('.dsfpre button')].find(x => x.textContent === 'Lutar').click());
  await espera(p, () => G.scr === 'p' && !!G.pve && G.u.length > 0, null, 15000);
  reg('B1', 'luta dos Desafios (Espelho) com 2 personagens do mês no time', r0 && pre && JSON.stringify(await p.evaluate(() => G.tm[0])) === JSON.stringify(T), T.join(','));
  const t0 = Date.now();
  while (Date.now() - t0 < 420000) { const w = await p.evaluate(() => G.win); if (w != null) break;
    const minha = await p.evaluate(() => G.cur === 0 && G.win == null && !G.g2v && !document.getElementById('g2v') && !document.getElementById('vsi') && !G.busy);
    if (minha) await p.evaluate(() => { document.querySelector('.g2sk')?.click(); G.q = []; G.sel = null; const b0 = G.bp, s0 = G.sim; try { botPlan(0, 4) } finally { G.bp = b0; G.sim = s0 } G.cur = 0; render(); endTurn() });
    else await p.evaluate(() => { document.querySelector('.g2sk')?.click(); if (document.getElementById('vsi')) try { inEnd() } catch (e) {} });
    await W(1100) }
  const id = await p.evaluate(() => G.pve && G.pve.id), win = await p.evaluate(() => G.win);
  const PAR = await p.evaluate(() => JSON.stringify(G.pve));
  const DANO = await p.evaluate(() => Object.fromEntries(G.u.filter(u => u.s === 0 && !u.sb).map(u => [u.c, Math.round(sv(u, 'dmg'))])));
  await espera(p, () => !!document.getElementById('endov') && PVE.fim && PVE.fim.st !== 'conf', null, 120000);
  const r = await p.evaluate(() => PVE.fim && PVE.fim.r && PVE.fim.r.pve);
  const L = (await q('select estado from pve.luta where id=$1', [id]))[0];
  reg('B2', 'a Edge Function refez a luta e o servidor gravou o resultado', L && ['v', 'd', 'e'].includes(L.estado) && r && r.estado === L.estado, JSON.stringify(L) + ' win=' + win);
  const dep = await q("select k, i, m, valor from pve.pm_prog where uid=$1 and k = any($2)", [VET, [k0, k1]]);
  const mudou = dep.filter(x => x.valor > ((antes.find(a => a.k === x.k && a.i === x.i) || {}).valor || 0));
  reg('B3', 'a luta conferida contou nos desafios do mês (servidor)', mudou.length > 0 && r && r.pm && String(r.pm.mes || '').slice(0, 7) === new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 7), JSON.stringify(dep) + ' pm=' + JSON.stringify(r && r.pm));
  const sv = (await q("select l.res->'pm' pm from pve.luta l where l.id=$1", [id]))[0];
  // o lobby mostra o mesmo valor do servidor
  await p.evaluate(() => { [...document.querySelectorAll('#endov button')].find(x => /Continuar/.test(x.textContent))?.click() }); await W(1500);
  await p.evaluate(() => { document.getElementById('surc')?.remove(); try { endClose() } catch (e) {} PM.d = null; LBM = 'pm'; showLobby() });
  await espera(p, () => !!document.querySelector('.pmpan .pmgr .pmpc'), null, 20000);
  const tela = await p.evaluate((ks) => ks.map(k => (PM.d.pers.find(x => x.k === k) || { des: [] }).des.map(d => d.valor)), [k0, k1]);
  const srv = [k0, k1].map(k => [0, 1, 2].map(i => ((dep.find(x => x.k === k && x.i === i) || {}).valor) || 0));
  reg('B4', 'o painel do lobby mostra o progresso que o servidor contou', JSON.stringify(tela) === JSON.stringify(srv), JSON.stringify(tela) + ' x ' + JSON.stringify(srv));
  // o mesmo resumo que o servidor usou, refeito no aparelho: o mês contou uma vez só (o gancho das conquistas pula lutas dos Desafios)
  const pc = Object.fromEntries(Object.entries(DANO).map(([k, v]) => [k, { dano: v }]));
  const cq = (await q("select contou from conq.partida where uid=$1 and partida=$2", [VET, id]))[0];
  const dn = (k) => (dep.find(x => x.k === k && x.m === 'dano600') || {}).valor;
  reg('B5', 'conquistas contam a luta (Extremo) e o mês conta uma vez só (dano do mês = dano da luta, igual ao do aparelho)', cq && cq.contou && [k0, k1].every(k => dn(k) == null || dn(k) === Math.min(600, pc[k].dano)), JSON.stringify(pc) + ' conq=' + JSON.stringify(cq));
  reg('B6', 'sem erro de página', !(p._e || []).filter(x => !/ResizeObserver|AbortError|play\(\)|NotAllowedError/.test(x)).length, JSON.stringify(p._e));
  await p.screenshot({ path: '/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/PM_depois_luta.png' });
  await b.close(); console.log('\n' + (total - falhas) + '/' + total + ' passaram'); await db.end();
})().catch(e => { console.error('ERRO', e); process.exit(1) });
