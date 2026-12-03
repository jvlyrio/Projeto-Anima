// Temporada 1 nas telas: Personalizar, avisos (evoluiu / liberou), perfil publicado visto por outro jogador,
// fim de temporada. Réplica local, contas de teste Veterano e Dono. PC e celular.
const { chromium, contexto, google, SITE } = require('./chv_e2e_base');
const { Pool } = require('pg');
const db = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'local', database: 'anima' });
const q = async (s, v) => (await db.query(s, v)).rows;
const W = (ms) => new Promise(r => setTimeout(r, ms));
const VET = '22222222-2222-4222-8222-222222222222', DONO = '11111111-1111-4111-8111-111111111111';
const PW = '/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/';
let falhas = 0, total = 0; const reg = (id, t, ok, i) => { total++; if (!ok) falhas++; console.log((ok ? 'OK    ' : 'FALHOU') + ' ' + id + ' ' + t + (ok ? '' : '  -> ' + String(typeof i === 'string' ? i : JSON.stringify(i)).slice(0, 400))) };
async function espera(p, fn, arg, ms) { try { await p.waitForFunction(fn, arg, { timeout: ms || 15000 }); return true } catch (e) { return false } }
async function entra(b, email, vp, ip, mob) {
  const c = await contexto(b, vp, ip); const p = await c.newPage(); p._e = []; p.on('pageerror', x => p._e.push(x.message.slice(0, 200)));
  await p.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p, () => !!document.querySelector('#nkm .zlja'), null, 30000);
  await p.click('#nkm .zlja'); await google(email); await p.click('#nkm .zl-google');
  await espera(p, () => window.ZSB_U && !!window.ZSB_U(), null, 25000); await W(4500);
  await p.evaluate(() => { try { BQ = []; ['bnr', 'nws'].forEach(i => document.getElementById(i)?.remove()); ABND.ms = 900000; ABND.av = 600000 } catch (e) {} document.getElementById('surc')?.remove() });
  return p;
}
const abreMo = (p) => p.evaluate(() => { document.getElementById('surc')?.remove(); PFED = null; PFTAB = 'mo'; showPerfil(null, { ed: 1 }) });
const aviso = (p) => p.evaluate(() => { const o = document.querySelector('#surc.dsfov .t1ok'); return o ? { t: o.querySelector('.surt').textContent, b: o.querySelector('.cqbadge').textContent, bts: [...o.querySelectorAll('.qobt button')].map(x => x.textContent), src: (o.querySelector('.pfavm') || {}).src || '' } : null });
const fecha = (p) => p.evaluate(() => { const o = document.querySelector('#surc'); if (o) [...o.querySelectorAll('button')].find(x => x.textContent === 'Fechar').click() });
const itensMo = (p) => p.evaluate(() => [...document.querySelectorAll('.pfgr.t-mo > *')].map(e => e.classList.contains('pfgh') ? { h: e.textContent } : { n: e.querySelector('b').textContent.replace('🔒', ''), lk: e.classList.contains('lk'), t1: e.classList.contains('t1it'), sub: (e.querySelector('.t1sub') || {}).textContent || '', req: [...e.querySelectorAll('.pfetq > small')].map(s => s.textContent).filter(s => !/Presente/.test(s)).join(''), pg: (e.querySelector('.t1pg small') || {}).textContent || '', src: (e.querySelector('.pfavm') || {}).src || '' }));
const rk = (u, r) => q(`insert into public.ranked(uid, sea, rank, div, n, hirank, hidiv) values ($1, '2026-T4', $2, 3, 5, $2, 3)
  on conflict (uid) do update set rank = $2, hirank = greatest(public.ranked.hirank, $2), n = public.ranked.n + 1`, [u, r]);

(async () => {
  await q("delete from conq.t1rk where uid in ($1,$2)", [VET, DONO]); await q("delete from public.ranked where uid in ($1,$2)", [VET, DONO]); await q("update public.profiles set data = data - 'za_perfil' where uid in ($1,$2)", [VET, DONO]); await q("delete from public.docs where path in ('players/' || $1, 'players/' || $2)", [VET, DONO]); for (const t of ['pve.t1_prog', 'pve.t1_marca', 'pve.t1_fim', 'conq.t1rk_visto']) await q('delete from ' + t + ' where uid in ($1,$2)', [VET, DONO]); await q("delete from conq.cosm where uid in ($1,$2) and item like 'pve:t1%'", [VET, DONO]);
  await q("update public.progresso set xp = 6000 where uid in ($1,$2)", [VET, DONO]);
  const b = await chromium.launch();
  const p = await entra(b, 't.veterano@teste.local', { width: 1366, height: 768 }, '10.20.0.51');
  // 1. conta nova: um item da ranqueada (etapa 1) e as 8 dos Desafios bloqueadas
  await p.evaluate(() => { T1.atRk = 0; T1.atPv = 0 }); await abreMo(p); await W(2500);
  let L = await itensMo(p);
  const iH = L.findIndex(x => x.h === 'Temporada 1 · Ranqueada'), iD = L.findIndex(x => x.h === 'Temporada 1 · Desafios');
  const rkIt = L.filter(x => x.t1 && x.n === 'Temporada 1 · Ranqueada'), pv = L.slice(iD + 1).filter(x => x.t1);
  reg('A1', 'conta nova: "Temporada 1 · Ranqueada" é um item só, na etapa 1 (Aprendiz), liberado', iH >= 0 && rkIt.length === 1 && !rkIt[0].lk && rkIt[0].sub === 'Etapa 1 de 7 · Aprendiz' && /media\/36d5543b/.test(rkIt[0].src), rkIt);
  reg('A2', 'grupo "Temporada 1 · Desafios" com os 8 modos bloqueados, com texto e barra', iD > iH && pv.length === 8 && pv.every(x => x.lk && x.req && /^0 \/ \d+$/.test(x.pg))
    && pv.map(x => x.n).join('|') === 'Torre|Sobrevivência|Boss rush|Mutadores|Desafio do dia|Sorteio total|Espelho|Desafios por personagem'
    && pv[0].req === 'Chegue ao andar 25 da Torre na Temporada 1.' && pv[0].pg === '0 / 25' && pv[4].pg === '0 / 14', pv);
  await p.screenshot({ path: PW + 'T1_personalizar_pc.png' });
  const outros = L.filter(x => !x.t1 && !x.h).map(x => x.n);
  // 2. ranks 2..7: um aviso por etapa
  const avisos = []; let equipou = null;
  for (let r = 2; r <= 7; r++) {
    await rk(VET, r);
    await p.evaluate(() => { document.getElementById('surc')?.remove(); T1.conf = 0; showMenu() }); await W(2600);
    const a = await aviso(p); avisos.push(a && a.t);
    if (r === 2 && a) { await p.screenshot({ path: PW + 'T1_aviso_evoluiu_pc.png' }); await p.evaluate(() => [...document.querySelectorAll('#surc button')].find(x => x.textContent === 'Equipar moldura').click()); await W(1500); equipou = await p.evaluate(() => pfLer().mo); await p.evaluate(() => showMenu()); }
    else await fecha(p);
    await p.evaluate(() => { document.getElementById('surc')?.remove(); T1.conf = 0; showMenu() }); await W(2600);
    const de_novo = await aviso(p); if (de_novo) avisos.push('REPETIU ' + de_novo.t); await fecha(p);
  }
  reg('B1', 'ranks 2 a 7: o aviso "evoluiu" aparece uma vez em cada etapa', JSON.stringify(avisos) === JSON.stringify(['Discípulo', 'Desafiante', 'Guardião', 'Conquistador', 'Ascendente', 'Monarca'].map(n => 'A sua moldura e a sua borda evoluíram: ' + n)), avisos);
  reg('B2', 'Equipar no aviso equipa a moldura da etapa', equipou === 'tp_t1rk_2', equipou);
  await W(1500);
  const pub = (await q("select data->'pf'->>'mo' mo from public.docs where path = 'players/' || $1", [VET]))[0];
  reg('B3', 'com a moldura equipada, cada etapa nova vai para o perfil publicado (servidor: tp_t1rk_7)', pub && pub.mo === 'tp_t1rk_7' && await p.evaluate(() => pfLer().mo) === 'tp_t1rk_7', pub);
  // 3. cair de rank
  await q("update public.ranked set rank = 1, div = 5, hirank = 1 where uid = $1", [VET]);
  await p.evaluate(() => { T1.atRk = 0; T1.rk = null }); await abreMo(p); await W(2500); L = await itensMo(p);
  const r7 = L.find(x => x.n === 'Temporada 1 · Ranqueada');
  reg('C1', 'cair de rank não reduz a etapa (continua Monarca)', r7 && r7.sub === 'Etapa 7 de 7 · Monarca', r7);
  // 4. API: publicar etapa não alcançada / moldura dos Desafios que não tem
  await p.evaluate(() => frDb().doc('players/' + FR.pid).set({ n: 'Veterano', code: FR.code, at: Date.now(), pf: { ic: '', ti: '', mo: 'pve:t1_espelho', nv: 5 } })); await W(1200);
  const rec = (await q("select data->'pf'->>'mo' mo from public.docs where path = 'players/' || $1", [VET]))[0];
  reg('D1', 'API: publicar moldura dos Desafios sem ter é recusado (fica a padrão)', rec.mo === 'pad', rec);
  // 5. Desafios: o servidor libera o Espelho (15ª vitória) -> aviso com Equipar
  await q("insert into pve.t1_prog(uid, modo, valor) values ($1, 'espelho', 14), ($1, 'torre', 17) on conflict (uid, modo) do update set valor = excluded.valor", [VET]);
  await p.evaluate(() => { T1.atPv = 0 }); await abreMo(p); await W(2500); L = await itensMo(p);
  const tor = L.find(x => x.n === 'Torre' && x.t1), esp = L.find(x => x.n === 'Espelho' && x.t1);
  reg('E1', 'progresso do servidor aparece na barra (Torre 17/25, Espelho 14/15)', tor.pg === '17 / 25' && esp.pg === '14 / 15' && esp.lk, [tor, esp]);
  await q("select pve.t1_conta($1, 'espelho', 'l:e2e', null), pve.t1_confere($1)", [VET]);
  await p.evaluate(() => { document.getElementById('surc')?.remove(); T1.confD = 0; showDesafios() }); await W(3200);
  const av = await aviso(p);
  reg('E2', 'liberou: aviso com a moldura e o botão Equipar', av && av.t === 'Moldura e borda liberadas: Espelho' && av.b === 'Temporada 1 · Desafios' && av.bts.includes('Equipar moldura') && av.bts.includes('Equipar borda') && /media\/c716cd32/.test(av.src), av);
  await p.screenshot({ path: PW + 'T1_aviso_liberou_pc.png' });
  await p.evaluate(() => [...document.querySelectorAll('#surc button')].find(x => x.textContent === 'Equipar moldura').click()); await W(2500);
  const mo2 = await p.evaluate(() => pfLer().mo), pub2 = (await q("select data->'pf'->>'mo' mo from public.docs where path = 'players/' || $1", [VET]))[0];
  reg('E3', 'Equipar: a moldura do Espelho fica equipada e publicada', mo2 === 'pve:t1_espelho' && pub2.mo === 'pve:t1_espelho', [mo2, pub2]);
  await p.evaluate(() => { document.getElementById('surc')?.remove(); T1.confD = 0; showDesafios() }); await W(3200);
  reg('E4', 'o aviso de liberou não volta', !(await aviso(p)));
  await abreMo(p); await W(2000); L = await itensMo(p);
  const esp2 = L.find(x => x.n === 'Espelho' && x.t1);
  reg('E5', 'no Personalizar o Espelho fica liberado (sem barra) e os outros 7 seguem bloqueados', esp2 && !esp2.lk && !esp2.pg && L.filter(x => x.t1 && x.lk).length === 7, L.filter(x => x.t1));
  reg('E6', 'as outras molduras do Personalizar continuam as mesmas', JSON.stringify(L.filter(x => !x.t1 && !x.h).map(x => x.n)) === JSON.stringify(outros), [outros, L.filter(x => !x.t1 && !x.h).map(x => x.n)]);
  // 6. outro jogador vê a moldura equipada
  const p2 = await entra(b, 't.dono@teste.local', { width: 390, height: 844 }, '10.20.0.52');
  const visto = await p2.evaluate(async (u) => { const sn = await frDb().doc('players/' + u).get(); const d = sn.data ? sn.data() : sn; const V = pfLimpa(d.pf, d.n); showPerfil(V); await new Promise(r => setTimeout(r, 1200)); return { mo: V.mo, src: (document.querySelector('.pf .pfavm') || {}).src || '' } }, VET);
  reg('F1', 'outro jogador abre o perfil e vê a moldura equipada (Espelho)', visto.mo === 'pve:t1_espelho' && /media\/c716cd32/.test(visto.src), visto);
  await p2.screenshot({ path: PW + 'T1_perfil_visto_cel.png' });
  await p.evaluate(() => { const x = pfLer(); x.mo = 'tp_t1rk_7'; pfGrava(x) }); await W(2000);
  const visto2 = await p2.evaluate(async (u) => { const sn = await frDb().doc('players/' + u).get(); const d = sn.data ? sn.data() : sn; const V = pfLimpa(d.pf, d.n); showPerfil(V); await new Promise(r => setTimeout(r, 1000)); return { mo: V.mo, src: (document.querySelector('.pf .pfavm') || {}).src || '' } }, VET);
  reg('F2', 'e a da ranqueada na etapa dele (Monarca)', visto2.mo === 'tp_t1rk_7' && /media\/3e9d5319/.test(visto2.src), visto2);
  // 6b. Borda do personagem: aba Borda, equipar, apresentação antes da partida
  await p.evaluate(() => { document.getElementById('surc')?.remove(); PFED = null; PFTAB = 'bo'; showPerfil(null, { ed: 1 }) }); await W(2500);
  const LB = await p.evaluate(() => [...document.querySelectorAll('.pfgr.t-bo > *')].map(e => e.classList.contains('pfgh') ? { h: e.textContent } : { n: e.querySelector('b').textContent.replace('🔒', ''), lk: e.classList.contains('lk'), sub: (e.querySelector('.t1sub') || {}).textContent || '', base: (e.querySelector('.t1bob') || {}).src || '', camadas: e.querySelectorAll('.t1bo img').length }));
  const bR = LB.find(x => x.n === 'Temporada 1 · Ranqueada'), bE = LB.find(x => x.n === 'Espelho'), bT = LB.find(x => x.n === 'Torre');
  reg('J1', 'aba Borda: "Sem borda", a da ranqueada (etapa 7, base + brilho + 3 raios) e as 8 dos Desafios (Espelho liberada)', LB[0].n === 'Sem borda' && bR && !bR.lk && bR.sub === 'Etapa 7 de 7 · Monarca' && bR.camadas === 5 && /media\/d0179a5e/.test(bR.base)
    && bE && !bE.lk && /media\/9534fd44/.test(bE.base) && bT && bT.lk && LB.filter(x => x.h).length === 2, LB);
  await p.screenshot({ path: PW + 'T1_borda_aba_pc.png' });
  await p.evaluate(() => { [...document.querySelectorAll('.pfgr.t-bo .pfit')].find(e => /Ranqueada/.test(e.textContent)).click() }); await W(500);
  await p.evaluate(() => [...document.querySelectorAll('.pfbt')].find(x => x.textContent === 'Salvar').click()); await W(2000);
  const pub3 = (await q("select data->'pf'->>'bo' bo from public.docs where path = 'players/' || $1", [VET]))[0];
  reg('J2', 'Salvar: a borda fica equipada e vai para o perfil publicado (servidor confere: tp_t1rk_7)', await p.evaluate(() => pfLer().bo) === 'tp_t1rk_7' && pub3 && pub3.bo === 'tp_t1rk_7', pub3);
  const intro = async (pg) => pg.evaluate(async () => { document.getElementById('surc')?.remove(); G.pve = null; G.bot = 1; G.online = 0; G.ann = 0; G.intro = 0; G.mode = 'd'; G.tutp = 0; G.sim = 0; G.fd = 'konoha';
    G.tm = [['none', 'nar', 'sas', 'sak'], ['none', 'gu', 'tu', 'kf']]; G.cur = 0; newGame(); G.scr = 'p'; playIntro(() => {}); await new Promise(r => setTimeout(r, 2500));
    const h = s => [...document.querySelectorAll('#vsi .vhalf.t' + s + ' .vcd')].map(c => ({ bo: !!c.querySelector('.t1vw.t1com'), n: c.querySelectorAll('.t1bo img').length }));
    return { eu: h(0), bot: h(1) } });
  const I = await intro(p);
  reg('J3', 'apresentação: a borda equipada em volta dos 3 personagens do jogador; o bot sem borda', I.eu.length === 3 && I.eu.every(x => x.bo && x.n === 5) && I.bot.every(x => !x.bo), I);
  await p.evaluate(() => { document.querySelectorAll('#vsi .vcd').forEach(c => c.classList.add('in')) }); await W(600);
  await p.screenshot({ path: PW + 'T1_borda_apresentacao_pc.png' });
  await p.evaluate(() => { try { inEnd() } catch (e) {} document.getElementById('vsi')?.remove(); G.scr = 'm'; showMenu() }); await W(800);
  const ra = await p.evaluate(() => { const st = getComputedStyle(document.body); return 1 });
  // celular: Personalizar do Dono (etapa 1, nada liberado) e aviso
  await abreMo(p2); await W(2500); await p2.screenshot({ path: PW + 'T1_personalizar_cel.png', fullPage: true });
  const Lc = await itensMo(p2);
  reg('G1', 'celular: os dois grupos aparecem com a etapa 1 e as 8 bloqueadas', Lc.filter(x => x.h).length >= 2 && Lc.filter(x => x.t1 && x.lk).length === 8 && Lc.some(x => x.sub === 'Etapa 1 de 7 · Aprendiz'), Lc.filter(x => x.t1 || x.h));
  const larg = await p2.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  reg('G2', 'celular: sem rolagem para o lado', larg);
  await rk(DONO, 3); await p2.evaluate(() => { document.getElementById('surc')?.remove(); T1.conf = 0; showMenu() }); await espera(p2, () => !!document.querySelector('#surc .t1ok'), null, 15000); await W(400);
  const avc = await aviso(p2); await p2.screenshot({ path: PW + 'T1_aviso_evoluiu_cel.png' });
  reg('G3', 'celular: aviso de etapa (Dono pulou do 1 para o 3: um aviso só, da etapa 3)', avc && avc.t === 'A sua moldura e a sua borda evoluíram: Desafiante' && avc.bts.join() === 'Equipar moldura,Equipar borda,Fechar', avc);
  // adversário: a borda do Veterano aparece do lado dele na apresentação do Dono (sala simulada com o perfil publicado do Veterano)
  const op = await p2.evaluate(async (u) => { const sn = await frDb().doc('players/' + u).get(); const d = sn.data ? sn.data() : sn; const o0 = O.d, on0 = G.online, me0 = G.me;
    try { O.d = { p0: FR.pid, p1: u, mem: { [okey(u)]: { n: 'Veterano', pf: d.pf } } }; G.online = 1; G.me = 0; return { lado1: t1BoLado(1), html: t1BoVim(1, 'gu').includes('t1bob'), meu: t1BoLado(0) } }
    finally { O.d = o0; G.online = on0; G.me = me0 } }, VET);
  reg('G4', 'o adversário vê a borda do Veterano do lado dele (e o Dono, sem borda, fica sem)', op.lado1 === 'tp_t1rk_7' && op.html && op.meu === '', op);
  const I2 = await intro(p2); await p2.evaluate(() => { document.querySelectorAll('#vsi .vcd').forEach(c => c.classList.add('in')) }); await W(500);
  await p2.screenshot({ path: PW + 'T1_borda_apresentacao_cel.png' }); await p2.evaluate(() => { try { inEnd() } catch (e) {} document.getElementById('vsi')?.remove(); G.scr = 'm' });
  reg('G5', 'celular: apresentação sem borda continua como era', I2.eu.every(x => !x.bo) && I2.eu.length === 3, I2);
  await fecha(p2);
  // 7. fim da Temporada 1 (simulado: a temporada configurada vira passado)
  await q("update public.cfg set valor = '2026-T3' where chave = 'tp_t1_sea'");
  await p.evaluate(() => { T1.atRk = 0; T1.atPv = 0; T1.rk = null; T1.pv = null }); await abreMo(p); await W(2800); L = await itensMo(p);
  const rf = L.find(x => x.n === 'Temporada 1 · Ranqueada'), pf = L.filter(x => x.t1 && x.n !== 'Temporada 1 · Ranqueada');
  reg('H1', 'fim da temporada: a etapa máxima fica (Monarca) e a do Espelho também', rf.sub === 'Etapa 7 de 7 · Monarca' && !rf.lk && pf.find(x => x.n === 'Espelho' && !x.lk), [rf, pf.find(x => x.n === 'Espelho')]);
  reg('H2', 'fim da temporada: as bloqueadas dizem que não dá mais e ficam sem barra', pf.filter(x => x.lk).length === 7 && pf.filter(x => x.lk).every(x => /acabou/.test(x.req) && !x.pg), pf.filter(x => x.lk));
  await p.screenshot({ path: PW + 'T1_fim_temporada_pc.png' });
  await q("update public.cfg set valor = '2026-T4' where chave = 'tp_t1_sea'");
  reg('I1', 'sem erro de página', !(p._e.concat(p2._e)).filter(x => !/ResizeObserver|AbortError|play\(\)|NotAllowedError/.test(x)).length, p._e.concat(p2._e));
  await b.close(); console.log('\n' + (total - falhas) + '/' + total + ' passaram'); await db.end();
})().catch(e => { console.error('ERRO', e); process.exit(1) });
