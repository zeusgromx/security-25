# Security Report — demo shop — 2026-12-10

Summary: **20 fixed**, 2 already in place / not applicable, 3 to do on the server or by hand.
Tests: **13/13 passed** (`npm test`), plus live requests against the running server.

| # | Check | Status | Evidence / file | Note |
|---|-------|--------|-----------------|------|
| 1 | Authentication | 🔧 | `POST /login` | One generic error, random 256-bit session token, 1 h expiry, regenerated on login |
| 2 | API keys | 🔧 | `PAYMENT_API_SECRET` | Moved to env var, no longer echoed in responses |
| 3 | Database | ⚠️ | — | Demo uses in-memory SQLite; in production use a least-privilege DB user |
| 4 | HTTPS | 🔧 | redirect middleware | HTTP→HTTPS redirect + HSTS when `NODE_ENV=production` |
| 5 | Password hashing | 🔧 | `hashPassword()` | Unsalted MD5 → salted scrypt, timing-safe compare |
| 6 | Server-side validation | 🔧 | `isEmail`, `isText`, checkout | Types, lengths, catalog allow-list, qty 1–10, 10 kb body limit |
| 7 | XSS | 🔧 | `GET /comments` | Output escaped + strict CSP |
| 8 | Logging | 🔧 | `audit()` | Failed logins, 403s, CSRF blocks, rate limits, user deletion logged |
| 9 | Admin routes / IDOR | 🔧 | `requireAdmin`, `/orders/:id` | Auth + role checks; orders only visible to their owner |
| 10 | Parameterized queries | 🔧 | `/login`, `/orders/:id` | All SQL uses placeholders |
| 11 | Environment variables | 🔧 | `.env.example` | Real-looking values removed; `.env` git-ignored |
| 12 | Rate limiting | 🔧 | `rateLimit()` | Login: 5 failed attempts / 15 min; comments: 20/min |
| 13 | CORS | 🔧 | `cors({ origin })` | Allow-list from `ALLOWED_ORIGINS`, empty by default |
| 14 | Security headers | 🔧 | headers middleware | CSP, XFO, nosniff, Referrer-Policy, Permissions-Policy, COOP; `X-Powered-By` off |
| 15 | Session cookies | 🔧 | `Set-Cookie` | HttpOnly, SameSite=Strict, Max-Age, Secure in production |
| 16 | CSRF | 🔧 | origin check | Cross-site POSTs blocked; delete is now `POST` |
| 17 | Password reset | ✅ | — | No reset flow in this app |
| 18 | Uploads | 🔧 | `multer` config | PNG/JPEG only, 2 MB, random filenames, stored in `storage/` outside the web root |
| 19 | Price validation | 🔧 | `/checkout` | Server-side catalog in integer cents; client `total` ignored |
| 20 | Debug | 🔧 | error handler | Generic message to users, details in server logs |
| 21 | Vulnerable dependencies | ✅ | `npm audit` | 0 vulnerabilities |
| 22 | Unused packages | 🔧 | `package.json` | `lodash` removed (never required) |
| 23 | Exposed files | 🔧 | `express.static` | Only `public/` served; `/server.js`, `/package.json`, `/.env.example` → 404 |
| 24 | Secrets in git history | ⚠️ | first commit of the demo | Payment secret and `DB_PASSWORD=root` are in history |
| 25 | Rotate leaked keys | ⚠️ | — | Revoke `PAYMENT_API_SECRET` at the payment provider and issue a new one |

## Fixed vulnerabilities (by severity)

1. **Critical:** SQL injection in `/login` and `/orders/:id` (login bypass with `' OR '1'='1`).
2. **Critical:** Admin endpoints with no auth; destructive `GET /admin/users/:id/delete`.
3. **Critical:** Client-controlled price at checkout (a `-100` charge was accepted).
4. **High:** Whole project folder served statically (source and config downloadable).
5. **High:** Unrestricted uploads to a public folder with client filenames.
6. **High:** IDOR on orders, stored XSS in comments, MD5 passwords.
7. **Medium:** Open CORS with credentials, no rate limit, insecure cookie, stack traces, missing headers.

## Test results

- Automated: `test/security.test.js`, 13 tests, all passing.
- Live (`localhost:3100`): SQLi login → 422, `/orders/2` anonymous → 401, `/package.json` → 404,
  checkout with `total: -100` → charged the real price (1499.99), `.env.example` upload → 415,
  CSP and `X-Frame-Options: DENY` present.

## Manual steps before going live

- Set `NODE_ENV=production`, `PAYMENT_API_SECRET`, `ADMIN_PASSWORD`, `ALLOWED_ORIGINS` on the host.
- Revoke and rotate the payment secret that was committed (#24, #25).
- Rewriting git history needs your approval (`git filter-repo`); rotating the key is what matters most.
- Use a real database with a least-privilege user and encrypted backups (#3).

## Remaining risks

- In-memory sessions and rate-limit counters reset on restart and don't work across several instances; use Redis or your session store in production.
- No 2FA for the admin account yet.
