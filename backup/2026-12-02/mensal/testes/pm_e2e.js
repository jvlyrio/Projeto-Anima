// Desafios do mês: testes pelas telas na réplica local (site montado com o arquivo novo + Supabase de mentira + banco local).
// Só as contas de teste da réplica (Dono = admin, Veterano). O progresso entra pelas funções do servidor (pve.pers_aplica),
// como a Edge Function faria depois de refazer a partida.
const { chromium, contexto, google, SITE, MINI } = require('./chv_e2e_base');
const { Pool } = require('pg');
const fs = require('fs');
const db = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'local', database: 'anima' });
const q = async (s, v) => (await db.query(s, v)).rows;
const W = (ms) => new Promise(r => setTimeout(r, ms));
const SHOT = '/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/PM_';
fs.mkdirSync('/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw', { recursive: true });
const DONO = '11111111-1111-4111-8111-111111111111', VET = '22222222-2222-4222-8222-222222222222';
const CEL = { width: 390, height: 844 }, PC = { width: 1366, height: 768 }, DEIT = { width: 844, height: 390 };
let falhas = 0, total = 0;
function reg(id, teste, ok, aconteceu) { total++; if (!ok) falhas++; console.log((ok ? 'OK    ' : 'FALHOU') + ' ' + id + ' ' + teste + (ok ? '' : '  -> ' + String(aconteceu).slice(0, 300))); }
async function espera(p, fn, arg, ms) { try { await p.waitForFunction(fn, arg, { timeout: ms || 15000 }); return true } catch (e) { return false } }
async function pagina(b, vp, ip) { const c = await contexto(b, vp, ip); const p = await c.newPage(); p._e = []; p.on('pageerror', x => p._e.push(x.message.slice(0, 200))); return { c, p } }
const logado = (p) => espera(p, () => window.ZSB_U && !!window.ZSB_U(), null, 25000);
async function entra(b, email, vp, ip) {
  await q("delete from public.conta_sessao where uid in (select id from auth.users where email=$1)", [email]);
  const { c, p } = await pagina(b, vp, ip);
  await p.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p, () => !!document.querySelector('#nkm .zlja'), null, 30000);
  await p.click('#nkm .zlja'); await google(email); await p.click('#nkm .zl-google');
  await logado(p); await W(4000); await logado(p); await W(1500);
  await p.evaluate(() => { try { BQ = []; ['bnr', 'nws'].forEach(i => { const x = document.getElementById(i); if (x) x.remove() }) } catch (e) {} });
  return { c, p };
}
const fecha = (p) => p.evaluate(() => { document.getElementById('surc')?.remove() });
async function lobbyPm(p) {
  await fecha(p);
  await p.evaluate(() => { LBM = 'fila'; showLobby() });
  await espera(p, () => !!document.querySelector(".lbit[data-k='pm']"), null, 10000);
  await p.evaluate(() => document.querySelector(".lbit[data-k='pm']").click());
  return espera(p, () => !!document.querySelector('.pmpan .pmgr .pmpc'), null, 20000);
}
const evPara = (k, d) => { const pc = { mk: 0, caiu: 1, dano: 0, deb: 0, cura: 0 };
  if (d.tipo === 'multi') pc.mk = d.n; if (d.tipo === 'intacto') pc.caiu = 0; if (d.tipo === 'dano') pc.dano = d.n; if (d.tipo === 'deb') pc.deb = d.n; if (d.tipo === 'cura') pc.cura = d.n;
  return { tm: [k], res: (d.tipo === 'vit' || d.tipo === 'intacto') ? 'v' : 'd', pc: { [k]: pc } } };
async function cumpre(u, k, d) { const n = (d.tipo === 'vit' || d.tipo === 'intacto') ? d.n : 1; for (let j = 0; j < n; j++) await q('select pve.pers_aplica($1, $2::jsonb)', [u, JSON.stringify(evPara(k, d))]) }

(async () => {
  const b = await chromium.launch();
  const M = (await q("select * from pve.pm_mes where mes = pve.pm_mes_de(now())"))[0] || null;
  // ---------- PC: Veterano ----------
  let A = await entra(b, 't.veterano@teste.local', PC, '10.20.0.11'); let p = A.p;
  reg('L1', 'lobby: item "Desafios do mês" na coluna de modos', await lobbyPm(p), await p.evaluate(() => [...document.querySelectorAll('.lbit')].map(x => x.textContent).join('|')));
  const m0 = await p.evaluate(() => ({ cards: document.querySelectorAll('.pmpc').length, linhas: document.querySelectorAll('.pmpc .pmdl li').length, cont: document.querySelector('.pmcont b')?.textContent,
    falta: document.querySelector('.pmfalta')?.textContent, rec: document.querySelector('.pmrc')?.innerText, breve: !!document.querySelector('.pmrc .pmbreve'), h3: document.querySelector('.pmtopo h3')?.textContent }));
  reg('L2', 'painel: 5 personagens, 3 desafios cada, contador 0/15', m0.cards === 5 && m0.linhas === 15 && m0.cont === '0/15', JSON.stringify(m0));
  reg('L3', 'painel: tempo até a virada e recompensa do mês (moldura em breve)', /\d/.test(m0.falta || '') && /Título “Desafios de/.test(m0.rec || '') && m0.breve, JSON.stringify(m0));
  await p.screenshot({ path: SHOT + 'painel_pc_0.png' });
  const X = (await q("select * from pve.pm_mes where mes = pve.pm_mes_de(now())"))[0];
  reg('L4', 'painel mostra os mesmos personagens que o servidor sorteou', JSON.stringify(await p.evaluate(() => PM.d.pers.map(x => x.k))) === JSON.stringify(X.pers), X.pers);
  // parte dos desafios: 9
  const alvo = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [2, 0], [2, 2], [3, 1], [3, 2]];
  for (const [a, i] of alvo) await cumpre(VET, X.pers[a], X.des[X.pers[a]][i]);
  const feitosSrv = (await q("select count(*)::int n from pve.pm_prog where uid=$1 and mes=pve.pm_mes_de(now()) and feito is not null", [VET]))[0].n;
  await p.evaluate(() => { PM.d = null; PM.at = 0 }); await lobbyPm(p); await W(800);
  const m1 = await p.evaluate(() => ({ cont: document.querySelector('.pmcont b')?.textContent, ok: document.querySelectorAll('.pmpc .pmdl li.ok').length, sub: document.querySelector(".lbit[data-k='pm'] small")?.textContent,
    barras: [...document.querySelectorAll('.pmpc .pmdl li .cqbar i')].map(i => i.style.width), btEq: !!document.querySelector('.pmrc .pmrcb') }));
  reg('P1', 'parte dos desafios: contador e barras batem com o servidor', m1.cont === feitosSrv + '/15' && m1.ok === feitosSrv && m1.barras.filter(w => w === '100%').length >= feitosSrv, JSON.stringify(m1) + ' srv=' + feitosSrv);
  reg('P2', 'parte dos desafios: nada liberado (sem Equipar, sem aviso)', !m1.btEq && !(await p.evaluate(() => !!document.querySelector('.pmok'))), JSON.stringify(m1));
  reg('P3', 'subtítulo do item no lobby com o contador', new RegExp('^' + feitosSrv + '/15').test(m1.sub || ''), m1.sub);
  await p.screenshot({ path: SHOT + 'painel_pc_9.png' });
  // página do personagem em destaque
  await p.evaluate(() => document.querySelectorAll('.pmpc')[1].click());
  const pg = await espera(p, () => !!document.querySelector('#surc .pmpg .pmdlg'), null, 8000);
  const pgi = await p.evaluate(() => ({ t: document.querySelector('#surc .surt')?.textContent, li: document.querySelectorAll('#surc .pmdlg li').length, txt: document.querySelector('#surc')?.innerText }));
  reg('C1', 'página do personagem: nome, 3 desafios e regras', pg && pgi.li === 3 && /Destaque de/i.test(pgi.txt) && /Maestria/i.test(pgi.txt), JSON.stringify(pgi).slice(0, 300));
  await p.screenshot({ path: SHOT + 'pagina_pc.png' }); await fecha(p);
  // ficha do personagem (tela Personagens) mostra os desafios do mês
  const fic = await p.evaluate(async (k) => { try { showChars(); await new Promise(r => setTimeout(r, 600)); const dt = document.createElement('div'); document.body.append(dt); G.scr = G.scr === 'cf' ? 'cf' : 'c'; pvPersFicha(k, dt); await new Promise(r => setTimeout(r, 1500)); const t = dt.querySelector('.dsfchf')?.innerText || ''; dt.remove(); return t } catch (e) { return 'erro ' + e.message } }, X.pers[0]);
  reg('C2', 'ficha do personagem em destaque: desafios do mês', /Destaque de/i.test(fic) && /3 de 3/i.test(fic), fic.slice(0, 200));
  // todos: aviso de mês completo com título e moldura (em breve) e Equipar
  for (const k of X.pers) for (let i = 0; i < 3; i++) { const g = (await q("select feito from pve.pm_prog where uid=$1 and mes=pve.pm_mes_de(now()) and k=$2 and i=$3", [VET, k, i]))[0]; if (!g || !g.feito) await cumpre(VET, k, X.des[k][i]) }
  await p.evaluate(() => { PM.conf = 0; PM.d = null; MSUB = null; showMenu() });
  const av = await espera(p, () => !!document.querySelector('#surc .pmok'), null, 15000);
  const avi = await p.evaluate(() => ({ txt: document.querySelector('#surc')?.innerText || '', bts: [...document.querySelectorAll('#surc .qobt button')].map(x => x.textContent), breve: !!document.querySelector('#surc .pmbreve') }));
  reg('T1', 'todos os desafios: aviso de mês completo com título e moldura em breve', av && /Desafios do mês completos/i.test(avi.txt) && /Título/i.test(avi.txt) && avi.breve, JSON.stringify(avi).slice(0, 300));
  reg('T2', 'aviso com Equipar título (moldura sem arte: sem botão)', avi.bts.includes('Equipar título') && !avi.bts.includes('Equipar moldura'), avi.bts.join(','));
  await p.screenshot({ path: SHOT + 'completo_pc.png' });
  await p.evaluate(() => [...document.querySelectorAll('#surc .qobt button')].find(x => x.textContent === 'Equipar título').click()); await W(2500);
  const pf = await p.evaluate(() => { try { return pfLer() } catch (e) { return {} } });
  reg('T3', 'Equipar título: o perfil fica com o título do mês', pf.ti === 'pve:pm:' + X.mes.toISOString().slice(0, 7).replace('-', '_') || /^pve:pm:/.test(pf.ti || ''), JSON.stringify(pf).slice(0, 200));
  await W(2500);
  const pub = (await q("select data->'pf'->>'ti' ti from public.docs where path = 'players/' || $1", [VET]))[0];
  reg('T4', 'perfil publicado (servidor confere) com o título do mês', pub && /^pve:pm:/.test(pub.ti || ''), JSON.stringify(pub));
  const visto = (await q('select visto from pve.pm_fim where uid=$1', [VET]))[0];
  reg('T5', 'aviso marcado como visto no servidor (não aparece de novo)', visto && visto.visto === true, JSON.stringify(visto));
  await fecha(p); await p.evaluate(() => { PM.conf = 0; PM.d = null; PM.avisado = {}; MSUB = null; showMenu() }); await W(3500);
  reg('T6', 'o aviso não volta ao abrir o menu de novo', !(await p.evaluate(() => !!document.querySelector('#surc .pmok'))), 'apareceu de novo');
  // título no Personalizar (aba Títulos)
  const ti = await p.evaluate(() => { try { return cqItensAba('ti').filter(x => /^pve:pm:/.test(x.id)).map(x => [x.id, x.n, x.ok]) } catch (e) { return 'erro ' + e.message } });
  reg('T7', 'Personalizar: título do mês liberado na lista de títulos', Array.isArray(ti) && ti.length === 1 && ti[0][2] === 1 && /^Desafios de/.test(ti[0][1]), JSON.stringify(ti));
  // perfil: meses completos e a lista
  await p.evaluate(() => { try { showPerfil() } catch (e) {} });
  const pfb = await espera(p, () => !!document.querySelector('.pmpf .pmpfi'), null, 15000);
  const pft = await p.evaluate(() => document.querySelector('.pmpf')?.innerText || '');
  reg('F1', 'perfil: meses completos e lista dos títulos e molduras mensais', pfb && /1 mês completo/.test(pft) && /Moldura em breve/.test(pft), pft.slice(0, 200));
  await p.evaluate(() => document.querySelector('.pmpf')?.scrollIntoView()); await W(400); await p.screenshot({ path: SHOT + 'perfil_pc.png' });
  // aviso discreto dos últimos 3 dias (o servidor manda aviso: true; aqui o mesmo dado com a virada perto)
  await p.evaluate(() => { PM.d.aviso = true; PM.d.fim = new Date(Date.now() + 2 * 864e5 - 3600e3).toISOString(); PM.at = Date.now(); LBM = 'pm'; showLobby() }); await W(600);
  const avd = await p.evaluate(() => ({ a: document.querySelector('.pmaviso')?.textContent, sub: document.querySelector(".lbit[data-k='pm'] small")?.textContent }));
  reg('V1', 'últimos 3 dias: aviso discreto no painel e no item do lobby', /Faltam 2 dias para a virada/.test(avd.a || '') && /vira em 2 dias/.test(avd.sub || ''), JSON.stringify(avd));
  await p.screenshot({ path: SHOT + 'aviso_pc.png' });
  // ---------- Admin: título, arte da moldura (entra depois) ----------
  let B = await entra(b, 't.dono@teste.local', PC, '10.20.0.12'); const pa = B.p;
  const adm = await pa.evaluate(async () => { try { const d = document.createElement('div'); document.body.append(d); pmAdmPainel(d); for (let i = 0; i < 60 && !d.querySelector('[data-t]'); i++) await new Promise(r => setTimeout(r, 250)); window.__adm = d; return { ok: !!d.querySelector('[data-t]'), txt: d.innerText.slice(0, 400), linhas: d.querySelectorAll('.pmarow').length, mods: d.querySelectorAll('.pmamod').length } } catch (e) { return { erro: e.message } } });
  reg('A1', 'painel de admin: Desafios do mês (personagens, desafios, título, moldura, pool)', adm.ok && adm.linhas === 5 && adm.mods >= 7, JSON.stringify(adm).slice(0, 300));
  await pa.evaluate(async () => { const d = window.__adm; d.querySelector('[data-t]').value = 'Lenda do Mês'; d.querySelector('[data-a]').value = 'pf_mold'; [...d.querySelectorAll('button')].find(x => x.textContent === 'Salvar título e moldura').click(); await new Promise(r => setTimeout(r, 2500)) });
  const it = await q("select item from conq.cosm where uid=$1 and item like 'pve:pmo:%'", [VET]);
  reg('A2', 'arte cadastrada no painel: moldura entregue a quem completou', it.length === 1, JSON.stringify(it));
  await pa.screenshot({ path: SHOT + 'admin_pc.png', fullPage: false });
  // Veterano: moldura com a arte, Equipar moldura
  await p.evaluate(async () => { await cqCosmLer(); await pmNomesLer(); PM.d = null; LBM = 'pm'; showLobby() }); await espera(p, () => !!document.querySelector('.pmrc .pmrcb'), null, 15000);
  const eq = await p.evaluate(() => ({ bts: [...document.querySelectorAll('.pmrc .pmrcb button')].map(x => x.textContent), breve: !!document.querySelector('.pmrc .pmbreve'), nome: document.querySelector('.pmrct b')?.textContent }));
  reg('A3', 'painel do jogador: título com o nome do painel e moldura liberada', eq.bts.includes('Equipar moldura') && !eq.breve && /Lenda do Mês/.test(eq.nome || ''), JSON.stringify(eq));
  await p.evaluate(() => [...document.querySelectorAll('.pmrc .pmrcb button')].find(x => x.textContent === 'Equipar moldura').click()); await W(3000);
  const pf2 = await p.evaluate(() => { try { const x = pfLer(); return { mo: x.mo, src: pfMoSrc(x.mo) === IMG.pf_mold } } catch (e) { return {} } });
  reg('A4', 'Equipar moldura do mês (arte do mês no lugar da padrão)', /^pve:pmo:/.test(pf2.mo || '') && pf2.src, JSON.stringify(pf2));
  await p.screenshot({ path: SHOT + 'moldura_pc.png' });
  // Desafios: o submenu não tem mais "Desafios por personagem"
  const sub = await p.evaluate(async () => { MSUB = 'dsf'; MSEL = 0; showMenu(); await new Promise(r => setTimeout(r, 500)); return [...document.querySelectorAll('.mmit')].map(x => x.querySelector('b')?.textContent || x.textContent.slice(0, 20)) });
  reg('D1', 'menu Desafios: 7 modos e Voltar (Desafios por personagem foi para o lobby)', sub.length === 8 && !sub.some(x => /por personagem/.test(x)), JSON.stringify(sub));
  reg('E1', 'sem erro de página (PC)', !p._e.length && !pa._e.length, JSON.stringify(p._e.concat(pa._e)));
  await A.c.close(); await B.c.close();
  // ---------- celular em pé e deitado ----------
  for (const [nome, vp] of [['cel', CEL], ['deitado', DEIT]]) {
    const Cc = await entra(b, 't.veterano@teste.local', vp, '10.20.0.13'); const pc = Cc.p;
    const okc = await lobbyPm(pc); await W(800);
    const lay = await pc.evaluate(() => { const r = document.querySelector('.pmpan').getBoundingClientRect(); const sw = document.documentElement.scrollWidth; return { w: Math.round(r.width), h: Math.round(r.height), sw, vw: innerWidth, cards: document.querySelectorAll('.pmpc').length } });
    reg('M-' + nome, 'lobby no ' + nome + ': painel abre e cabe na largura', okc && lay.cards === 5 && lay.sw <= lay.vw + 1, JSON.stringify(lay));
    await pc.screenshot({ path: SHOT + 'painel_' + nome + '.png' });
    await pc.evaluate(() => document.querySelector('.pmpc').click()); await espera(pc, () => !!document.querySelector('#surc .pmpg'), null, 6000); await pc.screenshot({ path: SHOT + 'pagina_' + nome + '.png' });
    reg('E-' + nome, 'sem erro de página (' + nome + ')', !pc._e.length, JSON.stringify(pc._e));
    await Cc.c.close();
  }
  await b.close();
  console.log('\n' + (total - falhas) + '/' + total + ' passaram'); await db.end();
})().catch(e => { console.error('ERRO', e); process.exit(1) });
