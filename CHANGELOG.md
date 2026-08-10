# Changelog

## Unreleased — The assistant itself

Authentication is finished and frozen; this pass is the product around it.

### Sign in without leaving the app

- **Email and password are answered in the app.** `SignInGate` draws a real
  form, and `electron/auth.ts` spends the credential on one request from the
  main process — the token is still never handed to a renderer, and the
  password is never stored on either side of the IPC boundary. Google still
  opens the browser, because Google refuses to render consent in an embedded
  webview; the button now lands on consent rather than on the site's form.
- The gate asks the server what it supports (`auth:capabilities`) before
  drawing anything, so a deployment with no Google credentials and no mail
  provider shows neither the button nor "Forgot password?".
- **The overlay preview beside the form was rebuilt.** It now draws a whole
  desktop with the bar floating above the call, sized against the screen frame
  — the previous version hung an overlay wider than the meeting window off its
  corner and cropped both participants at the chin.

### Speaker intelligence

- **Speakers name themselves.** `features/transcript/speakerNames.ts` reads
  introductions ("this is Priya") and direct address out of the conversation and
  labels the roster. Introductions are trusted immediately; an overheard name
  needs two mentions. A name is never taken from a speaker who has one, never
  given to two people, and never overrides one the operator typed.
- **Any name is correctable in place**, from the transcript, in both a live
  session and a stored meeting. One edit re-labels every line, every citation
  and the export.
- **Talk share per speaker**, measured in speaking time rather than line count,
  with a click to filter a voice out of the view.

### The transcript

- Find-in-transcript with a match count, Enter/Shift-Enter stepping and ⌘F,
  highlighting the matched words rather than the paragraph containing them.
- Jump-to-latest now says how many lines are waiting.
- **Citations move the transcript properly.** Clicking one suspends follow-live
  and marks the line it landed on for a moment — previously the next arriving
  line dragged the view back to the bottom and the jump looked like it failed.
- Copy and export a session while it is still running.
- Stored meetings and live sessions now run the same transcript component, so
  the two cannot drift apart.

### Answers

- Every answer shows **what it was allowed to read** — the context sources have
  been carried on each message since answers existed and were rendered nowhere.
- Ask again, and stop generating, from the answer and from the composer.

### Assist continues instead of repeating itself

Pressing Assist sent one fixed sentence — "What was just asked, and how should
I answer it?" — however many times it was pressed. Against a transcript that had
not moved, that is an identical request with identical context, and it came back
with the same answer in slightly different words. In an interview that is
exactly backwards: you deliver the answer, you reach the end of it, and what you
need next is the *next part*.

Assist now remembers where it got to. A new question from the other side resets
it and it answers; anything else continues the previous answer, and says so in
the thread ("Assist — keep going"). Speech from the operator never counts as a
new question — reading the answer out loud is the normal case, and it is often
phrased as one. Each continuation asks for a different angle: the concrete
example, then the trade-off, then what most people leave out. The server is told
it is a continuation, so its own answer-shape rules stand aside rather than
producing the opening paragraph again.

`services/assist/continuation.ts`, with the rules under test.

### Capture reliability

The reason a transcript could miss the other side of a call.

- **Renderers are no longer throttled.** Chromium clamps timers, stops
  `requestAnimationFrame` and backgrounds the process for any window that is
  hidden, minimised or occluded — which is Slacker's normal state, since the
  product is a bar floating over somebody else's fullscreen call. A session
  started from the main window and then hidden had its capture loop starved and
  its level meter frozen. Fixed in `main.ts` (three Chromium switches),
  `windows.ts` (`backgroundThrottling: false` on both windows) and the level
  meter, which now runs on a timer rather than on frames.
- **Reconnects no longer throw the transcript back to 0:00.** Deepgram times
  every result from the socket that produced it, so a reconnect reset the clock
  — the first sentence after a drop sorted into the opening of the meeting, took
  a timecode from a moment it had nothing to do with, and was first to be
  dropped from the window the model reads. Each connection now carries its
  offset on the capture clock.
- **Audio is no longer lost while reconnecting.** The recorder stopped on close
  and restarted on open, so up to eight seconds of speech was never encoded at
  all — silent, permanent, and invisible afterwards. It now runs continuously
  and queues to a bounded buffer, flushed when the socket returns.
- **A source that connects and hears nothing now says so.** The failure that
  looks like success: a loopback tap opens, reports a healthy track, and carries
  silence for the whole meeting because the call is on Bluetooth headphones the
  system mix does not cover. Every indicator stayed green. The context strip now
  warns after 45 seconds of connected silence.
- **Settings › Audio has a capture test.** Opens both sources through the real
  code path, listens for six seconds each, and reports what actually arrived
  with a remedy per failure and a copyable report. Meant to be run during a
  call, which is when the question matters.

### Answers see the screen on spoken questions

Slacker watched the screen for the whole session and discarded it on any
question that arrived through audio — which is most of them. In an interview the
question is frequently *on* the screen. The watcher's most recent kept frame now
travels with every answer, bounded to two minutes old, and the server is told it
is background rather than the question.

### Fixed

- A duplicate launch quit before `ready` and the `will-quit` teardown touched
  `globalShortcut`, which throws that early — turning a second double-click of
  the icon into a crash dialog.
- The context strip's source ticks were green directly above a row of white
  toolbar glyphs, reading as a second, louder system. They are white now; the
  live dot keeps its colour, because that is the one question the row answers at
  a glance.

## Earlier — Live Transcript

The marketing site was rebuilt on an original design system rather than on a
borrowed one. See `DESIGN.md` for the doctrine and `src/design/system.ts` for
the tokens.

### Brand

- **New mark.** Two overlapping discs with the intersection knocked out — the
  room and you, and the lens where they meet. Built as one path with
  `fillRule="evenodd"`, so the hole is true negative space and the mark sits on
  paper, on the dark stage band, or over imagery without a baked-in fill. The
  discs are unequal on purpose: a symmetric Venn reads as a diagram.
- **App icon** on a solid squircle, where the knockout goes to the tile colour
  rather than to transparency — an app icon is always composited on an unknown
  desktop.

### Design system

- `src/design/system.ts` — colour, three type voices, spacing, motion,
  breakpoints.
- `DESIGN.md` — the reasoning, the do/don't list, and the known gaps.
- Four load-bearing rules: paper not white, a monospace timecode rail as the
  structural spine, one vermillion on-air signal (never blue), and structure from
  hairlines rather than cards.

### Marketing site

- **Chrome rebuilt** — `Action` / `ActionQuiet` (2px radius, not a pill),
  `Stamp`, `Statement`, `Copy`, `Caption`, `Band`, header, footer.
- **One header**, replacing a black utility strip stacked on a frosted product
  strip. That arrangement repeated the brand twice and pushed the hero 96px down
  the page for no navigational gain.
- **Landing page** runs in call order and is stamped with timecodes; product
  states carry the claims and copy only names what is already on screen.
- **Hero demo** shows a whole desktop — wallpaper, menu bar, the call, the dock —
  because Slacker has no window of its own and its smallness relative to the
  screen is the pitch. All DOM; the wallpaper is layered CSS gradients.

### Assets

- Meeting footage from Mixkit (free commercial licence), cropped to
  head-and-shoulders and encoded at 1280×720 from genuine 1080p sources.
- Integration logos trimmed of transparent padding so they normalise by optical
  height rather than canvas size.

### Fixes

- Asset URLs are imported rather than referenced as absolute paths. Under
  `file://` an absolute `/people/…` resolves to the filesystem root and the media
  silently never appears — this bit the sky image and the videos in turn.
- Removed a misspelled "Macbock Pro" wordmark from the supplied device frame.
- Hero video was encoded at 640×360 (roughly a quarter of what the tiles need on
  a Retina display) and one clip was upscaled 2× from a 720p source. Both now
  downscale from 1080p.

### Known gaps

These are **not done** and the site is not production-ready until they are:

- **Pricing, Compare, Blog, Press** compile against the new chrome via a
  mechanical vocabulary map, but their interiors are still the previous system's
  markup. They will look inconsistent.
- **Legal** pages have not been touched and still carry the old dark styling.
- **Desktop application** has not been migrated to the new system.
- Responsive behaviour has only been checked at 1440px.
- No accessibility audit, no performance pass, no packaging verification.
- Legal copy still contains bracketed placeholders and needs counsel review.
- The two API keys pasted earlier in development must be rotated.
