// Temporada 1: moldura ranqueada que evolui (7 etapas) e 8 molduras dos Desafios. Réplica local, só contas de teste.
const { Pool } = require('pg');
const pool = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'local', database: 'anima', max: 4 });
const R = []; const ok = (n, c, i) => { R.push(!!c); console.log((c ? 'OK    ' : 'FALHOU') + ' ' + n + (c ? '' : ' :: ' + String(JSON.stringify(i)).slice(0, 500))); };
const q = async (sql, p) => (await pool.query(sql, p)).rows;
async function como(uid, sql, p, role) {
  const c = await pool.connect();
  try {
    await c.query('begin'); await c.query('set local role ' + (role || 'authenticated'));
    await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(uid ? { sub: uid, role: role || 'authenticated' } : { role: 'anon' })]);
    const r = await c.query(sql, p); await c.query('commit'); return { rows: r.rows };
  } catch (e) { try { await c.query('rollback') } catch (x) {} return { erro: e.message } } finally { c.release() }
}
const um = async (uid, sql, p, role) => { const r = await como(uid, sql, p, role); return r.erro ? { erro: r.erro } : Object.values(r.rows[0] || {})[0]; };
const nova = async (nm) => {
  const id = (await q('select gen_random_uuid() id'))[0].id;
  await q(`set session_replication_role = replica; insert into auth.users(id, aud, role, email, raw_app_meta_data) values ('${id}','authenticated','authenticated','t.${nm}@teste.local','{"provider":"google"}'); set session_replication_role = origin;`);
  return id;
};
// equipa pela API de sempre: o documento players/<uid> (o servidor confere em prog_pf)
const equipa = async (u, mo) => {
  const r = await como(u, `insert into public.docs(path, parent, id, data, owner) values ('players/'||$1, 'players', $1, jsonb_build_object('pf', jsonb_build_object('mo', $2::text)), $1::uuid)
    on conflict (path) do update set data = excluded.data returning data->'pf'->>'mo' mo`, [u, mo]);
  return r.erro ? { erro: r.erro } : r.rows[0].mo;
};
const rk = (u, hirank, extra) => q(`insert into public.ranked(uid, sea, rank, div, n, hirank, hidiv, pc) values ($1, '2026-T4', $2, 3, 5, $2, 3, $3)
  on conflict (uid) do update set rank = $2, hirank = $2, n = public.ranked.n + 1, pc = $3, sea = '2026-T4'`, [u, hirank, (extra || {}).pc || null]);
// luta dos Desafios já conferida pela Edge: o que a função de resultado recebe
let seq = 0;
const luta = async (u, modo, par, corrida, tc) => {
  const id = 'l:t1t' + (++seq) + Math.random().toString(16).slice(2, 8);
  await q("insert into public.partidas(uid, id, tipo) values ($1, $2, 'bot')", [u, id]);
  await q("insert into pve.luta(id, uid, modo, corrida, par, inicio, comecou) values ($1, $2, $3, $4, $5::jsonb, now() - interval '2 hours', now() - interval '2 hours')", [id, u, modo, corrida || null, JSON.stringify(par || {})]);
  return (await um(null, "select public.pve_resultado($1, $2, true, 'v', $3::jsonb, '{}'::jsonb, null)", [u, id, JSON.stringify({ tc: tc || 3, u: [{ c: 'nar', v: 1, hp: 90, mx: 100 }] })], 'service_role'));
};
const corrida = async (u, modo, n) => (await q("insert into pve.corrida(uid, modo, sea, time, vivos, n) values ($1, $2, '2026-T4', '{nar,sas,sak,kak}', '{nar,sas,sak,kak}', $3) returning id", [u, modo, n]))[0].id;
const t1 = (u) => um(u, 'select public.pve_t1()');
const it = (L, m) => (L.lista || []).find(x => x.modo === m) || {};
const cosm = async (u, item) => +(await q('select count(*) n from conq.cosm where uid = $1 and item = $2', [u, item]))[0].n;

(async () => {
  // ===================== Ranqueada: etapa = rank atual =====================
  const A = await nova('t1a'), B = await nova('t1b'), C = await nova('t1c');
  const minha = (u) => um(u, 'select public.t1rk_minha()');
  const visto = (u, e) => um(u, 'select public.t1rk_visto($1)', [e || 0]);
  const m0 = await minha(A);
  ok('conta nova na Temporada 1: etapa 1 (Aprendiz), nenhum aviso pendente de subida', m0.ativa === true && m0.etapa === 1 && m0.visto === 0 && m0.sea === '2026-T4', m0);
  ok('equipar "Temporada 1 · Ranqueada" (o aparelho manda tp_t1rk): o servidor põe a etapa atual', await equipa(A, 'tp_t1rk') === 'tp_t1rk_1');
  await visto(A, 0);
  const sobe = [], avS = [];
  for (let r = 1; r <= 7; r++) { await rk(A, r); const m = await minha(A); sobe.push(m.etapa); if (m.etapa > m.visto) { avS.push(m.etapa); await visto(A) } }
  ok('subida do rank 1 ao 7: a etapa acompanha o rank', JSON.stringify(sobe) === '[1,2,3,4,5,6,7]', sobe);
  ok('um aviso de subida em cada rank novo (2 a 7)', JSON.stringify(avS) === '[2,3,4,5,6,7]', avS);
  const desce = [], avD = [];
  for (let r = 6; r >= 1; r--) { await q('update public.ranked set rank = $2, div = 1, pc = null where uid = $1', [A, r]); const m = await minha(A); desce.push(m.etapa); if (m.etapa < m.visto) { avD.push(m.etapa); await visto(A) } }
  ok('queda do 7 ao 1: a cada rank que cai, volta uma etapa', JSON.stringify(desce) === '[6,5,4,3,2,1]', desce);
  ok('um aviso de queda em cada rank (6 a 1)', JSON.stringify(avD) === '[6,5,4,3,2,1]', avD);
  await rk(A, 4); await visto(A);
  const at0 = (await q('select at from conq.t1rk where uid = $1', [A]))[0].at;
  for (const d of [5, 3, 1, 2]) await q('update public.ranked set div = $2 where uid = $1', [A, d]);
  const at1 = (await q('select at from conq.t1rk where uid = $1', [A]))[0].at;
  ok('mudar só a divisão (V, III, I, II): a etapa fica (4) e nada é regravado', (await minha(A)).etapa === 4 && +at0 === +at1);
  // o caminho do jogo: o resultado da ranqueada (rk_aplica_em -> rk_apply)
  await q("update public.ranked set rank = 4, div = 2, pr = 99, pc = null, prot = 0, dprot = 0, pen = 0 where uid = $1", [A]);
  await q("select public.rk_aplica_em($1, 'rk-t1-a', true, 1000, false)", [A]);
  const dv = await q('select rank, div from public.ranked where uid = $1', [A]);
  ok('vitória que só troca a divisão (II -> I) pelo resultado do jogo: etapa 4', dv[0].rank === 4 && dv[0].div === 1 && (await minha(A)).etapa === 4, dv);
  await q("update public.ranked set pr = 119 where uid = $1", [A]);
  await q("select public.rk_aplica_em($1, 'rk-t1-b', true, 1000, false)", [A]);
  const up = await q('select rank from public.ranked where uid = $1', [A]);
  ok('vitória que sobe de rank pelo resultado do jogo: etapa 5 na hora', up[0].rank === 5 && (await minha(A)).etapa === 5, up);
  await q("update public.ranked set div = 5, pr = 0, prot = 0, dprot = 0, pen = 9 where uid = $1", [A]);
  await q("select public.rk_aplica_em($1, 'rk-t1-c', false, 1000, false)", [A]);
  const dn = await q('select rank from public.ranked where uid = $1', [A]);
  ok('derrota que faz cair de rank pelo resultado do jogo: etapa 4 na hora', dn[0].rank === 4 && (await minha(A)).etapa === 4, dn);
  await q("select public.rk_desfaz($1, 'rk-t1-c')", [A]);
  ok('servidor desfaz a partida (rank volta): etapa volta junto (5)', (await minha(A)).etapa === 5);
  // Classificação (pc) = Monarca
  await rk(C, 7, { pc: 40 });
  ok('Classificação conta como Monarca (7)', (await minha(C)).etapa === 7);
  // várias mudanças sem abrir o jogo: um aviso só, do estado atual
  await rk(B, 3); await visto(B);
  for (const r of [5, 2, 4]) await rk(B, r);
  const mo1 = await minha(B);
  ok('3 -> 5 -> 2 -> 4 sem abrir o jogo: um aviso só, da etapa atual (4)', mo1.etapa === 4 && mo1.visto === 3, mo1);
  await visto(B); for (const r of [6, 4]) await rk(B, r);
  const mo2 = await minha(B);
  ok('subiu e voltou para a mesma etapa antes de abrir: nenhum aviso', mo2.etapa === 4 && mo2.visto === 4, mo2);
  const vf = await visto(B, 7);
  ok('o aparelho não escolhe a etapa do aviso (pediu 7, o servidor grava a atual)', vf.visto === 4, vf);
  ok('o aparelho não grava a etapa direto', !!(await como(B, 'update conq.t1rk set etapa = 7')).erro && !!(await como(B, 'select conq.t1rk_publica($1, 7)', [B])).erro);
  // equipar pela API
  await rk(B, 3);
  ok('API: etapa acima da atual é recusada', await equipa(B, 'tp_t1rk_5') === 'pad');
  ok('API: etapa antiga (abaixo da atual) também é recusada', await equipa(B, 'tp_t1rk_2') === 'pad');
  ok('API: a etapa atual passa', await equipa(B, 'tp_t1rk_3') === 'tp_t1rk_3');
  var equipaBo; equipaBo = async (u, bo) => { const r = await como(u, `insert into public.docs(path, parent, id, data, owner) values ('players/'||$1, 'players', $1, jsonb_build_object('pf', jsonb_build_object('mo', 'pad', 'bo', $2::text)), $1::uuid)
    on conflict (path) do update set data = public.docs.data || jsonb_build_object('pf', coalesce(public.docs.data->'pf', '{}'::jsonb) || jsonb_build_object('bo', $2::text)) returning data->'pf'->>'bo' bo`, [u, bo]); return r.erro ? { erro: r.erro } : r.rows[0].bo };
  ok('borda: etapa diferente da atual é recusada (acima e abaixo)', await equipaBo(B, 'tp_t1rk_7') === '' && await equipaBo(B, 'tp_t1rk_1') === '');
  ok('borda: tp_t1rk vira a etapa atual', await equipaBo(B, 'tp_t1rk') === 'tp_t1rk_3');
  ok('borda: valor que não é da Temporada 1 é recusado', await equipaBo(B, 'cq_muralha') === '' && await equipaBo(B, 'qualquer') === '');
  // quem vê o jogador: perfil publicado, presença e sala
  await equipa(B, 'tp_t1rk'); await equipaBo(B, 'tp_t1rk');
  await como(B, `insert into public.docs(path, parent, id, data, owner) values ('pres/'||$1, 'pres', $1, jsonb_build_object('n', 'B', 'pf', jsonb_build_object('mo', 'tp_t1rk', 'bo', 'tp_t1rk')), $1::uuid)
    on conflict (path) do update set data = excluded.data`, [B]);
  const kB = 'm_' + B, kC = 'm_' + C.replace(/-/g, '_');
  await q(`insert into public.docs(path, parent, id, data, owner) values ('rooms/T1RK', 'rooms', 'T1RK', $1::jsonb, $2::uuid)`, [JSON.stringify({ ph: 'lobby', p0: B, p1: C, mem: { [kB]: { n: 'B', pf: { mo: 'tp_t1rk', bo: 'tp_t1rk' } }, [kC]: { n: 'C', pf: { mo: 'tp_t1rk', bo: '' } } } }), B]);
  const sala0 = (await q("select data->'mem' m from public.docs where path = 'rooms/T1RK'"))[0].m;
  ok('na sala, o servidor põe a etapa de cada um (B 3, C 7)', sala0[kB].pf.mo === 'tp_t1rk_3' && sala0[kC].pf.mo === 'tp_t1rk_7', sala0);
  await rk(B, 5);
  const vis = await q("select path, data->'pf' pf, data->'mem' mem from public.docs where path in ('players/' || $1, 'pres/' || $1, 'rooms/T1RK') order by path", [B]);
  const P1 = vis.find(x => x.path.startsWith('players')).pf, P2 = vis.find(x => x.path.startsWith('pres')).pf, S1 = vis.find(x => x.path.startsWith('rooms')).mem;
  ok('B subiu para 5: perfil publicado, presença e sala já mostram a etapa 5 (moldura e borda)', P1.mo === 'tp_t1rk_5' && P1.bo === 'tp_t1rk_5' && P2.mo === 'tp_t1rk_5' && P2.bo === 'tp_t1rk_5' && S1[kB].pf.mo === 'tp_t1rk_5' && S1[kB].pf.bo === 'tp_t1rk_5', vis);
  ok('o lugar do outro jogador na sala não muda (C segue 7)', S1[kC].pf.mo === 'tp_t1rk_7' && S1[kC].pf.bo === '', S1[kC]);
  await rk(B, 2);
  const vis2 = (await q("select data->'pf' pf from public.docs where path = 'players/' || $1", [B]))[0].pf;
  ok('B caiu para 2: o perfil publicado mostra a etapa 2 nas duas', vis2.mo === 'tp_t1rk_2' && vis2.bo === 'tp_t1rk_2', vis2);
  { const c = await pool.connect(); await c.query('begin'); await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: C, role: 'authenticated' })]);
    await c.query('update public.ranked set rank = 4 where uid = $1', [B]);
    const r = (await c.query("select auth.uid()::text eu, (select data->'pf'->>'mo' from public.docs where path = 'players/' || $1) mo", [B])).rows[0]; await c.query('commit'); c.release();
    ok('mudança de rank feita na sessão de outra conta: publica a etapa de B e a sessão volta igual', r.eu === C && r.mo === 'tp_t1rk_4', r) }
  await rk(B, 2);
  const lido = await um(C, "select data->'pf'->>'mo' from public.docs where path = 'players/' || $1", [B]);
  ok('outro jogador lê a etapa nova no perfil publicado', lido === 'tp_t1rk_2', lido);
  ok('sem sessão não lê a etapa', (await como(null, 'select public.t1rk_minha()', [], 'anon')).erro);
  await q("delete from public.docs where path = 'rooms/T1RK'");
  // carga inicial: a etapa do rank atual de quem já jogou a Temporada 1 antes do SQL
  const D = await nova('t1d'), D2 = await nova('t1d2');
  await q(`set session_replication_role = replica; insert into public.ranked(uid, sea, rank, div, n, hirank, hidiv) values ('${D}', '2026-T4', 4, 2, 9, 6, 2), ('${D2}', '2026-T4', 3, 2, 9, 3, 2); insert into conq.t1rk(uid, etapa) values ('${D2}', 7); set session_replication_role = origin;`);
  await q(`insert into conq.t1rk(uid, etapa) select r.uid, conq.t1rk_de(r) from public.ranked r where r.sea = conq.t1_sea() on conflict (uid) do update set etapa = excluded.etapa`);
  ok('carga inicial do SQL: etapa do rank atual (rank 4 com maior rank 6 = 4; etapa antiga 7 com rank 3 = 3)', (await minha(D)).etapa === 4 && (await minha(D2)).etapa === 3);
  // fim de temporada da ranqueada: sem moldura por rank
  const DONO = '11111111-1111-4111-8111-111111111111';
  await q(`set session_replication_role = replica; insert into auth.users(id, aud, role, email, raw_app_meta_data) values ('${DONO}','authenticated','authenticated','t.dono@teste.local','{"provider":"google"}') on conflict do nothing; set session_replication_role = origin; insert into public.admins(uid) values ('${DONO}') on conflict do nothing;`);
  const E = await nova('t1e');
  await q("insert into public.ranked(uid, sea, rank, div, n, hirank, hidiv) values ($1, '2026-T3', 6, 1, 20, 6, 1)", [E]);
  const fe = await um(DONO, "select public.adm_tp_fecha('2026-T3', '2026-T3')");
  const itE = (await q("select array_agg(item) i from conq.cosm where uid = $1", [E]))[0].i || [];
  ok('fechar uma temporada não dá mais moldura por rank (ícones, título e bandeira seguem)', fe.ok && !itE.some(x => /_mo\d$/.test(x)) && itE.length > 0, [fe, itE]);
  ok('fechar temporada antiga não mexe na etapa da Temporada 1', (await q('select etapa from conq.t1rk where uid = $1', [E])).length === 0);

  // ===================== Desafios =====================
  const P = await nova('t1p'), Q = await nova('t1q');
  const L0 = await t1(P);
  const NOMES = ['Torre', 'Sobrevivência', 'Boss rush', 'Mutadores', 'Desafio do dia', 'Sorteio total', 'Espelho', 'Desafios por personagem'];
  ok('conta nova: as 8 molduras aparecem bloqueadas, valor 0, metas da config', L0.ativa && L0.lista.length === 8 && L0.lista.every(x => !x.tem && x.valor === 0)
    && JSON.stringify(L0.lista.map(x => x.nome)) === JSON.stringify(NOMES) && JSON.stringify(L0.lista.map(x => x.meta)) === '[25,25,1,4,14,20,15,1]', L0);
  ok('arte de cada uma: pfm_t1_pve_<modo>', L0.lista.map(x => x.arte).join() === 'pfm_t1_pve_torre,pfm_t1_pve_sobrevivencia,pfm_t1_pve_boss_rush,pfm_t1_pve_mutadores,pfm_t1_pve_desafio_do_dia,pfm_t1_pve_sorteio_total,pfm_t1_pve_espelho,pfm_t1_pve_desafios_por_personagem', L0.lista.map(x => x.arte));
  ok('API: equipar moldura dos Desafios sem ter é recusado', await equipa(P, 'pve:t1_espelho') === 'pad');
  // Torre: andar 25
  let cid = await corrida(P, 'torre', 10); let r = await luta(P, 'torre', {}, cid);
  ok('Torre andar 11: progresso 11/25, sem moldura', it(await t1(P), 'torre').valor === 11 && !r.t1, [r.t1, it(await t1(P), 'torre')]);
  cid = await corrida(P, 'torre', 23); r = await luta(P, 'torre', {}, cid);
  ok('Torre andar 24: ainda bloqueada', !it(await t1(P), 'torre').tem);
  r = await luta(P, 'torre', {}, cid);
  ok('Torre andar 25: libera a moldura (vem no resultado com nome e arte)', JSON.stringify(r.t1) === '["pve:t1_torre"]' && r.itens.some(x => x.id === 'pve:t1_torre' && x.arte === 'pfm_t1_pve_torre'), r);
  r = await luta(P, 'torre', {}, cid);
  ok('Torre andar 26: não libera de novo', !r.t1 && await cosm(P, 'pve:t1_torre') === 1, r.t1);
  const av = it(await t1(P), 'torre');
  ok('aviso pendente até marcar visto', av.tem && av.visto === false, av);
  await um(P, "select public.pve_t1_visto('pve:t1_torre')");
  ok('depois de visto o aviso não volta', it(await t1(P), 'torre').visto === true);
  // Sobrevivência: 25 bots numa corrida
  cid = await corrida(P, 'sobre', 24); r = await luta(P, 'sobre', {}, cid);
  ok('Sobrevivência 25 bots: libera uma vez', JSON.stringify(r.t1) === '["pve:t1_sobre"]' && !(await luta(P, 'sobre', {}, cid)).t1, r.t1);
  // Boss rush: zerar
  cid = await corrida(P, 'boss', 3); r = await luta(P, 'boss', {}, cid);
  ok('Boss rush 4 de 5 chefes: ainda bloqueada', !r.t1 && !it(await t1(P), 'boss').tem);
  r = await luta(P, 'boss', {}, cid);
  ok('Boss rush zerado: libera', JSON.stringify(r.t1) === '["pve:t1_boss"]', r);
  cid = await corrida(P, 'boss', 4); r = await luta(P, 'boss', {}, cid);
  ok('zerar de novo não libera de novo', !r.t1 && await cosm(P, 'pve:t1_boss') === 1);
  // Mutadores: 4 semanas diferentes
  const sem = ['2026-10-05', '2026-10-05', '2026-10-12', '2026-10-19'];
  for (const s of sem) r = await luta(P, 'mut', { semana: s });
  ok('Mutadores: 2 vitórias na mesma semana contam 1 (3 semanas = 3/4)', it(await t1(P), 'mut').valor === 3 && !it(await t1(P), 'mut').tem, it(await t1(P), 'mut'));
  r = await luta(P, 'mut', { semana: '2026-11-02' });
  ok('Mutadores: 4ª semana diferente libera', JSON.stringify(r.t1) === '["pve:t1_mut"]', r.t1);
  // Desafio do dia: meta em 14 dias (não seguidos)
  const dias = []; for (let i = 0; i < 14; i++) dias.push(new Date(Date.UTC(2026, 9, 1 + i * 2)).toISOString().slice(0, 10));
  r = await luta(P, 'dia', { meta: 't8', dia: dias[0] }, null, 20);
  ok('Desafio do dia vencido sem cumprir a meta não conta', it(await t1(P), 'dia').valor === 0, [r.meta, it(await t1(P), 'dia')]);
  let ult;
  for (let i = 0; i < 14; i++) { ult = await luta(P, 'dia', { meta: 't8', dia: dias[i] }, null, 3); if (i === 0) await luta(P, 'dia', { meta: 't8', dia: dias[0] }, null, 3); if (i === 12) ok('13 dias com meta (repetir o mesmo dia conta 1): ainda bloqueada', it(await t1(P), 'dia').valor === 13 && !it(await t1(P), 'dia').tem, it(await t1(P), 'dia')); }
  ok('14º dia com meta cumprida libera', JSON.stringify(ult.t1) === '["pve:t1_dia"]', ult.t1);
  // Sorteio total 20 e Espelho 15 vitórias
  let ls = []; for (let i = 0; i < 20; i++) ls.push(await luta(P, 'sorteio'));
  ok('Sorteio: 19 vitórias não liberam, a 20ª libera', ls.slice(0, 19).every(x => !x.t1) && JSON.stringify(ls[19].t1) === '["pve:t1_sorteio"]', ls.map(x => x.t1));
  ls = []; for (let i = 0; i < 15; i++) ls.push(await luta(P, 'espelho'));
  ok('Espelho: a 15ª vitória libera', ls.slice(0, 14).every(x => !x.t1) && JSON.stringify(ls[14].t1) === '["pve:t1_espelho"]', ls.map(x => x.t1));
  ok('borda dos Desafios: sem ter é recusada, com a liberada funciona', await equipaBo(Q, 'pve:t1_espelho') === '' && await equipaBo(P, 'pve:t1_espelho') === 'pve:t1_espelho');
  ok('API: com a moldura liberada, equipar funciona', await equipa(P, 'pve:t1_espelho') === 'pve:t1_espelho');
  // Desafios por personagem: um mês completo (pelo mesmo caminho das partidas)
  const M = await um(P, 'select public.pve_mes()');
  const pc = Object.fromEntries(M.pers.map(p => [p.k, { caiu: 0, mk: 3, dano: 5000, deb: 100, cura: 5000 }]));
  let pm; for (let i = 0; i < 12; i++) { pm = (await q('select pve.pers_aplica($1, $2::jsonb) r', [P, JSON.stringify({ tm: M.pers.map(p => p.k), res: 'v', pc })]))[0].r; if (pm.completo) break; }
  ok('mês completo nos Desafios por personagem libera (junto com título do mês)', pm.completo && pm.itens.includes('pve:t1_pm') && await cosm(P, 'pve:t1_pm') === 1, pm);
  const LP = await t1(P);
  ok('as 8 liberadas, cada uma uma vez', LP.lista.every(x => x.tem) && (await q("select count(*) n from conq.cosm where uid = $1 and item like 'pve:t1\\_%'", [P]))[0].n == 8, LP.lista.map(x => x.modo + ':' + x.tem));
  // metas em config fácil
  await q(`update public.cfg set valor = '{"torre":25,"sobre":25,"boss":1,"mut":4,"dia":14,"sorteio":3,"espelho":15,"pm":1}' where chave = 'pve_t1_metas'`);
  for (let i = 0; i < 3; i++) r = await luta(Q, 'sorteio');
  ok('mudar a meta na config vale na hora (Sorteio 3)', JSON.stringify(r.t1) === '["pve:t1_sorteio"]' && it(await t1(Q), 'sorteio').meta === 3, r.t1);
  await q(`update public.cfg set valor = '{"torre":25,"sobre":25,"boss":1,"mut":4,"dia":14,"sorteio":20,"espelho":15,"pm":1}' where chave = 'pve_t1_metas'`);
  for (let i = 0; i < 14; i++) await luta(Q, 'espelho');
  ok('anônimo não lê nem marca; jogador não chama as funções internas', (await como(null, 'select public.pve_t1()', [], 'anon')).erro && (await como(Q, "select pve.t1_conta($1, 'espelho', null, 99)", [Q])).erro && (await como(Q, "select pve.t1_confere($1)", [Q])).erro);

  // ===================== Fim da Temporada 1 (simulado) =====================
  await q("update public.cfg set valor = '2026-T3' where chave = 'tp_t1_sea'");   // a Temporada 1 vira passado
  const F = await nova('t1f');
  const mA = await um(A, 'select public.t1rk_minha()'), mF = await um(F, 'select public.t1rk_minha()');
  ok('fim da temporada: fica a etapa do rank em que fechou (A fechou no rank 5) e conta nova não ganha etapa', mA.ativa === false && mA.etapa === 5 && mF.etapa === 0, [mA, mF]);
  await q("update public.ranked set sea = '2027-T1', rank = 1, div = 5, pr = 0, pc = null where uid = $1", [B]); await rk(B, 7);
  ok('temporada nova (rank redefinido, depois sobe): a etapa da Temporada 1 fica guardada (B fechou no 2)', (await um(B, 'select public.t1rk_minha()')).etapa === 2);
  ok('fim da temporada: a etapa guardada continua equipável (permanente)', await equipa(A, 'tp_t1rk') === 'tp_t1rk_5' && await equipa(A, 'tp_t1rk_7') === 'pad');
  ok('fim da temporada: conta sem etapa não equipa', await equipa(F, 'tp_t1rk_1') === 'pad');
  r = await luta(Q, 'espelho');
  ok('fim da temporada: 15ª vitória no Espelho não libera mais nem conta', !r.t1 && it(await t1(Q), 'espelho').valor === 14 && !it(await t1(Q), 'espelho').tem, [r.t1, it(await t1(Q), 'espelho')]);
  ok('fim da temporada: quem liberou continua com a moldura e equipa', (await t1(P)).lista.every(x => x.tem) && await equipa(P, 'pve:t1_torre') === 'pve:t1_torre' && (await t1(P)).ativa === false);
  await q("update public.cfg set valor = '2026-T4' where chave = 'tp_t1_sea'");

  console.log(`\n${R.filter(x => x).length}/${R.length} passaram`); await pool.end();
})().catch(e => { console.error(e); process.exit(1) });
