// roda a Edge Function "conferir-partida" (código copiado da produção) no Node, apontando para o Supabase de mentira
import http from "node:http";
const MINI = "http://localhost:54321";
const k = await (await fetch(MINI + "/__ctl/chaves")).json();
const ENV = { SUPABASE_URL: MINI, SUPABASE_SERVICE_ROLE_KEY: k.service, SUPABASE_ANON_KEY: k.anon };
globalThis.Deno = {
  env: { get: (n) => ENV[n] },
  serve(h) {
    http.createServer(async (req, res) => {
      let body = ""; req.on("data", (c) => (body += c));
      req.on("end", async () => {
        try {
          const r = new Request("http://edge" + req.url, { method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : body });
          const out = await h(r);
          const tx = await out.text(); console.log("pedido", req.url, "->", out.status, tx.slice(0, 300));
          res.writeHead(out.status, Object.fromEntries(out.headers)); res.end(tx);
        } catch (e) { res.writeHead(500); res.end(String(e)); }
      });
    }).listen(54322, () => console.log("edge conferir-partida em 54322"));
  },
};
// No Deno o fetch não depende dos relógios globais; no Node depende. A função troca setTimeout por um
// falso ao montar o motor: aqui os relógios ficam travados (o def() da função cai no catch e mantém os do Node).
for (const k of ["setTimeout", "setInterval", "clearTimeout", "clearInterval"]) Object.defineProperty(globalThis, k, { value: globalThis[k], writable: false, configurable: false });
// o global do Deno é um EventTarget (window.addEventListener existe); o do Node não
if (typeof globalThis.addEventListener !== "function") { const et = new EventTarget(); for (const k of ["addEventListener", "removeEventListener", "dispatchEvent"]) globalThis[k] = et[k].bind(et); }
process.on("uncaughtException", (e) => console.log("aviso (timer do motor):", String(e && e.message || e).slice(0, 120)));
await import("./edge_conferir.ts");
