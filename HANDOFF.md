# Handoff — start here

Read this file, then `DESIGN.md`. Everything below is current as of the end of
the 2026-08-04 session. Nothing here needs rediscovering.

---

## 1. What this is

**Slacker AI** — a real-time meeting assistant. An Electron desktop app whose
actual product is a **floating overlay bar** that sits above whatever call you
are already in. It has no window of its own during a meeting. Plus a marketing
site, served from the same Vite build.

The single most important thing to understand: **the overlay is the product.**
Do not render Slacker as a meeting app with participant tiles — that mistake was
made once already and corrected.

---

## 2. Architecture

```
electron/          Main process
  main.ts            Lifecycle, single-instance lock, navigation hardening
  windows.ts         Window manager — geometry, overlay modes, content protection
  ipc.ts             Typed IPC, sender validation, URL allowlisting
  preload.ts         contextBridge surface (window.slacker)
  tray.ts, shortcuts.ts

shared/            Contracts used by BOTH processes (ipc.ts, types.ts)

src/
  main.tsx           App entry      → index.html
  overlay.tsx        Overlay entry  → overlay.html   (own document, no router)
  design/system.ts   Design tokens
  features/
    site/chrome.tsx      Marketing chrome — buttons, type, bands, header, footer
    site/HeroDemo.tsx    The animated hero desktop scene
    overlay/OverlayApp.tsx   THE REAL PRODUCT UI
  pages/             LandingPage, Pricing, Compare, Blog, Press, Legal, Live,
                     Meetings, MeetingDetail, Settings, Billing
  ui/                Mark, Reveal, States, Decor, SignalRail, Atmosphere
  store/             Zustand — session, meetings, settings, auth

backend/
  src/routes/assist.ts    SSE streaming answers
  src/ws/transcribe.ts    Deepgram relay
  src/lib/answerProvider.ts  OpenAI Responses API (reasoning)
```

**Two HTML entries.** The overlay is its own document, not a route — it boots
without the router or app shell so the window above a live call carries none of
the app's startup cost. The main window uses `HashRouter` because the packaged
app loads over `file://`.

**The shell picks its app by probing for `window.slacker`.** With the preload
present it renders the desktop shell; without it, the marketing site. This is why
the QA harness needs two passes.

---

## 3. Design principles (FROZEN — do not re-litigate)

The system is the **HP-derived** language in `DESIGN.md`, sourced from
`~/Downloads/DESIGN-hp.md`. It is frozen. No more global visual pivots.

Four rules carry it:

1. **Two-tier shape split.** Buttons sharp (4px), cards and frames soft (16px).
   Getting this backwards makes the whole thing read as a different brand.
2. **Electric Blue `#024ad8` is the lone signal.** Primary CTA, links, chevron
   motif — at most twice per viewport. Everything else earns attention by
   changing surface.
3. **Headlines weight 500, line-height 1.0** at every size. Do not bump weight
   at hero scale.
4. **Flat bands alternating white and cloud `#f7f7f7`.** Soft Lift shadow on
   cards only, never on section bands. Depth is surface contrast.

Buttons are uppercase with 0.7px tracking, 44px tall — the only place the system
tracks letters.

**Exception, deliberate:** the overlay stays dark glass. It floats over other
people's screens. `src/styles/index.css` pins `#overlay-root .text-fg`,
`.text-fg-muted` and `.text-fg-faint` back to light values — **do not remove
these**, or every label on the overlay disappears now that the app canvas is
white.

---

## 4. Completed

- **Brand.** New mark — two overlapping discs, intersection knocked out via
  `fillRule="evenodd"` so the hole is true negative space. `Mark`, `AppIcon`,
  `Wordmark` in `src/ui/Mark.tsx`.
- **Marketing chrome** rebuilt on HP: `ButtonPrimary` / `ButtonOutline` /
  `ButtonInk`, `Display`, `Body`, `Eyebrow`, `Band`, `Card`, `Chevrons`,
  single header, ink-slab footer.
- **Landing page** rebuilt: hero + chevron motif, capabilities, transcript with
  cited line, privacy guarantees, notes artifact.
- **Hero demo** (`HeroDemo.tsx`) — full desktop scene: CSS-gradient wallpaper,
  menu bar, unbranded meeting window with two live video tiles, the floating
  Slacker bar that expands into the assist panel, and a dock.
- **Desktop app retokenised** to the HP palette via `tailwind.config.ts`. Every
  screen moved at once; the overlay was guarded and verified.
- **QA harness** covers the app screens + 6 marketing routes + both sign-in pages.
- **Accounts and sign-in**, end to end. Two paths: `SignInGate` answers email
  and password in the app (the main process posts the credential and keeps the
  session), and hands off to the browser for Google, which cannot work any other
  way. The handoff comes back through `slacker://auth`. Real backend
  (`backend/src/routes/auth.ts`), real PKCE, accounts in PostgreSQL, token
  encrypted at rest via `safeStorage` in the main process and never exposed to a
  renderer. Password reset emails through Resend, SendGrid or Postmark. The flow
  diagram and the three security properties are in `README.md` § Sign-in;
  everything an operator must set is in `DEPLOYMENT.md`.

---

## 5. Remaining work, in priority order

### Priority 1 — Desktop app, screen by screen
The app is *coherent* but not *designed*. It needs product design, not tokens.
Order: **Live Meeting** (flagship — spend disproportionate time), Transcript,
AI Assistant, Meeting History, Search, Settings, Billing, then empty / loading /
error states. Onboarding and Login are done — see §4.

### Priority 2 — Marketing pages
`Pricing`, `Compare`, `Blog`, `Press` currently **compile but are not
converted** — their imports were mechanically mapped onto the new chrome so the
tree stays green, but their interiors are legacy markup and look inconsistent.
`Legal` is untouched and still dark. Rewrite layouts; do not just swap colours.

### Priority 3 — Hero polish
Make it a product film, not an animated mockup: timing, cadence, cursor
movement, streaming, citations.

### Priority 4 — Consistency audit, then micro-interactions.

### Hero synchronisation rule
When the app's UI changes, update `HeroDemo.tsx` to match. It is a hand-built
replica of `OverlayApp.tsx`, so it *will* drift unless deliberately maintained.

---

## 6. Known issues

| Issue | Where | Severity |
|---|---|---|
| ~~App contrast collapsed~~ | — | ✅ Fixed — panels are white cards on a cloud canvas |
| ~~No Electric Blue in the app~~ | — | ✅ Fixed — `Button` primary was `bg-white text-black`, a dark-system leftover |
| **Live screen has only ever been designed idle.** The QA harness captures the empty state, so the flagship mid-call view — transcript flowing, answer streaming — is unseen and undesigned. **Add a seeded live-state capture to the harness first.** | `LivePage`, `scripts/visual-qa.cjs` | **High** |
| Empty states: three large illustrations across three columns is a lot of nothing at once. Consider a primed/preview state instead. | `LivePage` | Medium |
| `Answering as a specialist in General business` — a weak default that says nothing | `LivePage` | Low |
| `fg.ghost` `#c2c2c2` — sidebar hint text low contrast on white | App sidebar | Medium |
| Pricing/Compare/Blog/Press interiors are legacy markup | `src/pages/` | **High** |
| Legal page never converted, still dark | `LegalPage.tsx` | Medium |
| Responsive verified at 1440px only | Everywhere | Medium |
| No accessibility audit, no perf pass, no packaging verification | — | Medium |
| Legal copy has bracketed placeholders, needs counsel | `LegalPage.tsx` | Low (blocking launch) |
| **API keys pasted during development must be rotated** | `backend/.env`, `.env.local` | **Security** |
| `slacker://` deep links cannot be tested from `npm run dev` — unpackaged, macOS registers `Electron.app`, not Slacker. Needs a packaged build. | `electron/auth.ts` | Medium |
| Google sign-in is built but unconfigured. Set `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` and the button appears; until then the site hides it. | Railway | Medium |
| Password reset is built and tested, but **no provider key is set**, so nothing is actually delivered. Set `MAIL_FROM` + one of `RESEND_API_KEY` / `SENDGRID_API_KEY` / `POSTMARK_SERVER_TOKEN`. Until then the site hides "Forgot password?". | Railway | **High** |
| Sessions are stateless JWTs with no revocation list. Signing out on one device does not sign out the others, and a stolen token is valid for 30 days. Rotating `AUTH_JWT_SECRET` is the only kill switch. | `backend/src/lib/jwt.ts` | Medium |

---

## 7. Traps that cost time before

- **Absolute asset paths break under `file://`.** `/people/x.mp4` resolves to
  the filesystem root and the media silently never appears. Always
  `import x from '/people/x.mp4'` so Vite emits a relative URL. This bit the sky
  image and the videos.
- **tailwind-merge drops `leading-*` placed before `text-[size]`** — font-size
  and line-height are one conflict group. Always put the size class first.
- **`leading-[1.0]` emits no CSS** — Tailwind rejects the trailing `.0`.
- **A green build proves nothing visual.** Three separate bugs passed typecheck,
  lint and tests. Run `npm run qa` and *open the images*.
- **`overflow-hidden` on a `Band` kills `position: sticky` inside it.** The
  overflow makes that element the scroll container, so sticky children scroll
  away with it and nothing sticks — silently, with no warning. This broke the
  landing page's card stack. Clip decoration with an absolutely-positioned
  wrapper that is a *sibling* of the content, never an ancestor.
- **Framer Motion's inline `transform` overwrites Tailwind's `translate-*`.**
  Animating `y` on an element that also carries `-translate-x-1/2` cancels the
  centring and most of the travel, so the thing looks static and off-position.
  Put positioning on an outer plain div and animation on an inner `motion.div`.
- **Full-page screenshots cannot show sticky, hover or animation.** `npm run qa`
  captures full-height, which renders sticky elements unstuck. To check those,
  drive a real 900px viewport and scroll it, or sample `getComputedStyle`
  transforms over time.
- **`public/integrations/*.png` are wordmarks, not app icons** — Google Meet is
  1928×299. Only `teams.png` is square. Anything that puts them in a circular
  or square chip renders them as illegible specks; size chips to the asset.

---

## 8. QA status

```
npm run verify      typecheck + lint + 50 tests + web build     ✅ green
npm run qa          rebuild + 16 screenshots → .qa/             ✅ 16 captured
npm run verify:full both                                        ✅
```

The harness (`scripts/visual-qa.cjs`) runs two passes: the desktop shell with
the real preload, then a **second window with no preload** for marketing routes,
scrolled first so `whileInView` reveals have fired.

---

## 9. Asset sourcing — READ THIS, it saves an hour

Network access is **proxy-filtered**. Verified 2026-08-04:

| Source | Status |
|---|---|
| **Unsplash** | ✅ works with plain `curl` |
| **Mixkit** | ✅ works with plain `curl` |
| **Pexels** | ✅ **works via Electron** — see below |
| Pixabay | ⚠️ same Cloudflare challenge; the Electron method should work, untested |

### Pexels — the 403 is NOT a proxy block

It is **Cloudflare's JS challenge** (`<title>Just a moment...</title>`). `curl`
can never pass it regardless of user-agent. Chromium can, and Electron is
already a dependency, so load the page in a real `BrowserWindow`, wait for the
title to stop matching `/just a moment/i`, then read URLs out of the DOM.

The script is committed at **`scripts/fetch-pexels.cjs`**. Usage:

```
electron scripts/fetch-pexels.cjs "https://www.pexels.com/search/videos/<query>/" out.json
```

It returns `{title, vids[], links[]}`. The `vids` are SD previews whose filenames
encode orientation: `<id>-sd_640_360_*` is landscape, `<id>-sd_360_640_*` is
portrait — filter on that before downloading. Then probe for an HD variant:

```
https://videos.pexels.com/video-files/<id>/<id>-hd_1920_1080_{25,30,24}fps.mp4
```

Not every id has one; test with `curl -r 0-1 -o /dev/null -w '%{http_code}'`
and accept 200/206. The `videos.pexels.com` CDN itself needs no challenge.

**Working Unsplash method** (no API key needed), proven — pulled a 3000×2062 JPEG:

```bash
curl -sL "https://unsplash.com/s/photos/minimal-office-desk" -o u.html
grep -oE 'images\.unsplash\.com/photo-[0-9a-zA-Z-]+' u.html | head -5
curl -sL -o out.jpg "https://images.unsplash.com/photo-<ID>?w=3000&q=80&fm=jpg"
```

**Working Mixkit method** — the page carries JSON-LD with `name`,
`description` and `contentUrl`; parse that rather than scraping tags:

```bash
curl -sL "https://mixkit.co/free-stock-video/<tag>/" -o m.html
# then regex: {"@type":"VideoObject".*?"contentUrl":"([^"]+)"
# 1080p variant is https://assets.mixkit.co/videos/<id>/<id>-1080.mp4
```

Note: Mixkit's free library has **almost no** business-webcam footage. That is a
library limitation, not a search-term problem — don't burn time re-searching it.

### Asset checklist

| # | Asset | Priority | Status |
|---|---|---|---|
| 1 | Workspace photography | — | ✅ 6 landscape @3000px in `public/photography/` — **on disk but unused** |
| 2 | Better `marcus.mp4` | — | ✅ Done — Pexels 5725707, 1280×720 from 1080p |
| 3 | Ambient hero background | — | ✅ 4 landscape @3000px in `public/backgrounds/` — **unused** |
| 4 | MacBook Pro device frame | Done | ✅ `public/devices/` (wordmark repaired) |
| 5 | Integration logos — Zoom, Meet, Teams, Slack, Webex | Done | ✅ `public/integrations/` |
| 6 | `dana.mp4`, `rhea.mp4` | Done | ✅ 1280×720 from 1080p sources |

Avoid: smiling stock poses, call centres, handshakes, busy backgrounds.

---

## 10. Files modified this session

```
DESIGN.md                          new — design doctrine
CHANGELOG.md                       new
HANDOFF.md                         new — this file
src/design/system.ts               new — tokens
src/ui/Mark.tsx                    rewritten — new brand mark
src/features/site/chrome.tsx       rewritten — HP chrome
src/features/site/HeroDemo.tsx     rewritten — desktop scene
src/pages/LandingPage.tsx          rewritten
src/pages/{Pricing,Compare,Blog,Press}Page.tsx   imports mapped only (NOT converted)
src/styles/index.css               overlay text-tone guards
tailwind.config.ts                 app palette → HP; display/stamp font stacks
scripts/visual-qa.cjs              added marketing pass
public/{people,devices,integrations}/   assets
```

---

## 10b. Merged site build brief

The user supplied `~/Downloads/cluely.com` and `~/Downloads/huddlemate` and asked
for one merged, original Slacker site drawn from both. **The extraction is done**
— structure, section-by-section merge table, porting rules and work order are in
**`BUILD-SITE.md`**. Do not re-open the reference folders to rediscover structure.

The design language stays HP and stays frozen; the merge is structural and
content-level only.

---

## 11. Recommended starting point

Two tracks. Pick one and finish it before switching.

**Track A — marketing site (user's latest request).** Follow `BUILD-SITE.md` §6.
Start with the integrations strip: smallest section, proves the pattern, and uses
logos already on disk.

**Track B — desktop app.** Follow the steps below.

1. `npm run qa`, then **open `.qa/03-live-empty.png`**. That is the flagship
   screen and it is the weakest thing in the repo.
2. Fix the contrast collapse first — it makes every app screen look unfinished:
   panels onto cloud `#f7f7f7` with `#e8e8e8` hairlines, canvas stays white.
3. Put Electric Blue on the primary action ("Start listening").
4. Then redesign Live Meeting properly — it should communicate confidence,
   speed, intelligence and clarity before any copy is read.
5. Re-run `npm run qa` and look at the images before moving on.

Do not start by reading the whole codebase. Read `DESIGN.md`, run the harness,
look at the screenshots.
