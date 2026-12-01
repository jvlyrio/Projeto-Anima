// Bateria pela API (Partes 1, 3, 4 e a rotina de limpeza da 5). Grava um JSON por teste em resultado_api.jsonl
const { Pool } = require("pg");
const fs = require("fs");
const B = "http://localhost:54321";
const db = new Pool({ host: "127.0.0.1", user: "postgres", password: "local", database: "anima" });
const OUT = process.argv[2] || "resultado_api.jsonl"; fs.writeFileSync(OUT, "");
let ANON, falhas = 0;
const SO = process.argv[3] ? new Set(process.argv[3].split(",")) : null;   // rodar só alguns ids
function reg(id, parte, teste, ok, aconteceu) {
  fs.appendFileSync(OUT, JSON.stringify({ id, parte, teste, ok: !!ok, aconteceu }) + "\n");
  if (!ok) falhas++; console.log((ok ? "OK    " : "FALHOU") + " " + id + " " + teste + (ok ? "" : "  -> " + aconteceu));
}
const q = async (s, v) => (await db.query(s, v)).rows;
async function google(email, ip) {
  const r = await fetch(B + "/auth/v1/authorize?provider=google&login_hint=" + encodeURIComponent(email) + "&redirect_to=" + encodeURIComponent("http://jogo/"), { redirect: "manual" });
  const h = new URLSearchParams((r.headers.get("location") || "").split("#")[1] || "");
  return { tok: h.get("access_token"), rt: h.get("refresh_token"), erro: h.get("error_code"), ip: ip || "10.0.0.1", email };
}
async function senha(email, pw, ip) {
  const r = await fetch(B + "/auth/v1/token?grant_type=password", { method: "POST", body: JSON.stringify({ email, password: pw }) });
  const j = await r.json(); return { tok: j.access_token, rt: j.refresh_token, erro: j.error_code, st: r.status, ip: ip || "10.0.0.2", email };
}
async function api(S, metodo, caminho, corpo, extra) {
  const r = await fetch(B + "/rest/v1" + caminho, { method: metodo, headers: { apikey: ANON, Authorization: "Bearer " + ((S && S.tok) || ANON), "Content-Type": "application/json", "x-teste-ip": (S && S.ip) || "10.9.9.9", ...(extra || {}) }, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = t; }
  return { st: r.status, j };
}
const rpc = (S, fn, args) => api(S, "POST", "/rpc/" + fn, args || {});
const estado = async (S) => (await rpc(S, "convite_minha")).j?.estado;
const curto = (o) => JSON.stringify(o).slice(0, 160);
const uidDe = async (email) => (await q("select id from auth.users where email = $1", [email]))[0]?.id;

async function contaAntiga(email, opt) {
  // conta criada ANTES do sistema de chaves: entra no banco sem o gatilho (como as 14 de hoje)
  opt = opt || {};
  const c = await db.connect();
  try {
    await c.query("set session_replication_role = replica");
    const prov = opt.senha ? "email" : "google";
    const u = (await c.query(`insert into auth.users(id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data)
      values (gen_random_uuid(),'authenticated','authenticated',$1, case when $2::text is null then null else extensions.crypt($2::text, extensions.gen_salt('bf')) end, now(), jsonb_build_object('provider',$3::text,'providers',jsonb_build_array($3::text))) returning id`, [email, opt.senha || null, prov])).rows[0];
    if (!opt.senha) await c.query("insert into auth.identities(user_id, provider, provider_id, email) values ($1,'google',$2,$2)", [u.id, email]);
    await c.query("set session_replication_role = origin");
    await c.query("insert into public.profiles(uid, nick, data) values ($1, $2, $3)", [u.id, email.split("@")[0].slice(0, 12), JSON.stringify({ za_nick: email.split("@")[0].slice(0, 12), za_ecos: "[\"eco_teste\"]" })]);
    await c.query("insert into public.termos_aceite(uid, versao) values ($1, '2026-11-27')", [u.id]);
    if (opt.admin) await c.query("insert into public.admins(uid) values ($1)", [u.id]);
    return u.id;
  } finally { c.release(); }
}
const comoAuth = async (uid, sql, v) => {   // SQL direto com o papel do jogador (como o tempo real faz), sem a trava da API
  const c = await db.connect();
  try { await c.query("begin; set local role authenticated"); await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: uid, role: "authenticated" })]);
    return { ok: true, rows: (await c.query(sql, v)).rows }; } catch (e) { return { ok: false, erro: e.message }; } finally { await c.query("rollback"); c.release(); }
};
const roda = (id) => !SO || SO.has(id);

(async () => {
  ANON = (await (await fetch(B + "/__ctl/chaves")).json()).anon;
  const uidAdm = await contaAntiga("t.dono@teste.local", { admin: true });
  const uidVelho = await contaAntiga("t.veterano@teste.local");
  const uidVelhoMail = await contaAntiga("t.veterano.mail@teste.local", { senha: "SenhaAntiga123" });
  const ADM = await google("t.dono@teste.local", "10.0.0.50"), VEL = await google("t.veterano@teste.local", "10.0.0.51");
  const lote = (await rpc(ADM, "convite_admin_gerar", { p_qtd: 15, p_dias: 30, p_obs: "bateria" })).j.codigos;
  const K = (i) => lote[i];
  await q("update convite.chaves set expira_em = now() - interval '1 day' where codigo = $1", [K(14)]);   // expirada
  await rpc(ADM, "convite_admin_revogar", { p_codigo: K(13) });                                              // revogada sem uso

  // ===================== PARTE 1 =====================
  if (roda("1.1")) {
    const antes = (await q("select count(*)::int n from auth.users"))[0].n;
    const r = await fetch(B + "/auth/v1/signup", { method: "POST", body: JSON.stringify({ email: "t.mail.sem@teste.local", password: "SenhaBoa123!" }) });
    const depois = (await q("select count(*)::int n from auth.users"))[0].n;
    reg("1.1", 1, "Criar conta por e-mail sem chave (API direta)", r.status === 500 && antes === depois, `HTTP ${r.status} "Database error saving new user"; contas antes ${antes}, depois ${depois}`);
  }
  if (roda("1.2")) {
    const N = await google("t.novo.erros@teste.local", "10.0.1.1");
    const usada = K(0); const U0 = await google("t.dono.da.chave0@teste.local", "10.0.1.2"); await rpc(U0, "convite_usar", { p_codigo: usada });
    const casos = [["inventada", "ANIMA-ZZZZ-ZZZZ", "invalida"], ["expirada", K(14), "expirada"], ["já usada", usada, "usada"], ["revogada", K(13), "revogada"]];
    const vistos = []; let tudo = true;
    for (const [nome, cod, esperado] of casos) {
      const a = (await rpc(N, "convite_usar", { p_codigo: cod })).j;
      const b = (await rpc(null, "convite_checar", { p_codigo: cod })).j;
      const m = await fetch(B + "/auth/v1/signup", { method: "POST", body: JSON.stringify({ email: "t.mail." + esperado + "@teste.local", password: "SenhaBoa123!", data: { convite: cod } }) });
      const ok = a.ok === false && a.motivo === esperado && b.ok === false && b.motivo === esperado && m.status === 500;
      tudo = tudo && ok; vistos.push(`${nome}: "${a.motivo}"`);
    }
    const est = await estado(N);
    reg("1.2", 1, "Conta com chave inventada, expirada, já usada e revogada", tudo && est === "pendente", vistos.join("; ") + `; a conta continuou "${est}"; cadastro por e-mail com cada chave: recusado`);
  }
  if (roda("1.3")) {
    const a = await api(VEL, "GET", "/chaves?select=*"), b = await api(null, "GET", "/chaves?select=*");
    const c1 = await comoAuth(uidVelho, "select * from convite.chaves"), c2 = await comoAuth(uidVelho, "select * from convite.contas"), c3 = await comoAuth(uidVelho, "select convite.estado(auth.uid())");
    const l = await rpc(VEL, "convite_admin_lista", { p_filtro: "todas", p_busca: "" });
    const ok = a.st === 404 && b.st === 404 && !c1.ok && !c2.ok && !c3.ok && l.st === 403;
    reg("1.3", 1, "Usuário comum lendo/listando a tabela de chaves", ok, `API: tabela não existe (HTTP ${a.st}; sem login ${b.st}); SQL com o papel do jogador: "${(c1.erro || "").slice(0, 45)}"; função de lista: HTTP ${l.st} ${l.j && l.j.message}`);
  }
  let PEND, uidPend;
  if (roda("1.4")) {
    PEND = await google("t.pendente@teste.local", "10.0.2.1"); uidPend = await uidDe("t.pendente@teste.local");
    const tent = [
      ["ler documentos do jogo", await api(PEND, "GET", "/docs?select=path")],
      ["ler perfil", await api(PEND, "GET", "/profiles?select=*")],
      ["gravar perfil", await api(PEND, "POST", "/profiles", { uid: uidPend, nick: "x", data: {} }, { Prefer: "resolution=merge-duplicates" })],
      ["gravar documento (doc_set)", await rpc(PEND, "doc_set", { p: "pres/" + uidPend, d: { s: "menu" } })],
      ["criar sala PvP", await rpc(PEND, "doc_set", { p: "rooms/PEND1", d: { host: uidPend, p0: uidPend } })],
      ["atualizar sala PvP (doc_update)", await rpc(PEND, "doc_update", { p: "rooms/PEND1", patch: { hb0: 1 } })],
      ["entrar na fila ranqueada", await rpc(PEND, "fila_entrar", { p_nick: "x" })],
      ["entrar na fila casual", await rpc(PEND, "fila_casual_entrar", { p_nick: "x" })],
      ["iniciar partida", await rpc(PEND, "partida_iniciar", { p_id: "l:teste1", p_tipo: "bot" })],
      ["ler progresso (prog_meu)", await rpc(PEND, "prog_meu")],
      ["ler ranqueada", await api(PEND, "GET", "/ranked?select=*")],
      ["aceitar termos", await rpc(PEND, "termos_aceitar", { p_versao: "2026-11-27" })],
      ["marcar sessão", await rpc(PEND, "sessao_marca", { p_disp: "aparelho-xyz", p_assume: true })],
    ];
    const rt = await comoAuth(uidPend, "select count(*)::int n from public.docs");
    const rp = await comoAuth(uidPend, "insert into public.profiles(uid, nick) values (auth.uid(), 'x') returning uid");
    const negados = tent.filter(([, r]) => r.st === 403 && r.j && r.j.message === "conta_pendente");
    const ok = negados.length === tent.length && rt.ok && rt.rows[0].n === 0 && !rp.ok;
    reg("1.4", 1, "Conta pendente lendo/gravando jogo, perfil, PvP e fila", ok, `${negados.length}/${tent.length} pedidos recusados com "conta_pendente" (${tent.map((t) => t[0]).join(", ")}); pelo tempo real (só as políticas): vê ${rt.rows && rt.rows[0].n} documentos e não grava perfil`);
  }
  if (roda("1.5")) {
    const fs_ = [["gerar", "convite_admin_gerar", { p_qtd: 1 }], ["revogar", "convite_admin_revogar", { p_codigo: K(1) }], ["desrevogar", "convite_admin_desrevogar", { p_codigo: K(13) }],
      ["liberar", "convite_admin_liberar", { p_uid: uidPend || uidVelho }], ["listar", "convite_admin_lista", { p_filtro: "todas", p_busca: "" }], ["pendentes", "convite_admin_pendentes", {}], ["contadores", "convite_admin_resumo", {}]];
    const rs = []; for (const [n, f, a] of fs_) rs.push([n, await rpc(VEL, f, a)]);
    const nada = (await q("select status from convite.chaves where codigo = $1", [K(1)]))[0].status === "disponivel" && (await q("select status from convite.chaves where codigo = $1", [K(13)]))[0].status === "revogada";
    const ok = rs.every(([, r]) => r.st === 403 && r.j.message === "sem_permissao") && nada;
    reg("1.5", 1, "Usuário comum chamando funções de admin", ok, rs.map(([n, r]) => `${n}: HTTP ${r.st}`).join(", ") + (nada ? "; nenhuma chave mudou" : "; ALGO MUDOU"));
  }
  if (roda("1.6")) {
    const lote2 = (await rpc(ADM, "convite_admin_gerar", { p_qtd: 20, p_obs: "corrida" })).j.codigos; let bons = 0, gastas = 0;
    for (let i = 0; i < 20; i++) {
      const S = []; for (let j = 0; j < 5; j++) S.push(await google(`t.corrida${i}_${j}@teste.local`, `10.1.${i}.${j}`));
      const rs = await Promise.all(S.map((s) => rpc(s, "convite_usar", { p_codigo: lote2[i] })));
      if (rs.filter((x) => x.j.ok).length === 1) bons++;
      gastas += (await q("select count(*)::int n from convite.contas where chave_id = (select id from convite.chaves where codigo = $1)", [lote2[i]]))[0].n;
    }
    reg("1.6", 1, "Duas (ou mais) contas resgatando a mesma chave ao mesmo tempo", bons === 20 && gastas === 20, `20 disputas de 5 contas ao mesmo tempo pela mesma chave: ${bons} tiveram exatamente 1 vencedor; ${gastas} contas ligadas às 20 chaves`);
  }
  if (roda("1.7")) {
    const T = await google("t.chute@teste.local", "10.0.5.1"), res = [];
    for (let i = 0; i < 5; i++) res.push((await rpc(T, "convite_usar", { p_codigo: "ANIMA-AAAA-AAA" + "BCDEF"[i] })).j.motivo);
    const r6 = (await rpc(T, "convite_usar", { p_codigo: K(2) })).j;
    const ate = r6.ate ? Math.round((new Date(r6.ate) - Date.now()) / 36e5 * 10) / 10 : null;
    const naoGastou = (await q("select status from convite.chaves where codigo = $1", [K(2)]))[0].status === "disponivel";
    const T2 = await google("t.chute.mesmoip@teste.local", "10.0.5.1"); const r7 = (await rpc(T2, "convite_usar", { p_codigo: K(2) })).j;
    const outroIp = (await api({ ip: "10.0.5.99" }, "POST", "/rpc/convite_checar", { p_codigo: K(2) })).j;
    const anon = []; for (let i = 0; i < 6; i++) anon.push((await api({ ip: "10.0.6.6" }, "POST", "/rpc/convite_checar", { p_codigo: i < 5 ? "ANIMA-CCCC-CCC" + "DEFGH"[i] : K(2) })).j.motivo);
    const ok = res.every((m) => m === "invalida") && r6.motivo === "bloqueado" && ate >= 23.9 && ate <= 24 && naoGastou && r7.motivo === "bloqueado" && outroIp.ok === true && anon.slice(0, 5).every((m) => m === "invalida") && anon[5] === "bloqueado";
    reg("1.7", 1, "6 tentativas erradas seguidas: bloqueio na 6ª", ok, `tentativas 1–5: "${res.join('","')}"; 6ª (com chave BOA): "${r6.motivo}" por ${ate} h, chave não gasta; outra conta no mesmo IP: "${r7.motivo}"; outro IP: liberado; tela de entrada sem login (por IP): 6ª = "${anon[5]}"`);
  }
  if (roda("1.8")) {
    await contaAntiga("t.ja.existe@teste.local", { senha: "Qualquer123" });
    const fraca = await fetch(B + "/auth/v1/signup", { method: "POST", body: JSON.stringify({ email: "t.fraca@teste.local", password: "123", data: { convite: K(3) } }) });
    const rep = await fetch(B + "/auth/v1/signup", { method: "POST", body: JSON.stringify({ email: "t.ja.existe@teste.local", password: "SenhaBoa123!", data: { convite: K(3) } }) });
    // login Google que falha no servidor de login (a conta não nasce): a chave conferida na entrada continua livre
    const ok1 = (await rpc(null, "convite_checar", { p_codigo: K(3) })).j.ok;
    const g = await fetch(B + "/auth/v1/authorize?provider=google&login_hint=t.falha@teste.local&forcar_erro=1&redirect_to=http://jogo/", { redirect: "manual" });
    const st = (await q("select status from convite.chaves where codigo = $1", [K(3)]))[0].status;
    const ok = fraca.status === 422 && rep.status === 422 && ok1 === true && /error=/.test(g.headers.get("location") || "") && st === "disponivel";
    reg("1.8", 1, "Cadastro que falha por outro motivo não gasta a chave", ok, `senha fraca: HTTP ${fraca.status}; e-mail repetido: HTTP ${rep.status}; login Google que falhou: voltou com erro; a chave seguiu "${st}"`);
  }

  // ===================== PARTE 2 (o que é de servidor) =====================
  if (roda("2.4")) {
    const P1 = await google("t.pendente.volta@teste.local", "10.0.7.1"); const e1 = await estado(P1);
    await fetch(B + "/auth/v1/logout", { method: "POST", headers: { Authorization: "Bearer " + P1.tok } });
    const P2 = await google("t.pendente.volta@teste.local", "10.0.7.1"); const e2 = await estado(P2);
    const n = (await q("select count(*)::int n from auth.users where email = 't.pendente.volta@teste.local'"))[0].n;
    reg("2.4a", 2, "Conta Google pendente sai e entra de novo (servidor)", e1 === "pendente" && e2 === "pendente" && n === 1, `antes: "${e1}"; depois de sair e entrar: "${e2}"; continua 1 conta só`);
  }
  if (roda("2.5")) {
    const M = await senha("t.veterano.mail@teste.local", "SenhaAntiga123", "10.0.8.1");
    const e = await estado(M); const p = await api(M, "GET", "/profiles?select=nick&uid=eq." + uidVelhoMail);
    const G_ = await google("t.veterano@teste.local", "10.0.8.2"); const e2 = await estado(G_); const p2 = await api(G_, "GET", "/profiles?select=nick&uid=eq." + uidVelho);
    reg("2.5a", 2, "Conta antiga (e-mail e Google) entra direto, sem chave (servidor)", !!M.tok && e === "antiga" && p.st === 200 && p.j.length === 1 && e2 === "antiga" && p2.st === 200,
      `e-mail+senha: entrou, estado "${e}", leu o perfil (HTTP ${p.st}); Google: estado "${e2}", leu o perfil (HTTP ${p2.st})`);
  }
  if (roda("2.6")) {
    const r = (await rpc(null, "convite_checar", { p_codigo: K(0) })).j;
    const chaves = Object.keys(r).sort().join(",");
    reg("2.6a", 2, "Resposta do servidor não revela mais que o motivo", chaves === "ate,motivo,ok" && !/@|bateria|usada_/.test(JSON.stringify(r)), `a resposta tem só os campos {${chaves}}: ${curto(r)}`);
  }

  // ===================== PARTE 3 (servidor) =====================
  let LIB, uidLib;
  if (roda("3.1") || roda("3.3")) {
    LIB = await google("t.revogada@teste.local", "10.0.9.1"); await rpc(LIB, "convite_usar", { p_codigo: K(4) }); uidLib = await uidDe("t.revogada@teste.local");
    // progresso, Ecos e nível como o jogo grava
    await rpc(LIB, "termos_aceitar", { p_versao: "2026-11-27" });
    await q("insert into public.progresso(uid, xp, mx) values ($1, 4321, '{\"mik\":{\"pt\":900,\"j\":5,\"v\":3,\"d\":2,\"mvp\":1,\"svp\":0,\"d10\":0,\"m10\":0}}') on conflict (uid) do update set xp = excluded.xp, mx = excluded.mx", [uidLib]);
    await api(LIB, "POST", "/profiles", { uid: uidLib, nick: "Revogavel", data: { za_nick: "Revogavel", za_ecos: "[\"uq_mik_1\",\"of1\",\"ut1\"]", za_eqp: "{\"mik\":[\"uq_mik_1\"]}" } }, { Prefer: "resolution=merge-duplicates" });
    await q("insert into public.kits_conta(uid, kit) values ($1, 'streamer') on conflict do nothing", [uidLib]);
  }
  const foto = async (u) => JSON.stringify({ p: (await q("select nick, data from public.profiles where uid=$1", [u]))[0], g: (await q("select xp, mx from public.progresso where uid=$1", [u]))[0], k: (await q("select kit from public.kits_conta where uid=$1", [u])) });
  let antes3;
  if (roda("3.1")) {
    antes3 = await foto(uidLib);
    const sess0 = (await q("select count(*)::int n from auth.sessions where user_id=$1", [uidLib]))[0].n;
    const r = (await rpc(ADM, "convite_admin_revogar", { p_codigo: K(4) })).j;
    const sess1 = (await q("select count(*)::int n from auth.sessions where user_id=$1", [uidLib]))[0].n;
    const a = await api(LIB, "GET", "/docs?select=path"); const u = await fetch(B + "/auth/v1/user", { headers: { Authorization: "Bearer " + LIB.tok } });
    const t = await fetch(B + "/auth/v1/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: LIB.rt }) });
    const de = await google("t.revogada@teste.local", "10.0.9.1");
    const ok = r.derrubou && sess0 > 0 && sess1 === 0 && a.st === 403 && a.j.message === "conta_bloqueada" && u.status === 403 && t.status === 400 && de.erro === "user_banned";
    reg("3.1a", 3, "Revogar chave de conta logada (servidor)", ok, `sessões abertas ${sess0} → ${sess1}; pedido com o token antigo: "${a.j.message}"; renovar sessão: HTTP ${t.status}; entrar de novo com o Google: "${de.erro}"`);
  }
  if (roda("3.3")) {
    const r = (await rpc(ADM, "convite_admin_desrevogar", { p_codigo: K(4) })).j;
    const V = await google("t.revogada@teste.local", "10.0.9.1"); const e = await estado(V);
    const depois = await foto(uidLib); const pm = (await rpc(V, "prog_meu")).j;
    reg("3.3a", 3, "Desrevogar: progresso, Ecos e nível intactos (servidor)", r.voltou && !!V.tok && e === "liberada" && depois === antes3 && pm.xp === 4321,
      `entrou de novo, estado "${e}"; perfil (nick, Ecos equipados), progresso (EXP ${pm.xp}, nível ${pm.nv}, maestria da Mikasa) e kit exclusivo: ${depois === antes3 ? "idênticos" : "DIFERENTES"}`);
  }
  if (roda("3.4")) {
    const r = (await rpc(ADM, "convite_admin_revogar", { p_codigo: K(5) })).j;
    const N = await google("t.usa.revogada@teste.local", "10.0.10.1"); const u = (await rpc(N, "convite_usar", { p_codigo: K(5) })).j;
    const c = (await api({ ip: "10.0.10.2" }, "POST", "/rpc/convite_checar", { p_codigo: K(5) })).j;   // IP próprio (o 10.9.9.9 já tinha 5 erros de outros testes)
    reg("3.4", 3, "Revogar chave ainda não usada", r.ok && r.derrubou === false && u.motivo === "revogada" && c.motivo === "revogada" && (await estado(N)) === "pendente", `revogada sem derrubar ninguém; usar depois: "${u.motivo}"; conferir na entrada: "${c.motivo}"`);
  }
  if (roda("3.5")) {
    const todas = (await q("select codigo from convite.chaves where status <> 'revogada'")).map((x) => x.codigo);
    for (const c of todas) await rpc(ADM, "convite_admin_revogar", { p_codigo: c });
    const a = await google("t.veterano@teste.local", "10.0.11.1"), b = await senha("t.veterano.mail@teste.local", "SenhaAntiga123", "10.0.11.2");
    const ea = await estado(a), eb = await estado(b); const ra = await api(a, "GET", "/docs?select=path"), rb = await api(b, "GET", "/docs?select=path");
    const ban = (await q("select count(*)::int n from auth.users where id in ($1,$2,$3) and banned_until is not null", [uidVelho, uidVelhoMail, uidAdm]))[0].n;
    for (const c of todas) await rpc(ADM, "convite_admin_desrevogar", { p_codigo: c });
    reg("3.5", 3, "Revogar chaves não afeta contas antigas", ea === "antiga" && eb === "antiga" && ra.st === 200 && rb.st === 200 && ban === 0,
      `com ${todas.length} chaves revogadas de uma vez: conta antiga Google "${ea}" (HTTP ${ra.st}), conta antiga de e-mail "${eb}" (HTTP ${rb.st}); contas antigas banidas: ${ban}. Depois as chaves foram desrevogadas`);
  }

  // ===================== PARTE 4 (servidor) =====================
  if (roda("4.1")) {
    const r = (await rpc(ADM, "convite_admin_gerar", { p_qtd: 200, p_dias: 7, p_obs: "lote grande" })).j;
    const cs = r.codigos, fmt = cs.every((c) => /^ANIMA-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/.test(c));
    const unicos = new Set(cs).size === 200 && (await q("select count(*)::int n, count(distinct codigo)::int d from convite.chaves"))[0];
    const ex = Math.round((new Date(r.expira_em) - Date.now()) / 864e5);
    const ob = (await q("select count(*)::int n from convite.chaves where obs = 'lote grande'"))[0].n;
    reg("4.1a", 4, "Gerar lote: formato, unicidade, validade e observação (servidor)", fmt && unicos && unicos.n === unicos.d && ex === 7 && ob === 200,
      `200 chaves no formato ANIMA-XXXX-XXXX sem 0/O/1/I/L; todas diferentes (no banco ${unicos.n} chaves, ${unicos.d} códigos distintos); validade ${ex} dias; observação gravada em ${ob}`);
  }
  if (roda("4.2")) {
    const c = (await rpc(ADM, "convite_admin_resumo")).j;
    const b = (await q(`select count(*)::int t, count(*) filter (where status='disponivel' and (expira_em is null or expira_em > now()))::int d, count(*) filter (where status='usada')::int u,
      count(*) filter (where status='revogada')::int r, count(*) filter (where status='disponivel' and expira_em <= now())::int e, (select count(*)::int from convite.contas where estado='pendente') p from convite.chaves`))[0];
    const fil = {}; for (const f of ["todas", "disponiveis", "usadas", "revogadas", "expiradas"]) fil[f] = (await rpc(ADM, "convite_admin_lista", { p_filtro: f, p_busca: "" })).j.length;
    const busca = (await rpc(ADM, "convite_admin_lista", { p_filtro: "todas", p_busca: "t.revogada" })).j;
    const ok = c.total === b.t && c.disponiveis === b.d && c.usadas === b.u && c.revogadas === b.r && c.expiradas === b.e && c.pendentes === b.p &&
      fil.todas === b.t && fil.disponiveis === b.d && fil.usadas === b.u && fil.revogadas === b.r && fil.expiradas === b.e && busca.length === 1 && busca[0].codigo === K(4);
    reg("4.2a", 4, "Lista com busca, filtros e contadores (servidor)", ok, `contadores: ${curto(c)}; filtros: ${curto(fil)}; busca pelo e-mail achou ${busca.length} (${busca[0] && busca[0].codigo})`);
  }
  if (roda("4.4")) {
    const N = await google("t.liberar.manual@teste.local", "10.0.12.1");
    const l = (await rpc(ADM, "convite_admin_pendentes")).j; const p = l.find((x) => x.email === "t.liberar.manual@teste.local");
    const r = (await rpc(ADM, "convite_admin_liberar", { p_uid: p.uid })).j; const e = await estado(N); const d = await api(N, "GET", "/docs?select=path");
    const gastou = (await q("select count(*)::int n from convite.chaves where usada_email = 't.liberar.manual@teste.local'"))[0].n;
    reg("4.4a", 4, "Pendentes e liberação manual (servidor)", !!p && r.ok && e === "liberada" && d.st === 200 && gastou === 0, `apareceu na lista de pendentes (${l.length} na lista); liberada sem chave, estado "${e}", já lê o jogo (HTTP ${d.st}); chaves gastas: ${gastou}`);
  }

  // ===================== PARTE 5: rotina de limpeza =====================
  if (roda("5.2")) {
    await google("t.pendente.velha@teste.local", "10.0.13.1"); await google("t.pendente.nova@teste.local", "10.0.13.2");
    await q("update convite.contas set criada_em = now() - interval '8 days' where email = 't.pendente.velha@teste.local'");
    await q("update convite.contas set criada_em = now() - interval '6 days 23 hours' where email = 't.pendente.nova@teste.local'");
    const n = (await q("select convite.limpa_pendentes() n"))[0].n;
    const velha = (await q("select 1 from auth.users where email = 't.pendente.velha@teste.local'")).length, nova = (await q("select 1 from auth.users where email = 't.pendente.nova@teste.local'")).length;
    const de = await google("t.pendente.velha@teste.local", "10.0.13.1"); const e = await estado(de);
    const job = (await q("select schedule, command from cron.job where jobname = 'convite-limpa-pendentes'"))[0];
    reg("5.2", 5, "Rotina de limpeza de pendentes (7 dias)", n >= 1 && !velha && nova === 1 && e === "pendente" && job && job.schedule === "41 6 * * *",
      `pendente de 8 dias: apagada; pendente de 6 dias e 23 h: ficou; o mesmo e-mail entrou de novo como "${e}"; rotina agendada "${job && job.schedule}" (03h41 de Brasília)`);
  }
  console.log("\nfalhas: " + falhas); await db.end(); process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
