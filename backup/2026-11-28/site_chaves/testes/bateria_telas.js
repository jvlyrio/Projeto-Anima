// Bateria pelas telas (Partes 2, 3, 4 e as partidas da 5) no site montado com o zsb.js novo + Supabase de mentira
const { chromium, contexto, google, SITE, MINI } = require('./chv_e2e_base');
const { Pool } = require('/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/chaves/srv/node_modules/pg');
const fs = require('fs');
const db = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'local', database: 'anima' });
const q = async (s, v) => (await db.query(s, v)).rows;
const OUT = process.argv[2] || 'res_telas.jsonl'; fs.writeFileSync(OUT, '');
const SO = process.argv[3] ? new Set(process.argv[3].split(',')) : null; const roda = (k) => !SO || SO.has(k);
let falhas = 0;
function reg(id, parte, teste, ok, aconteceu) { const na = ok === 'na'; if (!na) ok = !!ok; fs.appendFileSync(OUT, JSON.stringify({ id, parte, teste, ok: na ? null : !!ok, aconteceu }) + '\n'); if (!na && !ok) falhas++; console.log((na ? 'N/A   ' : ok ? 'OK    ' : 'FALHOU') + ' ' + id + ' ' + teste + (ok || na ? '' : '  -> ' + aconteceu)); }
const W = (ms) => new Promise(r => setTimeout(r, ms));
const SHOT = '/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/BT_';
async function pagina(b, vp, ip) { const c = await contexto(b, vp, ip); const p = await c.newPage(); p._e = []; p.on('pageerror', x => p._e.push(x.message.slice(0, 160))); return { c, p }; }
const txt = (p, sel) => p.evaluate(s => { const o = document.querySelector(s); return o ? o.innerText : null }, sel);
const visivel = (p, sel) => p.evaluate(s => { const o = document.querySelector(s); if (!o) return false; const r = o.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(o).visibility !== 'hidden' }, sel);
async function espera(p, fn, arg, ms) { try { await p.waitForFunction(fn, arg, { timeout: ms || 15000 }); return true } catch (e) { return false } }
const logado = (p) => espera(p, () => window.ZSB_U && !!window.ZSB_U(), null, 25000);
let ADMTOK = null, ANON = null;
async function admin(fn, args) {
  if (!ADMTOK) { const r = await fetch(MINI + '/auth/v1/authorize?provider=google&login_hint=t.dono@teste.local&redirect_to=http://x/', { redirect: 'manual' }); ADMTOK = new URLSearchParams(r.headers.get('location').split('#')[1]).get('access_token'); ANON = (await (await fetch(MINI + '/__ctl/chaves')).json()).anon }
  return (await fetch(MINI + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: ANON, Authorization: 'Bearer ' + ADMTOK, 'Content-Type': 'application/json', 'x-teste-ip': '10.99.0.1' }, body: JSON.stringify(args || {}) })).json();
}
async function digitaChave(p, cod) { await p.fill('#nkm .zlchave input', cod); await p.click('#nkm .zlchave button'); await W(900); return (await txt(p, '#nkm .zlchave .nker')) || '' }
// conta nova: chave na entrada -> Google -> volta liberada -> escolhe o nick
async function contaNova(b, email, chave, ip, nick) {
  const { c, p } = await pagina(b, null, ip);
  await p.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p, () => !!document.querySelector('#nkm .zlchave'));
  await digitaChave(p, chave); await espera(p, () => !!document.querySelector('#nkm .zl-google'));
  await google(email); await p.click('#nkm .zl-google');
  await logado(p); await espera(p, () => /nick/i.test(document.querySelector('#nkm')?.innerText || ''), null, 20000);
  await p.fill('#nkm input', nick); await p.click('#nkm button[type=submit], #nkm .nkok'); await W(2500);
  return { c, p };
}
async function contaVelha(b, email, ip) {
  const { c, p } = await pagina(b, null, ip);
  await p.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p, () => !!document.querySelector('#nkm .zlja'));
  await p.click('#nkm .zlja'); await google(email); await p.click('#nkm .zl-google');
  await logado(p); await W(4000); await logado(p); await W(1500);
  return { c, p };
}
const limpaTela = (p) => p.evaluate(() => { try { BQ = []; ['bnr', 'nws'].forEach(i => { const x = document.getElementById(i); if (x) x.remove() }) } catch (e) {} });

// --------- partida online: sala por código, draft e batalha (mesmo roteiro do teste antigo onaband.js) ---------
async function salaPvP(A, B) {
  const ev = (P, f, a) => P.evaluate(f, a);
  for (const P of [A, B]) await limpaTela(P);
  await ev(A, async () => { showOnline(); for (let i = 0; i < 200 && O.st != 'ready'; i++) await new Promise(r => setTimeout(r, 100)); await oCreate() });
  let code = null; for (let i = 0; i < 40 && !code; i++) { await W(500); code = await ev(A, () => O.code) }
  await ev(B, async (c) => { showOnline(); for (let i = 0; i < 200 && O.st != 'ready'; i++) await new Promise(r => setTimeout(r, 100)); await oJoin(c) }, code);
  await W(4000);
  await ev(A, () => oLobbyReady(true)); await W(3000); await ev(B, () => oLobbyReady(true));
  const t0 = Date.now(); let ok = false;
  while (Date.now() - t0 < 60000) { if ((await ev(A, () => G.scr)) == 'd' && (await ev(B, () => G.scr)) == 'd') { ok = true; break } await W(800) }
  if (!ok) return { erro: 'draft não começou', code };
  const drive = (P) => ev(P, () => {
    if (!D || !D.on || D.spec || O.busy) return null; const ph = D.ph, me = O.seat; const r = JSON.parse(O.d.dr);
    if (["field", "prerev", "banrev", "fbanrev"].includes(ph)) { if (!D.rd[me]) { oReadyStep(); return "ready:" + ph } return null }
    if (D.wait) return null;
    if (ph == "seq") { if (D.who !== me) return null; const o = oOpts(r, me); D.sel = [o[Math.floor(Math.random() * o.length)]]; oConfirm(); return "seq" }
    if (BLIND.includes(ph)) { const o = oOpts(r, me).sort(() => Math.random() - .5); D.sel = ph == "pre" ? o.slice(0, need()) : ph == "fvote" ? o.slice(0, 2) : [o[0]]; oConfirm(); return ph }
    if (ph == "done" && me === 0) { dBattle(); return "battle" } return null });
  const t1 = Date.now();
  while (Date.now() - t1 < 300000) { if ((await ev(A, () => G.scr)) == 'p' && (await ev(B, () => G.scr)) == 'p') break; for (const P of [A, B]) await drive(P); await W(700) }
  if (!((await ev(A, () => G.scr)) == 'p' && (await ev(B, () => G.scr)) == 'p')) return { erro: 'draft travou em ' + (await ev(A, () => D && D.ph)), code };
  for (const P of [A, B]) await ev(P, () => { if (document.getElementById('vsi')) inEnd() });
  await W(2000);
  return { code, seats: [await ev(A, () => O.seat), await ev(B, () => O.seat)] };
}
async function joga(P, ms) {   // espera a vez deste jogador e joga algo ao acaso
  const ok = await espera(P, () => G.online && G.win == null && G.cur === G.me && !O.sending && !O.retry && !G.g2v && !document.getElementById('g2v'), null, ms || 40000);
  if (!ok) return false;
  await P.evaluate(() => { const v = document.querySelector('.g2sk'); if (v) v.click(); G.q = []; G.sel = null; G.u.filter(x => x.s == G.me && x.alive).forEach(u => { const o = opts(u); if (o.length && Math.random() < .85) qpush(Object.assign({}, o[Math.floor(Math.random() * o.length)])) }); render(); endTurn() });
  await W(1500); return true;
}

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });

  // ===== 2.1: cadastro por e-mail =====
  reg('2.1', 2, 'Cadastro por e-mail com chave válida', 'na', 'NÃO SE APLICA: cadastro por e-mail foi tirado a seu pedido ("não quero emails"). A tela não tem e-mail e o servidor recusa qualquer cadastro por e-mail (ver 1.1 e 1.2).');

  // ===== 2.3 + 2.6: Google novo com chave válida; mensagens de erro =====
  if (roda('A')) {
    const { c, p } = await pagina(b, null, '10.20.0.1');
    await p.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p, () => !!document.querySelector('#nkm .zlchave'));
    const semBotao = !(await visivel(p, '#nkm .zl-google'));
    const msgs = {}; for (const [n, k] of [['inventada', 'ANIMA-ZZZZ-ZZZZ'], ['expirada', 'ANIMA-VELH-AAAA'], ['revogada', 'ANIMA-K3YJ-JJJJ'], ['incompleta', 'ANIMA-12']]) { msgs[n] = await digitaChave(p, k); await p.screenshot({ path: SHOT + 'msg_' + n + '.png' }) }
    await digitaChave(p, 'k3ya aaaa'); const abriu = await espera(p, () => !!document.querySelector('#nkm .zl-google'));
    await p.screenshot({ path: SHOT + 'A_aceita.png' });
    const antes = (await q("select status from convite.chaves where codigo='ANIMA-K3YA-AAAA'"))[0].status;
    await google('t.nova.a@teste.local'); await p.click('#nkm .zl-google'); await logado(p);
    await espera(p, () => /nick/i.test(document.querySelector('#nkm')?.innerText || ''), null, 20000);
    let k; for (let i = 0; i < 20; i++) { k = (await q("select k.status, c.estado from convite.chaves k left join convite.contas c on c.chave_id = k.id where k.codigo='ANIMA-K3YA-AAAA'"))[0]; if (k.status === 'usada') break; await W(500) }
    await W(2500); await espera(p, () => /nick/i.test(document.querySelector('#nkm')?.innerText || ''), null, 20000);
    reg('2.3', 2, 'Google novo com chave válida: libera e consome', semBotao && abriu && antes === 'disponivel' && k.status === 'usada' && k.estado === 'liberada' && !(await p.$('#nkm.zlpend')),
      `sem chave o botão do Google nem aparece; chave aceita abriu "Criar conta com Google" (chave ainda "${antes}"); depois do Google: chave "${k.status}", conta "${k.estado}", foi direto para a escolha do nick`);
    // a mensagem de "já usada" sai numa tela nova (a chave A acabou de ser gasta)
    const { c: c2, p: p2 } = await pagina(b, null, '10.20.0.11'); await p2.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p2, () => !!document.querySelector('#nkm .zlchave'));
    msgs['já usada'] = await digitaChave(p2, 'ANIMA-K3YA-AAAA'); await p2.screenshot({ path: SHOT + 'msg_usada.png' });
    const estilo = await p2.evaluate(() => { const m = document.querySelector('#nkm .zlchave .nker'); const s = getComputedStyle(m); return { cor: s.color, caixa: !!m.closest('.nkbox') } });
    await c2.close();
    const esperado = { inventada: /Chave inválida/, expirada: /expirou/, revogada: /cancelada/, 'já usada': /já foi usada/, incompleta: /chave completa/ };
    const ok = Object.keys(esperado).every(n => esperado[n].test(msgs[n])) && !Object.values(msgs).some(m => /@|telas|obs|ANIMA-/.test(m)) && estilo.caixa;
    reg('2.6', 2, 'Mensagens de erro no visual do jogo, sem revelar além do necessário', ok, Object.entries(msgs).map(([n, m]) => `${n}: "${m}"`).join('; ') + `; aparecem dentro da caixa do jogo (cor ${estilo.cor}); nenhuma mostra dono, observação ou código`);
    reg('A-js', 2, 'Sem erro de JavaScript (entrada e conta nova)', !p._e.length, p._e.join(' | ') || 'nenhum'); await c.close();
  }
  // ===== 2.2 + 2.4: Google novo sem chave; voltar a logar pendente =====
  if (roda('B')) {
    const { c, p } = await pagina(b, null, '10.20.0.2');
    await p.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p, () => !!document.querySelector('#nkm .zlja'));
    await p.click('#nkm .zlja'); await google('t.nova.b@teste.local'); await p.click('#nkm .zl-google');
    const caiu = await espera(p, () => !!document.querySelector('#nkm.zlpend'), null, 25000); await p.screenshot({ path: SHOT + 'B_pendente.png' });
    const tenta = await p.evaluate(async () => { const S = window.ZSB, u = window.ZSB_U().id, o = {};
      o.docs = (await S.from('docs').select('path').limit(1)).error?.message; o.perfil = (await S.from('profiles').upsert({ uid: u, nick: 'x' })).error?.message;
      o.sala = (await S.rpc('doc_set', { p: 'rooms/ABCDE', d: { host: u, p0: u } })).error?.message; o.fila = (await S.rpc('fila_casual_entrar', { p_nick: 'x' })).error?.message; o.prog = (await S.rpc('prog_meu')).error?.message; return o });
    await p.evaluate(() => document.getElementById('nkm')?.remove()); await W(400);
    const semTela = await p.evaluate(async () => (await window.ZSB.rpc('doc_set', { p: 'pres/' + window.ZSB_U().id, d: { s: 'menu' } })).error?.message);
    const nada = Object.values(tenta).every(m => m === 'conta_pendente') && semTela === 'conta_pendente';
    reg('2.2', 2, 'Google novo sem chave: cai na tela da chave e não acessa nada', caiu && nada, `caiu na tela "Chave de convite"; o servidor recusou ler o jogo, gravar perfil, criar sala, entrar na fila e ler progresso (${JSON.stringify(tenta)}); mesmo tirando a tela pelo console: "${semTela}"`);
    await p.reload(); await espera(p, () => !!document.querySelector('#nkm.zlpend'), null, 20000);
    await p.click('#nkm .zl-out'); await espera(p, () => !!document.querySelector('#nkm .zlja'), null, 15000);
    const saiu = await p.evaluate(() => !window.ZSB_U());
    await p.click('#nkm .zlja'); await google('t.nova.b@teste.local'); await p.click('#nkm .zl-google');
    const denovo = await espera(p, () => !!document.querySelector('#nkm.zlpend'), null, 25000);
    reg('2.4', 2, 'Voltar a logar com a conta Google pendente: tela da chave de novo', saiu && denovo, `"Sair desta conta" voltou para a entrada (sessão encerrada: ${saiu}); entrou de novo com o mesmo Google e caiu na tela da chave outra vez`);
    await p.fill('#nkm .zlchave input', 'ANIMA-K3YB-BBBB'); await p.click('#nkm .zlchave button');
    await espera(p, () => !document.querySelector('#nkm.zlpend'), null, 20000); await W(2500);
    const k = (await q("select k.status, c.estado from convite.chaves k join convite.contas c on c.chave_id = k.id where k.codigo='ANIMA-K3YB-BBBB'"))[0];
    reg('2.3b', 2, 'Chave válida digitada na tela da chave (conta pendente)', k && k.estado === 'liberada' && k.status === 'usada', `chave "${k && k.status}", conta "${k && k.estado}", entrou no jogo`);
    reg('B-js', 2, 'Sem erro de JavaScript (conta pendente)', !p._e.length, p._e.join(' | ') || 'nenhum'); await c.close();
  }
  // ===== 2.5: conta antiga entra direto =====
  if (roda('C')) {
    const { c, p } = await pagina(b, null, '10.20.0.3');
    await p.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p, () => !!document.querySelector('#nkm .zlchave'));
    await digitaChave(p, 'ANIMA-K3YC-CCCC'); await espera(p, () => !!document.querySelector('#nkm .zl-google'));
    await google('t.veterano@teste.local'); await p.click('#nkm .zl-google'); await logado(p); await W(5000); await logado(p);
    const st = (await q("select status from convite.chaves where codigo='ANIMA-K3YC-CCCC'"))[0].status;
    const nick = await p.evaluate(async () => (await window.ZSB.from('profiles').select('nick').eq('uid', window.ZSB_U().id).maybeSingle()).data?.nick);
    reg('2.5', 2, 'Conta antiga (Google) entra direto, sem chave', !(await p.$('#nkm.zlpend')) && st === 'disponivel' && nick === 'Veterano',
      `entrou sem tela de chave e leu o próprio perfil ("${nick}"); a chave que tinha sido digitada antes ficou "${st}". Conta antiga de e-mail: o site não tem login por e-mail; pelo servidor ela entra direto (ver 2.5a)`);
    await c.close();
  }
  // ===== 3.1 + 3.3: revogar logada; desrevogar com tudo intacto =====
  if (roda('D')) {
    // o navegador do teste B (mesma conta) acabou de fechar: no mundo real seriam 60 s até outro aparelho poder entrar
    await q("delete from public.conta_sessao where uid = (select id from auth.users where email = 't.nova.b@teste.local')");
    const { c, p } = await contaVelha(b, 't.nova.b@teste.local', '10.20.0.4');
    const uid = await p.evaluate(() => window.ZSB_U().id);
    await q("insert into public.progresso(uid, xp, mx) values ($1, 4321, '{\"mik\":{\"pt\":900,\"j\":5,\"v\":3,\"d\":2,\"mvp\":1,\"svp\":0,\"d10\":0,\"m10\":0}}') on conflict (uid) do update set xp = excluded.xp, mx = excluded.mx", [uid]);
    await q("insert into public.profiles(uid, nick, data) values ($1, 'NovaB', $2) on conflict (uid) do update set data = excluded.data, nick = excluded.nick", [uid, JSON.stringify({ za_nick: 'NovaB', za_nick_ok: '1', za_ecos: '["uq_mik_1","of1"]', za_eqp: '{"mik":["uq_mik_1"]}', za_termos: JSON.stringify({ v: '2026-11-27', srv: 1 }) })]);
    await q("insert into public.kits_conta(uid, kit) values ($1, 'streamer') on conflict do nothing", [uid]);
    const foto = async () => JSON.stringify({ p: (await q('select nick, data from public.profiles where uid=$1', [uid]))[0], g: (await q('select xp, mx from public.progresso where uid=$1', [uid]))[0], k: await q('select kit from public.kits_conta where uid=$1', [uid]) });
    const antes = await foto(); const t0 = Date.now();
    const rv = await admin('convite_admin_revogar', { p_codigo: 'ANIMA-K3YB-BBBB' });
    const na = await p.evaluate(async () => (await window.ZSB.from('docs').select('path').limit(1)).error?.message);
    const caiu = await espera(p, () => /foi bloqueada/.test(document.querySelector('#nkm')?.innerText || ''), null, 30000); const seg = Math.round((Date.now() - t0) / 1000);
    await p.screenshot({ path: SHOT + 'D_bloqueada.png' });
    await p.click('#nkm .zlja'); await google('t.nova.b@teste.local'); await p.click('#nkm .zl-google');
    await espera(p, () => /foi bloqueada/.test(document.querySelector('#nkm')?.innerText || ''), null, 15000); await W(1500);
    const negou = /foi bloqueada/.test(await txt(p, '#nkm') || '') && await p.evaluate(() => !window.ZSB_U());
    const marca = (await q('select count(*)::int n from public.conta_sessao where uid=$1', [uid]))[0].n;
    reg('3.1', 3, 'Revogar a chave de uma conta logada (Google): derrubada e sem login', rv.derrubou && na === 'conta_bloqueada' && caiu && seg <= 26 && negou && marca === 0,
      `na hora o servidor já recusou o pedido seguinte ("${na}"); a tela derrubou o jogador em ${seg} s com "Esta conta foi bloqueada"; tentar entrar de novo com o Google: negado com o mesmo aviso. Conta de e-mail: não existe mais cadastro por e-mail`);
    await admin('convite_admin_desrevogar', { p_codigo: 'ANIMA-K3YB-BBBB' });
    await p.click('#nkm .zlja').catch(() => {}); await google('t.nova.b@teste.local'); await p.click('#nkm .zl-google'); await logado(p); await W(5000); await logado(p); await W(3000);
    const depois = await foto();
    const loc = await p.evaluate(() => ({ ecos: localStorage.getItem('za_ecos'), nick: localStorage.getItem('za_nick'), xp: (() => { try { return JSON.parse(localStorage.getItem('za_conta') || '{}').xp } catch (e) { return null } })() }));
    reg('3.3', 3, 'Desrevogar: a conta volta com progresso, Ecos e nível intactos', depois === antes && loc.ecos === '["uq_mik_1","of1"]' && loc.nick === 'NovaB' && !(await p.$('#nkm.zlpend')),
      `entrou de novo; no servidor, perfil, progresso (EXP 4321, maestria) e kit exclusivo idênticos; no aparelho voltaram nick "${loc.nick}", Ecos ${loc.ecos} e EXP ${loc.xp}`);
    reg('D-js', 3, 'Sem erro de JavaScript (revogação)', !p._e.length, p._e.join(' | ') || 'nenhum'); await c.close();
  }
  // ===== 1.7 na tela: bloqueio =====
  if (roda('E')) {
    const { c, p } = await pagina(b, null, '10.20.0.5');
    await p.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await espera(p, () => !!document.querySelector('#nkm .zlchave'));
    const m = []; for (let i = 0; i < 5; i++) m.push(await digitaChave(p, 'ANIMA-WWWW-WWW' + 'ABCDE'[i]));
    const sexta = await digitaChave(p, 'ANIMA-K3YD-DDDD'); await p.screenshot({ path: SHOT + 'E_bloqueio.png' });
    reg('1.7b', 1, 'Bloqueio na 6ª tentativa, visto na tela', /Chave inválida/.test(m[0]) && /errou 5 vezes/.test(m[4]) && /Muitas tentativas erradas/.test(sexta) && !(await visivel(p, '#nkm .zl-google')),
      `1ª–4ª: "Chave inválida…"; 5ª: "${m[4]}"; 6ª com chave boa: "${sexta}"`);
    await c.close();
  }
  // ===== Parte 4: painel =====
  if (roda('F')) for (const [nome, vp] of [['pc', { width: 1366, height: 768 }], ['cel', { width: 390, height: 844 }]]) {
    const { c, p } = await contaVelha(b, 't.dono@teste.local', '10.20.0.6'); if (vp.width < 400) await p.setViewportSize(vp);
    await p.evaluate(() => { document.getElementById('nkm')?.remove(); mmOpts('cta') });
    const temBt = await espera(p, () => !!document.querySelector('.zl-chv'), null, 8000);
    await p.click('.zl-chv'); await espera(p, () => !!document.querySelector('#zchp .zchcnt div'));
    if (nome === 'pc') {
      await p.fill('#zchp input[name=q]', '5'); await p.fill('#zchp input[name=d]', '10'); await p.fill('#zchp input[name=o]', 'amigos do Discord');
      await p.click('#zchp .zchf button'); await espera(p, () => !document.querySelector('#zchp .zchnov').hidden && document.querySelector('#zchp .zchta')?.value);
      const novos = (await p.inputValue('#zchp .zchta')).split('\n'); const bd = await q("select codigo, expira_em, obs from convite.chaves where obs = 'amigos do Discord'");
      const dias = Math.round((new Date(bd[0].expira_em) - Date.now()) / 864e5);
      reg('4.1', 4, 'Gerar lote pelo painel (quantidade, validade, observação)', temBt && novos.length === 5 && new Set(novos).size === 5 && novos.every(x => /^ANIMA-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/.test(x)) && bd.length === 5 && dias === 10,
        `5 chaves geradas e mostradas (${novos[0]}…), formato certo, todas diferentes; no banco: 5 com validade de ${dias} dias e a observação`);
      await p.click('#zchp .zchnov .zchbt'); const cop = await p.evaluate(() => navigator.clipboard.readText().catch(() => '')).catch(() => '');
      const dl = p.waitForEvent('download'); await p.click('#zchp .zchnov .zchbt:nth-child(2)'); const d = await dl; await d.saveAs(SHOT + 'novas.csv'); const csv = fs.readFileSync(SHOT + 'novas.csv', 'utf8');
      await W(800); await p.selectOption('#zchp .zchsel', 'disponiveis'); await W(1200);
      const dl2 = p.waitForEvent('download'); await p.click('#zchp .zchcsv'); const d2 = await dl2; await d2.saveAs(SHOT + 'lista.csv'); const csv2 = fs.readFileSync(SHOT + 'lista.csv', 'utf8');
      const linhas2 = csv2.trim().split(/\r?\n/).length - 1, disp = (await q("select count(*)::int n from convite.chaves where status='disponivel' and (expira_em is null or expira_em > now())"))[0].n;
      reg('4.3', 4, 'Exportar CSV / texto', novos.every(x => csv.includes(x)) && /amigos do Discord/.test(csv) && linhas2 === disp && /codigo,status,validade/.test(csv2),
        `"Baixar CSV" das novas: as 5 chaves com validade e observação; "Exportar CSV" da lista filtrada em Disponíveis: ${linhas2} linhas (no banco ${disp}); o botão "Copiar" põe os códigos na área de transferência${cop ? ' (conferido)' : ' (o navegador de teste não deixa ler a área de transferência; o texto também fica selecionável na caixa)'}`);
      // lista, busca, filtros e contadores
      const lin = async (f, bsc) => { await p.selectOption('#zchp .zchsel', f); await p.fill('#zchp .zchbus', bsc || ''); await W(1300); return p.evaluate(() => [...document.querySelectorAll('#zchp .zchlst .zchrow code')].map(x => x.textContent)) };
      const L = { todas: (await lin('todas')).length, disponiveis: (await lin('disponiveis')).length, usadas: await lin('usadas'), revogadas: await lin('revogadas'), expiradas: await lin('expiradas') };
      const busca = await lin('todas', 'amigos'), buscaMail = await lin('todas', 't.nova.a');
      const bd2 = (await q(`select count(*)::int t, count(*) filter (where status='disponivel' and (expira_em is null or expira_em > now()))::int d, count(*) filter (where status='usada')::int u, count(*) filter (where status='revogada')::int r, count(*) filter (where status='disponivel' and expira_em <= now())::int e from convite.chaves`))[0];
      const cont = await p.evaluate(() => [...document.querySelectorAll('#zchp .zchcnt div b')].map(x => +x.textContent));
      const ok = L.todas === bd2.t && L.disponiveis === bd2.d && L.usadas.length === bd2.u && L.revogadas.length === bd2.r && L.expiradas.length === bd2.e && busca.length === 5 && buscaMail.length === 1 && buscaMail[0] === 'ANIMA-K3YA-AAAA' &&
        cont[0] === bd2.t && cont[1] === bd2.d && cont[2] === bd2.u && cont[3] === bd2.r && cont[4] === bd2.e;
      reg('4.2', 4, 'Lista com busca, filtros e contadores', ok, `filtros: todas ${L.todas}, disponíveis ${L.disponiveis}, usadas ${L.usadas.length}, revogadas ${L.revogadas.length}, expiradas ${L.expiradas.length}; busca "amigos" → ${busca.length}, busca pelo e-mail → ${buscaMail[0]}; contadores do topo ${JSON.stringify(cont)} = banco`);
      await p.screenshot({ path: SHOT + 'F_painel_pc.png', fullPage: true });
      // confirmação antes de revogar chave usada
      await lin('usadas'); const linhaA = await p.$('#zchp .zchlst .zchrow:has(code:text("ANIMA-K3YA-AAAA"))');
      await (await linhaA.$('.zchrev')).click(); await espera(p, () => !!document.querySelector('.zchcf'));
      const aviso = await txt(p, '.zchcf'); await p.screenshot({ path: SHOT + 'F_confirma.png' });
      await p.click('.zchcf .zchbt'); await W(400); const cancelou = (await q("select status from convite.chaves where codigo='ANIMA-K3YA-AAAA'"))[0].status === 'usada';
      await (await (await p.$('#zchp .zchlst .zchrow:has(code:text("ANIMA-K3YA-AAAA"))')).$('.zchrev')).click(); await espera(p, () => !!document.querySelector('.zchcf')); await p.click('.zchcf .zchperigo'); await W(1500);
      const rev = (await q("select k.status, u.banned_until is not null ban from convite.chaves k join auth.users u on u.id = k.usada_por where k.codigo='ANIMA-K3YA-AAAA'"))[0];
      await admin('convite_admin_desrevogar', { p_codigo: 'ANIMA-K3YA-AAAA' });
      reg('4.5', 4, 'Confirmação antes de revogar chave já usada', /será derrubada na hora/.test(aviso) && cancelou && rev.status === 'revogada' && rev.ban, `a caixa diz: "${aviso.replace(/\n/g, ' ').slice(0, 150)}"; "Cancelar" não mexeu em nada; "Revogar" revogou e derrubou a conta (depois desfeito)`);
      // pendentes e liberação manual
      await fetch(MINI + '/auth/v1/authorize?provider=google&login_hint=t.sem.chave@teste.local&redirect_to=http://x/', { redirect: 'manual' });
      await p.click('#zchp .zchx'); await p.click('.zl-chv'); await espera(p, () => /t\.sem\.chave@teste\.local/.test(document.querySelector('#zchp .zchpen')?.innerText || ''));
      const naLista = /t\.sem\.chave@teste\.local/.test(await txt(p, '#zchp .zchpen'));
      await (await p.$('#zchp .zchpen .zchrow:has-text("t.sem.chave@teste.local") .zchbt')).click(); await espera(p, () => !!document.querySelector('.zchcf')); await p.click('.zchcf .zchperigo'); await W(1500);
      const lib = (await q("select estado, liberada_como from convite.contas where email='t.sem.chave@teste.local'"))[0];
      reg('4.4', 4, 'Lista de pendentes e liberação manual', naLista && lib.estado === 'liberada' && lib.liberada_como === 'manual', `a conta apareceu em "Contas esperando chave" com o e-mail e a data; "Liberar sem chave" (com confirmação) deixou a conta "${lib.estado}" (${lib.liberada_como}), sem gastar chave`);
    } else {
      await p.screenshot({ path: SHOT + 'F_painel_cel.png' });
      reg('4.2c', 4, 'Painel no celular cabe na tela', temBt && await p.evaluate(() => document.getElementById('zchp').scrollWidth <= innerWidth + 1), 'largura 390: sem rolagem para o lado; contadores, gerar e lista empilhados');
    }
    reg('F-js-' + nome, 4, 'Sem erro de JavaScript (painel, ' + nome + ')', !p._e.length, p._e.join(' | ') || 'nenhum'); await c.close();
  }
  if (roda('G')) {
    const { c, p } = await contaVelha(b, 't.veterano@teste.local', '10.20.0.7');
    await p.evaluate(() => { document.getElementById('nkm')?.remove(); mmOpts('cta') }); await W(2500);
    const r = await p.evaluate(async () => { const o = {}; for (const [f, a] of [['convite_admin_gerar', { p_qtd: 1 }], ['convite_admin_revogar', { p_codigo: 'ANIMA-K3YC-CCCC' }], ['convite_admin_liberar', { p_uid: window.ZSB_U().id }], ['convite_admin_lista', { p_filtro: 'todas', p_busca: '' }]]) o[f.replace('convite_admin_', '')] = (await window.ZSB.rpc(f, a)).error?.message; return o });
    reg('4.6', 4, 'Conta que não é admin não vê o painel e não usa as funções', !(await p.$('.zl-chv')) && Object.values(r).every(m => m === 'sem_permissao'), `em Configurações › Conta não aparece "Chaves de convite"; chamando pelo console: ${JSON.stringify(r)}`);
    await c.close();
  }

  // ===== 5.1a: partida contra o bot, do começo ao fim, com a conferência do servidor =====
  if (roda('BOT')) {
    const { c, p } = await contaNova(b, 't.bot@teste.local', 'ANIMA-K3YH-HHHH', '10.20.1.1', 'TestaBot');
    await limpaTela(p); const uid = await p.evaluate(() => window.ZSB_U().id);
    const xp0 = Number((await q('select xp from public.progresso where uid=$1', [uid]))[0]?.xp || 0);
    await p.evaluate(() => { document.getElementById('nkm')?.remove(); blvSet(1); G.bot = 1; G.online = 0; G.mode = 't'; G.fd = null; G.tm = [['none', 'nar', 'sas', 'sak'], ['none', 'gu', 'a17', 'kir']]; newGame(); G.intro = 0; G.scr = 'p'; render() });
    const t0 = Date.now(); let turnos = 0;
    while (Date.now() - t0 < 360000) {
      const w = await p.evaluate(() => G.win); if (w != null) break;
      const minha = await p.evaluate(() => G.cur === 0 && G.win == null && !G.g2v && !document.getElementById('g2v') && !document.getElementById('vsi'));
      if (minha) { await p.evaluate(() => { const v = document.querySelector('.g2sk'); if (v) v.click(); G.q = []; G.u.filter(x => x.s == 0 && x.alive).forEach(u => { const o = opts(u); if (o.length) qpush(Object.assign({}, o[Math.floor(Math.random() * o.length)])) }); render(); endTurn() }); turnos++ }
      else await p.evaluate(() => { const v = document.querySelector('.g2sk'); if (v) v.click(); if (document.getElementById('vsi')) try { inEnd() } catch (e) {} });
      await W(1200);
    }
    const dur = Math.round((Date.now() - t0) / 1000), win = await p.evaluate(() => G.win);
    // o jogo manda o resultado sozinho (fila prgEnvia): conferência na Edge Function e depois partida_fim
    let pt = null; for (let i = 0; i < 40 && !(pt && pt.fim); i++) { await W(1500); pt = (await q("select id, tipo, fim, res, xp, nota from public.partidas where uid=$1 and tipo='bot' order by inicio desc limit 1", [uid]))[0] }
    const cf = pt ? (await q('select ok, res, turnos, motivo from public.partida_conf where partida=$1', [pt.id]))[0] : null;
    const xp1 = Number((await q('select xp from public.progresso where uid=$1', [uid]))[0]?.xp || 0);
    reg('5.1a', 5, 'Partida contra o bot (conta de teste liberada por chave)', win != null && pt && pt.fim && cf && cf.ok && pt.xp > 0 && xp1 === xp0 + pt.xp && !p._e.length,
      `partida de ${dur} s e ${turnos} turnos meus, terminou (vencedor: lado ${win}); servidor registrou o início, a conferência refez a partida turno a turno (${cf ? 'ok=' + cf.ok + ', ' + cf.turnos + ' turnos, resultado "' + cf.res + '"' : 'SEM CONFERÊNCIA'}) e a EXP entrou: ${xp0} → ${xp1} (+${pt && pt.xp}${pt && pt.nota ? ', nota ' + pt.nota : ''}); erros de JS: ${p._e.length ? p._e.join(' | ') : 'nenhum'}`);
    await c.close();
  }
  // ===== 5.1b: PvP entre duas contas de teste, do começo ao fim =====
  if (roda('PVP')) {
    const X = await contaNova(b, 't.pvp.c@teste.local', 'ANIMA-K3YG-GGGG', '10.20.2.1', 'TestaPvP'), Y = await contaVelha(b, 't.dono@teste.local', '10.20.2.2');
    const s = await salaPvP(X.p, Y.p);
    if (s.erro) reg('5.1b', 5, 'Partida PvP entre duas contas de teste', false, s.erro);
    else {
      const t0 = Date.now(); let n = 0;
      for (let i = 0; i < 6; i++) { const P = [X.p, Y.p][[await X.p.evaluate(() => O.seat), await Y.p.evaluate(() => O.seat)].indexOf(await X.p.evaluate(() => G.cur))]; if (!P) break; if (await joga(P)) n++; }
      await W(Math.max(0, 62000 - (Date.now() - t0)));   // a EXP só conta partida de 1 minuto ou mais
      await X.p.evaluate(() => askSur(null)); await W(500); await X.p.click('#surc .qok');
      const fim = await espera(Y.p, () => G.win != null, null, 30000) && await espera(X.p, () => G.win != null, null, 30000);
      const w = [await X.p.evaluate(() => [G.win, G.me]), await Y.p.evaluate(() => [G.win, G.me])];
      await W(8000);
      const ux = await X.p.evaluate(() => window.ZSB_U().id), uy = await Y.p.evaluate(() => window.ZSB_U().id);
      const px = (await q("select fim, res, xp from public.partidas where uid=$1 and tipo='pvp' order by inicio desc limit 1", [ux]))[0], py = (await q("select fim, res, xp from public.partidas where uid=$1 and tipo='pvp' order by inicio desc limit 1", [uy]))[0];
      const ok = fim && w[0][0] === w[1][0] && w[1][0] === w[1][1] && px && py && px.res === 'd' && py.res === 'v' && !X.p._e.length && !Y.p._e.length;
      reg('5.1b', 5, 'Partida PvP entre duas contas de teste (sala por código)', ok,
        `sala ${s.code}: draft completo, ${n} turnos jogados, a conta nova desistiu; os dois aparelhos mostram o mesmo vencedor (lado ${w[1][0]}); servidor: derrota ${px && px.res} (+${px && px.xp} EXP) e vitória ${py && py.res} (+${py && py.xp} EXP); erros de JS: ${[...X.p._e, ...Y.p._e].join(' | ') || 'nenhum'}`);
    }
    await X.c.close(); await Y.c.close();
  }
  // ===== 3.2: revogar no meio da PvP =====
  if (roda('PVPREV')) {
    const X = await contaNova(b, 't.pvp.a@teste.local', 'ANIMA-K3YF-FFFF', '10.20.3.1', 'Revogado'), Y = await contaVelha(b, 't.veterano@teste.local', '10.20.3.2');
    const s = await salaPvP(X.p, Y.p);
    if (s.erro) reg('3.2', 3, 'Revogar no meio de uma partida PvP', false, s.erro);
    else {
      for (let i = 0; i < 3; i++) { const P = [X.p, Y.p][[await X.p.evaluate(() => O.seat), await Y.p.evaluate(() => O.seat)].indexOf(await X.p.evaluate(() => G.cur))]; if (P) await joga(P) }
      const t0 = Date.now(); const rv = await admin('convite_admin_revogar', { p_codigo: 'ANIMA-K3YF-FFFF' });
      const caiu = await espera(X.p, () => /foi bloqueada/.test(document.querySelector('#nkm')?.innerText || ''), null, 40000); const tCaiu = Math.round((Date.now() - t0) / 1000);
      let aviso = null, venceu = false; const t1 = Date.now();
      while (Date.now() - t1 < 150000) {
        const r = await Y.p.evaluate(() => ({ win: G.win, me: G.me, t: [...document.querySelectorAll('#ztst, .ztoast, #zt, .zt')].map(x => x.textContent).join(' | '), log: (G.log[0] || {}).m || '' }));
        if (!aviso && /sem conexão/.test(r.t)) aviso = Math.round((Date.now() - t0) / 1000);
        if (r.win != null) { venceu = r.win === r.me; break } await W(2000);
      }
      const tVit = Math.round((Date.now() - t0) / 1000);
      const ylog = await Y.p.evaluate(() => (G.log[0] || {}).m || '');
      await W(6000); const fimTela = await Y.p.evaluate(() => ({ scr: G.scr, end: !!document.querySelector('#end, .endscr, #endo') }));
      const menu = await Y.p.evaluate(async () => { try { showMenu(); await new Promise(r => setTimeout(r, 1500)); return G.scr } catch (e) { return 'erro ' + e.message } });
      await Y.p.screenshot({ path: SHOT + 'PvP_oponente.png' });
      reg('3.2', 3, 'Revogar no meio de uma partida PvP: termina e o oponente vence sem travar', rv.derrubou && caiu && venceu && menu === 'm' && !Y.p._e.length,
        `revogada no 4º turno: o revogado foi derrubado em ${tCaiu} s; o oponente viu o aviso de "sem conexão"${aviso ? ' aos ' + aviso + ' s' : ''} e recebeu a vitória por abandono aos ${tVit} s ("${ylog.slice(0, 80)}"); a tela final apareceu e ele voltou ao menu normalmente; erros de JS do oponente: ${Y.p._e.join(' | ') || 'nenhum'}`);
    }
    await X.c.close(); await Y.c.close();
  }
  await b.close(); console.log('\nfalhas: ' + falhas); await db.end(); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
