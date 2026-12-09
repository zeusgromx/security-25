// ⚠️ INTENTIONALLY VULNERABLE DEMO APP — DO NOT DEPLOY.
// This tiny shop exists so you can watch the security-25 skill find and fix
// real-world mistakes. Every hole here is on purpose.
// Run: npm install && npm start   (Node 22.13+ for the built-in node:sqlite)

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const app = express();

// Hard-coded secret in source code.
const PAYMENT_API_SECRET = "demo-hardcoded-payment-secret-do-not-use";
const SESSION_SECRET = "changeme";

// CORS wide open, with credentials.
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Whole project folder served as static files (exposes .env, package.json, db...).
app.use(express.static(__dirname));

const db = new DatabaseSync(":memory:");
db.exec(`
  CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, password TEXT, role TEXT);
  CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, product TEXT, total REAL);
  CREATE TABLE comments (id INTEGER PRIMARY KEY, body TEXT);
`);

// Passwords stored as unsalted MD5.
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
db.prepare("INSERT INTO users (email, password, role) VALUES (?, ?, ?)").run("admin@example.com", md5("admin123"), "admin");
db.prepare("INSERT INTO users (email, password, role) VALUES (?, ?, ?)").run("alice@example.com", md5("password"), "user");
db.prepare("INSERT INTO orders (user_id, product, total) VALUES (1, 'Laptop', 1499.99), (2, 'Mouse', 19.99)").run();

const sessions = {}; // token -> userId, never expires

function currentUser(req) {
  const token = (req.headers.cookie || "").split("session=")[1];
  const id = sessions[token];
  return id ? db.prepare("SELECT * FROM users WHERE id = ?").get(id) : null;
}

// Login: SQL injection, account enumeration, no rate limit, insecure cookie.
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare(`SELECT * FROM users WHERE email = '${email}'`).get();
  if (!user) return res.status(404).send("No account with that email");
  if (user.password !== md5(password || "")) return res.status(401).send("Wrong password");
  const token = String(Date.now());
  sessions[token] = user.id;
  res.setHeader("Set-Cookie", `session=${token}; Path=/`);
  res.send("Logged in");
});

// IDOR: any logged-in (or not!) user can read any order by changing the id.
app.get("/orders/:id", (req, res) => {
  res.json(db.prepare(`SELECT * FROM orders WHERE id = ${req.params.id}`).get());
});

// Price trusted from the client.
app.post("/checkout", (req, res) => {
  const user = currentUser(req);
  const { product, total } = req.body;
  db.prepare("INSERT INTO orders (user_id, product, total) VALUES (?, ?, ?)").run(user?.id ?? 0, product, total);
  res.send(`Charged ${total} using key ${PAYMENT_API_SECRET.slice(0, 6)}...`);
});

// Stored XSS: comments rendered without escaping.
app.post("/comments", (req, res) => {
  db.prepare("INSERT INTO comments (body) VALUES (?)").run(req.body.body);
  res.redirect("/comments");
});
app.get("/comments", (_req, res) => {
  const rows = db.prepare("SELECT body FROM comments").all();
  res.send(`<h1>Comments</h1>${rows.map((r) => `<p>${r.body}</p>`).join("")}
    <form method="post"><input name="body"><button>Post</button></form>`);
});

// Admin route with no authorization check, and a destructive GET.
app.get("/admin/users", (_req, res) => res.json(db.prepare("SELECT * FROM users").all()));
app.get("/admin/users/:id/delete", (req, res) => {
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.send("deleted");
});

// Uploads: any type, any size, original filename, stored in a public folder.
const upload = multer({
  storage: multer.diskStorage({
    destination: __dirname + "/public/uploads",
    filename: (_req, file, cb) => cb(null, file.originalname),
  }),
});
app.post("/upload", upload.single("file"), (req, res) => res.send(`/public/uploads/${req.file.originalname}`));

// Debug: stack traces sent to the user.
app.use((err, _req, res, _next) => res.status(500).send(`<pre>${err.stack}</pre>`));

app.listen(3000, () => console.log("Vulnerable demo on http://localhost:3000 (session secret: " + SESSION_SECRET + ")"));
