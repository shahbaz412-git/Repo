# Slacker AI

**The #1 AI meeting assistant.** Slacker AI listens to your call, reads what is on your
screen, and answers with the depth of a ten-year specialist in your field — while you are
still in the conversation.

Desktop-first, built on Electron + React + TypeScript.

---

## Quick start

```bash
npm install
npm run dev          # Vite + Electron, with hot reload
```

The app runs fully in **demo mode** with no backend and no API keys: transcription is
driven by a scripted meeting and answers are composed locally from that transcript. Every
surface — transcript, assist, summaries, action items, search, export — is exercisable
this way.

To use real models and real transcription:

```bash
cd backend
cp .env.example .env      # add OPENAI_API_KEY and DEEPGRAM_API_KEY
npm install
npm run dev               # http://localhost:8787
```

Then point the desktop app at it:

```bash
# .env.local in the repo root
VITE_API_URL=http://localhost:8787
VITE_WS_URL=ws://localhost:8787
```

## Scripts

| Command             | What it does                                            |
| ------------------- | ------------------------------------------------------- |
| `npm run dev`       | Vite dev server + Electron main/preload, hot reloaded   |
| `npm run typecheck` | `tsc -b` across renderer, shared, and Electron projects  |
| `npm run lint`      | ESLint, zero warnings tolerated                          |
| `npm test`          | Vitest — unit and component tests                        |
| `npm run build:web` | Renderer-only SPA build                                  |
| `npm run build`     | Typecheck → Vite build → electron-builder installers     |
| `npm run verify`    | typecheck + lint + test + web build, in one pass         |
| `npm run qa`        | **Visual QA sweep** — captures every screen to `.qa/`    |
| `npm run verify:full` | `verify` + the visual QA sweep                        |

### Requires Electron 43+

Pinned to `electron@43.2.0`. Do not downgrade to 31.x on macOS: current XProtect
definitions false-positive that build as malware, so the OS moves `Electron.app` to the Bin
the moment you launch it. The symptom looks like a build failure (`SIGKILL`, then `ENOENT`
once the bundle is gone). The 31.7.7 zip is genuine — its SHA-256 matches Electron's
published `SHASUMS256.txt` — so this is a false positive, but the fix is to stay on 43+,
not to disable malware protection.

## Visual QA

`npm run qa` rebuilds the renderer, loads it in a real Electron window **with the real
preload** (so `window.slacker` exists and the desktop shell renders rather than the marketing
site), walks every route and state, and writes a PNG per screen into `.qa/`.

Run it — and open the images — before calling any UI change done. Three separate bugs in this
project were invisible to typecheck, lint and tests, and were only ever caught by looking:

- a `leading-*` class silently deleted by `tailwind-merge`, because font-size conflicts with
  line-height and the leading class sat *before* the `text-[size]` class
- `leading-[1.0]` emitting no CSS at all — Tailwind rejects the trailing `.0`
- `createOverlay()` never calling `show()`, so the overlay simply never appeared

A green build is not evidence that a screen renders.

## Architecture

```
electron/          Main process
  main.ts            Lifecycle, single-instance lock, navigation hardening
  windows.ts         Window manager — geometry persistence, overlay modes, privacy
  ipc.ts             Typed IPC handlers, sender validation, URL allowlisting
  preload.ts         contextBridge surface (window.slacker)
  auth.ts            Sign-in: slacker:// deep links, PKCE, encrypted session
  tray.ts            Menu-bar presence and live session status
  shortcuts.ts       Global accelerators

shared/            Contracts used by BOTH processes
  ipc.ts             Channel names + request/response types
  types.ts           Domain model

src/
  overlay.tsx        Overlay entry point (own HTML document)
  main.tsx           Main app entry point
  ui/                Design primitives
  features/          overlay, transcript, assist, summary, notes, search, export, shell
  services/          audio capture, transcription providers, assist providers
  store/             Zustand: session, meetings, settings
  data/              Seed content for first launch

backend/
  src/routes/assist.ts    SSE streaming answers (OpenAI Responses API)
  src/routes/auth.ts      Email + Google sign-in, one-time codes, desktop handoff
  src/ws/transcribe.ts    Deepgram relay
  src/lib/redact.ts       Secret redaction before anything leaves the machine
  src/lib/jwt.ts          HS256 sessions on node:crypto
  src/lib/password.ts     scrypt hashing
  src/lib/authStore.ts    Accounts, one-time codes, reset tokens — all PostgreSQL
  src/lib/db.ts           Pool + the whole schema, created on demand
  src/lib/mailer.ts       Resend / SendGrid / Postmark, chosen by whichever key is set
  src/lib/emails.ts       The messages themselves
  prisma/schema.prisma    Optional synced workspace
```

### Sign-in

Two ways in, and which one you get is decided by what the server supports
rather than by taste.

**Email and password is answered in the app**, by the main process. The
credential crosses the IPC boundary once, is spent on one request to
`/auth/signin` or `/auth/signup`, and is never stored on either side of it —
`electron/auth.ts:signInWithPassword`. What comes back is the same session the
browser handoff produces, encrypted at rest, invisible to every renderer.

**Google always leaves the application**, and this is the design rather than an
omission: Google refuses to render its consent screen inside an embedded
webview, so an in-app Google button is impossible, not merely unfashionable.
Pressing it opens the system browser at `#/login?desktop=1&provider=google`,
which skips the site's form and goes straight to consent. The same route is
offered to anyone who would simply rather sign in where their password manager
lives.

```
 app                        browser                       api
  │                            │                           │
  │ verifier = random          │                           │
  │ challenge = sha256(…)      │                           │
  │──── opens #/login?desktop=1&state&challenge ──────────▶ │
  │                            │  password or Google       │
  │                            │──── POST /auth/desktop/authorize {challenge}
  │                            │◀─── one-time code ────────│
  │◀─ slacker://auth?code&state│                           │
  │──── POST /auth/exchange {code, verifier} ─────────────▶ │
  │◀─── {token, user} ─────────────────────────────────────│
```

Three properties are load-bearing, and hold on both paths:

- **The code is worth nothing on its own.** A `slacker://` URL is world-readable
  and on a shared machine another application can register the same scheme, so
  the code is bound to a challenge whose verifier never left this process. This
  is PKCE applied to our own handoff.
- **The session token never touches a renderer.** The main process holds it and
  keeps it encrypted at rest via `safeStorage`; `window.slacker.auth` exposes
  the profile and nothing else. A token in `localStorage` is a token any
  injected script can read.
- **The token never travels in a URL.** Google's callback carries a two-minute
  single-use code that the site trades over POST, because URLs land in history,
  referrers, and proxy logs.

On the website the session *is* in `localStorage` — there is no process to hide
it in — which is why `src/services/auth.ts` is web-only and says so.

Two more places the same instinct shows up:

- **Reset tokens are stored as SHA-256 digests**, so a dump of the table is a
  list of useless hashes rather than working links into everyone's account.
- **`POST /auth/password/forgot` always answers 204**, whether or not the
  address exists. A response that differed would be an account-existence oracle
  — and for a product that sits silently in meetings, "does this person use
  Slacker" is precisely the fact worth not leaking. The same reasoning is why
  signing up with an address that already exists returns the generic failure
  rather than "that email is taken".

### Two windows, two HTML entries

The overlay is **its own document** (`overlay.html` → `src/overlay.tsx`), not a route. It
boots without the router, query client, or app shell, so the window sitting on top of a
live call carries none of the main app's startup cost. The main window uses `HashRouter`
because the packaged app loads over `file://`, where path-based routing cannot resolve.

### Overlay glass

The overlay's translucency is a **compositor material**, not a CSS effect —
`vibrancy: 'hud'` on macOS, `backgroundMaterial: 'acrylic'` on Windows. This matters:
`backdrop-filter` only blurs content inside the page, so on a transparent window it has
nothing to work with and produces a flat tint over a pin-sharp desktop.

Three constraints follow, and all three are load-bearing:

- **`transparent` and `vibrancy` are mutually exclusive on macOS.** A transparent window is
  composited without the visual-effect view, so the material silently never renders. The
  overlay is therefore opaque-with-material on macOS/Windows and only truly transparent on
  Linux, where the CSS fallback in `styles/index.css` takes over.
- **`visualEffectState: 'active'`.** The overlay is shown with `showInactive()` and is
  almost never focused, so without this macOS renders the material permanently dimmed.
- **`nativeTheme.themeSource = 'dark'`.** The HUD material follows system appearance; left
  on `system` it renders light for anyone in light mode and the overlay's light text washes
  out.

The card fills the window edge to edge — the material covers the whole window rect, so any
padding would leave a band of bare glass outside the card.

### Development environment variables

| Variable                                   | Effect                                                       |
| ------------------------------------------ | ------------------------------------------------------------ |
| `SLACKER_DEV_DISABLE_CONTENT_PROTECTION=1` | Lets screenshots and recordings see our windows. Unpackaged builds only — content protection otherwise makes the app invisible to screen capture, including your own screenshots. |
| `SLACKER_DEBUG_WINDOWS=1`                  | Logs overlay state, bounds, visibility, and opacity a few seconds after launch. A transparent always-on-top window that fails to appear looks identical to one that was never created. |

### The Signal Rail

The signature element is a VU-style meter that encodes real state — input level, capture
status — rather than decoration. It is canvas-drawn: a 22-bar meter updating per frame
would otherwise cost 22 style recalculations per frame, which an always-on-top overlay
cannot afford. It respects `prefers-reduced-motion` by drawing a single static frame with
no animation loop.

## Keyboard

| Shortcut       | Action                          | Scope   |
| -------------- | ------------------------------- | ------- |
| `⌘⇧A`          | Show / hide the assistant       | Global  |
| `⌘⇧Space`      | Answer what was just asked      | Global  |
| `⌘⇧R`          | Start / stop listening          | Global  |
| `⌘⇧E`          | Compact ↔ expanded overlay      | Global  |
| `⌘⇧S`          | Open the main window            | Global  |
| `⌘K`           | Universal search                | App     |
| `⌘1`–`⌘5`      | Overlay panels                  | Overlay |
| `⌘J`           | Toggle listening                | Overlay |
| `⌘P`           | Pin / unpin                     | Overlay |
| `⌘R`           | New chat (clear session)        | Overlay |
| `/`            | Focus the question field        | Live    |
| `Esc`          | Clear → collapse → hide         | Overlay |

## Privacy

Slacker AI is built consent-first. Concretely:

- **Recording is always visible to the operator.** A tally light shows in the overlay, the
  sidebar, and the menu bar whenever audio is being captured. There is no way to turn the
  indicator off.
- **Capture is explicit.** Audio starts only on an explicit action, through `getUserMedia`,
  so the OS permission prompt is what grants access.
- **The assistant is excluded from screen shares.** `setContentProtection` keeps our
  windows out of screenshots and screen recordings — your prompts and notes do not appear
  when you present. On by default.
- **Discreet mode** removes the app from the dock, taskbar, and app switcher. It changes
  where *your* app appears on *your* machine; it does not alter what other participants'
  tools report.
- **Secrets are redacted** before transcript text reaches a model provider (API keys, JWTs,
  Luhn-valid card numbers, SSNs).
- **Vendor keys never ship in the app.** The renderer holds no credentials; it talks to the
  backend, which holds them.

**Slacker AI does not disclose recording to other participants on your behalf, and it is
not a way around consent requirements.** Recording laws and meeting-platform policies vary
by jurisdiction and employer. Obtaining consent remains the operator's responsibility.

## Security posture (Electron)

- `contextIsolation: true`, `nodeIntegration: false` on every window
- Preload exposes a narrow, typed API — never `ipcRenderer` itself
- IPC handlers reject untrusted sender frames when packaged
- `setWindowOpenHandler` denies all in-app window creation; links go to the system browser
- `will-navigate` blocks navigation away from our own renderer
- `will-attach-webview` blocked outright
- Permission handler allowlists only media, display capture, and sanitized clipboard writes
- `shell.openExternal` rejects anything that is not `http:` or `https:`

## Models

Answers run on **OpenAI only** (`backend/src/lib/answerProvider.ts`), through the
**Responses API** — reasoning effort and reasoning state do not exist on chat
completions. The provider seam is a registry so another vendor could be added,
but nothing else is wired up and there is no cross-vendor fallback.

| Setting | Value | Notes |
|---|---|---|
| Model | `gpt-5.6-sol` | Override with `OPENAI_MODEL`. Verified against this account's model list. |
| Effort (screen / thorough) | `max` | The operator is reading a static problem and will wait. |
| Effort (live conversation) | `high` | These models emit nothing until reasoning finishes. Measured on one system-design question: `max` 50.5s to first token, `high` 12.9s, `medium` 8.3s, `low` 4.3s. Override everything with `OPENAI_REASONING_EFFORT`. |
| `max_output_tokens` | 32000 | Covers reasoning tokens as well as visible text. |
| `store` | `false` | Transcripts and screenshots are never retained server-side. |

`reasoning.mode: 'pro'` is supported by the model but deliberately unused: it
measured 22s to first token on its own and compounds with effort latency.

Transcription runs **Deepgram `nova-3`** with diarization and interim results, relayed
through the backend so the vendor key stays server-side.

> The relay deliberately sends **no** `encoding` or `sample_rate` to Deepgram. Those
> describe raw PCM/Opus frames; the renderer sends WebM-containerised Opus from
> `MediaRecorder`, which Deepgram detects from the container header. Declaring an encoding
> makes it misparse the stream and silently return nothing.

Both sit behind provider interfaces (`TranscriptionProvider`, `AssistProvider`) — swapping
vendors is a new class, not a refactor.
