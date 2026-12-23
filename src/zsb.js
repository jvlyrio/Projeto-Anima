/* Projeto Ânima — ligação do jogo com o Supabase (site próprio).
   Imita a mesma interface que o jogo usava dentro do Claude:
   window.claude.use("db") e window.claude.use("user").
   Também cuida do login (somente com Google) e de salvar o progresso.
   Não existe mais conta de convidado: sem entrar com o Google, o jogo mostra a tela de login. */
(function () {
  "use strict";
  var CFG = window.ZCFG || {};
  var URL_ = CFG.url, KEY = CFG.key;
  var PROV = ["google", "discord"];
  // entrar por e-mail depende do serviço de envio do Supabase, que é limitado:
  // o login é com Google ou Discord: e-mail e convidado ficam de fora
  var EMAIL = false;
  var HOME = location.origin + location.pathname;
  if (!window.supabase || !URL_ || !KEY) { console.warn("[ZSB] Supabase indisponível; jogo segue offline."); return; }
  /* volta do Google com erro: conta bloqueada (chave revogada) ou cadastro recusado.
     Lido antes de criar o cliente, que limparia o endereço. */
  var ERRURL = (function () {
    try {
      var q = new URLSearchParams((location.hash || "").replace(/^#/, "") + "&" + (location.search || "").replace(/^\?/, ""));
      if (!q.get("error")) return null;
      var t = (q.get("error_code") || "") + " " + (q.get("error_description") || "");
      try { history.replaceState(null, "", HOME) } catch (e) {}
      return /banned/i.test(t) ? "bloqueada" : "erro";
    } catch (e) { return null }
  })();
  var sb = window.supabase.createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "za_auth" } });
  window.ZSB = sb;
  window.ZSB_U = function () { return USER };

  function lsg(k) { try { return localStorage.getItem(k) } catch (e) { return null } }
  function lss(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch (e) {} }

  /* ---------- sessão ---------- */
  var USER = null, readyP = null;
  function curUser() { return USER }
  function isGuest(u) { u = u || USER; return !u || !!u.is_anonymous }
  function semLogin() { var e = new Error("entre com Google ou Discord"); e.code = "login"; return e }
  function ensure() {
    if (USER && !USER.is_anonymous) return Promise.resolve(USER);
    if (!readyP) readyP = (async function () {
      var r = await sb.auth.getSession();
      var s = r && r.data && r.data.session;
      if (!s || !s.user || s.user.is_anonymous) { readyP = null; throw semLogin() }
      USER = s.user; return USER;
    })();
    return readyP;
  }
  /* sessão de convidado antiga (essas contas foram apagadas): sai dela e pede o Google */
  var sessP = sb.auth.getSession().then(async function (r) {
    var s = r && r.data && r.data.session;
    if (s && s.user && s.user.is_anonymous) { try { await sb.auth.signOut({ scope: "local" }) } catch (e) {} lss("za_login", null); return null }
    if (s) USER = s.user; return USER }).catch(function () { return null });
  sb.auth.onAuthStateChange(function (ev, s) {
    var prev = USER && USER.id; USER = s && s.user && !s.user.is_anonymous ? s.user : null;
    if (ev === "SIGNED_IN" || ev === "USER_UPDATED") { if (USER && USER.id !== prev) onUserChanged(); else accRender() }
    if (ev === "SIGNED_OUT") accRender();
  });

  /* ---------- documentos ---------- */
  var ERR = function (e) { var x = new Error((e && e.message) || "erro"); x.code = (e && /not_found/.test(e.message || "")) ? "not_found" : (e && e.code) || "unavailable"; return x };
  function snapOf(path, row) { var d = row ? row.data : undefined; return { id: path.split("/").pop(), exists: !!row, data: function () { return d ? JSON.parse(JSON.stringify(d)) : undefined }, metadata: { fromCache: false, hasPendingWrites: false } } }
  async function getRow(path) {
    await ensure();
    var r = await sb.from("docs").select("data,updated_at").eq("path", path).maybeSingle();
    if (r.error) throw ERR(r.error); return r.data;
  }
  var CHN = 0;
  function watch(filter, match, onChange) {
    // tempo real + verificação de segurança (caso o tempo real caia)
    var ch = null, dead = false;
    ensure().then(function () {
      if (dead) return;
      ch = sb.channel("z" + (++CHN) + "_" + Math.random().toString(36).slice(2, 7))
        .on("postgres_changes", { event: "*", schema: "public", table: "docs", filter: filter }, function () { onChange() })
        .on("postgres_changes", { event: "DELETE", schema: "public", table: "docs" }, function (p) { var o = p && p.old; if (!o || !o.path || match(o.path)) onChange() })
        .subscribe();
    }).catch(function () {});
    return function () { dead = true; if (ch) { try { sb.removeChannel(ch) } catch (e) {} } };
  }
  function doc(path) {
    return {
      id: path.split("/").pop(), path: path,
      get: async function () { return snapOf(path, await getRow(path)) },
      set: async function (d) { await ensure(); var r = await sb.rpc("doc_set", { p: path, d: d || {} }); if (r.error) throw ERR(r.error) },
      update: async function (d) { await ensure(); var r = await sb.rpc("doc_update", { p: path, patch: d || {} }); if (r.error) throw ERR(r.error) },
      delete: async function () { await ensure(); var r = await sb.from("docs").delete().eq("path", path); if (r.error) throw ERR(r.error) },
      onSnapshot: function (next, err) {
        var stop = false, req = 0, lastKey = null, lastSeen = 0;
        function pull() {
          var my = ++req;
          getRow(path).then(function (row) {
            if (stop || my !== req) return; lastSeen = Date.now();
            var key = row ? row.updated_at + "|" + JSON.stringify(row.data).length : "none";
            if (key === lastKey) return; lastKey = key; next(snapOf(path, row));
          }).catch(function (e) { if (!stop && err) err(ERR(e)) });
        }
        pull();
        var un = watch("path=eq." + path, function (p) { return p === path }, pull);
        var t = setInterval(function () { if (!stop && Date.now() - lastSeen > 2500) pull() }, 3000);
        return function () { stop = true; clearInterval(t); un() };
      }
    };
  }
  function query(parent, ob, lim) {
    async function run() {
      await ensure();
      var q = sb.from("docs").select("id,data,updated_at").eq("parent", parent);
      if (ob) q = q.order("ord", { ascending: ob[1] !== "desc", nullsFirst: false });
      if (lim) q = q.limit(lim);
      var r = await q; if (r.error) throw ERR(r.error);
      return { docs: (r.data || []).map(function (x) { var d = x.data; return { id: x.id, exists: true, data: function () { return JSON.parse(JSON.stringify(d)) } } }), empty: !(r.data || []).length, size: (r.data || []).length };
    }
    return {
      path: parent,
      orderBy: function (k, dir) { return query(parent, [k, dir || "asc"], lim) },
      limit: function (n) { return query(parent, ob, n) },
      get: run,
      onSnapshot: function (next, err) {
        var stop = false, req = 0, lastKey = null, lastSeen = 0;
        function pull() {
          var my = ++req;
          run().then(function (s) { if (stop || my !== req) return; lastSeen = Date.now(); var key = s.docs.map(function (d) { return d.id }).join(","); if (key === lastKey) return; lastKey = key; next(s) })
            .catch(function (e) { if (!stop && err) err(ERR(e)) });
        }
        pull();
        var un = watch("parent=eq." + parent, function (p) { return p.indexOf(parent + "/") === 0 }, pull);
        var t = setInterval(function () { if (!stop && Date.now() - lastSeen > 4500) pull() }, 5000);
        return function () { stop = true; clearInterval(t); un() };
      },
      doc: function (id) { id = id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 8)); return doc(parent + "/" + id) },
      add: async function (d) {
        await ensure();
        var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), path = parent + "/" + id;
        var r = await sb.from("docs").insert({ path: path, parent: parent, id: id, data: d || {} });
        if (r.error) throw ERR(r.error); return { id: id, path: path };
      }
    };
  }
  var DB = { doc: doc, collection: function (p) { return query(p, null, 0) } };
  /* chamar uma função do servidor (a ranqueada calcula os pontos lá) */
  DB.rpc = async function (nome, args) { await ensure(); var r = await sb.rpc(nome, args || {}); if (r.error) throw ERR(r.error); return r.data };
  /* chamar uma funcao do servidor (Edge Function): a conferencia das partidas contra bot */
  DB.fn = async function (nome, corpo) { await ensure(); var r = await sb.functions.invoke(nome, { body: corpo || {} }); if (r.error) throw ERR(r.error); return r.data };
  /* ler a minha linha numa tabela de "uma por jogador" */
  DB.linha = async function (tabela) { await ensure(); var r = await sb.from(tabela).select("*").eq("uid", USER.id).maybeSingle(); if (r.error) throw ERR(r.error); return r.data };
  var USERAPI = {
    id: async function () { try { return (await ensure()).id } catch (e) { return null } },
    me: async function () { var u = await ensure(); return { id: u.id, name: lsg("za_nick") || "", guest: isGuest(u) } },
    isOwner: async function () { try { await ensure(); var r = await sb.rpc("is_admin"); return !!(r && r.data) } catch (e) { return false } },
    canEdit: async function () { return USERAPI.isOwner() },
    can: function () { return null }
  };
  window.claude = window.claude || { use: async function (n) { if (n === "db") return DB; if (n === "user") return USERAPI; return null } };

  /* ---------- progresso do jogador ---------- */
  var SKIP = { za_auth: 1, za_pid: 1, za_sync_uid: 1, za_login: 1 };
  function snapshotLocal() {
    var o = {};
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf("za_") === 0 && !SKIP[k] && k.indexOf("za_auth") !== 0) o[k] = localStorage.getItem(k) } } catch (e) {}
    return o;
  }
  /* perfil equipado (za_perfil: ícone, título, moldura, bandeira, fundo, borda): igual em todos os aparelhos da conta.
     Cada escolha leva a hora (at); vale a mais nova. Perfil antigo sem hora perde para o da nuvem. */
  function pfAt(v) { try { var o = JSON.parse(v || "null"); return o && +o.at || 0 } catch (e) { return 0 } }
  function perfilJunta(rv) {
    if (typeof rv !== "string" || !rv) return;
    var lv = lsg("za_perfil"); if (lv === rv) return;
    var ra = pfAt(rv), la = pfAt(lv);
    if (!lv || ra > la || (!la && !ra)) { lss("za_perfil", rv); try { if (window.pfAtualiza) window.pfAtualiza() } catch (e) {} }
  }
  async function perfilPuxa() {
    if (!USER || !convPode()) return;
    try { var r = await sb.from("profiles").select("pf:data->>za_perfil").eq("uid", USER.id).maybeSingle(); if (r && !r.error && r.data) perfilJunta(r.data.pf) } catch (e) {}
  }
  var lastPush = "", pushing = false, pushDeNovo = false;
  async function pushProfile(force) {
    if (!USER || !convPode()) return;
    if (pushing) { pushDeNovo = true; return }
    var d = snapshotLocal(), s = JSON.stringify(d);
    if (!force && s === lastPush) return;
    if (s.length > 280000) return;
    pushing = true;
    try {
      /* antes de enviar, fica com o perfil mais novo (outro aparelho pode ter trocado a moldura) */
      await perfilPuxa(); d = snapshotLocal(); s = JSON.stringify(d);
      var r = await sb.from("profiles").upsert({ uid: USER.id, nick: lsg("za_nick"), data: d, updated_at: new Date().toISOString() }); if (!r.error) lastPush = s
    } catch (e) {}
    pushing = false;
    if (pushDeNovo) { pushDeNovo = false; pushProfile(false) }
  }
  window.zsbSalva = function () { pushProfile(false) };
  setInterval(function () { pushProfile(false) }, 15000);
  setInterval(function () { if (document.visibilityState === "visible") perfilPuxa() }, 60000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") pushProfile(false); else perfilPuxa() });
  async function onUserChanged() {
    accRender();
    if (!USER) return;
    if (!(await convConfere())) return;
    if (lsg("za_sync_uid") === USER.id) { perfilPuxa(); return }
    // primeira vez desta conta neste aparelho: puxa o progresso salvo (se houver)
    try {
      var r = await sb.from("profiles").select("data,nick").eq("uid", USER.id).maybeSingle();
      lss("za_sync_uid", USER.id);
      if (r && r.data && r.data.data && Object.keys(r.data.data).length) {
        var d = r.data.data;
        Object.keys(snapshotLocal()).forEach(function (k) { if (!(k in d)) lss(k, null) });
        Object.keys(d).forEach(function (k) { lss(k, d[k]) });
        lss("za_nick_ok", d.za_nick ? "1" : lsg("za_nick_ok"));
        location.replace(HOME);
        return;
      }
      await pushProfile(true);
    } catch (e) {}
  }
  sessP.then(function (u) { if (u) { onUserChanged(); nickAdm() } });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") nickAdm() });

  /* ---------- telas de login ---------- */
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e }
  var GICON = "<svg viewBox='0 0 48 48' width='20' height='20'><path fill='#FFC107' d='M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z'/><path fill='#FF3D00' d='m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z'/><path fill='#4CAF50' d='M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z'/><path fill='#1976D2' d='M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z'/></svg>";
  var DICON = "<svg viewBox='0 0 24 24' width='20' height='20'><path fill='#fff' d='M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.3 18.3 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.9 19.9 0 0 0 6 3l1.3-2.1a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7zM8 15.4c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z'/></svg>";
  function provBtn(p, label) { var b = el("button", "zlb zl-" + p, (p === "google" ? GICON : DICON) + "<span>" + label + "</span>"); b.type = "button"; return b }
  function emailForm(onSend, btnLabel, onOk) {
    var f = el("form", "zlem"), i = el("input"); i.type = "email"; i.placeholder = "seu@email.com"; i.autocomplete = "email";
    var s = el("button", "nkok", btnLabel || "Receber link de acesso"), m = el("small", "nker");
    f.append(i, s, m);
    f.onsubmit = async function (e) { e.preventDefault(); var v = i.value.trim(); if (!/^\S+@\S+\.\S+$/.test(v)) { m.textContent = "Digite um e-mail válido."; return } s.disabled = true; m.style.color = "#9fb3e0"; m.textContent = "Enviando…"; var r = await onSend(v); s.disabled = false; if (r && r.error) { m.style.color = ""; m.textContent = r.msg || "Não foi possível enviar agora. Tente de novo em instantes." } else { m.style.color = "#7dffb0"; m.innerHTML = "Pronto! Abra o link que enviamos para <b>" + v.replace(/</g, "&lt;") + "</b>. Pode jogar enquanto isso."; if (onOk) onOk(v) } };
    return f;
  }
  async function sendMagic(email) {
    var r = await sb.auth.signInWithOtp({ email: email, options: { emailRedirectTo: HOME } });
    if (r.error) return { error: 1, msg: /rate|seconds/i.test(r.error.message) ? "Espere um pouco antes de pedir outro link." : null };
    return {};
  }
  // Primeira tela (estilo jogo de celular). Retorna true se ela ficou na tela.
  window.ZLOGIN = function (after) {
    if (USER && !USER.is_anonymous) return false;
    if (document.getElementById("nkm")) return true;
    var ov = el("div", ""); ov.id = "nkm"; var bx = el("div", "nkbox zlbox");
    bx.innerHTML = "<div class='nkz'>Â</div><h2>Bem-vindo ao Projeto Ânima!</h2>";
    var bloq = ERRURL === "bloqueada" || (function () { try { var v = sessionStorage.getItem("za_bloq"); sessionStorage.removeItem("za_bloq"); return v === "1" } catch (e) { return false } })();
    if (bloq) bx.append(el("p", "nker zlaviso", "Esta conta foi bloqueada e não pode mais entrar."));
    else if (ERRURL === "erro") bx.append(el("p", "nker zlaviso", "Não foi possível entrar agora. Tente de novo."));
    var col = el("div", "zlcol");
    /* conta nova e conta antiga entram pelos mesmos botões: não precisa mais de chave (23/12) */
    PROV.forEach(function (p) {
      var g = provBtn(p, "Entrar com " + (p === "google" ? "Google" : "Discord"));
      g.onclick = function () { sb.auth.signInWithOAuth({ provider: p, options: { redirectTo: HOME } }) };
      col.append(g);
    });
    /* o resto da entrada (nick, termos) só segue depois que o servidor confirmar a conta */
    var done = false, fin = function () { if (done) return; done = true; lss("za_login", "1"); ov.remove(); if (after) convEspera().then(function () { after() }) };
    bx.append(col); ov.append(bx); document.body.append(ov);
    // já tem sessão (ex.: voltou do Google)? fecha sozinho
    sessP.then(function (u) { if (u && !u.is_anonymous && ov.isConnected) fin() });
    sb.auth.onAuthStateChange(function (ev, s) { if (s && s.user && !s.user.is_anonymous && ev === "SIGNED_IN" && ov.isConnected) fin() });
    return true;
  };

  /* ---------- chave de convite ----------
     O servidor decide tudo (supabase: chaves_de_convite.sql). Aqui só as telas:
     - conta nova nasce liberada (23/12); só uma conta "pendente" cairia na tela da chave;
     - chave revogada derruba a conta (o servidor recusa tudo e encerra a sessão);
     - se o servidor ainda não tiver o sistema, nada disso aparece. */
  var CONV = { est: null }, convProm = null, convLibera = null;
  function convEspera() { if (!convProm) convProm = new Promise(function (r) { convLibera = r }); return convProm }
  function convPode() { return CONV.est !== "pendente" && CONV.est !== "bloqueada" }
  var CHMSG = {
    invalida: "Chave inválida. Confira as letras e os números.",
    expirada: "Essa chave expirou.",
    usada: "Essa chave já foi usada.",
    revogada: "Essa chave foi cancelada.",
    bloqueado: "Muitas tentativas erradas. Tente de novo em 24 horas.",
    bloqueada: "Esta conta foi bloqueada.",
    sessao: "Entre de novo com Google ou Discord."
  };
  function chMsg(r) {
    if (!r) return "Não foi possível conferir agora. Tente de novo em instantes.";
    var m = CHMSG[r.motivo] || "Não foi possível conferir agora. Tente de novo em instantes.";
    if (r.motivo === "bloqueado" && r.ate) { try { var d = new Date(r.ate); m = "Muitas tentativas erradas. Tente de novo depois de " + d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) + "." } catch (e) {} }
    else if (r.ate && r.motivo !== "bloqueado") m += " Você errou 5 vezes: novas tentativas só em 24 horas.";
    return m;
  }
  async function convRpc(nome, args) {
    try { var r = await sb.rpc(nome, args || {}); if (r.error) return { erro: r.error }; return { data: r.data } } catch (e) { return { erro: e } }
  }
  async function convUsar(cod) { var r = await convRpc("convite_usar", { p_codigo: cod }); return r.data || null }
  async function convEstado() { var r = await convRpc("convite_minha"); return r.data && r.data.estado || null }
  function chaveForm(rotulo, enviar) {
    var f = el("form", "zlem zlchave"), i = el("input"); i.type = "text"; i.placeholder = "ANIMA-XXXX-XXXX";
    i.autocomplete = "off"; i.spellcheck = false; i.setAttribute("autocapitalize", "characters"); i.maxLength = 24; i.setAttribute("aria-label", "Chave de convite");
    var b = el("button", "nkok", rotulo), m = el("small", "nker"); b.type = "submit";
    f.append(i, b, m);
    i.oninput = function () { var p = i.selectionStart, v = i.value.toUpperCase(); if (v !== i.value) { i.value = v; try { i.setSelectionRange(p, p) } catch (e) {} } m.textContent = "" };
    f.onsubmit = async function (e) {
      e.preventDefault(); var v = i.value.trim();
      if (v.replace(/[^A-Za-z0-9]/g, "").length < 8) { m.textContent = "Digite a chave completa."; return }
      b.disabled = true; m.style.color = "#9fb3e0"; m.textContent = "Conferindo…";
      var r = await enviar(v); b.disabled = false; m.style.color = "";
      m.textContent = r && r.ok ? "" : chMsg(r);
    };
    return f;
  }
  /* devolve true se a conta pode seguir para o jogo */
  async function convConfere() {
    if (!USER) return false;
    var e = await convEstado(); CONV.est = e;
    if (e === "pendente") { telaChave(); return false }
    if (e === "bloqueada") { contaBloqueada(); return false }
    convEspera(); convLibera(true);
    return true;
  }
  /* conta que o servidor ainda segura como "pendente" */
  function telaChave() {
    var old = document.getElementById("nkm"); if (old) old.remove();
    var ov = el("div", ""); ov.id = "nkm"; ov.className = "zlpend"; var bx = el("div", "nkbox zlbox");
    bx.innerHTML = "<div class='nkz'>Â</div><h2>Chave de convite</h2><p>Esta conta ainda não foi liberada. Digite a sua chave de convite para começar a jogar.</p>";
    var f = chaveForm("Liberar conta", async function (cod) {
      var r = await convUsar(cod);
      if (r && r.ok) { location.replace(HOME); return { ok: true } }
      return r;
    });
    var so = el("button", "zlb zl-out", "<span>Sair desta conta</span>"); so.type = "button";
    so.onclick = function () { so.disabled = true; var vai = function () { lss("za_login", null); lss("za_sync_uid", null); location.replace(HOME) }; sb.auth.signOut({ scope: "local" }).then(vai, vai) };
    var col = el("div", "zlcol"); col.append(f, so); bx.append(col); ov.append(bx); document.body.append(ov);
    try { f.querySelector("input").focus() } catch (e) {}
  }
  /* chave revogada: sai da conta neste aparelho e avisa na tela de entrada */
  var derrubando = false;
  function contaBloqueada() {
    if (derrubando) return; derrubando = true; CONV.est = "bloqueada";
    try { sessionStorage.setItem("za_bloq", "1") } catch (e) {}
    var sai = function () {
      try { Object.keys(snapshotLocal()).forEach(function (k) { lss(k, null) }) } catch (e) {}
      lss("za_sync_uid", null); lss("za_login", null);
      try { location.replace(HOME) } catch (e) { location.href = HOME }
    };
    try { sb.auth.signOut({ scope: "local" }).then(sai, sai) } catch (e) { sai() }
    setTimeout(sai, 4000);
  }
  /* o servidor confere a conta a cada 20 s: chave revogada derruba quem está jogando */
  setInterval(function () {
    if (!USER || derrubando || document.visibilityState === "hidden") return;
    convEstado().then(function (e) { if (e) CONV.est = e; if (e === "bloqueada") contaBloqueada() });
  }, 20000);

  /* ---------- Opções → Conta ---------- */
  var ACC = null;
  /* Sair da conta. No celular a rede costuma estar pior, e qualquer falha no meio
     (o upload do progresso ou o signOut) deixava o botao morto, sem aviso nenhum.
     Cada passo e isolado, o botao mostra que esta trabalhando e a saida acontece
     de qualquer jeito. Depois de sair, za_login limpo faz a tela de login abrir
     de novo, e dai da para entrar com outra conta. */
  function sairDaConta(bt, aviso) {
    if (bt && bt.dataset.saindo) return;
    if (aviso && !confirm(aviso)) return;
    if (bt) { bt.dataset.saindo = "1"; bt.disabled = true; bt.innerHTML = "<span>Saindo\u2026</span>" }
    var feito = false;
    var sai = function () {
      if (feito) return; feito = true;
      try { Object.keys(snapshotLocal()).forEach(function (k) { lss(k, null) }) } catch (e) {}
      try { lss("za_sync_uid", null) } catch (e) {}
      try { lss("za_login", null) } catch (e) {}
      try { location.replace(HOME) } catch (e) { try { location.href = HOME } catch (x) {} }
    };
    var tmr = setTimeout(sai, 6000);   /* se a rede nao responder, sai mesmo assim */
    (async function () {
      try { await pushProfile(true) } catch (e) {}
      try { await sb.auth.signOut() } catch (e) {
        try { await sb.auth.signOut({ scope: "local" }) } catch (x) {}
      }
      clearTimeout(tmr); sai();
    })();
  }
  /* Renomeacao pelo dono do jogo (moderacao): o aparelho do jogador sempre
     sobrescrevia o nick do servidor no proximo envio, entao a troca feita no
     banco voltava atras. Com o carimbo za_nick_adm o aparelho adota o nick do
     servidor uma vez, e so depois volta a mandar o seu. */
  async function nickAdm() {
    if (!USER || USER.is_anonymous) return;
    try {
      var r = await sb.from("profiles").select("nick,data").eq("uid", USER.id).maybeSingle();
      var d = (r && r.data && r.data.data) || {};
      var carimbo = d.za_nick_adm;
      if (!carimbo) return;
      if (String(lsg("za_nick_admv") || "") === String(carimbo)) return;
      lss("za_nick_admv", String(carimbo));
      var novo = (r.data.nick || d.za_nick || "").trim();
      if (novo && novo !== (lsg("za_nick") || "")) {
        lss("za_nick", novo);
        lastPush = "";                 /* o proximo envio leva o nick novo */
        try { if (window.oSetNick) window.oSetNick(novo) } catch (e) {}
        try { if (window.frPres) window.frPres() } catch (e) {}
        try { if (window.zToast) window.zToast("O seu nick agora \u00e9 " + novo + ".") } catch (e) {}
      }
    } catch (e) {}
  }
  function accRender() {
    if (!ACC || !ACC.isConnected) return;
    ACC.innerHTML = ""; ACC.append(el("h3", "", "Conta"));
    var u = USER;
    if (!u) { ACC.append(el("p", "zlst", "Você ainda não entrou.")); var b0 = el("button", "nkok", "Entrar"); b0.onclick = function () { lss("za_login", null); var o = document.querySelector(".mmopt"); if (o) o.remove(); window.ZLOGIN(function () { if (window.nickAsk && localStorage.getItem("za_nick_ok") !== "1") window.nickAsk() }) }; ACC.append(b0); return }
    if (isGuest(u)) {
      ACC.append(el("p", "zlst", "Entre com Google ou Discord para jogar."));
      var c0 = el("div", "zlcol");
      PROV.forEach(function (p) { var gg = provBtn(p, "Entrar com " + (p === "google" ? "Google" : "Discord")); gg.onclick = function () { sb.auth.signInWithOAuth({ provider: p, options: { redirectTo: HOME } }) }; c0.append(gg) });
      ACC.append(c0);
    } else {
      var ids = (u.identities || []).map(function (i) { return i.provider }).filter(function (p) { return p !== "anonymous" });
      var nm = { email: "E-mail", google: "Google", discord: "Discord" };
      ACC.append(el("p", "zlst", "✅ <b>Conta salva.</b> " + (u.email ? "(" + String(u.email).replace(/</g, "&lt;") + ") " : "") + "Seu progresso fica guardado e vale em qualquer aparelho."));
      ACC.append(el("p", "zlsm", "Logins vinculados: " + (ids.length ? ids.map(function (p) { return nm[p] || p }).join(", ") : "E-mail")));
      var col2 = el("div", "zlcol");
      PROV.forEach(function (p) { if (ids.indexOf(p) < 0) { var b = provBtn(p, "Vincular " + nm[p]); b.onclick = function () { link(p) }; col2.append(b) } });
      var so = el("button", "zlb zl-out", "<span>Sair da conta</span>"); so.type = "button";
      so.onclick = function () { sairDaConta(so) };
      col2.append(so); ACC.append(col2);
      /* painel das chaves de convite: só aparece para o admin (o servidor confere de novo em cada ação) */
      var accAqui = ACC;
      sb.rpc("is_admin").then(function (r) {
        if (!r || r.error || !r.data || !accAqui.isConnected || accAqui.querySelector(".zl-chv")) return;
        var cb = el("button", "zlb zl-chv", "🔑<span>Contas e chaves</span>"); cb.type = "button";
        cb.onclick = function () { painelChaves() };
        col2.insertBefore(cb, so);
      }, function () {});
    }
  }
  async function link(p) { var r = await sb.auth.linkIdentity({ provider: p, options: { redirectTo: HOME } }); if (r && r.error) alertBox(/already|exists/i.test(r.error.message) ? ("Essa conta " + p + " já está ligada a outro jogador. " + (EMAIL ? "Use \"Entrar em outra conta\"." : "Saia desta conta e entre de novo com ela — o progresso de convidado deste aparelho será trocado pelo dela.")) : "Não foi possível vincular agora.") }
  function alertBox(t) { if (!ACC) return; var m = el("p", "nker", t); ACC.append(m) }
  /* ---------- painel das chaves de convite (admin) ---------- */
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] }) }
  function dt(v, hora) { if (!v) return "—"; try { var d = new Date(v); return d.toLocaleDateString("pt-BR") + (hora ? " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "") } catch (e) { return "—" } }
  var STN = { disponivel: "Disponível", usada: "Usada", revogada: "Revogada", expirada: "Expirada" };
  function baixa(nome, texto) {
    try { var b = new Blob(["\ufeff" + texto], { type: "text/csv;charset=utf-8" }), a = el("a"); a.href = URL.createObjectURL(b); a.download = nome; document.body.append(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 500) } catch (e) {}
  }
  function csv(linhas) { return linhas.map(function (l) { return l.map(function (c) { c = String(c == null ? "" : c); return /[",;\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c }).join(",") }).join("\r\n") }
  function painelChaves() {
    if (document.getElementById("zchp")) return;
    var ov = el("div", ""); ov.id = "zchp"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Contas e chaves");
    var bx = el("div", "zchbox"); ov.append(bx); document.body.append(ov);
    var LST = [], FL = "todas", BUSCA = "";
    var CBQ = false, CBUSCA = "";
    bx.innerHTML = "<div class='zchtop'><h2>Contas e chaves</h2><button type='button' class='zchx' aria-label='Fechar'>✕</button></div>"
      + "<section class='zchsec'><h3>Contas</h3><div class='zchfil'><input class='zchbus zchcbus' type='search' placeholder='Buscar nick ou e-mail…' aria-label='Buscar conta'>"
      + "<select class='zchsel zchcsel' aria-label='Filtro das contas'><option value=''>Todas</option><option value='1'>Bloqueadas</option></select></div><div class='zchlst zchctl'></div></section>"
      + "<div class='zchcnt'></div>"
      + "<section class='zchsec zchger'><h3>Gerar chaves</h3><form class='zchf'>"
      + "<label>Quantidade<input name='q' type='number' min='1' max='500' value='10' required></label>"
      + "<label>Validade (dias)<input name='d' type='number' min='1' max='3650' placeholder='sem validade'></label>"
      + "<label class='zchobs'>Observação<input name='o' type='text' maxlength='200' placeholder='para quem vai entregar'></label>"
      + "<button class='nkok' type='submit'>Gerar</button></form><div class='zchnov' hidden></div></section>"
      + "<section class='zchsec'><h3>Chaves</h3><div class='zchfil'><input class='zchbus' type='search' placeholder='Buscar código, observação, conta…' aria-label='Buscar'>"
      + "<select class='zchsel' aria-label='Filtro'><option value='todas'>Todas</option><option value='disponiveis'>Disponíveis</option><option value='usadas'>Usadas</option><option value='revogadas'>Revogadas</option><option value='expiradas'>Expiradas</option></select>"
      + "<button type='button' class='zchbt zchcsv'>Exportar CSV</button></div><div class='zchlst'></div></section>"
      + "<section class='zchsec'><h3>Contas esperando chave</h3><div class='zchpen'></div></section>";
    var Q = function (c) { return bx.querySelector(c) };
    Q(".zchx").onclick = function () { ov.remove() };
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove() });
    async function chama(nome, args) { var r = await sb.rpc(nome, args || {}); if (r.error) throw r.error; return r.data }
    function aviso(t, ok) { var a = el("div", "zchav" + (ok ? " ok" : ""), esc(t)); bx.insertBefore(a, Q(".zchsec")); setTimeout(function () { a.remove() }, 4500) }
    async function resumo() {
      try { var c = await chama("convite_admin_resumo");
        Q(".zchcnt").innerHTML = [["Geradas", c.total], ["Disponíveis", c.disponiveis], ["Usadas", c.usadas], ["Revogadas", c.revogadas], ["Expiradas", c.expiradas], ["Esperando chave", c.pendentes]]
          .map(function (x) { return "<div><b>" + (x[1] || 0) + "</b><span>" + x[0] + "</span></div>" }).join("");
      } catch (e) { Q(".zchcnt").innerHTML = "<p class='nker'>Sem acesso ao painel.</p>" }
    }
    function confirma(texto, botao, fn) {
      var m = el("div", "zchcf"), b = el("div", "zchcfb");
      b.innerHTML = "<p>" + texto + "</p>";
      var s1 = el("button", "nkok zchperigo", esc(botao)), s2 = el("button", "zchbt", "Cancelar"); s1.type = s2.type = "button";
      s2.onclick = function () { m.remove() }; s1.onclick = function () { m.remove(); fn() };
      var r = el("div", "zchcfr"); r.append(s2, s1); b.append(r); m.append(b); ov.append(m); s2.focus();
    }
    function linha(k) {
      var st = k.expirada ? "expirada" : k.status, conta = k.email || k.nick ? esc(k.nick || "") + (k.nick && k.email ? " · " : "") + esc(k.email || "") : "—";
      var d = el("div", "zchrow st-" + st);
      d.innerHTML = "<code>" + esc(k.codigo) + "</code><span class='zchst'>" + STN[st] + "</span>"
        + "<span class='zchc'><i>Validade</i>" + (k.expira_em ? dt(k.expira_em) : "sem validade") + "</span>"
        + "<span class='zchc zchc2'><i>Observação</i>" + (esc(k.obs) || "—") + "</span>"
        + "<span class='zchc zchc2'><i>Conta</i>" + conta + "</span>"
        + "<span class='zchc'><i>Usada em</i>" + dt(k.usada_em, 1) + "</span>";
      var b = el("button", "zchbt " + (k.status === "revogada" ? "zchvolta" : "zchrev"), k.status === "revogada" ? "Desrevogar" : "Revogar"); b.type = "button";
      b.onclick = function () {
        if (k.status === "revogada") {
          confirma("Desrevogar <b>" + esc(k.codigo) + "</b>?" + (k.uid ? " A conta volta a entrar com tudo como estava." : " A chave volta a ficar disponível."), "Desrevogar", async function () {
            try { await chama("convite_admin_desrevogar", { p_codigo: k.codigo }); aviso("Chave desrevogada.", 1); recarrega() } catch (e) { aviso("Não deu para desrevogar.") } });
        } else {
          confirma("Revogar <b>" + esc(k.codigo) + "</b>?" + (k.uid ? "<br><b class='zchperigo-t'>A conta " + (conta === "—" ? "que usou a chave" : conta) + " será derrubada na hora</b> e não consegue mais entrar. O progresso não é apagado." : " A chave deixa de funcionar."), "Revogar", async function () {
            try { var r = await chama("convite_admin_revogar", { p_codigo: k.codigo }); aviso(r && r.derrubou ? "Chave revogada e conta derrubada." : "Chave revogada.", 1); recarrega() } catch (e) { aviso("Não deu para revogar.") } });
        }
      };
      d.append(b); return d;
    }
    async function lista() {
      var L = Q(".zchlst:not(.zchctl)"); L.innerHTML = "<p class='zlsm'>Carregando…</p>";
      try { LST = await chama("convite_admin_lista", { p_filtro: FL, p_busca: BUSCA }) || [] } catch (e) { LST = []; L.innerHTML = "<p class='nker'>Não deu para carregar.</p>"; return }
      L.innerHTML = ""; if (!LST.length) { L.innerHTML = "<p class='zlsm'>Nenhuma chave aqui.</p>"; return }
      LST.forEach(function (k) { L.append(linha(k)) });
    }
    async function pendentes() {
      var P = Q(".zchpen"); var L;
      try { L = await chama("convite_admin_pendentes") || [] } catch (e) { P.innerHTML = "<p class='nker'>Não deu para carregar.</p>"; return }
      P.innerHTML = ""; if (!L.length) { P.innerHTML = "<p class='zlsm'>Nenhuma conta esperando.</p>"; return }
      L.forEach(function (c) {
        var d = el("div", "zchrow zchpr"); d.innerHTML = "<span>" + esc(c.email || "(sem e-mail)") + "</span><span class='zlsm'>" + esc(c.provedor || "") + " · desde " + dt(c.criada_em, 1) + "</span>";
        var b = el("button", "zchbt zchvolta", "Liberar sem chave"); b.type = "button";
        b.onclick = function () { confirma("Liberar <b>" + esc(c.email || "esta conta") + "</b> sem chave?", "Liberar", async function () {
          try { var r = await chama("convite_admin_liberar", { p_uid: c.uid }); aviso(r && r.ok ? "Conta liberada." : "Essa conta já não estava esperando.", r && r.ok); recarrega() } catch (e) { aviso("Não deu para liberar.") } }) };
        d.append(b); P.append(d);
      });
    }
    function linhaConta(c) {
      var nome = "<b>" + (esc(c.nick) || "(sem nick)") + "</b>", d = el("div", "zchrow st-" + (c.bloqueada_em ? "revogada" : "usada"));
      d.innerHTML = "<span class='zchc zchc2'><i>Nick</i>" + nome + "</span><span class='zchc zchc2'><i>E-mail</i>" + (esc(c.email) || "—") + "</span>"
        + "<span class='zchc'><i>Criada em</i>" + dt(c.criada_em) + "</span><span class='zchc'><i>Último login</i>" + dt(c.entrou_em, 1) + "</span>"
        + "<span class='zchst'>" + (c.admin ? "Admin" : c.bloqueada_em ? "Bloqueada" : "Ativa") + "</span>";
      if (c.admin) return d;
      var b = el("button", "zchbt " + (c.bloqueada_em ? "zchvolta" : "zchrev"), c.bloqueada_em ? "Desbloquear" : "Bloquear conta"); b.type = "button";
      b.onclick = function () {
        if (c.bloqueada_em) confirma("Desbloquear " + nome + "? A conta volta a entrar com tudo como estava.", "Desbloquear", async function () {
          try { var r = await chama("convite_admin_desbloquear", { p_uid: c.uid }); aviso(r && r.ok ? "Conta desbloqueada." : "A chave desta conta está revogada. Desrevogue a chave para ela voltar a entrar.", r && r.ok); recarrega() } catch (e) { aviso("Não deu para desbloquear.") } });
        else confirma("Bloquear " + nome + (c.email ? " (" + esc(c.email) + ")" : "") + "?<br><b class='zchperigo-t'>A conta é derrubada na hora</b> e não consegue mais entrar. O progresso não é apagado.", "Bloquear", async function () {
          try { var r = await chama("convite_admin_bloquear", { p_uid: c.uid }); aviso(r && r.ok ? "Conta bloqueada." : "Essa conta não pode ser bloqueada.", r && r.ok); recarrega() } catch (e) { aviso("Não deu para bloquear.") } });
      };
      d.append(b); return d;
    }
    var nct = 0;
    async function contas() {
      var C = Q(".zchctl"), L, n = ++nct;
      try { L = await chama("convite_admin_contas", { p_busca: CBUSCA, p_bloqueadas: CBQ }) || [] } catch (e) { if (n === nct) C.innerHTML = "<p class='nker'>Não deu para carregar.</p>"; return }
      if (n !== nct) return;   /* chegou uma busca mais nova */
      C.innerHTML = ""; if (!L.length) { C.innerHTML = "<p class='zlsm'>Nenhuma conta aqui.</p>"; return }
      L.forEach(function (c) { C.append(linhaConta(c)) });
    }
    var tc = 0; Q(".zchcbus").oninput = function (e) { clearTimeout(tc); tc = setTimeout(function () { CBUSCA = e.target.value; contas() }, 300) };
    Q(".zchcsel").onchange = function (e) { CBQ = !!e.target.value; contas() };
    function recarrega() { contas(); resumo(); lista(); pendentes() }
    var tb = 0; Q(".zchbus:not(.zchcbus)").oninput = function (e) { clearTimeout(tb); tb = setTimeout(function () { BUSCA = e.target.value; lista() }, 300) };
    Q(".zchsel:not(.zchcsel)").onchange = function (e) { FL = e.target.value; lista() };
    Q(".zchcsv").onclick = function () {
      baixa("chaves-" + FL + ".csv", csv([["codigo", "status", "validade", "observacao", "conta", "email", "usada_em", "criada_em"]].concat(LST.map(function (k) {
        return [k.codigo, STN[k.expirada ? "expirada" : k.status], k.expira_em || "", k.obs || "", k.nick || "", k.email || "", k.usada_em || "", k.criada_em || ""] }))));
    };
    Q(".zchf").onsubmit = async function (e) {
      e.preventDefault(); var f = e.target, bt = f.querySelector("button"), q = parseInt(f.q.value, 10), d = f.d.value ? parseInt(f.d.value, 10) : null;
      bt.disabled = true;
      try {
        var r = await chama("convite_admin_gerar", { p_qtd: q, p_dias: d, p_obs: f.o.value || null }), cs = (r && r.codigos) || [];
        var nv = Q(".zchnov"); nv.hidden = false; nv.innerHTML = "<p class='zlst'>" + cs.length + " chave(s) nova(s)" + (r.expira_em ? ", válidas até " + dt(r.expira_em) : ", sem validade") + ":</p>";
        var ta = el("textarea", "zchta"); ta.readOnly = true; ta.value = cs.join("\n"); ta.rows = Math.min(8, Math.max(2, cs.length));
        var cp = el("button", "zchbt", "Copiar"), dl = el("button", "zchbt", "Baixar CSV"); cp.type = dl.type = "button";
        cp.onclick = function () { try { navigator.clipboard.writeText(ta.value).then(function () { cp.textContent = "Copiado!" }, function () { ta.select() }) } catch (x) { ta.select() } };
        var obs = f.o.value || "";
        dl.onclick = function () { baixa("chaves-novas.csv", csv([["codigo", "validade", "observacao"]].concat(cs.map(function (c) { return [c, r.expira_em || "", obs] })))) };
        var rw = el("div", "zchfil"); rw.append(cp, dl); nv.append(ta, rw);
        recarrega();
      } catch (x) { aviso("Não deu para gerar: " + ((x && x.message) || "erro")) }
      bt.disabled = false;
    };
    recarrega();
  }

  window.ZACC = function () { ACC = el("div", "zacc"); sessP.then(accRender); accRender(); return ACC };

  /* sem conta de convidado: quem abre o jogo sem estar logado vê a tela do Google na hora */
  function pedeLogin() {
    sessP.then(function (u) {
      if (u && !u.is_anonymous) return;
      var abre = function () { try { window.ZLOGIN(function () { if (window.nickAsk && localStorage.getItem("za_nick_ok") !== "1") window.nickAsk() }) } catch (e) {} };
      if (document.body) abre(); else document.addEventListener("DOMContentLoaded", abre);
    });
  }
  pedeLogin();
})();
