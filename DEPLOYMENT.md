# Deployment

Live as of 2026-08-06.

| Piece | Host | URL |
|---|---|---|
| Marketing site | Vercel — project `slacker-prod`, team `mustafa-ali` | https://slacker-prod.vercel.app |
| API + transcription socket | Railway — project `slacker-backend`, service `api` | https://api-production-7597.up.railway.app |
| Source | GitHub, private | https://github.com/musz2/slacker-ai |
| Desktop app | Not distributed yet — built locally with `npm run build` | — |

---

## The shape of it

Three deployables, and only two are hosted. **The desktop app is the product**;
the site markets it and the API serves it. There is deliberately no web version
of the app: `src/App.tsx` mounts the `/app/*` routes only when `window.slacker`
exists, so in a browser those routes do not exist at all.

```
  Desktop app (Electron)          Marketing site (Vercel)
     │                                │
     │ HTTPS + WSS                    │ (static, calls nothing)
     ▼                                ▼
  Railway service `api`          nothing
     ├── POST /assist/stream  → OpenAI  (SSE)
     ├── WS   /transcribe     → Deepgram
     └── GET  /health
```

## Site → Vercel

Deploys automatically on push to `main`. The project is linked to the GitHub
repo; no CLI step is needed.

- `vercel.json` — builds with `npm run build:web` into `dist`
- `.vercelignore` — keeps `release/` out of the upload. Without it the deploy
  fails at Vercel's 100MB per-file limit, because a packaged DMG is ~491MB.
- No environment variables. The site calls nothing.

Manual deploy, if ever needed: `vercel --prod --yes --scope mustafa-ali`

## API → Railway

Deploys from the `backend/` directory, **not** from the repo root:

```bash
cd backend && railway up --service api --ci
```

- `backend/railway.json` — Nixpacks, `npm run build`, `npm start`, health check
  on `/health`
- `backend/package.json` sets `engines.node >= 22`. Railway defaults to Node 18,
  which is below `openai@7`'s floor, and the build fails without this.
- `npm start` is plain `node dist/server.js`. It must **not** pass
  `--env-file=.env` — Railway injects the environment directly and there is no
  `.env` in the container.

### Environment

Set on the service, never in the repo:

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | Assist answers |
| `DEEPGRAM_API_KEY` | Streaming transcription |
| `CORS_ORIGINS` | Comma-separated. Currently the Vercel domain and localhost. |
| `NODE_ENV` | `production` |
| `AUTH_JWT_SECRET` | Signs session tokens. **≥32 characters — the server refuses to start in production without it.** `openssl rand -base64 48`. Rotating it signs everyone out. |
| `DATABASE_URL` | PostgreSQL. **Every `/auth` route answers 503 without it.** |
| `DATABASE_CA` | Only for a managed host whose CA is not in Node's trust store. |
| `MAIL_FROM` + one of `RESEND_API_KEY` / `SENDGRID_API_KEY` / `POSTMARK_SERVER_TOKEN` | Password-reset email. Without them the site hides "Forgot password?". |
| `SITE_URL` | `https://slacker-prod.vercel.app`. Every auth redirect lands here. |
| `PUBLIC_API_URL` | This service's own origin. Used to build the Google redirect URI. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google sign-in. Leave blank and the site hides the button rather than offering a broken one. |

**Accounts are in PostgreSQL.** Add a Postgres service in the Railway project
and reference its URL — `railway variables --service api --set
"DATABASE_URL=\${{Postgres.DATABASE_URL}}"`. The schema is created on demand by
`migrate()` in `backend/src/lib/db.ts`, so there is no migration step to run and
no seed to load; the first request after a deploy creates any missing table.

This replaced a JSON file, and the reason is worth remembering: the container
filesystem is wiped on every deploy, so "all the accounts are gone" was one
`railway up` away, with no error anywhere — just people being told their
password was wrong.

**Password reset needs a verified sending domain.** Set `MAIL_FROM` to an
address on a domain you have verified with the provider, or every send comes
back 4xx and the only trace is a `[auth] could not send the reset email` line in
the logs — the endpoint itself always answers 204 on purpose, so a broken
mailer is invisible from the outside. `GET /health` reports which provider is
live under `auth.email`.

**Google credentials** come from
<https://console.cloud.google.com/apis/credentials> → *Create credentials* →
*OAuth client ID* → *Web application*. Register
`<PUBLIC_API_URL>/auth/google/callback` as an **Authorised redirect URI**; it
must match byte for byte or Google returns `redirect_uri_mismatch`. Nothing goes
in the *Authorised JavaScript origins* list — the browser never talks to Google
from our own page.

```bash
railway variables --service api --set "CORS_ORIGINS=https://slacker-prod.vercel.app,http://localhost:5173"
railway redeploy --service api --yes
```

**The desktop app sends no `Origin` header** — its renderer runs on `file://` —
so it is allowed through regardless of `CORS_ORIGINS`. That list only governs
browsers.

## Desktop app

`.env.production` holds the two public Railway URLs and **is committed on
purpose**. Without it `src/services/config.ts` silently falls back to
`DemoProvider` and the packaged app ships in demo mode with no error — the
worst kind of failure, because it looks like it works.

It also holds `VITE_SITE_URL`, which the **main process** reads —
`vite.config.ts` injects it as `__SITE_URL__` because `import.meta.env` is a
renderer-only substitution and never reaches the Electron build. If it is wrong,
pressing *Continue* on the welcome screen opens the wrong site and sign-in can
never complete.

Nothing else belongs in that file. Anything prefixed `VITE_` is compiled into
the renderer bundle and ships to every customer.

### The `slacker://` protocol

Sign-in finishes in the browser and comes back through `slacker://auth?code=…`,
so the OS has to know which application owns that scheme. `package.json` →
`build.protocols` registers it at package time, and `registerProtocol()` in
`electron/auth.ts` claims it at runtime.

**This does not work from `npm run dev`.** Unpackaged, macOS registers the
generic `Electron.app` rather than Slacker, so the deep link opens a bare
Electron instead of coming home. Testing the full round trip needs a packaged
build — or drive `AuthController.handleDeepLink()` directly.

```bash
npm run build        # typecheck → vite build → electron-builder → release/
```

## Secrets

- Vendor keys live only on the Railway service and in `backend/.env` locally.
  Both `.env` and `.env.*` are gitignored, with `.env.example` and
  `.env.production` as the two deliberate exceptions.
- The renderer can read only the `VITE_`-prefixed variables — `VITE_API_URL`,
  `VITE_WS_URL`, `VITE_SITE_URL` and the optional `VITE_AUTH_URL`. All are
  public URLs. The session token is not among them: it lives in the Electron
  main process, encrypted, and is never handed to a renderer.
- To verify after any change:

  ```bash
  git ls-files | grep -i '\.env'          # expect only .env.example, .env.production
  grep -rE 'sk-|dg_' dist/assets/*.js     # expect nothing
  ```

## Verifying a deploy

```bash
curl -s https://api-production-7597.up.railway.app/health
# {"status":"ok","assistProvider":"openai","transcription":true,
#  "auth":{"sessions":true,"accounts":true,"google":true,"email":"resend"}}
#
# Every flag under `auth` must be true before sign-in works end to end:
#   sessions  AUTH_JWT_SECRET is set
#   accounts  DATABASE_URL is set
#   google    Google credentials are set (the button is hidden without them)
#   email     which mail provider is live, or null (reset is hidden without one)

curl -s -o /dev/null -w '%{http_code}\n' -H 'Origin: https://evil.com' \
  https://api-production-7597.up.railway.app/health     # 403

curl -s -o /dev/null -w '%{http_code}\n' https://slacker-prod.vercel.app   # 200
```

## Things that have bitten

- **Vercel `.vercel.app` names are globally unique.** `slacker-prod.vercel.app`
  belongs to this project; the `-mustafa-ali` suffixed URL is generated from the
  team slug and cannot be removed per-project.
- **A Railway `--set` of one variable does not clear the others**, but a failed
  shell expansion will happily set an empty one. Check with
  `railway variables --service api --kv` after setting secrets.
- **`railway up` uploads the current directory.** Run it from `backend/` or the
  service gets the entire monorepo.
