// fim de temporada: uma moldura por rank (só a do maior rank). Réplica, contas de teste.
const { Pool } = require('pg');
const pool = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'local', database: 'anima' });
const q = async (s, p) => (await pool.query(s, p)).rows;
const DONO = '11111111-1111-4111-8111-111111111111';
let ok = 0, n = 0; const t = (nome, c, i) => { n++; if (c) ok++; console.log((c ? 'OK    ' : 'FALHOU') + ' ' + nome + (c ? '' : ' :: ' + JSON.stringify(i))) };
(async () => {
  const contas = [['a1', 1, null], ['a2', 2, null], ['a4', 4, null], ['a5', 5, null], ['a7', 7, null], ['apc', 7, 120], ['pouco', 6, null]];
  for (const [nm, rk, pc] of contas) {
    const id = (await q("select gen_random_uuid() id"))[0].id;
    await q("set session_replication_role = replica; insert into auth.users(id, aud, role, email, raw_app_meta_data) values ($1,'authenticated','authenticated',$2,'{\"provider\":\"google\"}'); set session_replication_role = origin;".replace(/\$1/g, `'${id}'`).replace('$2', `'t.${nm}@teste.local'`));
    await q("insert into public.ranked(uid, sea, rank, div, pc, n, hirank, hidiv) values ($1,'2026-T3',$2,1,$3,$4,$2,1)", [id, rk, pc, nm === 'pouco' ? 3 : 12]);
  }
  const c = await pool.connect(); await c.query('begin'); await c.query('set local role authenticated');
  await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: DONO, role: 'authenticated' })]);
  const r = (await c.query("select public.adm_tp_fecha('2026-T3','2026-T3') r")).rows[0].r; await c.query('commit'); c.release();
  t('temporada distribuída', r.ok, r);
  const it = async nm => (await q("select array_agg(c.item order by c.item) i from conq.cosm c join auth.users u on u.id=c.uid where u.email=$1", ['t.' + nm + '@teste.local']))[0].i || [];
  const mo = L => L.filter(x => /_mo\d$/.test(x));
  t('Aprendiz: sem moldura', mo(await it('a1')).length === 0, await it('a1'));
  t('Discípulo: só a moldura do Discípulo', JSON.stringify(mo(await it('a2'))) === '["tp_2026T3_mo2"]', await it('a2'));
  t('Guardião: só a do Guardião', JSON.stringify(mo(await it('a4'))) === '["tp_2026T3_mo4"]', await it('a4'));
  t('Conquistador: só a do Conquistador', JSON.stringify(mo(await it('a5'))) === '["tp_2026T3_mo5"]', await it('a5'));
  t('Monarca: só a do Monarca (com título e bandeira)', JSON.stringify(mo(await it('a7'))) === '["tp_2026T3_mo7"]' && (await it('a7')).includes('tp:2026T3') && (await it('a7')).includes('tp_2026T3_ba4'), await it('a7'));
  t('Classificação conta como Monarca', JSON.stringify(mo(await it('apc'))) === '["tp_2026T3_mo7"]', await it('apc'));
  t('menos partidas que o mínimo: nada', (await it('pouco')).length === 0, await it('pouco'));
  const nomes = await q("select id, nome, arte from conq.item where id like 'tp_2026T3_mo%' order by id");
  t('6 molduras com nome do rank e arte tpmo_<temporada>_<rank>', nomes.length === 6 && nomes[5].nome === 'Moldura da Temporada 2026-T3 (Monarca)' && nomes[0].arte === 'tpmo_2026T3_2', nomes);
  const pf = (await q("select public.prog_pf(u.id, '{\"mo\":\"tp_2026T3_mo4\"}'::jsonb, false) r from auth.users u where u.email='t.a4@teste.local'"))[0].r;
  const pf2 = (await q("select public.prog_pf(u.id, '{\"mo\":\"tp_2026T3_mo7\"}'::jsonb, false) r from auth.users u where u.email='t.a4@teste.local'"))[0].r;
  t('equipa a própria; a de rank maior que não tem volta para a padrão', pf.mo === 'tp_2026T3_mo4' && pf2.mo === 'pad', [pf, pf2]);
  console.log(`\n${ok}/${n} passaram`); await pool.end();
})().catch(e => { console.error(e); process.exit(1) });
