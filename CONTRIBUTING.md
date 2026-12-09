# Contributing

Thanks for helping make AI-built apps safer!

- **New or better checks:** edit `plugins/security-25/skills/security-25/SKILL.md`
  (and the Turkish one in `plugins/guvenlik-25/` if you can; otherwise mention it in the PR).
- **Stack-specific hints:** short, concrete hints (file names, config keys, middleware)
  for frameworks we don't cover well yet.
- **Translations:** add `README.<lang>.md` and link it in the language row of every README.
  The skill itself does not need translating: it answers in the user's language.
- **Demo apps:** intentionally vulnerable demos for other stacks (Next.js, Django,
  Laravel…) go in `demo-<stack>/` with an `EXPECTED-FINDINGS.md`
  (see `demo/` and `demo-nextjs-supabase/`).

Keep the skill concise: agents read every word of it on every run.
Never commit real secrets, even in demos.
