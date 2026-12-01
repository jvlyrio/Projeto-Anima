// Supabase de mentira para teste local: login Google simulado (GoTrue) + API (PostgREST)
// em cima do Postgres local "anima". Só para teste; não fala com a produção.
const http = require("http"), crypto = require("crypto"), { Pool } = require("pg");
const PORT = +(process.env.PORT || 54321), SEGREDO = "segredo-local-so-para-teste";
const pool = new Pool({ host: "127.0.0.1", user: "postgres", password: "local", database: process.env.DB || "anima", max: 20 });
let PROX_GOOGLE = { email: "teste@exemplo.com" };

const b64u = (b) => Buffer.from(b).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
function assina(claims) {
  const h = b64u(JSON.stringify({ alg: "HS256", typ: "JWT" })), p = b64u(JSON.stringify(claims));
  const s = b64u(crypto.createHmac("sha256", SEGREDO).update(h + "." + p).digest());
  return h + "." + p + "." + s;
}
function confere(tok) {
  try {
    const [h, p, s] = String(tok || "").split(".");
    const s2 = b64u(crypto.createHmac("sha256", SEGREDO).update(h + "." + p).digest());
    if (s !== s2) return null;
    const c = JSON.parse(Buffer.from(p.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString());
    if (c.exp && c.exp < Date.now() / 1000) return null;
    return c;
  } catch (e) { return null; }
}
const ANON = assina({ role: "anon", iss: "local" });
const SERVICE = assina({ role: "service_role", iss: "local" });

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS,HEAD");
  res.setHeader("Access-Control-Expose-Headers", "*");
}
function json(res, st, o) { cors(res); res.writeHead(st, { "Content-Type": "application/json" }); res.end(o === undefined ? "" : JSON.stringify(o)); }
function corpo(req) { return new Promise((r) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => { try { r(d ? JSON.parse(d) : {}); } catch (e) { r({}); } }); }); }

async function sessaoPara(c, u) {
  const sid = (await c.query("insert into auth.sessions(user_id) values ($1) returning id", [u.id])).rows[0].id;
  const rt = crypto.randomBytes(12).toString("hex");
  await c.query("insert into auth.refresh_tokens(token, user_id, session_id) values ($1,$2,$3)", [rt, u.id, sid]);
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const at = assina({ sub: u.id, role: "authenticated", aud: "authenticated", email: u.email, session_id: sid, exp, iat: exp - 3600,
    is_anonymous: !!u.is_anonymous, app_metadata: u.raw_app_meta_data || {}, user_metadata: u.raw_user_meta_data || {} });
  return { access_token: at, refresh_token: rt, expires_in: 3600, expires_at: exp, token_type: "bearer" };
}
function userJson(u) {
  return { id: u.id, aud: "authenticated", role: "authenticated", email: u.email, email_confirmed_at: u.email_confirmed_at,
    app_metadata: u.raw_app_meta_data || {}, user_metadata: u.raw_user_meta_data || {}, identities: [{ provider: (u.raw_app_meta_data || {}).provider || "google" }],
    created_at: u.created_at, updated_at: u.updated_at, is_anonymous: !!u.is_anonymous };
}
const banido = (u) => u.banned_until && new Date(u.banned_until) > new Date();

// ------------------------- GoTrue de mentira -------------------------
async function auth(req, res, url) {
  const p = url.pathname.replace(/^\/auth\/v1/, "");
  const c = await pool.connect();
  try {
    if (p === "/authorize") {
      const volta = url.searchParams.get("redirect_to") || "http://localhost/";
      const em = url.searchParams.get("login_hint") || PROX_GOOGLE.email;
      const ir = (hash) => { cors(res); res.writeHead(302, { Location: volta.split("#")[0] + "#" + hash }); res.end(); };
      // simula o servidor de login falhando antes de criar a conta (ex.: o Google recusou)
      if (url.searchParams.get("forcar_erro") || /falha/.test(em)) return ir("error=server_error&error_code=unexpected_failure&error_description=Erro+do+provedor");
      let u = (await c.query("select u.* from auth.users u join auth.identities i on i.user_id = u.id where i.provider = 'google' and i.provider_id = $1", [em])).rows[0];
      if (!u) {
        try {
          await c.query("begin"); await c.query("set local role supabase_auth_admin");
          u = (await c.query(`insert into auth.users(id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
             values (gen_random_uuid(), 'authenticated', 'authenticated', $1, now(), '{"provider":"google","providers":["google"]}', $2::jsonb) returning *`, [em, JSON.stringify({ name: em, email: em })])).rows[0];
          await c.query("insert into auth.identities(user_id, provider, provider_id, email, identity_data) values ($1, 'google', $2, $2, '{}')", [u.id, em]);
          await c.query("commit");
        } catch (e) { console.log("authorize:", e.message); await c.query("rollback"); return ir("error=server_error&error_code=unexpected_failure&error_description=Database+error+saving+new+user"); }
      }
      if (banido(u)) return ir("error=access_denied&error_code=user_banned&error_description=User+is+banned");
      const s = await sessaoPara(c, u);
      return ir(new URLSearchParams({ access_token: s.access_token, expires_at: s.expires_at, expires_in: 3600, refresh_token: s.refresh_token, token_type: "bearer", provider_token: "x" }).toString());
    }
    if (p === "/user") {
      const cl = confere((req.headers.authorization || "").replace(/^Bearer\s+/i, ""));
      if (!cl || !cl.sub) return json(res, 401, { code: 401, error_code: "bad_jwt", msg: "invalid JWT" });
      if (cl.session_id && !(await c.query("select 1 from auth.sessions where id = $1", [cl.session_id])).rowCount)
        return json(res, 403, { code: 403, error_code: "session_not_found", msg: "Session from session_id claim in JWT does not exist" });
      const u = (await c.query("select * from auth.users where id = $1", [cl.sub])).rows[0];
      if (!u) return json(res, 403, { code: 403, error_code: "user_not_found", msg: "User from sub claim in JWT does not exist" });
      return json(res, 200, userJson(u));
    }
    if (p === "/token" && url.searchParams.get("grant_type") === "refresh_token") {
      const b = await corpo(req);
      const r = (await c.query("select r.*, s.id sid from auth.refresh_tokens r join auth.sessions s on s.id = r.session_id where r.token = $1 and not r.revoked", [b.refresh_token])).rows[0];
      if (!r) return json(res, 400, { code: 400, error_code: "refresh_token_not_found", msg: "Invalid Refresh Token: Refresh Token Not Found" });
      const u = (await c.query("select * from auth.users where id = $1", [r.user_id])).rows[0];
      if (!u) return json(res, 400, { code: 400, error_code: "user_not_found", msg: "User not found" });
      if (banido(u)) return json(res, 400, { code: 400, error_code: "user_banned", msg: "User is banned" });
      await c.query("update auth.refresh_tokens set revoked = true where id = $1", [r.id]);
      await c.query("delete from auth.sessions where id = $1", [r.sid]);
      const s = await sessaoPara(c, u);
      return json(res, 200, { ...s, user: userJson(u) });
    }
    if (p === "/token" && url.searchParams.get("grant_type") === "password") {
      const b = await corpo(req);
      const u = (await c.query("select * from auth.users where email = $1 and encrypted_password = extensions.crypt($2, encrypted_password)", [b.email, b.password])).rows[0];
      if (!u) return json(res, 400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
      if (banido(u)) return json(res, 400, { code: 400, error_code: "user_banned", msg: "User is banned" });
      const s = await sessaoPara(c, u);
      return json(res, 200, { ...s, user: userJson(u) });
    }
    if (p === "/logout") {
      const cl = confere((req.headers.authorization || "").replace(/^Bearer\s+/i, ""));
      if (cl && cl.session_id) await c.query("delete from auth.sessions where id = $1", [cl.session_id]);
      cors(res); res.writeHead(204); return res.end();
    }
    if (p === "/signup" || p === "/otp") {   // cadastro por e-mail (o jogo não usa; testa a recusa)
      const b = await corpo(req);
      // a ordem do GoTrue: senha fraca e e-mail repetido são recusados antes de gravar qualquer coisa
      if (p === "/signup" && String(b.password || "").length < 6) return json(res, 422, { code: 422, error_code: "weak_password", msg: "Password should be at least 6 characters." });
      if ((await c.query("select 1 from auth.users where email = $1", [b.email])).rowCount) return json(res, 422, { code: 422, error_code: "user_already_exists", msg: "User already registered" });
      try {
        await c.query("begin"); await c.query("set local role supabase_auth_admin");
        await c.query(`insert into auth.users(id, aud, role, email, encrypted_password, raw_app_meta_data, raw_user_meta_data)
          values (gen_random_uuid(), 'authenticated', 'authenticated', $1, 'x', '{"provider":"email","providers":["email"]}', $2)`, [b.email, b.data || {}]);
        await c.query("commit");
        return json(res, 200, { ok: true });
      } catch (e) { await c.query("rollback"); return json(res, 500, { code: 500, error_code: "unexpected_failure", msg: "Database error saving new user", _pg: e.message }); }
    }
    return json(res, 404, { msg: "nao implementado: " + p });
  } finally { c.release(); }
}

// ------------------------- PostgREST de mentira -------------------------
function papel(req) {
  const tok = (req.headers.authorization || "").replace(/^Bearer\s+/i, "") || req.headers.apikey || "";
  // chave publicável nova do Supabase (sb_publishable_...) não é JWT: o gateway trata como anon
  if (/^sb_publishable_/.test(tok)) return { role: "anon", claims: { role: "anon" } };
  const cl = confere(tok);
  if (!cl) return { erro: true };
  return { role: cl.role || "anon", claims: cl };
}
async function preRequest(c) {
  const r = await c.query("select unnest(setconfig) s from pg_db_role_setting d join pg_roles r on r.oid = d.setrole where r.rolname = 'authenticator'");
  const l = r.rows.map((x) => x.s).find((s) => s.startsWith("pgrst.db_pre_request="));
  return l ? l.split("=")[1] : null;
}
function erroPg(res, e, role) {
  const st = e.code === "42501" ? (role === "anon" ? 401 : 403) : e.code === "42883" || e.code === "42P01" ? 404 : e.code === "PGRST116" ? 406 : 400;
  return json(res, st, { code: e.code, message: e.message, details: e.detail || null, hint: e.hint || null });
}
async function rest(req, res, url) {
  const P = papel(req);
  if (P.erro) return json(res, 401, { code: "PGRST301", message: "JWT invalido" });
  const path = url.pathname.replace(/^\/rest\/v1/, "");
  const headers = { "x-forwarded-for": req.headers["x-teste-ip"] || "127.0.0.1", "user-agent": req.headers["user-agent"] || "" };
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("set local role " + (["anon", "authenticated", "service_role"].includes(P.role) ? P.role : "anon"));
    await c.query("select set_config('request.jwt.claims', $1, true), set_config('request.path', $2, true), set_config('request.method', $3, true), set_config('request.headers', $4, true)",
      [JSON.stringify(P.claims), path, req.method, JSON.stringify(headers)]);
    const pre = await preRequest(c);
    if (pre) await c.query("select " + pre.replace(/[^a-z0-9_.]/gi, "") + "()");
    let out, st = 200;
    let m;
    if ((m = path.match(/^\/rpc\/([a-z0-9_]+)$/)) && req.method === "POST") {
      const b = await corpo(req), nomes = Object.keys(b);
      const f = (await c.query(`select p.proargnames n, array(select format_type(t, null) from unnest(p.proargtypes) t) ty, format_type(p.prorettype, null) rt
         from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1`, [m[1]])).rows
        .find((x) => nomes.every((k) => (x.n || []).includes(k)));
      if (!f) { await c.query("rollback"); return json(res, 404, { code: "PGRST202", message: "Could not find the function public." + m[1] }); }
      const args = nomes.map((k, i) => `${k} => $${i + 1}::${f.ty[f.n.indexOf(k)]}`).join(", ");
      // como o PostgREST: lista JSON vira array do Postgres quando o parâmetro é um array (text[] etc.)
      const vals = nomes.map((k) => { const ty = f.ty[f.n.indexOf(k)] || ""; const v = b[k];
        if (Array.isArray(v) && /\[\]$/.test(ty)) return v; return v !== null && typeof v === "object" ? JSON.stringify(v) : v; });
      if (f.rt === "void") { await c.query(`select public.${m[1]}(${args})`, vals); out = null; }
      else out = (await c.query(`select to_jsonb(public.${m[1]}(${args})) r`, vals)).rows[0].r;
    } else if ((m = path.match(/^\/([a-z_]+)$/))) {
      const t = m[1];
      if (req.method === "GET" || req.method === "HEAD") {
        const sel = (url.searchParams.get("select") || "*").split(",").map((x) => (x === "*" ? "*" : '"' + x.replace(/"/g, "") + '"')).join(",");
        const w = [], v = [];
        for (const [k, val] of url.searchParams) if (!["select", "order", "limit", "offset"].includes(k) && /^eq\./.test(val)) { v.push(val.slice(3)); w.push(`"${k}"::text = $${v.length}`); }
        const ord = url.searchParams.get("order"), lim = url.searchParams.get("limit");
        const q = `select coalesce(json_agg(x), '[]') r from (select ${sel} from public."${t}" ${w.length ? "where " + w.join(" and ") : ""}
          ${ord ? "order by " + ord.split(",").map((o) => { const [col, dir] = o.split("."); return `"${col}" ${dir === "desc" ? "desc" : "asc"}`; }).join(",") : ""} ${lim ? "limit " + (+lim) : ""}) x`;
        out = (await c.query(q, v)).rows[0].r;
        if (/vnd\.pgrst\.object/.test(req.headers.accept || "")) {
          if (out.length !== 1) { await c.query("rollback"); return json(res, 406, { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned", details: "The result contains " + out.length + " rows" }); }
          out = out[0];
        }
      } else if (req.method === "POST") {
        const b = await corpo(req), linhas = Array.isArray(b) ? b : [b];
        const pk = (await c.query(`select array_agg(a.attname::text) k from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey) where i.indrelid = ('public.' || $1)::regclass and i.indisprimary`, [t])).rows[0].k || [];
        const upsert = /merge-duplicates/.test(req.headers.prefer || "");
        for (const l of linhas) {
          const cols = Object.keys(l), ph = cols.map((_, i) => "$" + (i + 1));
          const vals = cols.map((k) => (l[k] !== null && typeof l[k] === "object" ? JSON.stringify(l[k]) : l[k]));
          await c.query(`insert into public."${t}" (${cols.map((x) => '"' + x + '"').join(",")}) values (${ph.join(",")})` +
            (upsert && pk.length ? ` on conflict (${pk.map((x) => '"' + x + '"').join(",")}) do update set ${cols.map((x) => `"${x}" = excluded."${x}"`).join(",")}` : ""), vals);
        }
        st = 201; out = undefined;
      } else if (req.method === "DELETE") {
        const w = [], v = [];
        for (const [k, val] of url.searchParams) if (/^eq\./.test(val)) { v.push(val.slice(3)); w.push(`"${k}"::text = $${v.length}`); }
        await c.query(`delete from public."${t}" ${w.length ? "where " + w.join(" and ") : ""}`, v); st = 204; out = undefined;
      } else { await c.query("rollback"); return json(res, 405, { message: "metodo" }); }
    } else { await c.query("rollback"); return json(res, 404, { message: "rota" }); }
    await c.query("commit");
    if (out === undefined) { cors(res); res.writeHead(st); return res.end(); }
    return json(res, st, out);
  } catch (e) {
    try { await c.query("rollback"); } catch (x) {}
    return erroPg(res, e, P.role);
  } finally { c.release(); }
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    if (req.method === "OPTIONS") { cors(res); res.writeHead(204); return res.end(); }
    if (url.pathname === "/__ctl/google") { const b = await corpo(req); PROX_GOOGLE = b; return json(res, 200, { ok: true }); }
    if (url.pathname === "/__ctl/chaves") return json(res, 200, { anon: ANON, service: SERVICE });
    if (url.pathname.startsWith("/auth/v1")) return await auth(req, res, url);
    if (url.pathname.startsWith("/rest/v1")) return await rest(req, res, url);
    if (url.pathname.startsWith("/functions/v1/")) {   // Edge Function: repassa para o processo separado (edge_run.mjs)
      let body = ""; await new Promise((r) => { req.on("data", (c) => (body += c)); req.on("end", r); });
      try {
        const r = await fetch("http://localhost:54322" + url.pathname.replace("/functions/v1", ""), { method: req.method, headers: { authorization: req.headers.authorization || "", "content-type": "application/json" }, body: req.method === "GET" ? undefined : body });
        cors(res); res.writeHead(r.status, { "Content-Type": "application/json" }); return res.end(await r.text());
      } catch (e) { return json(res, 502, { message: "edge fora" }); }
    }
    if (url.pathname.startsWith("/realtime")) return json(res, 404, {});
    return json(res, 404, { message: "?" });
  } catch (e) { return json(res, 500, { message: String(e && e.message || e) }); }
}).listen(PORT, () => console.log("mini supabase em " + PORT));
