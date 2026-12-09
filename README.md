# 🛡️ security-25

**Your AI agent wrote the app. Now make it secure before you ship it.**

`security-25` is a skill for AI coding agents (Claude Code, and any agent that reads
markdown instructions) that runs a **25-point security audit on your project, fixes
what it finds, tests the fixes and writes a report**, adapting each check to your stack.

> Built for vibe-coded apps, side projects and MVPs: the ones that go live with
> `CORS: *`, a hard-coded API key and an admin route anyone can open.

🇹🇷 [Türkçe README](README.tr.md)

![security-25 finding and fixing holes in the demo app](assets/demo.gif)

<sub>Condensed replay of a real run on [`demo/`](demo): attacks before, the audit, the same attacks after. Full result: [`examples/demo-hardened/`](examples/demo-hardened) and its [security report](examples/demo-hardened/SECURITY-REPORT.md).</sub>

---

## What it does

```
You:   "Secure my app before launch"
Agent: 1. Discover  → stack, routes, auth, uploads, payments
       2. Audit     → 25 checks (in parallel subagents on big projects)
       3. Verify    → confirms every finding in code, skips false positives
       4. Fix       → smallest change that closes each hole
       5. Test      → writes security tests + hits the running server
       6. Report    → SECURITY-REPORT.md: ✅ already ok / 🔧 fixed / ⚠️ manual step
```

It **never** commits, deploys, revokes keys or rewrites git history without asking you,
and never prints your `.env` values.

## The 25 checks

| # | Check | # | Check |
|---|-------|---|-------|
| 1 | Strong authentication (2FA, no enumeration) | 14 | Security headers (CSP, HSTS…) |
| 2 | API keys hidden from code & client | 15 | Secure session cookies |
| 3 | Database locked down (least privilege, RLS) | 16 | CSRF protection |
| 4 | HTTPS enforced | 17 | Expiring, single-use password reset |
| 5 | Passwords hashed (bcrypt/argon2) | 18 | Upload type & size limits |
| 6 | Server-side validation | 19 | Price & payment validated on the server |
| 7 | XSS protection | 20 | Debug off in production |
| 8 | Suspicious activity logged | 21 | Vulnerable dependencies updated |
| 9 | Admin routes & IDOR | 22 | Unused packages removed |
| 10 | Parameterized queries (no SQLi) | 23 | Exposed files (`.env`, `.git`, backups) |
| 11 | Environment variables | 24 | Secrets in git history |
| 12 | Rate limiting | 25 | Leaked keys revoked & rotated |
| 13 | CORS restricted | | |

Full details for each check: [`SKILL.md`](plugins/security-25/skills/security-25/SKILL.md).

Works with Laravel, Node/Express, Next.js, Django, Rails, Go, Supabase, Firebase and more.

## Install

### Claude Code (plugin)

```
/plugin marketplace add zeusgromx/security-25
/plugin install security-25@security-25
```

Turkish version: `/plugin install guvenlik-25@security-25`

### Claude Code (manual)

Copy the skill folder into your skills directory:

```bash
git clone https://github.com/zeusgromx/security-25
cp -r security-25/plugins/security-25/skills/security-25 ~/.claude/skills/
```

### Other agents (Cursor, Codex, Copilot, Gemini CLI…)

The skill is plain markdown. Point your agent at
[`SKILL.md`](plugins/security-25/skills/security-25/SKILL.md) or paste it into your
rules/`AGENTS.md` file and ask it to run the audit.

## Use

Open your project and say:

- "Secure my app before launch"
- "Run the 25-point security audit"
- "Is this project safe to deploy?"

## Try it on the vulnerable demo

[`demo/`](demo) is a tiny Express shop with **18 security holes planted on purpose**
(SQL injection, IDOR, stored XSS, MD5 passwords, client-side prices, open uploads…).
See [`demo/EXPECTED-FINDINGS.md`](demo/EXPECTED-FINDINGS.md).

```bash
cd demo && npm install && npm start
# then ask your agent: "Run the 25-point security audit on this project"
```

After the audit it looks like [`examples/demo-hardened/`](examples/demo-hardened):
20 fixes, 13 passing security tests (`npm test`) and a
[`SECURITY-REPORT.md`](examples/demo-hardened/SECURITY-REPORT.md).

⚠️ Never deploy the demo.

## Disclaimer

This skill makes an AI agent much more thorough, but it is not a replacement for a
professional penetration test. Review every change it makes.

## Contributing

New checks, stack-specific hints, translations and demo apps for other stacks are
very welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)

If this saved you from a bad day in production, a ⭐ helps others find it.
