// Desafios (PvE): testes pelas telas na réplica local (site montado com o arquivo novo + Supabase de
// mentira + Edge Function v5 + banco local). Só as contas de teste da réplica (Dono e Veterano).
const { chromium, contexto, google, SITE, MINI } = require('./chv_e2e_base');
const { pagina, contaVelha, limpaTela, espera, W, q, db, DONO, VET } = require('./cq_e2e');
const fs = require('fs');
const OUT = process.argv[2] || 'pve_e2e.jsonl'; fs.writeFileSync(OUT, '');
const SO = process.argv[3] ? new Set(process.argv[3].split(',')) : null; const roda = (k) => !SO || SO.has(k);
const SHOT = '/tmp/claude-0/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61/scratchpad/pw/PVE_';
const CEL = { width: 390, height: 844 }, PC = { width: 1366, height: 768 };
let falhas = 0;
function reg(id, teste, ok, aconteceu) { ok = !!ok; fs.appendFileSync(OUT, JSON.stringify({ id, teste, ok, aconteceu }) + '\n'); if (!ok) falhas++; console.log((ok ? 'OK    ' : 'FALHOU') + ' ' + id + ' ' + teste + '  -> ' + aconteceu); }
const T1 = ['tu', 'gu', 'nar', 'sas'];

async function entra(b, email, ip, vp) {
  await q("delete from public.conta_sessao where uid in (select id from auth.users where email=$1)", [email]);
  const P = await contaVelha(b, email, ip, vp);
  await P.p.evaluate(() => { try { ABND.ms = 900000; ABND.av = 600000 } catch (e) {} });
  /* o jogador equipa os Ecos recomendados do jogo (o bot sempre joga com eles) */
  await P.p.evaluate((tm) => { try { tm.slice(1).forEach(k => eqSet(k, capRecEq(k))) } catch (e) {} }, T1);
  await limpaTela(P.p); return P;
}
// pelo menu: Jogar > Jogar Offline > Desafios
async function abreHub(p, m) {
  for (let t = 0; t < 4; t++) {
    try {
      await limpaTela(p); await p.evaluate(() => { document.getElementById('surc')?.remove(); try { endClose() } catch (e) {} MSUB = 'off'; MSEL = 0; showMenu() });
      if (!(await espera(p, () => [...document.querySelectorAll('.mmit')].some(x => /Desafios/.test(x.textContent)), null, 6000))) { await W(2000); continue }
      await p.evaluate(() => [...document.querySelectorAll('.mmit')].find(x => /Desafios/.test(x.textContent)).click());
      if (!(await espera(p, () => document.querySelectorAll('.mmit').length === 9, null, 6000))) continue;
      await p.evaluate((m) => showDesafios(m || 'torre'), m);
      if (await espera(p, () => !!document.querySelector('.dsfpg .dsfcf') && !document.querySelector('.dsfcorpo .mxmsvz'), null, 20000)) { await W(1200); await espera(p, () => !PVE.em && !PVE.env, null, 15000); await W(400); return true }
    } catch (e) { await W(2000) }
  }
  await p.screenshot({ path: SHOT + 'falha_hub.png' }); return false;
}
const botao = async (p, sel, txt) => { if (/^\.dsf-/.test(sel)) { await p.evaluate(m => { if (!document.querySelector('.dsfpg.dsf-' + m)) showDesafios(m) }, sel.slice(5)); await espera(p, (m) => !!document.querySelector('.dsfpg.dsf-' + m + ' .dsfbt button'), sel.slice(5), 15000); await W(300) } return p.evaluate(([s, t]) => { const b = [...document.querySelectorAll(s + ' button')].find(x => x.textContent.trim().startsWith(t) && !x.disabled); if (b) { b.click(); return true } return false }, [sel, txt]) };
// monta o time na janela (clicando nos retratos)
async function montaTime(p, tm) {
  await espera(p, () => !!document.querySelector('.dsfesc .dsfpk'), null, 8000);
  await p.evaluate(() => { [...document.querySelectorAll('.dsfslot')].forEach(s => { if (!s.classList.contains('e')) s.click() }) });
  for (const k of tm) await p.evaluate((k) => { const b = [...document.querySelectorAll('.dsfpk')].find(x => x.querySelector('img').getAttribute('src') === IMG[k + '_f']); if (b && !b.disabled) b.click() }, k);
  return p.evaluate(() => { const b = [...document.querySelectorAll('.dsfesc button')].find(x => x.textContent === 'Confirmar time'); const ok = b && !b.disabled; if (ok) b.click(); return ok });
}
const preTxt = (p) => espera(p, () => !!document.querySelector('.dsfpre'), null, 15000).then(async (ok) => { if (!ok) { await p.screenshot({ path: SHOT + 'falha_pre_' + Date.now() + '.png' }); console.log('sem janela de antes da luta; toast:', await p.evaluate(() => [...document.querySelectorAll('.ztoast,#ztoast,.toast')].map(x => x.textContent).join(' | '))) } return p.evaluate(() => (document.querySelector('.dsfpre') || {}).textContent || '') });
async function luta(p) { await espera(p, () => !!document.querySelector('.dsfpre'), null, 15000); await p.evaluate(() => [...document.querySelectorAll('.dsfpre button')].find(x => x.textContent === 'Lutar').click()); return espera(p, () => G.scr === 'p' && !!G.pve && G.u.length > 0, null, 15000) }
// joga a batalha pela tela: no turno do jogador, o cérebro do bot escolhe as jogadas (para vencer com mais frequência)
async function joga(p, max, render) {
  const t0 = Date.now(); let n = 0;
  while (Date.now() - t0 < (max || 420000)) {
    const w = await p.evaluate(() => G.win); if (w != null) break;
    if (render && n >= render) { await p.evaluate(() => { document.querySelector('.surfix')?.click() }); await W(600); await p.evaluate(() => document.querySelector('#surc .qok')?.click()); await W(1500); continue }
    const minha = await p.evaluate(() => G.cur === 0 && G.win == null && !G.g2v && !document.getElementById('g2v') && !document.getElementById('vsi') && !G.busy);
    if (minha) { await p.evaluate(() => { const v = document.querySelector('.g2sk'); if (v) v.click(); G.q = []; G.sel = null; const b0 = G.bp, s0 = G.sim; try { botPlan(0, 4) } finally { G.bp = b0; G.sim = s0 } G.cur = 0; render(); endTurn() }); n++ }
    else await p.evaluate(() => { const v = document.querySelector('.g2sk'); if (v) v.click(); if (document.getElementById('vsi')) try { inEnd() } catch (e) {} });
    await W(1100);
  }
  return { win: await p.evaluate(() => G.win), n, id: await p.evaluate(() => G.pve && G.pve.id), dur: Math.round((Date.now() - t0) / 1000) };
}
// fim: espera a conferência, aperta Continuar e lê a janela de resultado
async function fim(p) {
  await espera(p, () => !!document.getElementById('endov') && PVE.fim && PVE.fim.st !== 'conf', null, 90000);
  const tela = await p.evaluate(() => (document.getElementById('endov') || {}).textContent || '');
  const r = await p.evaluate(() => PVE.fim && PVE.fim.r && PVE.fim.r.pve);
  await p.evaluate(() => [...document.querySelectorAll('#endov button')].find(x => /Continuar/.test(x.textContent))?.click());
  await espera(p, () => !!document.querySelector('.dsfres'), null, 12000);
  const pop = await p.evaluate(() => (document.querySelector('.dsfres') || {}).textContent || '');
  return { tela, r, pop };
}
const fechaPop = (p) => p.evaluate(() => { const b = [...document.querySelectorAll('#surc button')].find(x => x.textContent === 'Fechar'); if (b) b.click(); else document.getElementById('surc')?.remove() });
const luta1 = async (id) => (await q('select estado, modo, rodada, premiada, res from pve.luta where id=$1', [id]))[0];
const xpDe = async (u) => Number((await q('select xp from public.progresso where uid=$1', [u]))[0]?.xp || 0);
const erros = (p) => (p._e || []).filter(x => !/ResizeObserver|AbortError|play\(\)|NotAllowedError/.test(x));

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let V = null, A = null;

  if (roda('PREP')) {
    await q("insert into public.termos_aceite(uid, versao) select uid, (select valor from public.cfg where chave='termos_versao') from public.profiles where uid = any($1) on conflict do nothing", [[DONO, VET]]);
    await q("update public.progresso set xp = 6000 where uid=$1", [VET]);   // nível com Ecos liberados
    for (const t of ['xp', 'rec', 'corrida', 'luta', 'dias', 'seq', 'sorteio', 'pers']) await q('delete from pve.' + t + ' where uid = any($1)', [[DONO, VET]]);
    const nv = (await q('select public.prog_nivel(6000) n'))[0].n;
    reg('P.1', 'Contas de teste prontas (termos aceitos, Veterano com Ecos)', nv >= 5, 'Veterano nível ' + nv);
  }

  // ---------- 1. Entrada no menu e o hub (PC e celular) ----------
  if (roda('HUB')) {
    V = await entra(b, 't.veterano@teste.local', '10.40.0.2');
    const ok = await abreHub(V.p);
    await V.p.evaluate(() => { MSUB = 'dsf'; MSEL = 0; showMenu() }); await W(1000);
    const sub = await V.p.evaluate(() => ({ t: document.querySelector('.mmhd h1').textContent, it: [...document.querySelectorAll('.mmit')].map(x => x.textContent + ':' + ((x.querySelector('img') || {}).naturalWidth || 0)) }));
    await V.p.screenshot({ path: SHOT + 'menu_pc.png' });
    reg('1.1', 'Desafios abre um menu igual ao principal, com os 8 modos (ícones carregados) e Voltar', ok && sub.t === 'Desafios' && sub.it.length === 9 && sub.it.slice(0, 8).every(x => !/:0$/.test(x)), sub.it.join(' | '));
    const pags = [];
    for (const m of ['torre', 'sobre', 'boss', 'mut', 'dia', 'sorteio', 'espelho', 'pers']) { await V.p.evaluate(m => showDesafios(m), m); await espera(V.p, m => !!document.querySelector('.dsfpg.dsf-' + m + ' .dsfcf'), m, 10000);
      pags.push(await V.p.evaluate(m => { const c = document.querySelector('.dsfpg.dsf-' + m); if (!c) return { m, ok: false }; return { m, ok: !!c.querySelector('.dsfbi') && c.querySelector('.dsfbi').naturalWidth > 0 && c.querySelector('.dsfd').textContent.length > 40 && c.querySelector('.dsfrec').textContent.length > 3 && c.querySelectorAll('.dsfcf li').length >= 3 && c.querySelector('.dsfpr').textContent.length > 10 && c.querySelectorAll('.dsfbt button').length >= 1 && /url\(/.test(c.querySelector('.dsfbg').style.backgroundImage) } }, m)) }
    reg('1.2', 'Cada modo tem a sua tela: faixa com ícone e mapa, como funciona, seus pontos, recompensas e botão', pags.every(x => x.ok), JSON.stringify(pags.filter(x => !x.ok)) || '[]');
    await V.p.evaluate(() => showDesafios('torre'));
    const hd = await V.p.evaluate(() => document.querySelector('.dsfban').textContent);
    reg('1.3', 'A faixa do modo mostra a EXP dos Desafios de hoje e da semana com os tetos', /0 \/ 300/.test(hd) && /0 \/ 1\.500/.test(hd), hd.replace(/\s+/g, ' ').slice(0, 160));
    const ic = await V.p.evaluate(() => { MSUB = 'off'; showMenu(); const it = [...document.querySelectorAll('.mmit')].find(x => /Desafios/.test(x.textContent)); const im = it && it.querySelector('img'); return im ? im.getAttribute('src') === IMG.dsf_hub : false });
    reg('1.4', 'Entrada Desafios no Jogar Offline com o ícone do hub', ic, String(ic));
    await abreHub(V.p); await V.p.screenshot({ path: SHOT + 'hub_pc.png' });
    const P2 = await pagina(b, CEL, '10.40.0.9'); await P2.c.close();
  }

  // ---------- 2. Torre: time, antes da luta, batalha, conferência, próximo andar sem recuperar ----------
  if (roda('TORRE')) {
    V = V || await entra(b, 't.veterano@teste.local', '10.40.0.2');
    await abreHub(V.p);
    await botao(V.p, '.dsf-torre', 'Nova subida');
    const okT = await montaTime(V.p, T1);
    const pre = await preTxt(V.p);
    reg('2.1', 'Torre: montar o time (líder + 3) e ver o andar 1 antes da luta', okT && /Andar 1/.test(pre) && /Médio/.test(pre), pre.replace(/\s+/g, ' ').slice(0, 200));
    await V.p.screenshot({ path: SHOT + 'torre_pre_pc.png' });
    const ini = await luta(V.p);
    const st = await V.p.evaluate(() => ({ modo: G.pve.modo, id: G.pve.id, gid: G.gid, fd: G.fd, cf: G.cf, bot: G.bot, box: !!document.querySelector('#bar .opt.blv, #bar .botbox'), tm: G.tm, mods: G.pve.mods, blv: blv(), prk: G._prk, eco: Object.keys((G.cap || [])[0] || {}).length, ecos: G.pve.ecos }));
    reg('2.2', 'A batalha abre com o que o servidor sorteou (id = semente, campo, times, nível)', ini && st.gid === st.id && st.prk === st.id && st.cf === st.fd && st.blv === 2 && JSON.stringify(st.tm[0]) === JSON.stringify(T1), JSON.stringify(st).slice(0, 220));
    const R = await joga(V.p, 480000);
    const F = await fim(V.p);
    let L = await luta1(R.id);
    /* vencer não é garantido: se o time cair no andar 1, começa outra subida (até 3 vezes) para ver o andar 2 */
    for (let tent = 0; tent < 3 && L && L.estado === 'd'; tent++) {
      await fechaPop(V.p); await abreHub(V.p); await botao(V.p, '.dsf-torre', 'Nova subida'); await montaTime(V.p, T1); await preTxt(V.p); await luta(V.p);
      const Rx = await joga(V.p, 480000); const Fx = await fim(V.p); const Lx = await luta1(Rx.id);
      if (Lx && Lx.estado === 'v') { L = Lx; Object.assign(R, Rx); Object.assign(F, Fx) }
    }
    reg('2.3', 'Fim da luta: conferida no servidor e resultado na tela', L && ['v', 'd'].includes(L.estado) && F.r && F.r.estado === L.estado && /Vitória|Derrota/.test(F.pop), 'luta ' + (L && L.estado) + ' em ' + R.n + ' turnos, ' + R.dur + 's · ' + F.pop.replace(/\s+/g, ' ').slice(0, 160));
    await V.p.screenshot({ path: SHOT + 'torre_res_pc.png' });
    if (L && L.estado === 'v') {
      const c = (await q("select n, vivos, car from pve.corrida where uid=$1 and modo='torre' and estado='ativa'", [VET]))[0];
      reg('2.4', 'Vitória: a subida anda e guarda o HP, a Energia e a Essência que sobraram', c && c.n === 1 && c.car && c.car.hp, JSON.stringify(c).slice(0, 200));
      await botao(V.p, '.dsfres', 'Próximo andar');
      const pre2 = await preTxt(V.p);
      await luta(V.p);
      const hp = await V.p.evaluate(() => Object.fromEntries(G.u.filter(u => u.s === 0 && !u.sb).map(u => [u.c, u.hp])));
      const certo = Object.keys(c.car.hp).every(k => !c.vivos.includes(k) || hp[k] === Math.max(1, Math.min(100, Math.floor(c.car.hp[k]))));
      reg('2.5', 'Andar 2: começa com o HP que sobrou (sem recuperar) e quem caiu fica fora', /Andar 2/.test(pre2) && certo && Object.keys(hp).length === c.vivos.length, JSON.stringify({ hp, car: c.car.hp, vivos: c.vivos }));
      // render-se no meio: derrota, a subida acaba
      const R2 = await joga(V.p, 120000, 2); const F2 = await fim(V.p); const L2 = await luta1(R2.id);
      const c2 = (await q("select estado, n from pve.corrida where uid=$1 and modo='torre' order by inicio desc limit 1", [VET]))[0];
      reg('2.6', 'Render-se conta como derrota e encerra a subida (recorde fica)', L2.estado === 'd' && c2.estado === 'fim' && /acabou/.test(F2.pop), L2.estado + ' · corrida ' + c2.estado + ' · ' + F2.pop.replace(/\s+/g, ' ').slice(0, 140));
    } else reg('2.4', 'Vitória no andar 1 (para ver o andar 2)', false, 'o time perdeu o andar 1 (' + R.n + ' turnos)');
    await fechaPop(V.p);
  }

  // ---------- 3. Torre: chefe com modificador e checkpoint uma vez por dia ----------
  if (roda('CHEFE')) {
    V = V || await entra(b, 't.veterano@teste.local', '10.40.0.2');
    await q("update pve.corrida set estado='fim', fim=now() where uid=$1 and estado='ativa'", [VET]);
    await q("delete from pve.dias where uid=$1 and modo='torre_ck'", [VET]);
    // subida em andamento no andar 9 (ganhou 9): o próximo é o chefe do andar 10
    await q("insert into pve.corrida(uid, modo, sea, time, vivos, n, ck) values ($1,'torre',public.rk_season(),$2,$3,9,5)", [VET, T1, T1.slice(1)]);
    await abreHub(V.p);
    const card = await V.p.evaluate(() => document.querySelector('.dsf-torre').textContent);
    await botao(V.p, '.dsf-torre', 'Continuar subida');
    const pre = await preTxt(V.p);
    const mi = await V.p.evaluate(() => [...document.querySelectorAll('.dsfpre .dsfmods img')].every(i => i.naturalWidth > 0) && document.querySelectorAll('.dsfpre .dsfmods img').length > 0);
    reg('3.1', 'Andar 10: chefe fixo com o modificador visível e o ícone do efeito', /Andar 10 · Chefe/.test(pre) && /Guerreiros Z/.test(pre) && /Energia/.test(pre) && mi, pre.replace(/\s+/g, ' ').slice(0, 220));
    await V.p.screenshot({ path: SHOT + 'chefe_pre_pc.png' });
    await luta(V.p);
    const ki0 = await V.p.evaluate(() => ({ mods: G.pve.mods, tm1: G.tm[1] }));
    reg('3.2', 'Modificador do chefe vale na batalha (só nos Desafios)', ki0.mods && ki0.mods.ki === 1 && JSON.stringify(ki0.tm1) === JSON.stringify(['cl', 'gu', 'g2', 'bj']), JSON.stringify(ki0));
    const R = await joga(V.p, 120000, 1); const F = await fim(V.p);
    const h1 = await V.p.evaluate(() => (document.querySelector('.dsfres') || {}).textContent || '');
    reg('3.3', 'Caiu depois do andar 5: pode recomeçar do checkpoint (andar 6) uma vez hoje', /Recomeçar do andar 6/.test(h1), h1.replace(/\s+/g, ' ').slice(0, 200));
    await botao(V.p, '.dsfres', 'Recomeçar do andar 6');
    const pre6 = await preTxt(V.p);
    await luta(V.p);
    const hp6 = await V.p.evaluate(() => G.u.filter(u => u.s === 0 && !u.sb).map(u => u.hp + '/' + u.mx));
    reg('3.4', 'Checkpoint: volta no andar 6 com o time recuperado', /Andar 6/.test(pre6) && hp6.length === 3 && hp6.every(x => x.split('/')[0] === x.split('/')[1]), pre6.replace(/\s+/g, ' ').slice(0, 80) + ' · ' + hp6.join(' '));
    const R2 = await joga(V.p, 120000, 1); const F2 = await fim(V.p);
    const h2 = await V.p.evaluate(() => (document.querySelector('.dsfres') || {}).textContent || '');
    await fechaPop(V.p); await abreHub(V.p);
    const card2 = await V.p.evaluate(() => document.querySelector('.dsf-torre').textContent);
    reg('3.5', 'Checkpoint usado: não aparece de novo no mesmo dia', !/Recomeçar/.test(h2) && /já usado hoje/.test(card2), card2.replace(/\s+/g, ' ').slice(0, 200));
  }

  // ---------- 4. Sobrevivência, Boss rush ----------
  if (roda('SOBRE')) {
    V = V || await entra(b, 't.veterano@teste.local', '10.40.0.2');
    await abreHub(V.p);
    await botao(V.p, '.dsf-sobre', 'Começar'); await montaTime(V.p, T1);
    const pre = await preTxt(V.p);
    reg('4.1', 'Sobrevivência: primeiro bot', /Bot 1/.test(pre), pre.replace(/\s+/g, ' ').slice(0, 120));
    await luta(V.p); const R = await joga(V.p, 120000, 1); const F = await fim(V.p);
    reg('4.2', 'Sobrevivência: a corrida acaba quando o time cai', F.r && F.r.estado === 'd' && F.r.corrida && F.r.corrida.fim, F.pop.replace(/\s+/g, ' ').slice(0, 140));
    await fechaPop(V.p); await abreHub(V.p);
    await botao(V.p, '.dsf-boss', 'Começar'); await montaTime(V.p, T1);
    const preB = await preTxt(V.p);
    reg('4.3', 'Boss rush: chefe 1 de 5 com o modificador', /Chefe 1 de 5/.test(preB) && /Guerreiros Z/.test(preB), preB.replace(/\s+/g, ' ').slice(0, 160));
    await V.p.evaluate(() => [...document.querySelectorAll('.dsfpre button')].find(x => x.textContent === 'Voltar').click());
    const chefes = await V.p.evaluate(() => document.querySelectorAll('.dsf-boss .dsfchefes span').length);
    reg('4.4', 'Boss rush: os 5 chefes aparecem no cartão', chefes === 5, chefes + ' chefes');
  }

  // ---------- 5. Mutador da semana ----------
  if (roda('MUT')) {
    V = V || await entra(b, 't.veterano@teste.local', '10.40.0.2');
    await q('delete from pve.semana where semana = conq.semana(now())');
    await q("insert into pve.semana(semana, mut, campo, time_bot, forcado) select conq.semana(now()), 'meio_hp', pve.campo('t'), pve.time_bot('t','meio_hp',true), true");
    A = A || await entra(b, 't.dono@teste.local', '10.40.0.1');
    await abreHub(V.p, 'mut'); await abreHub(A.p, 'mut');
    const mv = await V.p.evaluate(() => document.querySelector('.dsf-mut .dsfreg').textContent + '|' + JSON.stringify(PVE.hub.mut.time_bot));
    const ma = await A.p.evaluate(() => document.querySelector('.dsf-mut .dsfreg').textContent + '|' + JSON.stringify(PVE.hub.mut.time_bot));
    reg('5.1', 'Mutador da semana igual para todas as contas (regra e time do bot)', mv === ma && /Meia vida/.test(mv), mv.replace(/\s+/g, ' ').slice(0, 140));
    await botao(V.p, '.dsf-mut', 'Jogar'); await montaTime(V.p, T1); await preTxt(V.p); await luta(V.p);
    const hp = await V.p.evaluate(() => G.u.filter(u => !u.sb).map(u => [u.c, u.s, u.hp, u.mx, G.t]));
    reg('5.2', 'Regra do mutador vale na luta (todos começam com metade do HP)', hp.every(x => x[2] <= Math.ceil(x[3] / 2) + 5 && x[2] >= Math.ceil(x[3] / 2) - 40), JSON.stringify(hp));
    const R = await joga(V.p, 120000, 1); await fim(V.p); await fechaPop(V.p);
    // fora dos Desafios a regra não vaza: treino logo depois
    await V.p.evaluate(() => { G.bot = 1; G.online = 0; G.mode = 't'; G.fd = null; G.tm = [['tu', 'gu', 'nar', 'sas'], ['none', 'mik', 'kir', 'tr']]; newGame(); G.intro = 0; G.scr = 'p'; render() });
    const tr = await V.p.evaluate(() => ({ pve: G.pve, cheio: G.u.filter(u => !u.sb).every(u => u.hp === u.mx), prk: G._prk }));
    reg('5.3', 'Depois do mutador, o treino começa sem nenhuma regra dos Desafios', tr.pve === null && tr.cheio && !/^l:pv/.test(tr.prk || ''), JSON.stringify(tr));
    await V.p.evaluate(() => { G.win = 1; G.scr = 'm'; try { endClose() } catch (e) {} });
  }

  // ---------- 6. Desafio do dia, Sorteio, Espelho, Personagem ----------
  if (roda('DIA')) {
    V = V || await entra(b, 't.veterano@teste.local', '10.40.0.2');
    A = A || await entra(b, 't.dono@teste.local', '10.40.0.1');
    await abreHub(V.p); await abreHub(A.p);
    const dv = await V.p.evaluate(() => JSON.stringify([PVE.hub.dia.time_jog, PVE.hub.dia.time_bot, PVE.hub.dia.campo, PVE.hub.dia.meta]));
    const da = await A.p.evaluate(() => JSON.stringify([PVE.hub.dia.time_jog, PVE.hub.dia.time_bot, PVE.hub.dia.campo, PVE.hub.dia.meta]));
    reg('6.1', 'Desafio do dia: os mesmos times e a mesma meta para duas contas', dv === da, dv.slice(0, 160));
    await botao(V.p, '.dsf-dia', 'Jogar'); const pre = await preTxt(V.p);
    // só olhou e voltou: a tentativa premiada continua valendo
    await V.p.evaluate(() => [...document.querySelectorAll('.dsfpre button')].find(x => x.textContent === 'Voltar').click());
    await botao(V.p, '.dsf-dia', 'Jogar'); const pre2 = await preTxt(V.p);
    reg('6.2', 'Desafio do dia: a primeira tentativa vale recompensa (olhar e voltar não gasta)', !/não vale recompensa/.test(pre) && !/não vale recompensa/.test(pre2) && /Meta do dia/.test(pre2), pre2.replace(/\s+/g, ' ').slice(0, 200));
    await luta(V.p); const R = await joga(V.p, 120000, 1); const F = await fim(V.p); await fechaPop(V.p);
    await abreHub(V.p); await botao(V.p, '.dsf-dia', 'Jogar de novo'); const pre3 = await preTxt(V.p);
    reg('6.3', 'Desafio do dia: tentativa extra sem recompensa', /não vale recompensa/.test(pre3), pre3.replace(/\s+/g, ' ').slice(0, 200));
    await V.p.evaluate(() => [...document.querySelectorAll('.dsfpre button')].find(x => x.textContent === 'Voltar').click());
  }
  if (roda('SORT')) {
    V = V || await entra(b, 't.veterano@teste.local', '10.40.0.2');
    await abreHub(V.p);
    await botao(V.p, '.dsf-sorteio', 'Sortear os times'); await W(1500);
    const t1 = await V.p.evaluate(() => JSON.stringify(PVE.hub.sorteio.atual));
    const re1 = await botao(V.p, '.dsf-sorteio', 'Sortear de novo'); await W(1500);
    const t2 = await V.p.evaluate(() => JSON.stringify(PVE.hub.sorteio.atual));
    const re2 = await V.p.evaluate(() => [...document.querySelectorAll('.dsf-sorteio button')].some(x => /Sortear de novo/.test(x.textContent)));
    reg('7.1', 'Sorteio total: sorteia, troca uma vez e o botão de trocar some', re1 && t1 !== t2 && !re2, t2.slice(0, 140));
    await botao(V.p, '.dsf-sorteio', 'Aceitar e jogar'); const pre = await preTxt(V.p); await luta(V.p);
    const tm = await V.p.evaluate(() => JSON.stringify(G.tm));
    reg('7.2', 'Sorteio total: a luta usa os dois times sorteados, bot no Extremo', tm === JSON.stringify(JSON.parse(t2).tm) && /Extremo/.test(pre), tm);
    await joga(V.p, 120000, 1); await fim(V.p); await fechaPop(V.p);
    await abreHub(V.p); await botao(V.p, '.dsf-espelho', 'Montar o time'); await montaTime(V.p, T1); await preTxt(V.p); await luta(V.p);
    const esp = await V.p.evaluate(() => ({ tm: G.tm, ann: G.ann, lead: G.lead }));
    reg('7.3', 'Espelho: o bot joga com o mesmo time e o mesmo líder (líderes se anulam, como no draft)', JSON.stringify(esp.tm[0]) === JSON.stringify(esp.tm[1]) && esp.ann === 1, JSON.stringify(esp));
    await joga(V.p, 120000, 1); const F = await fim(V.p); await fechaPop(V.p);
    reg('7.4', 'Espelho: conferido no servidor com a anulação de líder', F.r && ['v', 'd'].includes(F.r.estado), F.r && F.r.estado);
    await abreHub(V.p); await botao(V.p, '.dsf-pers', 'Ver as metas');
    await espera(V.p, () => document.querySelectorAll('.dsfpi').length > 10, null, 10000);
    const np = await V.p.evaluate(() => document.querySelectorAll('.dsfpi').length);
    reg('7.5', 'Desafios por personagem: metas de cada personagem no hub', np > 10, np + ' personagens');
    await V.p.screenshot({ path: SHOT + 'pers_pc.png' });
    await fechaPop(V.p);
    await V.p.evaluate(() => { showFicha('gu') }); await espera(V.p, () => !!document.querySelector('.dsfchf'), null, 10000);
    const fic = await V.p.evaluate(() => (document.querySelector('.dsfchf') || {}).textContent || '');
    reg('7.6', 'Metas do personagem também na página dele', /Desafios do personagem/.test(fic) && /10 partidas/.test(fic), fic.replace(/\s+/g, ' ').slice(0, 160));
    await V.p.screenshot({ path: SHOT + 'ficha_pc.png' });
  }

  // ---------- 8. Abandono: fechar o jogo no meio ----------
  if (roda('ABAND')) {
    let P = await entra(b, 't.veterano@teste.local', '10.40.0.2');
    await q("update pve.corrida set estado='fim', fim=now() where uid=$1 and estado='ativa'", [VET]);
    await abreHub(P.p); await botao(P.p, '.dsf-sobre', 'Começar'); await montaTime(P.p, T1); await preTxt(P.p); await luta(P.p);
    const id = await P.p.evaluate(() => G.pve.id); await W(3000);
    await P.c.close(); await q('delete from public.conta_sessao where uid=$1', [VET]);
    P = await entra(b, 't.veterano@teste.local', '10.40.0.2'); V = P;
    await abreHub(P.p, 'sobre');
    const card = await P.p.evaluate(() => document.querySelector('.dsf-sobre').textContent);
    await botao(P.p, '.dsf-sobre', 'Continuar'); await W(2500);
    const L = await luta1(id); const c = (await q("select estado from pve.corrida where uid=$1 and modo='sobre' order by inicio desc limit 1", [VET]))[0];
    reg('8.1', 'Fechou o jogo no meio da luta: conta como derrota, sem recompensa, e a corrida acaba', L.estado === 'abandono' && c.estado === 'fim', L.estado + ' · corrida ' + c.estado);
    const xs = (await q('select count(*) n from pve.xp where luta=$1', [id]))[0].n;
    reg('8.2', 'Abandono não dá EXP', xs === '0', xs + ' lançamentos de EXP');
  }

  // ---------- 9. Resultado forjado pela API ----------
  if (roda('FORJA')) {
    V = V || await entra(b, 't.veterano@teste.local', '10.40.0.2');
    await abreHub(V.p); await botao(V.p, '.dsf-espelho', 'Montar o time'); await montaTime(V.p, T1); await preTxt(V.p); await luta(V.p);
    // joga 3 turnos e, em vez de terminar, manda um pacote em que o bot "não joga" e o jogador vence
    await joga(V.p, 60000, 3);
    const pk = await V.p.evaluate(() => { const x = JSON.parse(localStorage.getItem('za_recq') || '[]'); return x[x.length - 1] });
    await espera(V.p, () => PVE.fim && PVE.fim.st !== 'conf', null, 60000);
    const id2 = await V.p.evaluate(() => PVE.fim.id);
    const L0 = await luta1(id2);
    const r1 = await V.p.evaluate(async () => { try { return await O.db.rpc('pve_resultado', { p_uid: O.pid, p_partida: PVE.fim.id, p_ok: true, p_res: 'v', p_fim: null, p_ev: null, p_motivo: null }) } catch (e) { return { erro: String(e.message || e) } } });
    reg('9.1', 'Conta comum não chama o resultado direto (só o servidor)', r1 && r1.erro, JSON.stringify(r1).slice(0, 140));
    // pacote forjado: uma nova luta, jogadas do bot apagadas
    await fechaPop(V.p); await abreHub(V.p); await botao(V.p, '.dsf-espelho', 'Montar o time'); await montaTime(V.p, T1); await preTxt(V.p); await luta(V.p);
    const idf = await V.p.evaluate(() => G.pve.id);
    for (let i = 0; i < 40; i++) { const t = await V.p.evaluate(() => REC && REC.t.length); if (t >= 4) break; await joga(V.p, 4000); }
    const forj = await V.p.evaluate(async () => { const pk = { id: G.pve.id, v: String(window.ZA_VER || 'dev'), par: REC.par, ini: REC.ini, t: REC.t.map(x => ({ k: x.k, by: x.by, q: x.by === 1 ? [] : x.q, pre: x.pre })), at: Date.now() };
      try { return await O.db.fn('conferir-partida', pk) } catch (e) { return { erro: String(e.message || e) } } });
    const Lf = await luta1(idf);
    reg('9.2', 'Pacote forjado (bot sem jogar) é recusado pela conferência', forj && forj.ok === false && Lf.estado === 'invalida', JSON.stringify(forj).slice(0, 160) + ' · luta ' + Lf.estado);
  }

  // ---------- 10. Admin e conta comum ----------
  if (roda('ADM')) {
    A = A || await entra(b, 't.dono@teste.local', '10.40.0.1');
    V = V || await entra(b, 't.veterano@teste.local', '10.40.0.2');
    await A.p.evaluate(() => mmOpts('adm')); const temP = await espera(A.p, () => !!document.querySelector('.dsfadm .cqacfg'), null, 20000);
    await A.p.screenshot({ path: SHOT + 'adm_pc.png', fullPage: false });
    const secs = await A.p.evaluate(() => [...document.querySelectorAll('.dsfadm .cfgsub')].map(x => x.textContent));
    reg('10.1', 'Painel de admin: seção dos Desafios (tetos, EXP, mutadores, metas, forçar, recordes)', temP && secs.length >= 6, secs.join(' | '));
    await A.p.evaluate(() => { const l = [...document.querySelectorAll('.dsfadm .cqacf')].find(x => /por dia/.test(x.textContent)); l.querySelector('input').value = '350'; l.querySelector('button').click() }); await W(2500);
    const cap = (await q("select valor from public.cfg where chave='pve_xp_dia'"))[0].valor;
    reg('10.2', 'Admin muda o teto de EXP do dia pela tela', cap === '350', cap);
    await A.p.evaluate(() => { const l = [...document.querySelectorAll('.dsfadm .cqacf')].find(x => /por dia/.test(x.textContent)); l.querySelector('input').value = '300'; l.querySelector('button').click() }); await W(2000);
    const vAdm = await V.p.evaluate(async () => { const o = {}; for (const f of ['adm_pve_resumo', 'adm_pve_forca_mut']) { try { await O.db.rpc(f, f === 'adm_pve_forca_mut' ? { p_semana: null, p_mut: 'dano20' } : {}); o[f] = 'passou' } catch (e) { o[f] = 'recusado' } } return o });
    reg('10.3', 'Conta comum não tem acesso ao admin dos Desafios', Object.values(vAdm).every(x => x === 'recusado'), JSON.stringify(vAdm));
  }

  // ---------- 12. Perfil e títulos ----------
  if (roda('PERFIL')) {
    V = V || await entra(b, 't.veterano@teste.local', '10.40.0.2');
    await q("select conq.concede($1, 'pve:torre10', 'teste')", [VET]);
    await V.p.evaluate(async () => { await cqCosmLer(); showPerfil() });
    await espera(V.p, () => !!document.querySelector('.dsfpf'), null, 15000);
    const t = await V.p.evaluate(() => (document.querySelector('.dsfpf') || {}).textContent || '');
    reg('12.1', 'Recordes dos Desafios aparecem no perfil', /Recordes dos Desafios/.test(t) && /Torre de Ânima/.test(t), t.slice(0, 160));
    await V.p.screenshot({ path: SHOT + 'perfil_pc.png' });
    const it = await V.p.evaluate(() => cqItensAba('ti').filter(x => /^pve:/.test(x.id)).map(x => x.id + ':' + (x.ok ? 1 : 0)));
    const nome = await V.p.evaluate(() => pfTitTxt('pve:torre10'));
    reg('12.2', 'Títulos dos Desafios no Personalizar (o ganho liberado, os outros com o requisito)', it.length === 10 && it.includes('pve:torre10:1') && it.filter(x => x.endsWith(':1')).length === 1 && nome === 'Alpinista de Ânima', it.join(' ') + ' · ' + nome);
    await V.p.evaluate(() => showPerfil(null, { ed: 1 })); await W(1500);
    await V.p.screenshot({ path: SHOT + 'perfil_ed_pc.png' });
  }

  // ---------- 11. Celular: hub, time, antes da luta, resultado ----------
  if (roda('CEL')) {
    if (V) { await V.c.close(); V = null } await q('delete from public.conta_sessao where uid=$1', [VET]);
    const M = await entra(b, 't.veterano@teste.local', '10.40.0.3', CEL);
    await abreHub(M.p); await M.p.screenshot({ path: SHOT + 'hub_cel.png' });
    const larg = await M.p.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: innerWidth, cw: Math.max(...[...document.querySelectorAll('.dsfc')].map(c => c.getBoundingClientRect().right)) }));
    reg('11.1', 'Celular: hub sem rolagem para o lado', larg.sw <= larg.w + 1 && larg.cw <= larg.w + 1, JSON.stringify(larg));
    await botao(M.p, '.dsf-espelho', 'Montar o time'); await espera(M.p, () => !!document.querySelector('.dsfesc'), null, 8000);
    await M.p.screenshot({ path: SHOT + 'time_cel.png' });
    await montaTime(M.p, T1); await preTxt(M.p); await M.p.screenshot({ path: SHOT + 'pre_cel.png' });
    const box = await M.p.evaluate(() => { const r = document.querySelector('.dsfpre').getBoundingClientRect(); return { l: r.left, r: r.right, w: innerWidth } });
    reg('11.2', 'Celular: janelas de montar o time e de antes da luta cabem na tela', box.l >= 0 && box.r <= box.w, JSON.stringify(box));
    await M.c.close();
  }

  const todos = [V, A].filter(Boolean);
  for (const P of todos) { const e = erros(P.p); reg('Z.' + (P === V ? 'V' : 'A'), 'Console sem erro de script', e.length === 0, e.slice(0, 3).join(' | ') || 'nenhum') }
  console.log('\nfalhas: ' + falhas);
  await b.close(); await db.end();
})().catch(e => { console.error(e); process.exit(1) });
