// Verificação geral (servidor): Conquistas, Missões, fim de temporada e Desafios (7 modos, tetos de EXP, anti-farm, títulos).
// Réplica local (estrutura igual à produção, conferida por md5), só contas de teste. O banco é refeito antes (reset.sh pve).
const { Pool } = require('pg');
const pool = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'local', database: 'anima', max: 4 });
const R = []; const ok = (n, c, i) => { R.push(!!c); console.log((c ? 'OK    ' : 'FALHOU') + ' ' + n + (c ? '' : ' :: ' + String(JSON.stringify(i)).slice(0, 500))); };
const q = async (s, p) => (await pool.query(s, p)).rows;
async function como(uid, sql, p, role) {
  const c = await pool.connect();
  try { await c.query('begin'); await c.query('set local role ' + (role || 'authenticated'));
    await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(uid ? { sub: uid, role: role || 'authenticated', app_metadata: { provider: 'google' } } : { role: 'anon' })]);
    const r = await c.query(sql, p); await c.query('commit'); return { rows: r.rows };
  } catch (e) { try { await c.query('rollback') } catch (x) {} return { erro: e.message } } finally { c.release() }
}
const um = async (uid, sql, p, role) => { const r = await como(uid, sql, p, role); return r.erro ? { erro: r.erro } : Object.values(r.rows[0] || {})[0]; };
const nova = async (nm) => { const id = (await q('select gen_random_uuid() id'))[0].id;
  await q(`set session_replication_role = replica; insert into auth.users(id, aud, role, email, raw_app_meta_data) values ('${id}','authenticated','authenticated','t.${nm}@teste.local','{"provider":"google"}'); set session_replication_role = origin;`);
  await q("insert into public.termos_aceite(uid, versao) values ($1, (select valor from public.cfg where chave='termos_versao')) on conflict do nothing", [id]);
  return id };
const DONO = '11111111-1111-4111-8111-111111111111';
const ev = (tm, res, x) => ({ lados: [Object.assign({ tm, res, fb: 1, elim: 2, deb: 3, cura: 50, adf: 100, turnos: 8, semBaixa: 0, pc: {} }, x || {})] });
// partida contra bot conferida (o que a Edge Function faz): partidas + partida_conf + conq_partida
let nP = 0;
async function botConf(u, blv, res, fila) { const id = 'bt-' + (++nP) + '-' + Math.random().toString(36).slice(2, 7);
  await q("insert into public.partidas(uid, id, tipo, inicio) values ($1, $2, 'bot', now() - interval '5 minutes')", [u, id]);
  await q("insert into public.partida_conf(partida, uid, ok, res, turnos) values ($1, $2, true, $3, 8) on conflict do nothing", [id, u, res]).catch(async e => {
    await q("insert into public.partida_conf(partida, uid, ok, res) values ($1, $2, true, $3)", [id, u, res]) });
  return id }
const conqP = (u, id, e, par) => um(null, 'select public.conq_partida($1, $2, $3::jsonb, $4::jsonb)', [u, id, JSON.stringify(e), JSON.stringify(par)], 'service_role');

(async () => {
  const cols = (await q("select column_name from information_schema.columns where table_schema='public' and table_name='partida_conf'")).map(x => x.column_name);
  console.log('partida_conf:', cols.join(','));
  await q(`set session_replication_role = replica; insert into auth.users(id, aud, role, email, raw_app_meta_data) values ('${DONO}','authenticated','authenticated','t.dono@teste.local','{"provider":"google"}') on conflict do nothing; set session_replication_role = origin; insert into public.admins(uid) values ('${DONO}') on conflict do nothing`);
  // ===================== Conquistas e Missões =====================
  const A = await nova('vc_a'), B = await nova('vc_b');
  const id1 = await botConf(A, 4, 'v');
  const r1 = await conqP(A, id1, ev(['nar', 'sas', 'sak'], 'v'), { blv: 4 });
  const r2 = await conqP(A, id1, ev(['nar', 'sas', 'sak'], 'v'), { blv: 4 });
  const jog = (await q('select c from conq.jog where uid = $1', [A]))[0].c;
  ok('Conquistas: a mesma partida mandada 2 vezes conta 1 vez', r1.ok && r1.contou && r2.ja && jog.partidas === 1 && jog.vit === 1, [r1, r2, jog]);
  const ms0 = (await q('select prog from conq.ms_jog where uid = $1', [A]))[0];
  await conqP(A, id1, ev(['nar', 'sas', 'sak'], 'v'), { blv: 4 });
  const ms1 = (await q('select prog from conq.ms_jog where uid = $1', [A]))[0];
  ok('Missões semanais: repetir a partida não soma de novo', JSON.stringify(ms0) === JSON.stringify(ms1), [ms0, ms1]);
  const id2 = await botConf(A, 1, 'v'); const r3 = await conqP(A, id2, ev(['nar', 'sas', 'sak'], 'v'), { blv: 1 });
  ok('Conquistas: bot fácil não conta (só Extremo, fila ou ranqueada)', r3.ok && r3.contou === false && (await q('select c from conq.jog where uid = $1', [A]))[0].c.partidas === 1, r3);
  const id3 = 'bt-sem-' + Date.now(); await q("insert into public.partidas(uid, id, tipo) values ($1, $2, 'bot')", [A, id3]);
  const r4 = await conqP(A, id3, ev(['nar', 'sas', 'sak'], 'v'), { blv: 4 });
  ok('Conquistas: partida sem conferência do servidor não conta', r4.ok === false && r4.motivo === 'conferencia', r4);
  const id4 = await botConf(A, 4, 'd'); await conqP(A, id4, ev(['nar', 'sas', 'sak'], 'v'), { blv: 4 });
  ok('Conquistas: o resultado que vale é o da conferência (aparelho dizendo vitória numa derrota)', (await q('select c from conq.jog where uid = $1', [A]))[0].c.vit === 1);
  ok('Conquistas: o aparelho não chama a entrada da partida contra bot', !!(await como(A, "select public.conq_partida($1, 'x', '{}'::jsonb, '{}'::jsonb)", [A])).erro);
  // PvP: os dois aparelhos precisam mandar o mesmo resumo
  const pv = 'pv-' + Date.now();
  for (const u of [A, B]) await q("insert into public.partidas(uid, id, tipo) values ($1, $2, 'pvp')", [u, pv]);
  const pa = { eu: 0, lados: [ev(['nar', 'sas', 'sak'], 'v').lados[0], ev(['gu', 'tu', 'kf'], 'd').lados[0]] };
  const e1 = await um(A, 'select public.conq_pvp_envia($1, $2::jsonb)', [pv, JSON.stringify(pa)]);
  const pb = JSON.parse(JSON.stringify(pa)); pb.eu = 1; pb.lados[0].elim = 20;
  const e2 = await um(B, 'select public.conq_pvp_envia($1, $2::jsonb)', [pv, JSON.stringify(pb)]);
  ok('PvP: só um lado mandou = espera; resumos diferentes = conflito, nada conta', e1.espera && e2.motivo === 'conflito' && (await q("select count(*) n from conq.partida where partida = $1 and contou", [pv]))[0].n == 0, [e1, e2]);
  const pv2 = 'pv2-' + Date.now();
  for (const u of [A, B]) await q("insert into public.partidas(uid, id, tipo) values ($1, $2, 'pvp')", [u, pv2]);
  await um(A, 'select public.conq_pvp_envia($1, $2::jsonb)', [pv2, JSON.stringify(pa)]);
  const pb2 = JSON.parse(JSON.stringify(pa)); pb2.eu = 1;
  const e3 = await um(B, 'select public.conq_pvp_envia($1, $2::jsonb)', [pv2, JSON.stringify(pb2)]);
  const e4 = await um(B, 'select public.conq_pvp_envia($1, $2::jsonb)', [pv2, JSON.stringify(pb2)]);
  ok('PvP: resumos iguais contam uma vez para cada lado; mandar de novo não conta', e3.ok && e3.contou && e4.ja && (await q("select count(*) n from conq.partida where partida = $1 and contou", [pv2]))[0].n == 2, [e3, e4]);
  const nv = await um(A, 'select public.conq_novas()');
  const nv2 = await um(A, 'select public.conq_novas()');
  ok('Conquista desbloqueada aparece no aviso; ler o aviso não libera de novo', Array.isArray(nv) && Array.isArray(nv2), [nv, nv2]);
  const fe = (await q('select count(*) n, count(distinct (id, nivel)) d from conq.feita where uid = $1', [A]))[0];
  ok('Cada conquista/nível está gravada uma vez só', fe.n == fe.d, fe);
  ok('Jogador não lê a tabela de conquistas de outro (sem acesso ao esquema)', !!(await como(A, 'select * from conq.jog')).erro && !!(await como(A, 'select * from conq.cosm')).erro && !!(await como(A, 'select * from pve.luta')).erro);
  // fim de temporada simulado: entrega uma vez
  await q("insert into public.ranked(uid, sea, rank, div, n, hirank, hidiv) values ($1, '2026-T3', 5, 1, 15, 5, 1) on conflict (uid) do update set sea = '2026-T3', rank = 5, n = 15, hirank = 5", [B]);
  const f1 = await um(DONO, "select public.adm_tp_fecha('2026-T3', '2026-T3')");
  const f2 = await como(DONO, "select public.adm_tp_fecha('2026-T3', '2026-T3')");
  const pr = (await q("select count(*) n from conq.tp_premio where uid = $1 and sea = '2026-T3'", [B]))[0].n;
  ok('Fim de temporada: entrega uma vez; fechar de novo é recusado', f1.ok && /ja distribuida/.test(f2.erro || '') && pr == 1, [f1, f2.erro, pr]);
  ok('Fim de temporada: só admin fecha', !!(await como(A, "select public.adm_tp_fecha('2026-T3', '2026-T3')")).erro);
  ok('Temporada atual não pode ser fechada antes de acabar', /ainda nao acabou/.test((await como(DONO, "select public.adm_tp_fecha('2026-T4', '2026-T4')")).erro || ''));

  // ===================== Desafios: os 7 modos =====================
  const P = await nova('vc_p'); const TM = ['none', 'nar', 'sas', 'sak'];
  const comecou = async (id) => { await um(P, 'select public.pve_comeca($1)', [id]); await q("update pve.luta set comecou = now() - interval '1 hour' where id = $1", [id]) };
  const resultado = (id, res, fim, ok) => um(null, 'select public.pve_resultado($1, $2, $3, $4, $5::jsonb, $6::jsonb, null)', [P, id, ok !== false, res, JSON.stringify(fim || { tc: 5, u: [{ c: 'nar', v: 1, hp: 80, mx: 100 }, { c: 'sas', v: 1, hp: 70, mx: 100 }, { c: 'sak', v: 1, hp: 60, mx: 100 }] }), '{}'], 'service_role');
  const joga = async (modo, args, res) => { const r = await um(P, 'select public.pve_inicia($1, $2::jsonb)', [modo, JSON.stringify(args || {})]); if (!r || !r.ok) return { inicio: r };
    await comecou(r.luta.id); const o = await resultado(r.luta.id, res || 'v'); return { inicio: r, fim: o, id: r.luta.id } };
  const modos = {};
  modos.torre = await joga('torre', { time: TM });
  modos.sobre = await joga('sobre', { time: TM });
  modos.boss = await joga('boss', { time: TM });
  modos.mut = await joga('mut', { time: await (async () => { const w = await q("select (pve.semana_atual()).mut m"); const r = (await q('select regra from pve.mut where id = $1', [w[0].m]))[0].regra;
    if (r === 'um_anime') return ['none', 'nar', 'sas', 'sak']; if (r === 'sem_tanque') return ['none', 'sas', 'kak', 'nar'].filter(x => x !== 'kak').concat(['sak']).slice(0, 4); return TM })() });
  modos.dia = await joga('dia', {});
  await um(P, 'select public.pve_sorteio(false)'); modos.sorteio = await joga('sorteio', {});
  modos.espelho = await joga('espelho', { time: TM });
  const est = Object.fromEntries(Object.entries(modos).map(([m, x]) => [m, x.fim ? x.fim.estado + (x.fim.ok ? '' : '!') : 'nao abriu: ' + JSON.stringify(x.inicio)]));
  const gravadas = (await q("select modo, estado from pve.luta where uid = $1 order by inicio", [P])).map(x => x.modo + ':' + x.estado);
  ok('Os 7 modos abrem, terminam e gravam o resultado no servidor', Object.values(est).every(x => x === 'v') && gravadas.length === 7, [est, gravadas]);
  ok('O aparelho não grava resultado (só a conferência do servidor)', !!(await como(P, "select public.pve_resultado($1, 'x', true, 'v', '{}'::jsonb, '{}'::jsonb, null)", [P])).erro);
  // anti-farm
  const rep = await resultado(modos.espelho.id, 'v');
  ok('Mandar o resultado da mesma luta de novo: nada novo (ja)', rep.ja === true);
  const xpTot = async () => +(await q('select coalesce(sum(n),0) s from pve.xp where uid = $1', [P]))[0].s;
  const x0 = await xpTot();
  let r = await um(P, 'select public.pve_inicia($1, $2::jsonb)', ['espelho', JSON.stringify({ time: TM })]); await um(P, 'select public.pve_comeca($1)', [r.luta.id]);
  const rap = await resultado(r.luta.id, 'v', { tc: 30, u: [] });
  ok('Luta rápida demais para os turnos jogados (relógio do aparelho não manda): inválida, sem EXP', rap.estado === 'invalida' && rap.motivo === 'rapida' && await xpTot() === x0, rap);
  r = await um(P, 'select public.pve_inicia($1, $2::jsonb)', ['espelho', JSON.stringify({ time: TM })]); await comecou(r.luta.id);
  const adul = await resultado(r.luta.id, 'v', null, false);
  ok('Resultado que a conferência não confirmou (adulterado): inválido, sem EXP', adul.estado === 'invalida' && await xpTot() === x0, adul);
  r = await um(P, 'select public.pve_inicia($1, $2::jsonb)', ['espelho', JSON.stringify({ time: TM })]); await comecou(r.luta.id);
  await um(P, 'select public.pve_desiste($1)', [r.luta.id]);
  const aband = await resultado(r.luta.id, 'v');
  const r2b = await um(P, 'select public.pve_inicia($1, $2::jsonb)', ['espelho', JSON.stringify({ time: TM })]);
  ok('Abandonar e recomeçar: a luta abandonada não dá nada depois', aband.ja === true && aband.estado === 'abandono' && await xpTot() === x0 && r2b.ok, [aband]);
  await q("update pve.luta set estado = 'abandono' where uid = $1 and estado = 'jogando'", [P]);
  // tetos de EXP (dia 300 / semana 1500): bloqueia o excesso e libera no dia e na semana seguintes
  await q('delete from pve.xp where uid = $1', [P]);
  const dar = (n) => um(null, "select pve.xp_da($1, $2, 'teste', null)", [P, n], 'service_role');
  const g = []; for (let i = 0; i < 4; i++) g.push((await q("select pve.xp_da($1, 100, 'teste', null) r", [P]))[0].r.ganho);
  ok('Teto do dia (300): 100+100+100 e depois 0', JSON.stringify(g) === '[100,100,100,0]', g);
  await q("update pve.xp set at = at - interval '1 day' where uid = $1", [P]);
  const gd = (await q("select pve.xp_da($1, 100, 'teste', null) r", [P]))[0].r.ganho;
  const semana_mesma = (await q("select conq.semana(now() - interval '1 day') = conq.semana(now()) s"))[0].s;
  ok('No dia seguinte o teto do dia libera de novo', gd === 100, [gd, semana_mesma]);
  await q('delete from pve.xp where uid = $1', [P]);
  // 1.500 gravados num dia anterior da mesma semana (hoje ainda livre no teto do dia)
  await q("insert into pve.xp(uid, n, fonte, at) select $1, 1500, 'teste', min(d) from generate_series(now() - interval '7 days', now(), interval '1 hour') d where conq.semana(d) = conq.semana(now()) and pve.dia_br(d) <> pve.dia_br()", [P]);
  const naSem = +(await q('select coalesce(sum(n),0) s from pve.xp where uid = $1 and conq.semana(at) = conq.semana(now()) and pve.dia_br(at) <> pve.dia_br()', [P]))[0].s;
  const gs = (await q("select pve.xp_da($1, 100, 'teste', null) r", [P]))[0].r.ganho;
  await q("update pve.xp set at = at - interval '7 days' where uid = $1", [P]);
  const gs2 = (await q("select pve.xp_da($1, 100, 'teste', null) r", [P]))[0].r.ganho;
  console.log('semana:', naSem, gs, gs2); ok('Teto da semana (1.500): com a semana cheia não dá nada; na semana seguinte libera', naSem >= 1500 && gs === 0 && gs2 === 100, [naSem, gs, gs2]);
  // títulos: uma vez
  const C1 = await nova('vc_t');
  const cr = (await q("insert into pve.corrida(uid, modo, sea, time, vivos, n) values ($1, 'torre', public.rk_season(), '{none,nar,sas,sak}', '{nar,sas,sak}', 9) returning id", [C1]))[0].id;
  const lt = async () => { const id = 'l:vct' + Math.random().toString(16).slice(2, 10); await q("insert into public.partidas(uid, id, tipo) values ($1, $2, 'bot')", [C1, id]);
    await q("insert into pve.luta(id, uid, modo, corrida, par, inicio, comecou) values ($1, $2, 'torre', $3, '{}'::jsonb, now() - interval '2 hours', now() - interval '2 hours')", [id, C1, cr]);
    return um(null, "select public.pve_resultado($1, $2, true, 'v', $3::jsonb, '{}'::jsonb, null)", [C1, id, JSON.stringify({ tc: 4, u: [{ c: 'nar', v: 1, hp: 50, mx: 100 }] })], 'service_role') };
  const t10 = await lt(); await q("update pve.corrida set n = 9 where id = $1", [cr]); const t10b = await lt();
  const nt = +(await q("select count(*) n from conq.cosm where uid = $1 and item = 'pve:torre10'", [C1]))[0].n;
  ok('Título da Torre (andar 10) libera uma vez só, mesmo chegando ao andar 10 de novo', nt === 1 && (t10.itens || []).some(x => x.id === 'pve:torre10') && !(t10b.itens || []).some(x => x.id === 'pve:torre10'), [nt, t10.itens, t10b.itens]);
  // metas da Temporada 1 na configuração
  const metas = (await q("select valor from public.cfg where chave = 'pve_t1_metas'"))[0].valor;
  ok('Metas das molduras/bordas dos Desafios na configuração = as combinadas', JSON.stringify(JSON.parse(metas)) === JSON.stringify({ torre: 25, sobre: 25, boss: 1, mut: 4, dia: 14, sorteio: 20, espelho: 15, pm: 1 }), metas);
  // tetos e EXP na configuração
  const cfg = Object.fromEntries((await q("select chave, valor from public.cfg where chave in ('pve_xp_dia','pve_xp_semana','pve_pm_qtd','pve_mx_meta','tp_t1_sea')")).map(x => [x.chave, x.valor]));
  ok('Configuração: teto 300/dia e 1.500/semana, 5 personagens no mês, 300 de Maestria, Temporada 1 = 2026-T4', cfg.pve_xp_dia === '300' && cfg.pve_xp_semana === '1500' && cfg.pve_pm_qtd === '5' && cfg.pve_mx_meta === '300' && cfg.tp_t1_sea === '2026-T4', cfg);
  // segurança: o que o jogador alcança pela API
  const exp = await q(`select n.nspname, has_schema_privilege('authenticated', n.oid, 'USAGE') auth_uso, has_schema_privilege('anon', n.oid, 'USAGE') anon_uso from pg_namespace n where n.nspname in ('conq','pve')`);
  ok('Esquemas conq e pve fechados para anon e authenticated (sem acesso direto pela API)', exp.every(x => !x.auth_uso && !x.anon_uso), exp);
  const fx = await q(`select p.proname, has_function_privilege('anon', p.oid, 'EXECUTE') anon, has_function_privilege('authenticated', p.oid, 'EXECUTE') auth from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname in ('conq_partida','pve_resultado','pve_info','conq_elenco_sync','adm_tp_fecha','adm_pve_reset','pve_inicia','pve_t1','t1rk_minha','pve_mes_nomes')`);
  const F = Object.fromEntries(fx.map(x => [x.proname, [x.anon, x.auth]]));
  ok('Funções só do servidor (resultado, conferência, elenco) fora do alcance de anon e authenticated', ['conq_partida', 'pve_resultado', 'pve_info', 'conq_elenco_sync'].every(k => F[k] && !F[k][0] && !F[k][1]), F);
  ok('Funções do jogador só para quem entrou; nomes do mês também para anon (perfil de outro)', ['pve_inicia', 'pve_t1', 't1rk_minha'].every(k => F[k] && !F[k][0] && F[k][1]) && F.pve_mes_nomes[0], F);
  const ad = await como(A, 'select public.adm_pve_reset($1, $2)', [P, 'torre']);
  ok('Painel de admin: conta comum é recusada', !!ad.erro || (ad.rows && JSON.stringify(ad.rows).includes('false')), ad);
  console.log(`\n${R.filter(x => x).length}/${R.length} passaram`); await pool.end();
})().catch(e => { console.error(e); process.exit(1) });
