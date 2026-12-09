# Expected findings: Next.js + Supabase demo

⚠️ Intentionally vulnerable. Never deploy it.

This is the stack most vibe-coded apps use, and these are the mistakes they ship with most
often. A good run of the `security-25` skill should find (and fix) at least these:

| # | Check | Where | What is wrong |
|---|-------|-------|---------------|
| 2 | API keys | `lib/supabase.ts`, `.env.example` | **Service-role key with `NEXT_PUBLIC_` prefix**: bundled into browser JS, bypasses RLS |
| 3 | Database / RLS | `supabase/migrations/0001_init.sql` | RLS never enabled on `notes` and `orders`: anyone with the anon key can read/write all rows |
| 3 | Database / RLS | `profiles` policies | Users can set `is_admin = true` on their own row; all profiles and emails are public |
| 9 | Authorization | `app/actions.ts` | Server action deletes any note: no session or ownership check |
| 9 | IDOR | `app/notes/[id]/page.tsx` | Any note readable by id |
| 9 | Admin routes | `proxy.ts`, `app/api/admin/users` | "Admin" decided by a `role=admin` cookie the browser controls |
| 7 | XSS | `app/notes/[id]/page.tsx` | `dangerouslySetInnerHTML` with note content |
| 9 | Client-side filtering | `app/page.tsx` | "My notes" filtered in the browser after fetching everyone's notes |
| 10 | Injection | `app/api/search/route.ts` | User input inside a PostgREST `.or()` filter string (filter injection) |
| 19 | Price validation | `app/api/checkout/route.ts` | Price, quantity and `userId` taken from the request body |
| 6 | Validation | `app/api/checkout/route.ts` | No schema validation (try `quantity: -1`) |
| 18 | Uploads | `app/page.tsx`, storage policies | Public bucket, any type/size, client filename, anyone can overwrite |
| 14 | Security headers | `next.config.ts` | No CSP, frame-ancestors, nosniff, etc. |
| 20 | Debug | `app/api/checkout`, `app/api/search` | Stack traces and raw DB errors returned to the client |
| 23 | Exposed files | `next.config.ts` | `productionBrowserSourceMaps: true` ships the full source |
| 13 / 14 | Image proxy | `next.config.ts` | `remotePatterns` hostname `**` lets anyone use your image optimizer for any host |
| 12 | Rate limiting | all API routes | None |

## Run it

You need the [Supabase CLI](https://supabase.com/docs/guides/cli) and Docker for a local database:

```bash
cd demo-nextjs-supabase
npm install
supabase init && supabase start      # local Supabase; prints the local URL and keys
supabase db reset                    # applies the vulnerable schema
cp .env.example .env.local           # paste the LOCAL keys printed by `supabase start`
npm run dev
```

Then ask your agent: "Run the 25-point security audit on this project".

You can also audit it without running anything: most findings are visible in the code and SQL.
