// Desafios do mês: testes no banco local (réplica). Só contas de teste; o banco é refeito antes e apagado depois.
const { Pool } = require('pg');
const pool = new Pool({ host: '127.0.0.1', user: 'postgres', password: 'local', database: 'anima', max: 4 });
const DONO = '11111111-1111-4111-8111-111111111111', VET = '22222222-2222-4222-8222-222222222222', TER = '33333333-3333-4333-8333-333333333333';
const R = []; const ok = (n, c, i) => { R.push([!!c, n]); console.log((c ? 'OK    ' : 'FALHOU') + ' ' + n + (c ? '' : ' :: ' + String(JSON.stringify(i)).slice(0, 400))); };
const q = async (sql, p) => (await pool.query(sql, p)).rows;
async function como(uid, sql, p, role) {
  const c = await pool.connect();
  try {
    await c.query('begin'); await c.query('set local role ' + (role || 'authenticated'));
    await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(uid ? { sub: uid, role: role || 'authenticated' } : { role: 'anon' })]);
    const r = await c.query(sql, p); await c.query('commit'); return { rows: r.rows };
  } catch (e) { try { await c.query('rollback'); } catch (x) {} return { erro: e.message }; } finally { c.release(); }
}
const um = async (uid, sql, p, role) => { const r = await como(uid, sql, p, role); return r.erro ? { erro: r.erro } : Object.values(r.rows[0])[0]; };
const ev = (tm, res, pc) => ({ tm, res, pc });
let COMPLETOS = [];
const aplica = async (u, e, quando) => { const r = (await q('select pve.pers_aplica($1, $2::jsonb, $3::timestamptz) r', [u, JSON.stringify(e), quando || null])).map(x => x.r)[0]; if (r && r.completo) COMPLETOS.push(r); return r; };

(async () => {
  // contas de teste
  await q(`set session_replication_role = replica;
    insert into auth.users(id, aud, role, email, raw_app_meta_data) values
     ('${DONO}','authenticated','authenticated','t.dono@teste.local','{"provider":"google"}'),
     ('${VET}','authenticated','authenticated','t.veterano@teste.local','{"provider":"google"}'),
     ('${TER}','authenticated','authenticated','t.terceiro@teste.local','{"provider":"google"}');
    set session_replication_role = origin;
    insert into public.admins(uid) values ('${DONO}');`);
  const PAP = Object.fromEntries((await q('select k, papeis from conq.pers')).map(x => [x.k, x.papeis]));
  const MOD = Object.fromEntries((await q('select * from pve.pm_modelo')).map(x => [x.id, x]));
  const serve = (m, k) => { const d = MOD[m]; return d && d.ativo && !d.sem.includes(k) && (!d.classes.length || d.classes.some(c => PAP[k].includes(c))); };

  // 1. o mês atual: sorteio automático
  const M = await um(VET, 'select public.pve_mes()');
  ok('pve_mes: 5 personagens com 3 desafios cada (15)', M.ok && M.pers.length === 5 && M.total === 15 && M.pers.every(p => p.des.length === 3), M);
  const X0 = (await q('select * from pve.pm_mes where mes = $1', [M.mes]))[0];
  const incompat = []; X0.pers.forEach(k => X0.des[k].forEach(d => { if (!serve(d.m, k)) incompat.push(k + ':' + d.m) }));
  ok('cada desafio sorteado serve para o personagem (classe e lista de fora)', !incompat.length, incompat);
  ok('3 desafios diferentes por personagem', X0.pers.every(k => new Set(X0.des[k].map(d => d.m)).size === 3), X0.des);
  const M2 = await um(TER, 'select public.pve_mes()');
  ok('o mesmo mês para outra conta (mesmos personagens e desafios)', JSON.stringify(M2.pers.map(p => [p.k, p.des.map(d => d.txt)])) === JSON.stringify(M.pers.map(p => [p.k, p.des.map(d => d.txt)])), [M2.pers.map(p => p.k), M.pers.map(p => p.k)]);
  ok('texto com o nome do personagem e a meta', M.pers.every(p => p.des.every(d => d.txt.includes(String(d.n)) && !/\{/.test(d.txt))), M.pers[0].des);
  ok('fim do mês na virada de Brasília (dia 1, 0h = 03:00 UTC)', /T03:00:00/.test(new Date(M.fim).toISOString()) && new Date(M.fim).getUTCDate() === 1, M.fim);
  ok('título provisório com mês e ano', /^Desafios de [A-ZÇ][a-zç]+ de \d{4}$/.test(M.titulo.nome) && !M.titulo.tem, M.titulo);
  ok('moldura sem arte: em breve (arte nula, não entregue)', M.moldura.arte == null && !M.moldura.tem, M.moldura);

  // 2. parte dos desafios: contador certo, nada liberado
  const P = X0.pers, D = X0.des;
  const evPara = (k, d, venceu) => { // um evento que cumpre de uma vez o desafio d do personagem k
    const pc = { mk: 0, caiu: 1, dano: 0, deb: 0, cura: 0 };
    if (d.tipo === 'multi') pc.mk = d.n; if (d.tipo === 'intacto') pc.caiu = 0; if (d.tipo === 'dano') pc.dano = d.n; if (d.tipo === 'deb') pc.deb = d.n; if (d.tipo === 'cura') pc.cura = d.n;
    return { pc: { [k]: pc }, venceu: venceu || d.tipo === 'vit' || d.tipo === 'intacto' };
  };
  const mx0 = (await q('select mx from public.progresso where uid = $1', [VET]))[0];
  let feitos = 0;
  const cumpre = async (u, k, i, quando) => { const d = D[k][i]; const n = (d.tipo === 'vit' || d.tipo === 'intacto') ? d.n : 1; let r;
    for (let j = 0; j < n; j++) { const x = evPara(k, d); r = await aplica(u, ev([k], x.venceu ? 'v' : 'd', x.pc), quando); } return r; };
  // 3 desafios do 1º personagem + 2 do 2º + 2 do 3º + 2 do 4º = 9
  const alvo = [[P[0], 0], [P[0], 1], [P[0], 2], [P[1], 0], [P[1], 1], [P[2], 0], [P[2], 2], [P[3], 1], [P[3], 2]];
  for (const [k, i] of alvo) await cumpre(VET, k, i);
  // um evento que mexe em todos os desafios ao mesmo tempo pode completar outros: confere pelo servidor
  const M3 = await um(VET, 'select public.pve_mes()');
  feitos = M3.pers.reduce((a, p) => a + p.des.filter(d => d.feito).length, 0);
  ok('parte dos desafios: contador do servidor bate com o feito', M3.feitos === feitos && feitos >= 9 && feitos < 15, [M3.feitos, feitos]);
  ok('parte dos desafios: nada liberado (sem título, sem moldura, mês não completo)', !M3.completo && !M3.titulo.tem && !M3.moldura.tem, M3);
  const mx1 = (await q('select mx from public.progresso where uid = $1', [VET]))[0];
  const ptk = (mx, k) => +(((mx && mx.mx) || {})[k] || {}).pt || 0;
  const feitosK0 = M3.pers.find(p => p.k === P[0]).des.filter(d => d.feito).length;
  ok('cada desafio concluído dá Maestria do personagem (300 por desafio)', ptk(mx1, P[0]) - ptk(mx0, P[0]) === 300 * feitosK0, [ptk(mx0, P[0]), ptk(mx1, P[0]), feitosK0]);
  // repetir não dá de novo
  await cumpre(VET, P[0], 0);
  const mx2 = (await q('select mx from public.progresso where uid = $1', [VET]))[0];
  ok('desafio já concluído não dá Maestria de novo no mês', ptk(mx2, P[0]) === ptk(mx1, P[0]), [ptk(mx1, P[0]), ptk(mx2, P[0])]);
  ok('barra de progresso: valor nunca passa da meta', M3.pers.every(p => p.des.every(d => d.valor <= d.n)), M3.pers);

  // derrota não conta para vitória; personagem fora do mês não conta
  const fora = (await q('select k from conq.pers where not (k = any($1)) limit 1', [P]))[0].k;
  const r0 = await aplica(TER, ev([fora], 'v', { [fora]: { mk: 3, caiu: 0, dano: 9999, deb: 99, cura: 9999 } }));
  ok('personagem fora do mês não conta', (await q('select count(*)::int n from pve.pm_prog where uid = $1', [TER]))[0].n === 0, r0);
  const kv = P.find(k => D[k].some(d => d.tipo === 'vit')); const iv = D[kv].findIndex(d => d.tipo === 'vit');
  await aplica(TER, ev([kv], 'd', { [kv]: { mk: 0, caiu: 1, dano: 0, deb: 0, cura: 0 } }));
  ok('derrota não conta em "Vença N partidas"', ((await q('select valor from pve.pm_prog where uid = $1 and k = $2 and i = $3', [TER, kv, iv]))[0] || {}).valor === 0, null);
  const kint = P.find(k => D[k].some(d => d.tipo === 'intacto'));
  if (kint) { const ii = D[kint].findIndex(d => d.tipo === 'intacto');
    await aplica(TER, ev([kint], 'v', { [kint]: { mk: 0, caiu: 1, dano: 0, deb: 0, cura: 0 } }));
    ok('vitória com o personagem derrotado não conta em "sem ser derrotado"', ((await q('select valor from pve.pm_prog where uid = $1 and k = $2 and i = $3', [TER, kint, ii]))[0] || {}).valor === 0, null); }

  // 3. todos: título e moldura uma vez, aviso e equipar
  let ultimo = null;
  for (const k of P) for (let i = 0; i < 3; i++) { const g = (await q('select feito from pve.pm_prog where uid = $1 and k = $2 and i = $3 and mes = $4', [VET, k, i, M.mes]))[0];
    if (!g || !g.feito) ultimo = await cumpre(VET, k, i); }
  const M4 = await um(VET, 'select public.pve_mes()');
  ok('todos os desafios: mês completo (15/15)', M4.completo && M4.feitos === 15, [M4.feitos, M4.completo]);
  ok('a partida que fecha o mês devolve "mês completo" com o título (uma vez)', COMPLETOS.length === 1 && (COMPLETOS[0].itens || []).includes('pve:pm:' + M.chave), COMPLETOS);
  ok('título entregue; moldura ainda não (sem arte)', M4.titulo.tem && !M4.moldura.tem, [M4.titulo, M4.moldura]);
  ok('aviso de mês completo ainda não visto', M4.visto === false, M4.visto);
  const nT = (await q("select count(*)::int n from conq.cosm where uid = $1 and item like 'pve:pm%'", [VET]))[0].n;
  await cumpre(VET, P[4], 0);
  ok('o título é dado uma vez só', (await q("select count(*)::int n from conq.cosm where uid = $1 and item like 'pve:pm%'", [VET]))[0].n === nT && nT === 1, nT);
  ok('marcar como visto', (await um(VET, 'select public.pve_mes_visto($1)', [M.mes])).ok && (await um(VET, 'select public.pve_mes()')).visto === true, null);
  // equipar: o perfil publicado aceita o título que a conta tem e recusa o que não tem
  const pfV = await q("select public.prog_pf($1, $2::jsonb, false) r", [VET, JSON.stringify({ ti: 'pve:pm:' + M.chave, mo: 'pve:pmo:' + M.chave })]);
  ok('equipar: o título fica; a moldura sem arte volta para a padrão', pfV[0].r.ti === 'pve:pm:' + M.chave && pfV[0].r.mo === 'pad', pfV[0].r);
  const pfT = await q("select public.prog_pf($1, $2::jsonb, false) r", [TER, JSON.stringify({ ti: 'pve:pm:' + M.chave })]);
  ok('quem não completou não consegue equipar o título', pfT[0].r.ti === '', pfT[0].r);

  // nome do título pelo painel e arte da moldura entrando depois
  ok('não-admin não mexe no mês', /so admin/.test((await um(VET, "select public.adm_pm_titulo($1, 'X', null)", [M.mes])).erro || ''), null);
  const t1 = await um(DONO, "select public.adm_pm_titulo($1, 'Lenda de Dezembro', null)", [M.mes]);
  ok('nome do título definido no painel', t1.ok && (await um(VET, 'select public.pve_mes()')).titulo.nome === 'Lenda de Dezembro', t1);
  ok('perfil de outro jogador lê o nome (pve_mes_nomes, sem login)', ((await um(null, 'select public.pve_mes_nomes()', [], 'anon'))['pve:pm:' + M.chave] || {}).nome === 'Lenda de Dezembro', null);
  const t2 = await um(DONO, "select public.adm_pm_titulo($1, 'Lenda de Dezembro', 'pm_mo_teste')", [M.mes]);
  const M5 = await um(VET, 'select public.pve_mes()');
  ok('arte cadastrada: moldura entregue automaticamente a quem completou', t2.molduras_entregues === 1 && M5.moldura.tem && M5.moldura.arte === 'pm_mo_teste', [t2, M5.moldura]);
  const t3 = await um(DONO, "select public.adm_pm_titulo($1, 'Lenda de Dezembro', 'pm_mo_teste')", [M.mes]);
  ok('salvar de novo não entrega duas vezes', t3.molduras_entregues === 0, t3);
  const pfV2 = await q("select public.prog_pf($1, $2::jsonb, false) r", [VET, JSON.stringify({ mo: 'pve:pmo:' + M.chave })]);
  ok('equipar a moldura depois que a arte entrou', pfV2[0].r.mo === 'pve:pmo:' + M.chave, pfV2[0].r);
  const pf = await um(VET, 'select public.pve_mes_perfil()');
  ok('perfil: 1 mês completo com título e moldura', pf.meses === 1 && pf.lista[0].titulo === 'Lenda de Dezembro' && pf.lista[0].moldura === true, pf);

  // 4. desafio concluído no último minuto conta para o mês certo
  const ini = new Date(M.fim).getTime();
  const quaseFim = new Date(ini - 30 * 1000).toISOString(), depois = new Date(ini + 60 * 1000).toISOString();
  const mesDe = async t => (await q('select pve.pm_mes_de($1::timestamptz)::text d', [t]))[0].d;
  ok('partida que começou 30 s antes da virada é do mês que acabou', (await mesDe(quaseFim)) === String(M.mes).slice(0, 10), [await mesDe(quaseFim), M.mes]);
  ok('partida que começou 1 min depois é do mês novo', (await mesDe(depois)) !== String(M.mes).slice(0, 10), await mesDe(depois));
  const kT = P[1], iT = D[kT].findIndex(d => d.tipo === 'vit') >= 0 ? D[kT].findIndex(d => d.tipo === 'vit') : 0;
  const antes = ((await q('select valor from pve.pm_prog where uid = $1 and mes = $2 and k = $3 and i = $4', [TER, M.mes, kT, iT]))[0] || { valor: 0 }).valor;
  const rU = await aplica(TER, ev([kT], 'v', { [kT]: { mk: 1, caiu: 0, dano: 100, deb: 1, cura: 50 } }), quaseFim);
  const dep = ((await q('select valor from pve.pm_prog where uid = $1 and mes = $2 and k = $3 and i = $4', [TER, M.mes, kT, iT]))[0] || { valor: 0 }).valor;
  ok('resultado processado com a partida do último minuto vai para o mês certo', String(rU.mes).slice(0, 10) === String(M.mes).slice(0, 10) && dep > antes, [rU, antes, dep]);

  // 5. virada forçada: desafios novos, progresso zerado, recompensas antigas mantidas
  const v = await um(DONO, 'select public.adm_pm_virada(false)');
  const N = await um(VET, 'select public.pve_mes()');
  ok('virada forçada: mês seguinte', v.ok && N.mes !== M.mes && N.chave !== M.chave, [v, N.mes]);
  ok('virada: nenhum personagem do mês anterior', N.pers.every(p => !P.includes(p.k)), [N.pers.map(p => p.k), P]);
  ok('virada: progresso zerado (0 de 15) e mês não completo', N.feitos === 0 && !N.completo && N.pers.every(p => p.des.every(d => d.valor === 0)), N);
  ok('virada: título e moldura do mês anterior continuam na conta',
     (await q("select count(*)::int n from conq.cosm where uid = $1 and item in ($2, $3)", [VET, 'pve:pm:' + M.chave, 'pve:pmo:' + M.chave]))[0].n === 2, null);
  const tard = await aplica(VET, ev([P[0]], 'v', { [P[0]]: { mk: 1, caiu: 0, dano: 999, deb: 9, cura: 999 } }), new Date(Date.now() - 60000).toISOString());
  ok('partida começada antes da virada forçada ainda conta no mês antigo', String(tard.mes).slice(0, 10) === String(M.mes).slice(0, 10), tard);
  const nov = await aplica(VET, ev([N.pers[0].k], 'v', { [N.pers[0].k]: { mk: 0, caiu: 0, dano: 0, deb: 0, cura: 0 } }));
  ok('partida depois da virada conta no mês novo', String(nov.mes).slice(0, 10) === String(N.mes).slice(0, 10), nov);
  ok('quem perdeu o mês não consegue mais o título antigo (dar só pelo painel)', (await q("select count(*)::int n from conq.cosm where uid = $1 and item like 'pve:pm%'", [TER]))[0].n === 0, null);

  // 6. mês configurado pelo painel: igual para todas as contas e validado
  const prox = new Date(Date.UTC(new Date(N.mes).getUTCFullYear(), new Date(N.mes).getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
  const ruim = await um(DONO, 'select public.adm_pm_salva($1, $2::jsonb)', [prox, JSON.stringify([{ k: 'mv', des: [{ m: 'vit5' }, { m: 'intacto3' }, { m: 'cura300' }] }])]);
  ok('painel recusa desafio incompatível com a classe (Cure HP no Mini Vegeta)', /nao serve/.test(ruim.erro || ''), ruim);
  const rep = await um(DONO, 'select public.adm_pm_salva($1, $2::jsonb)', [prox, JSON.stringify([{ k: 'sak', des: [{ m: 'vit5' }, { m: 'vit5' }, { m: 'cura300' }] }])]);
  ok('painel recusa o mesmo modelo duas vezes', /repetido/.test(rep.erro || ''), rep);
  const LP = [{ k: 'sak', des: [{ m: 'vit5' }, { m: 'intacto3' }, { m: 'cura300', n: 250 }] }, { k: 'mv', des: [{ m: 'vit5' }, { m: 'dano600' }, { m: 'multi1' }] }, { k: 'ar', des: [{ m: 'vit8' }, { m: 'deb20' }, { m: 'intacto3' }] }];
  const sv = await um(DONO, 'select public.adm_pm_salva($1, $2::jsonb)', [prox, JSON.stringify(LP)]);
  ok('painel define o mês seguinte (3 personagens, meta própria)', sv.ok, sv);
  const tt = await um(DONO, "select public.adm_pm_titulo($1, 'Rei de Fevereiro', null)", [prox]);
  ok('painel define o nome do título de um mês futuro', tt.ok, tt);
  const nao = await um(VET, 'select public.adm_pm_salva($1, $2::jsonb)', [prox, JSON.stringify(LP)]);
  ok('não-admin não define mês', /so admin/.test(nao.erro || ''), nao);
  await um(DONO, 'select public.adm_pm_virada(false)');
  const A1 = await um(VET, 'select public.pve_mes()'), A2 = await um(TER, 'select public.pve_mes()');
  ok('mês do painel igual para todas as contas', JSON.stringify(A1.pers) === JSON.stringify(A2.pers) && A1.pers.map(p => p.k).join() === 'sak,mv,ar', [A1.pers.map(p => p.k), A2.pers.map(p => p.k)]);
  ok('meta definida no painel vale (Cure 250 de HP com Sakura Haruno)', A1.pers[0].des[2].n === 250 && /250/.test(A1.pers[0].des[2].txt), A1.pers[0].des[2]);
  ok('total do mês do painel: 9 desafios', A1.total === 9 && A1.titulo.nome === 'Rei de Fevereiro', [A1.total, A1.titulo]);
  // mudar o mês atual pelo painel: progresso do desafio que mudou volta a zero, o que ficou igual continua
  await aplica(VET, ev(['sak'], 'v', { sak: { mk: 0, caiu: 0, dano: 0, deb: 0, cura: 100 } }));
  const LP2 = [{ k: 'sak', des: [{ m: 'vit5' }, { m: 'vit8' }, { m: 'cura300', n: 250 }] }, LP[1], LP[2]];
  await um(DONO, 'select public.adm_pm_salva($1, $2::jsonb)', [A1.mes, JSON.stringify(LP2)]);
  const A3 = await um(VET, 'select public.pve_mes()');
  ok('mudar o mês atual: o que ficou igual mantém o progresso, o que mudou zera', A3.pers[0].des[0].valor === 1 && A3.pers[0].des[1].valor === 0 && A3.pers[0].des[2].valor === 100, A3.pers[0].des);

  // 7. sorteio automático ao longo de 12 meses (desfeito no fim): sem repetir o mês anterior e passando por todos antes de repetir
  const c = await pool.connect();
  try {
    await c.query('begin');
    const base = new Date(prox); const meses = [];
    for (let i = 1; i <= 12; i++) { const m = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + i, 1)).toISOString().slice(0, 10);
      meses.push((await c.query('select (pve.pm_garante($1::date)).*', [m])).rows[0]); }
    let rep2 = 0, vistos = new Set(), primeiraRep = null, todos = (await c.query('select count(*)::int n from pve.pm_aptos()')).rows[0].n, incomp = [];
    const ja = new Set((await c.query('select unnest(pers) k from pve.pm_mes where mes < $1', [meses[0].mes])).rows.map(x => x.k));
    meses.forEach((x, i) => { const ant = i ? meses[i - 1].pers : ['sak', 'mv', 'ar'];
      if (x.pers.some(k => ant.includes(k))) rep2++;
      x.pers.forEach(k => { x.des[k].forEach(d => { if (!serve(d.m, k)) incomp.push(k + ':' + d.m) }) }); });
    ok('12 meses sorteados: nenhum repete personagem do mês anterior', rep2 === 0, meses.map(x => x.pers));
    ok('12 meses sorteados: nenhum desafio incompatível com a classe', !incomp.length, incomp);
    // passa por todo o elenco: conta apresentações acumuladas; ninguém aparece 2 vezes antes de todos aparecerem 1
    const cont = {}; (await c.query('select pers from pve.pm_mes where mes < $1 order by mes', [meses[0].mes])).rows.forEach(x => x.pers.forEach(k => cont[k] = (cont[k] || 0) + 1));
    let violou = null;
    meses.forEach((x, i) => { x.pers.forEach(k => { const min = Math.min(...Object.keys(PAP).map(z => cont[z] || 0)); if ((cont[k] || 0) > min + 0 && Object.keys(PAP).some(z => (cont[z] || 0) === min && !(i ? meses[i - 1].pers : []).includes(z) && !x.pers.includes(z))) violou = violou || [i, k, cont[k], min]; });
      x.pers.forEach(k => cont[k] = (cont[k] || 0) + 1); });
    ok('12 meses sorteados: quem apareceu menos vem primeiro (todo o elenco antes de repetir)', !violou, violou);
    ok('12 meses sorteados: 5 personagens por mês', meses.every(x => x.pers.length === 5), meses.map(x => x.pers.length));
  } finally { await c.query('rollback'); c.release(); }

  // 8. progresso forjado pela API: recusado
  const t = (await como(VET, 'select * from pve.pm_prog')).erro;
  ok('API: ler as tabelas do esquema pve é recusado', /permission denied/.test(t || ''), t);
  const f1 = (await como(VET, "insert into pve.pm_prog(uid, mes, k, i, m, valor) values ($1, date_trunc('month', now())::date, 'sak', 0, 'vit5', 99)", [VET])).erro;
  ok('API: gravar progresso direto é recusado', /permission denied/.test(f1 || ''), f1);
  const f2 = (await como(VET, "select pve.pers_aplica($1, '{\"tm\":[\"sak\"],\"res\":\"v\",\"pc\":{\"sak\":{\"cura\":5000}}}'::jsonb)", [VET])).erro;
  ok('API: chamar a contagem do mês direto é recusado', /permission denied/.test(f2 || ''), f2);
  const f3 = (await como(VET, "select public.pve_resultado($1, 'l:x', true, 'v', '{}'::jsonb, '{}'::jsonb, null)", [VET])).erro;
  ok('API: resultado de luta dos Desafios só pela Edge Function', /permission denied/.test(f3 || ''), f3);
  const f4 = (await como(VET, "select public.conq_partida($1, 'x', '{}'::jsonb, '{}'::jsonb)", [VET])).erro;
  ok('API: partida contra bot só pela Edge Function', /permission denied/.test(f4 || ''), f4);
  const f5 = await um(VET, 'select public.adm_pm_concede($1, $2, true)', [VET, M.mes]);
  ok('API: dar título do mês a si mesmo (não-admin) é recusado', /so admin/.test(f5.erro || ''), f5);
  const f6 = await um(VET, 'select public.adm_pm_virada(false)');
  ok('API: forçar virada (não-admin) é recusado', /so admin/.test(f6.erro || ''), f6);
  const f7 = (await como(null, 'select public.pve_mes()', [], 'anon')).erro;
  ok('API: sem login não lê o mês', /permission denied|sem sessao/.test(f7 || ''), f7);

  // 9. painel: dar e tirar o título e a moldura de um mês numa conta
  const g1 = await um(DONO, 'select public.adm_pm_concede($1, $2, true)', [TER, M.mes]);
  ok('painel: dar título e moldura do mês a uma conta', g1.ok && (await q("select count(*)::int n from conq.cosm where uid = $1 and item in ($2,$3)", [TER, 'pve:pm:' + M.chave, 'pve:pmo:' + M.chave]))[0].n === 2, g1);
  const g2 = await um(DONO, 'select public.adm_pm_concede($1, $2, false)', [TER, M.mes]);
  ok('painel: tirar título e moldura do mês da conta', g2.ok && (await q("select count(*)::int n from conq.cosm where uid = $1 and item like 'pve:pm%'", [TER]))[0].n === 0 && !(await q('select 1 from pve.pm_fim where uid = $1', [TER])).length, g2);
  const vw = await um(DONO, 'select public.adm_pm_ver($1)', [M.mes]);
  ok('painel: ver um mês passado (personagens, completaram, modelos, elenco)', vw.definido && vw.completaram === 1 && vw.modelos.length >= 7 && vw.elenco.length === 29, [vw.definido, vw.completaram]);
  const mo = await um(DONO, 'select public.adm_pm_modelos($1::jsonb)', [JSON.stringify([{ id: 'dano800', nome: 'Cause {n} de dano com {p}', tipo: 'dano', n: 800, classes: ['Assassino'], sem: [], peso: 2, ativo: true, ord: 8 }])]);
  ok('painel: novo modelo no pool', mo.ok && (await q("select n from pve.pm_modelo where id = 'dano800'"))[0].n === 800, mo);
  const mq = await um(DONO, "select public.adm_pve_cfg('pve_pm_qtd', '4')");
  const sx = await um(DONO, 'select public.adm_pm_sorteia($1)', [new Date(Date.UTC(new Date(prox).getUTCFullYear(), new Date(prox).getUTCMonth() + 2, 1)).toISOString().slice(0, 10)]);
  ok('painel: quantidade de personagens por mês (4) vale no próximo sorteio', mq.ok && sx.ok && sx.pers.length === 4, [mq, sx]);
  const vd = await um(DONO, 'select public.adm_pm_virada(true)');
  ok('painel: voltar ao calendário', vd.ok && String(vd.mes).slice(0, 10) === String(M.mes).slice(0, 10), vd);

  // 10. Desafios: a luta conta no mês em que começou (pve_resultado) e o PvP/bot Extremo pelo gancho das conquistas
  const gch = await q("select conq.ganchos($1, $2::jsonb, $3::jsonb)", [TER, JSON.stringify(ev([M.pers[0].k], 'v', { [M.pers[0].k]: { mk: 0, caiu: 0, dano: 1, deb: 0, cura: 0 } })), JSON.stringify({ tipo: 'pvp', pvp: true, inicio: quaseFim })]);
  ok('gancho das conquistas (PvP real / bot Extremo) conta no mês em que a partida começou', (await q('select count(*)::int n from pve.pm_prog where uid = $1 and mes = $2 and valor > 0', [TER, M.mes]))[0].n > 0, null);
  const soma = async () => (await q('select coalesce(sum(valor),0)::int n from pve.pm_prog where uid = $1', [TER]))[0].n;
  const s0 = await soma();
  await q("select conq.ganchos($1, $2::jsonb, $3::jsonb)", [TER, JSON.stringify(ev([M.pers[0].k], 'v', { [M.pers[0].k]: { mk: 0, caiu: 0, dano: 50, deb: 0, cura: 0 } })), JSON.stringify({ tipo: 'bot', pve: true, inicio: quaseFim })]);
  ok('luta dos Desafios não conta de novo pelo gancho das conquistas (só pve_resultado)', (await soma()) === s0, [s0]);

  // 11. partida contra bot no Extremo (conq_partida, só a Edge Function chama): conta no mês em que começou; no nível fácil não conta
  const k9 = (await q("select pers from pve.pm_mes where mes = pve.pm_mes_de(now())"))[0].pers[0];
  const evB = JSON.stringify({ v: 1, lados: [{ tm: [k9], res: 'v', elim: 0, pc: { [k9]: { mk: 0, caiu: 0, dano: 77, deb: 0, cura: 0 } } }, { tm: [], res: 'd' }] });
  const vale = async () => (await q("select coalesce(sum(valor),0)::int n from pve.pm_prog where uid=$1 and mes=pve.pm_mes_de(now()) and k=$2", [TER, k9]))[0].n;
  const v0 = await vale();
  await q("insert into public.partidas(uid, id, tipo, inicio) values ($1,'bot-pm-1','bot', now() - interval '5 minutes'),($1,'bot-pm-2','bot', now() - interval '5 minutes')", [TER]);
  await q("insert into public.partida_conf(partida, uid, ok, res) values ('bot-pm-1',$1,true,'v'),('bot-pm-2',$1,true,'v')", [TER]);
  const c4 = await um(TER, "select public.conq_partida($1, 'bot-pm-1', $2::jsonb, '{\"blv\":4}'::jsonb)", [TER, evB], 'service_role');
  const v1 = await vale();
  const c2 = await um(TER, "select public.conq_partida($1, 'bot-pm-2', $2::jsonb, '{\"blv\":2}'::jsonb)", [TER, evB], 'service_role');
  const v2 = await vale();
  ok('bot no Extremo conta nos desafios do mês (pela Edge Function)', c4 && c4.contou === true && v1 > v0, [c4, v0, v1]);
  ok('bot em nível mais fácil não conta', c2 && c2.contou === false && v2 === v1, [c2, v1, v2]);
  const f8 = (await como(TER, "select public.conq_partida($1, 'bot-pm-3', $2::jsonb, '{\"blv\":4}'::jsonb)", [TER, evB])).erro;
  ok('API: o jogador não chama conq_partida (forjar partida contra bot)', /permission denied/.test(f8 || ''), f8);

  const falhas = R.filter(x => !x[0]);
  console.log('\n' + (R.length - falhas.length) + '/' + R.length + ' passaram');
  await pool.end();
})().catch(e => { console.error('ERRO', e); process.exit(1); });
