# Build brief — the merged Slacker site

**This is an execution spec, not research.** Everything needed to build the site
in one pass is below. Do not re-open the reference folders to rediscover
structure; it is already extracted here.

References on disk:
- `~/Downloads/cluely.com/index.html` (211 KB, static — renders nothing useful
  from `file://`, it is an RSC dump; parse it, do not try to render it)
- `~/Downloads/huddlemate/huddlemate.ai/index.html` (602 KB, Framer export)
- `~/Downloads/huddlemate/framerusercontent.com/` — mirrored assets

---

## 1. What each reference is good at

Neither should be copied wholesale. Take the specific strength of each.

**Cluely — the argument.** Its structure is a tight, confident case built on one
idea (assistance during the call, not after) and it never pads. Its section
order is the best part of it:

```
hero → how it helps during a meeting (listens / assists)
     → instant meeting notes
     → undetectable in every way
     → meeting participants
     → real-time transcription
     → FAQ
     → closing statement
```

**HuddleMate — the emotional arc and the commercial furniture.** It sells by
naming the pain before the product, and it carries all the pieces Cluely lacks:

```
hero → works with all your meeting apps
     → We've All Been There…      ← the pain, numbered
     → gives you the perfect answer
     → why you'll never go back
     → Here's How Simple It Is    ← 3 steps: Pick / Add / Launch
     → How We Compare             ← comparison table
     → Simple Usage Pricing
     → What Our Users Say         ← testimonials
     → Common Questions
     → closing CTA
```

## 2. The merged Slacker structure — build this

Cluely's discipline, HuddleMate's arc, Slacker's own product truth (it is a
floating bar, it cites, it is discreet).

| # | Section | Owes to | Product state it must show |
|---|---|---|---|
| 1 | Hero — headline, sub, one CTA, desktop scene | both | `HeroDemo` (already built) |
| 2 | Works with your meeting apps | HuddleMate | Zoom / Meet / Teams / Slack / Webex logos — **on disk** |
| 3 | The thirty seconds that decide it | HuddleMate's pain framing | numbered cards, no illustration filler |
| 4 | It listens — real-time transcript | Cluely | live transcript with speaker labels + a cited line |
| 5 | It answers — in your field | Cluely | assist panel mid-answer with its citation |
| 6 | Nobody else sees it | Cluely "undetectable" | the four guarantees, as facts not features |
| 7 | Three steps to running | HuddleMate | Install → pick specialism → press ⌘⇧Space |
| 8 | How Slacker compares | HuddleMate | comparison table vs notetakers / bots / manual |
| 9 | Pricing | HuddleMate | tier cards, featured tier by accent not inversion |
| 10 | What you keep | Cluely "instant notes" | the notes artifact (already built) |
| 11 | Common questions | both | accordion |
| 12 | Closing CTA | both | ink slab (already in `SiteFooter`) |

Sections 1, 4, 5, 10 and 12 already exist in some form in `LandingPage.tsx`.
**2, 3, 7, 8, 9, 11 are new.**

## 3. Design language — keep HP, it is frozen

Do not re-open the design question. `DESIGN.md` governs. The merge is
**structural and content-level only**: take their section *ideas*, render them
in the HP language.

Concretely, when porting a reference section:
- Their rounded pill CTA → our 4px `ButtonPrimary` in Electric Blue
- Their gradient hero → our white canvas + `Chevrons` motif
- Their soft-shadow cards → our `Card` (16px, Soft Lift, white on cloud)
- Their bold sans headline → our `Display` at weight 500, line-height 1.0
- Their multi-accent palette → Electric Blue only, twice per viewport maximum

## 4. Copy rules

Both references over-explain. Slacker should not.

- One statement per band. If a band needs two, it is two bands.
- Show the product state; let it carry the claim. Copy names what the reader is
  already looking at.
- **No fabricated social proof.** HuddleMate's testimonials are real people —
  ours cannot be invented. Either ship section 9 with real quotes when they
  exist, or replace it with something true (a security/architecture band).
  Do not write fake testimonials.
- Keep the consent disclaimer in the footer. It is already there and it is not
  optional.

## 5. Assets — all on disk, all unused

| Asset | Path | Use in |
|---|---|---|
| Integration logos ×5 | `public/integrations/` | §2 |
| Meeting footage ×2, 1280×720 | `public/people/` | `HeroDemo` (in use) |
| MacBook frame | `public/devices/` | optional §1 |
| Workspace photography ×6, 3000px landscape | `public/photography/` | §3, §7 |
| Architectural backgrounds ×4, 3000px | `public/backgrounds/` | §6 or §12 |

The photography and backgrounds have **never been placed**. They are the fastest
available quality win on the marketing site.

## 5b. Progress

**Landing page: all 12 sections built.** ✅

| § | Section | Status |
|---|---|---|
| 1 | Hero + desktop scene | ✅ |
| 2 | Works with your meeting apps | ✅ built — logos at uniform optical height, flat band |
| 3 | Thirty seconds that decide it | ✅ built — 3 numbered moments |
| 4–5 | Listens / answers | ✅ transcript + cited answer |
| 6 | Nobody else sees it | ✅ four guarantees |
| 7 | Three steps | ✅ built — photography placed |
| 8 | How Slacker compares | ✅ built — vs categories, not products |
| 9 | Pricing | ✅ built on `PricingPage` — tiers, monthly/annual toggle, plan matrix, billing FAQ |
| 10 | What you keep | ✅ notes artifact |
| 11 | Common questions | ✅ built — accordion, reusable on Pricing |
| 12 | Closing CTA | ✅ in `SiteFooter` |

**All marketing pages complete.** Landing ✅ · Pricing ✅ · Compare ✅ · Blog ✅ ·
Press ✅ · Manifesto ✅ · Legal ✅ (4 documents).

### 5b-ii. HuddleMate experience pass

The landing page was reordered to HuddleMate's arc — hero → works with apps →
the pain → it listens → setup → undetectable → features → privacy → steps →
notes → voices → FAQ — and five sections were rebuilt or added:

| Section | Component | Notes |
|---|---|---|
| Works with all your meeting apps | `AppConstellation.tsx` | Apps orbit the product; pill chips, drifting |
| The pain, as a stack | `ProblemStack.tsx` | `position: sticky` deck; cut lands in whitespace by construction |
| Tell it what the meeting is | `ContextPanel.tsx` | Real selectable pills, tilted floating fields ≥1280px |
| Invisible to everyone except you | `InvisibleCompare.tsx` | One `DesktopScene`, overlay clipped by a range input |
| What this actually looks like | `Testimonials.tsx` | Chat bubbles — **scenarios, not testimonials** |

Shared atmosphere lives in `features/site/decor.tsx` (`WASH`, `FLOAT`,
`HAIRLINE`, `ArcCorner`, `Glow`).

**The testimonial section carries no social proof and must not be given any
until real quotes exist** (§4). It renders scenario labels and faceless
workspace thumbnails from `public/photography/scenes/`; filling in `name` and
`role` on a `Voice` switches it to attributed mode. Do not populate those with
anything a customer has not actually said and agreed to.

`DesktopScene` and `ControlPill` are now exported from `HeroDemo.tsx` so the
comparison slider shows the same machine the hero does. The hero
synchronisation rule in `HANDOFF.md` §5 now covers both.

**Design language:** the HP system was dropped at the user's instruction. The site
now runs the bright reference register — `#FAFBFF` ground, `#2B65F6` accent, pill
CTAs, extrabold headlines, 20px cards, sky-gradient hero. `DESIGN.md` still
documents HP and **is now out of date** — rewrite it before treating it as spec.
**Next:** `LegalPage` — the only page still on legacy markup. Structure it after
`cluely.com/privacy-policy.html`: h1 title, then h2 sections (Scope · What we
collect · How we use it · Sharing · Tracking · Security · Retention · Managing
your privacy · Children · Region-specific), with a sticky section index at
≥1068px. Bracketed placeholders stay visible until counsel reviews.
Reuse the patterns now proven on Landing and Pricing: the `Accordion`, the
comparison `<table>` (categories not products), and `Card` tier grids.

## 5c. UI primitives added

Two components were added after a review of uiverse.io (MIT, 4,426 elements).
**Deliberately only two.** The catalogue's house style is decorative — neon
glows, gradient sweeps, springy hovers — and the site's coherence comes from
restraint. Pasting community CSS would also bypass the design tokens, so every
imported element would drift the moment the palette changes.

- **`src/ui/Checkbox.tsx`** — replaces the bare bordered squares that were
  rendering in action-item lists. Native input for keyboard/AT behaviour, with
  the tick drawn on via `stroke-dashoffset`.
- **`src/ui/Loader.tsx`** — travelling dots, replacing the hand-rolled blinking
  row. Blinking reads as *waiting*; travelling reads as *working*.

Both are built on our tokens rather than ported CSS. `Switch`, `Button`,
`Input`, `Slider`, `Tooltip`, `Badge` and `Kbd` already existed, are accessible
and tokenised — **do not replace them with uiverse equivalents.**

## 6. Order of work

1. §2 integrations strip — smallest, proves the pattern, uses on-disk assets.
2. §3, §7 — copy + `Card` grids, place the photography here.
3. §8 comparison table, §9 pricing — these unblock `ComparePage` and
   `PricingPage`, which are still legacy markup.
4. §11 FAQ accordion — reuse on `PricingPage`.
5. Then convert Compare / Pricing / Blog / Press / Legal to match.

Run `npm run qa` and open `.qa/11-site-landing.png` after each section. A green
build is not evidence a section renders.

## 7. What not to do

- Do not port their markup. Both are machine-generated (Framer / Next RSC); the
  HTML is unusable and porting it was tried and abandoned earlier in the project.
- Do not copy their copy. Structure and intent transfer; sentences do not.
- Do not use their photography or product screenshots — those are their product
  UI and their licensed imagery. Ours is on disk.
- Do not reopen the design language.
