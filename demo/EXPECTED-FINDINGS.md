# Expected findings in the demo app

These are the holes planted on purpose in `server.js`. A good run of the
`security-25` skill should find (and fix) at least these:

| # | Check | Where | What is wrong |
|---|-------|-------|---------------|
| 1 | Authentication | `POST /login` | Different messages reveal whether an email exists; tokens never expire |
| 2 | API keys | `PAYMENT_API_SECRET` | Secret hard-coded in source and partly echoed in a response |
| 5 | Password hashing | `md5()` | Unsalted MD5 instead of bcrypt/argon2 |
| 6 | Server-side validation | `POST /checkout`, `POST /comments` | No schema validation at all |
| 7 | XSS | `GET /comments` | Stored comments rendered as raw HTML |
| 9 | Admin routes / IDOR | `/admin/users`, `/orders/:id` | No auth or ownership checks |
| 10 | Parameterized queries | `/login`, `/orders/:id` | String-built SQL → SQL injection (`' OR '1'='1`) |
| 11 | Environment variables | `.env.example` | Real-looking values, `DEBUG=true`, root DB user |
| 12 | Rate limiting | `POST /login` | Unlimited brute force |
| 13 | CORS | `cors({ origin: true, credentials: true })` | Any origin, with cookies |
| 14 | Security headers | whole app | No CSP/HSTS/frame-ancestors, `X-Powered-By: Express` |
| 15 | Session cookies | `Set-Cookie` | No `HttpOnly`, `Secure`, `SameSite`; predictable token |
| 16 | CSRF | `GET /admin/users/:id/delete` | Destructive GET, no tokens anywhere |
| 18 | Uploads | `POST /upload` | Any type/size, client filename (path traversal), public folder |
| 19 | Price validation | `POST /checkout` | Client-supplied `total` is trusted (try `-100`) |
| 20 | Debug | error handler | Stack traces sent to users |
| 22 | Unused packages | `lodash` | Installed but never used |
| 23 | Exposed files | `express.static(__dirname)` | `/server.js`, `/package.json`, `/.env.example` are downloadable |

Try it:

```bash
cd demo && npm install && npm start
# then, in Claude Code inside this folder:
# "Run the 25-point security audit on this project"
```
