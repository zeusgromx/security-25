---
name: security-25
description: Runs a 25-point security audit and hardening pass on a web project (authentication, API keys, database, HTTPS, password hashing, server-side validation, XSS, logging/monitoring, admin routes, parameterized queries, environment variables, rate limiting, CORS, security headers, cookies, CSRF, password reset, upload limits, price/payment validation, debug mode, vulnerable dependencies, unused packages, exposed files, secrets in git history, key rotation), tests the protections and writes a report. Use when the user says "secure my app", "security audit", "harden this project", "check for vulnerabilities", "is my app safe to launch", "run the 25 checks" or similar.
---

# 25-Point Security Audit & Hardening

When the user asks me to secure a project, I apply these 25 checks **to that project**:
audit each one, fix what is broken, test the protections and write a report.
I adapt every check to the stack in front of me (Laravel, Node/Express, Next.js,
Django, Rails, Go, Supabase/Firebase, etc.). Framework hints below are examples,
not the only option.

I answer and write the report in the user's language.

## Workflow

1. **Discover.** Map the stack, every entry point (routes, API handlers, server
   actions, webhooks, cron jobs, queues), the auth method, file uploads and payment flows.
2. **Audit in parallel.** For a large project, split the checks across 3–4 read-only
   subagents. Each reports `file:line` + severity + exploit scenario + concrete fix:
   - A: 1, 5, 9, 12, 15, 16, 17 (identity, sessions, authorization, limits, CSRF, reset)
   - B: 6, 7, 10, 18, 19 (validation, XSS, SQL, uploads, money)
   - C: 2, 3, 4, 8, 11, 13, 14, 20 (secrets, DB, HTTPS, logging, env, CORS, headers, debug)
   - Me: 21–25 (dependencies, packages, exposed files, git history, rotation)
3. **Verify, then fix.** Confirm every finding in the code myself; never "fix" a false
   positive. Make the smallest change that closes the hole and keep the existing structure.
4. **Test.** Write automated tests (e.g. `tests/Security*.test.ts`,
   `tests/Feature/Security*Test.php`) and send real requests to a running local server
   (headers, 401/403/404/419/429 responses, exposed files).
5. **Report.** Write `SECURITY-REPORT.md` in the project: status for every check
   (✅ already in place / 🔧 fixed / ⚠️ must be done on the server or by hand),
   evidence, and remaining risks.

## Boundaries

- Commit, push, deploy, revoke keys, delete accounts, change a live server:
  **never without the user's explicit approval.** I cannot revoke a leaked key myself;
  I say where to revoke it and what to replace it with.
- Never print `.env` values in chat; report only key names and "set/empty".
- Rewriting git history (filter-repo, force push) is irreversible: ask first.

## The 25 checks

1. **Strong authentication** — strong password policy, 2FA (required for admins),
   disabled users rejected on every request, no account enumeration (same error
   message), session regenerated on login, safe "remember me".
2. **Hide API keys** — no keys hard-coded in source, client JS or public files;
   keys stored in the DB are encrypted; never echoed back into forms (mask them);
   never logged; only truly public keys reach the client (watch `NEXT_PUBLIC_`,
   `VITE_`, `REACT_APP_` prefixes).
3. **Secure the database** — app uses a least-privilege user, not root; DB not
   reachable from the internet; row-level security on (Supabase/Firebase rules not
   open); sensitive columns encrypted; backups encrypted and outside the web root.
4. **Force HTTPS** — scheme forced to https in production, HTTP→HTTPS redirect, HSTS,
   secure cookies.
5. **Hash passwords** — bcrypt/argon2/scrypt; nothing reversible, no MD5/SHA1.
   Third-party credentials the app must reuse are **encrypted**, not hashed.
6. **Validate on the server** — every write goes through a schema/validator
   (zod, FormRequest, serializers…); no mass assignment of the raw request body;
   length, type, enum, numeric range and existence checks.
7. **XSS protection** — escaped output; review every `innerHTML`,
   `dangerouslySetInnerHTML`, `v-html`, `x-html`, `{!! !!}`, `|safe`; no SVG uploads
   served inline; Content-Security-Policy.
8. **Log and watch suspicious activity** — failed logins, lockouts, 2FA failures,
   403s, role/password/settings changes, backup download/restore, exports and user
   deletion are logged; logs visible to admins only; alert above a threshold.
9. **Lock down admin routes** — every route has auth + authorization (policy/permission);
   no IDOR (users can't access others' records by changing an ID); no privilege
   escalation when assigning roles (users can't edit their own `is_admin`/`role`);
   server actions and API routes re-check auth themselves (middleware alone is not
   enough; never trust a role from a cookie/header the client sets); no filtering of
   other users' data in the browser; re-confirm password for dangerous actions.
10. **Parameterized queries** — no user input concatenated into SQL (`raw`, `whereRaw`,
    `orderByRaw`, template-string queries, Supabase/PostgREST `.or()`/`.filter()`
    strings); sort columns allow-listed.
11. **Check environment variables** — `.env` not in git; `.env.example` contains no real
    values; production values correct (debug off, correct URL, app key set, log level,
    DB user, secure session cookie); a missing variable fails safe.
12. **Rate limiting** — login, 2FA, password reset, public endpoints and expensive
    operations (export, import, AI/LLM calls, outbound requests) are throttled.
13. **Restrict CORS** — off if there is no cross-origin API; otherwise known origins only,
    never `*` with credentials.
14. **Security headers** — CSP, HSTS, X-Frame-Options/frame-ancestors,
    X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP;
    `X-Powered-By` and server version hidden; headers also present on error and
    download responses.
15. **Session cookies** — Secure, HttpOnly, SameSite=Lax/Strict, sensible lifetime,
    session data encrypted, other sessions invalidated on password change.
16. **CSRF** — every state change uses POST/PUT/PATCH/DELETE + token (or SameSite +
    origin check); no GET for delete/logout; every CSRF exemption is justified
    (e.g. signed webhook).
17. **Expiring password reset** — token short-lived (≤60 min), single-use, rate-limited;
    response never reveals whether the email exists.
18. **Upload type and size** — MIME + extension allow-list, max size, image dimension
    limit, filename generated server-side, uploads stored where they can't execute,
    private files served through an authorization check, no path traversal.
19. **Price and payment validation** — amounts computed on the server, client totals
    never trusted; negative/huge values, discount > price, payment > balance blocked;
    currency allow-listed; payment status changes authorized and webhook signatures
    verified; decimal/integer cents, never floats.
20. **Debug off in production** — debug mode off; no leftover `console.log` of secrets,
    `dd`/`dump`/`var_dump`/`phpinfo`/`print`; debug toolbars disabled; raw exception
    messages and stack traces never shown to users.
21. **Update vulnerable dependencies** — `npm audit`, `pnpm audit`, `composer audit`,
    `pip-audit`, `bundle audit`, `govulncheck`; upgrade to patched versions, run tests.
22. **Remove unused packages** — find packages never referenced in code; check config,
    providers and scripts before removing.
23. **Find exposed files** — in the web root: `.env`, `.git`, backups (`*.bak`, `*.sql`,
    `*.zip`), logs, `phpinfo`, source maps in production, test/debug scripts;
    confirm with real requests to the running server.
24. **Search git history for leaks** — secret/password/token patterns in all commits
    (`git log -p --all`, or gitleaks/trufflehog if installed); was `.env` ever committed?
25. **Revoke and rotate leaked keys** — list every leaked secret, where to revoke it
    (provider dashboard) and where the new one goes; warn that rotating the app
    encryption key affects encrypted data; history cleanup only with approval.

## Report template

```markdown
# Security Report — <project> — <date>
Summary: X fixed, Y already in place, Z to do on the server. Tests: N passed.
| # | Check | Status | Evidence / file | Note |
## Fixed vulnerabilities (by severity)
## Test results (automated tests + live requests)
## Manual steps before going live
## Remaining risks
```
