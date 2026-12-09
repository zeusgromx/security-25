const { test, before, after } = require("node:test");
const assert = require("node:assert");
const app = require("../server");

let server, base;
before(() => new Promise((r) => { server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; r(); }); }));
after(() => server.close());

const post = (path, body, headers = {}) =>
  fetch(base + path, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), redirect: "manual" });
async function login(email = "alice@example.com", password = "correct horse battery staple") {
  const r = await post("/login", { email, password });
  return r.headers.get("set-cookie")?.split(";")[0];
}

test("SQL injection in login is rejected", async () => {
  const r = await post("/login", { email: "x' OR '1'='1", password: "x" });
  assert.notStrictEqual(r.status, 200);
});

test("same error for unknown email and wrong password (no enumeration)", async () => {
  const a = await post("/login", { email: "nobody@example.com", password: "x" });
  const b = await post("/login", { email: "admin@example.com", password: "x" });
  assert.strictEqual(a.status, 401);
  assert.strictEqual(await a.text(), await b.text());
});

test("session cookie is HttpOnly and SameSite=Strict", async () => {
  const r = await post("/login", { email: "alice@example.com", password: "correct horse battery staple" });
  const c = r.headers.get("set-cookie");
  assert.match(c, /HttpOnly/);
  assert.match(c, /SameSite=Strict/);
});

test("orders: anonymous gets 401, other user's order is 404 (no IDOR)", async () => {
  assert.strictEqual((await fetch(base + "/orders/1")).status, 401);
  const cookie = await login();
  assert.strictEqual((await fetch(base + "/orders/1", { headers: { cookie } })).status, 404);
  assert.strictEqual((await fetch(base + "/orders/2", { headers: { cookie } })).status, 200);
});

test("checkout ignores client total and rejects bad input", async () => {
  const cookie = await login();
  const ok = await post("/checkout", { product: "mouse", qty: 2, total: -100 }, { cookie });
  assert.match(await ok.text(), /= 39\.98/);
  assert.strictEqual((await post("/checkout", { product: "mouse", qty: -5 }, { cookie })).status, 422);
});

test("admin routes need an admin", async () => {
  assert.strictEqual((await fetch(base + "/admin/users")).status, 401);
  const cookie = await login();
  assert.strictEqual((await fetch(base + "/admin/users", { headers: { cookie } })).status, 403);
  assert.strictEqual((await fetch(base + "/admin/users/2/delete")).status, 404); // no destructive GET
});

test("stored XSS is escaped", async () => {
  const cookie = await login();
  await fetch(base + "/comments", { method: "POST", headers: { cookie, "content-type": "application/x-www-form-urlencoded" }, body: "body=<script>alert(1)</script>", redirect: "manual" });
  const html = await (await fetch(base + "/comments")).text();
  assert.ok(!html.includes("<script>alert(1)</script>"));
  assert.ok(html.includes("&lt;script&gt;"));
});

test("cross-site POST is blocked", async () => {
  const cookie = await login();
  const r = await post("/checkout", { product: "mouse" }, { cookie, origin: "https://evil.example" });
  assert.strictEqual(r.status, 403);
});

test("security headers present, X-Powered-By hidden", async () => {
  const r = await fetch(base + "/comments");
  assert.ok(r.headers.get("content-security-policy"));
  assert.strictEqual(r.headers.get("x-frame-options"), "DENY");
  assert.strictEqual(r.headers.get("x-content-type-options"), "nosniff");
  assert.strictEqual(r.headers.get("x-powered-by"), null);
});

test("source and config files are not downloadable", async () => {
  for (const f of ["/server.js", "/package.json", "/.env.example"]) {
    assert.strictEqual((await fetch(base + f)).status, 404, f);
  }
});

test("uploads: non-images rejected", async () => {
  const cookie = await login();
  const fd = new FormData();
  fd.append("file", new Blob(["<?php system($_GET['c']);"], { type: "application/x-php" }), "../shell.php");
  const r = await fetch(base + "/upload", { method: "POST", headers: { cookie }, body: fd });
  assert.strictEqual(r.status, 415);
});

test("login is rate limited", async () => {
  let last;
  for (let i = 0; i < 8; i++) last = await post("/login", { email: "admin@example.com", password: "guess" + i });
  assert.strictEqual(last.status, 429);
});

test("errors do not leak stack traces", async () => {
  const r = await fetch(base + "/login", { method: "POST", headers: { "content-type": "application/json" }, body: "{bad json" });
  const t = await r.text();
  assert.ok(!/at .*\.js:\d+/.test(t), "stack trace leaked");
});
