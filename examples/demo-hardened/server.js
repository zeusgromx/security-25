// Demo shop — hardened by the security-25 skill. See SECURITY-REPORT.md.
// Run: npm start   (Node 22.13+ for the built-in node:sqlite)

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const PROD = process.env.NODE_ENV === "production";
const PORT = Number(process.env.PORT) || 3000;
// #2 / #11: secrets come from the environment, never from source code.
const PAYMENT_API_SECRET = process.env.PAYMENT_API_SECRET || "";
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "").split(",").filter(Boolean);
const UPLOAD_DIR = path.join(__dirname, "storage", "uploads"); // #18: outside the web root
require("node:fs").mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.disable("x-powered-by"); // #14
if (PROD) app.set("trust proxy", 1);

// #4: force HTTPS in production.
app.use((req, res, next) => {
  if (PROD && !req.secure) return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
  next();
});

// #14: security headers on every response (errors and downloads included).
app.use((_req, res, next) => {
  res.set({
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cross-Origin-Opener-Policy": "same-origin",
  });
  if (PROD) res.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
});

// #13: CORS only for known origins (none by default).
app.use(cors({ origin: (o, cb) => cb(null, !o || ALLOWED_ORIGINS.includes(o)), credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));

// #23: only the public/ folder is served, never the project root.
app.use(express.static(path.join(__dirname, "public"), { dotfiles: "deny" }));

const db = new DatabaseSync(":memory:");
db.exec(`
  CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, password TEXT, role TEXT);
  CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, product TEXT, qty INTEGER, total_cents INTEGER);
  CREATE TABLE comments (id INTEGER PRIMARY KEY, body TEXT);
`);

// #5: salted scrypt instead of MD5.
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return `${salt.toString("hex")}:${crypto.scryptSync(pw, salt, 64).toString("hex")}`;
}
function verifyPassword(pw, stored) {
  const [salt, hash] = stored.split(":");
  const test = crypto.scryptSync(pw, Buffer.from(salt, "hex"), 64);
  return crypto.timingSafeEqual(test, Buffer.from(hash, "hex"));
}
const DUMMY_HASH = hashPassword(crypto.randomBytes(8).toString("hex"));

db.prepare("INSERT INTO users (email, password, role) VALUES (?, ?, ?)").run("admin@example.com", hashPassword(process.env.ADMIN_PASSWORD || crypto.randomBytes(12).toString("hex")), "admin");
db.prepare("INSERT INTO users (email, password, role) VALUES (?, ?, ?)").run("alice@example.com", hashPassword("correct horse battery staple"), "user");
db.prepare("INSERT INTO orders (user_id, product, qty, total_cents) VALUES (1, 'laptop', 1, 149999), (2, 'mouse', 1, 1999)").run();

// #19: prices live on the server, in integer cents.
const CATALOG = { laptop: 149999, mouse: 1999, keyboard: 4999 };

// #8: security events logged (stdout here; ship to your log pipeline).
const audit = (event, data) => console.log(JSON.stringify({ at: new Date().toISOString(), event, ...data }));

// #1 / #15: random, expiring sessions in an HttpOnly, SameSite=Strict cookie.
const SESSION_TTL_MS = 60 * 60 * 1000;
const sessions = new Map(); // token -> { userId, expires }
function readCookie(req, name) {
  const m = (req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
}
function currentUser(req) {
  const token = readCookie(req, "session");
  const s = token && sessions.get(token);
  if (!s || s.expires < Date.now()) return null;
  return db.prepare("SELECT id, email, role FROM users WHERE id = ?").get(s.userId) || null;
}
const requireAuth = (req, res, next) => (req.user = currentUser(req)) ? next() : res.status(401).send("Login required");
// #9: admin routes need an admin.
const requireAdmin = (req, res, next) => {
  req.user = currentUser(req);
  if (!req.user) return res.status(401).send("Login required");
  if (req.user.role !== "admin") { audit("forbidden", { userId: req.user.id, path: req.path }); return res.status(403).send("Forbidden"); }
  next();
};

// #16: state-changing requests must come from our own origin (plus SameSite=Strict cookies).
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (origin && origin !== `${req.protocol}://${req.headers.host}` && !ALLOWED_ORIGINS.includes(origin)) {
    audit("csrf_blocked", { origin, path: req.path });
    return res.status(403).send("Cross-site request blocked");
  }
  next();
});

// #12: simple fixed-window rate limiter. With failedOnly, only 4xx/5xx responses count.
function rateLimit(max, windowMs, { failedOnly = false } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    let h = hits.get(key);
    if (!h || h.reset < now) hits.set(key, (h = { n: 0, reset: now + windowMs }));
    if (h.n >= max) { audit("rate_limited", { ip: req.ip, path: req.path }); return res.status(429).send("Too many requests"); }
    if (failedOnly) res.on("finish", () => { if (res.statusCode >= 400) h.n++; });
    else h.n++;
    next();
  };
}

// #6: small validators.
const isEmail = (v) => typeof v === "string" && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isText = (v, max) => typeof v === "string" && v.trim().length > 0 && v.length <= max;

// #1 / #10 / #12: parameterized login, one generic error, rate limited.
app.post("/login", rateLimit(5, 15 * 60 * 1000, { failedOnly: true }), (req, res) => {
  const { email, password } = req.body || {};
  if (!isEmail(email) || !isText(password, 200)) return res.status(422).send("Invalid input");
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  const ok = verifyPassword(password, user ? user.password : DUMMY_HASH) && !!user;
  if (!ok) { audit("login_failed", { email, ip: req.ip }); return res.status(401).send("Invalid email or password"); }
  const old = readCookie(req, "session");
  if (old) sessions.delete(old); // regenerate session on login
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { userId: user.id, expires: Date.now() + SESSION_TTL_MS });
  res.setHeader("Set-Cookie", `session=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_MS / 1000}${PROD ? "; Secure" : ""}`);
  audit("login_ok", { userId: user.id });
  res.send("Logged in");
});

// #9 / #10: only your own orders, parameterized.
app.get("/orders/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(404).send("Not found");
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  if (!order || (order.user_id !== req.user.id && req.user.role !== "admin")) return res.status(404).send("Not found");
  res.json(order);
});

// #19: total computed on the server, client total ignored.
app.post("/checkout", requireAuth, (req, res) => {
  const { product, qty = 1 } = req.body || {};
  const q = Number(qty);
  if (!Object.hasOwn(CATALOG, product) || !Number.isInteger(q) || q < 1 || q > 10) return res.status(422).send("Invalid order");
  const totalCents = CATALOG[product] * q;
  db.prepare("INSERT INTO orders (user_id, product, qty, total_cents) VALUES (?, ?, ?, ?)").run(req.user.id, product, q, totalCents);
  res.send(`Order placed: ${q} x ${product} = ${(totalCents / 100).toFixed(2)}`);
});

// #7: escape everything rendered into HTML.
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
app.post("/comments", requireAuth, rateLimit(20, 60 * 1000), (req, res) => {
  if (!isText(req.body?.body, 500)) return res.status(422).send("Invalid comment");
  db.prepare("INSERT INTO comments (body) VALUES (?)").run(req.body.body);
  res.redirect(303, "/comments");
});
app.get("/comments", (_req, res) => {
  const rows = db.prepare("SELECT body FROM comments").all();
  res.send(`<h1>Comments</h1>${rows.map((r) => `<p>${escapeHtml(r.body)}</p>`).join("")}
    <form method="post"><input name="body" maxlength="500"><button>Post</button></form>`);
});

// #9 / #16: admin only, no password hashes, delete is a POST.
app.get("/admin/users", requireAdmin, (_req, res) => res.json(db.prepare("SELECT id, email, role FROM users").all()));
app.post("/admin/users/:id/delete", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id === req.user.id) return res.status(422).send("Invalid user");
  db.prepare("DELETE FROM users WHERE id = ?").run(id);
  audit("user_deleted", { by: req.user.id, id });
  res.send("deleted");
});

// #18: images only, 2 MB max, server-generated names, stored outside the web root.
const ALLOWED_UPLOADS = { "image/png": ".png", "image/jpeg": ".jpg" };
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED_UPLOADS[file.mimetype]),
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const ok = ALLOWED_UPLOADS[file.mimetype] && [".png", ".jpg", ".jpeg"].includes(ext);
    cb(ok ? null : Object.assign(new Error("Only PNG/JPEG images are allowed"), { status: 415 }), !!ok);
  },
});
app.post("/upload", requireAuth, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(422).send("No file");
  res.json({ id: path.basename(req.file.filename) });
});

// #20: generic errors for users, details only in server logs.
app.use((err, req, res, _next) => {
  const status = err.status || (err.code === "LIMIT_FILE_SIZE" ? 413 : 500);
  if (status >= 500) audit("error", { path: req.path, message: err.message });
  res.status(status).send(status >= 500 ? "Something went wrong" : err.message);
});

if (PROD && !PAYMENT_API_SECRET) console.warn("PAYMENT_API_SECRET is not set");

if (require.main === module) {
  app.listen(PORT, () => console.log(`Demo shop on http://localhost:${PORT}`));
}
module.exports = app;
