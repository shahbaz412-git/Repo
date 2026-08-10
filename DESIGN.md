---
name: slacker-live-transcript
version: 1.0
description: An editorial transcript system for a product that lives inside a running conversation. Warm paper ground, a monospace timecode rail as the structural spine, editorial serif statements, and a single on-air vermillion signal. Structure comes from hairlines and margin the way a printed transcript is set — not from cards, shadows or gradient panels.
---

# Slacker — Live Transcript

## Why this, and not the other thing

Every product in this category looks the same: white page, blue accent, rounded
cards with soft shadows, a gradient hero, a screenshot floating at a slight
angle. Cluely, Huddlemate, Notion, Slack, Figma and Apple all draw from the same
well. A brand that reaches for that vocabulary does not read as premium — it
reads as *another one of those*.

So this system starts from the product instead.

Slacker exists **inside a running conversation**. It is timecoded to the second.
It is only ever worth anything in the moment — thirty seconds later the answer is
worthless. It is invisible to everyone but the operator.

The design consequence: **the site is set like a transcript of a live
broadcast.** Not like a product page. That single decision produces the timecode
rail, the editorial serif, the paper ground, the tally-light accent and the
caption-style motion — all of it falls out of one idea rather than being
assembled from references.

## The four load-bearing decisions

Break any of these and the system stops being itself.

### 1. Paper, not white

The ground is **warm bone `#F7F5F0`**, never `#FFFFFF`. Pure white is the
default of the entire category. Paper reads as a *document*, and a transcript is
a document. The difference is small in hex and enormous in feel.

### 2. The timecode rail

A monospace spine runs the full height of every page, stamping each section with
the moment it belongs to:

```
00:00 ──  The moment
00:18 ──  What it heard
00:41 ──  What it said
```

This is the **structural signature** — the element you would recognise the site
by with the logo removed. It is not decoration: it is how sections are ordered,
labelled and navigated. It replaces the eyebrow, the section number and the
progress indicator all at once.

### 3. One on-air signal

**Vermillion `#FF3B1F`** is the tally light. It marks live states, timecodes and
primary actions, and it appears nowhere else.

Deliberately **not blue**. Blue is the house colour of every competitor named
above; choosing it is how a brand disappears into its own category. Vermillion
carries the broadcast meaning the product actually has — *this is on air, this is
happening now.*

### 4. Rules, not cards

Structure comes from **hairlines and margin**, the way a printed transcript is
set. No card shadows. No floating panels. No gradient backgrounds.

There is exactly **one shadow** in the system and it belongs to product imagery
resting on a surface. When something needs emphasis, change the surface — invert
to the dark stage band — before reaching for chrome.

## Colour

| Token | Value | Use |
|---|---|---|
| `paper` | `#F7F5F0` | The ground. Every light band. |
| `paperDeep` | `#EFEBE3` | Alternate band, to break two paper bands. |
| `ink` | `#14130F` | All primary text. Warm black, never `#000`. |
| `inkMuted` | `#4A4740` | Body copy on paper. |
| `inkFaint` | `#8A857A` | Metadata, timecodes at rest, fine print. |
| `signal` | `#FF3B1F` | Live states, active timecode, primary action. |
| `signalDeep` | `#D42B12` | Pressed state of the primary action only. |
| `signalWash` | `rgba(255,59,31,0.08)` | The one permitted tint, behind a live row. |
| `stage` | `#14130F` | The inverted band. One per page, maximum. |
| `stageRaised` | `#1E1C18` | A surface *on* the stage band. |
| `onStage` | `#F7F5F0` | Text on stage. |
| `onStageMuted` | `#9C968A` | Secondary text on stage. |
| `rule` | `#DED8CC` | Default hairline. |
| `ruleStrong` | `#C6BFAF` | Hairline that separates two sections. |

**Never** introduce a second accent. **Never** use pure black or pure white.

## Typography

Three voices, each with exactly one job.

| Voice | Family | Job |
|---|---|---|
| `display` | Iowan Old Style / Palatino / Georgia, serif | Statements. One per band. |
| `mono` | SF Mono / IBM Plex Mono | Time, speaker labels, metadata, keys. |
| `sans` | system sans | Reading copy and interface. |

### Scale

| Token | Size / Leading / Tracking | Weight |
|---|---|---|
| `statement-xl` | 68 / 1.04 / -0.015em | 400 |
| `statement` | 44 / 1.06 / -0.012em | 400 |
| `statement-sm` | 30 / 1.12 / -0.01em | 400 |
| `body` | 17 / 1.62 / -0.005em | 400 |
| `body-sm` | 15 / 1.55 / 0 | 400 |
| `stamp` | 11 / 1 / 0.18em, uppercase | 500 |

**The serif is never bold.** Emphasis comes from size and air, never from
weight — a bold serif is what a newspaper does, and this is a transcript, not a
front page. The sans never goes above 500. The mono is always uppercase and
always tracked to `0.18em`; untracked mono reads as code, tracked mono reads as
a timestamp.

## Layout

- **Base unit 4.** The rail ticks every **8**. Bands are **96** apart.
- **Content width 720px** for reading, **1180px** for product imagery,
  full-bleed for the stage band.
- **The rail occupies a fixed 96px column** on the left at ≥1068px, and collapses
  to an inline stamp above each heading below that.
- **Air before a statement is never less than 64px.** The pause is the point.

## Motion

Captions arrive **word by word**, at `0.035s` per word. This is not a flourish:
it is literally how the product delivers text, so the site moves the way the
software behaves. Reserve it for the statement in each band.

- Easing is `cubic-bezier(0.2, 0.8, 0.2, 1)` everywhere.
- Press state is `scale(0.97)` on every control, with no exceptions.
- The active timecode pulses in `signal`; nothing else on the page loops.
- Under `prefers-reduced-motion`, every element renders its final state
  immediately. Reduced motion means *no* motion, not faster motion.

## Components

**`stamp`** — a timecode. Mono, uppercase, `0.18em`, `inkFaint` at rest and
`signal` when its section is in view. Always paired with a 24px rule.

**`statement`** — the serif line that carries a band. One per band. If a band
needs two, it is two bands.

**`action`** — primary control. `signal` fill, `paper` text, 2px radius (not a
pill — pills are the category default), 12×24 padding, `scale(0.97)` on press.

**`action-quiet`** — 1px `ink` rule, transparent fill, `ink` text. Same
geometry.

**`stage-band`** — the inverted section. Maximum one per page. Used where the
argument turns, never for decoration.

**`transcript-row`** — mono speaker label above sans body, separated by a 1px
`rule`, with a 24px hanging indent. The core content pattern.

## Do

- Set every section against a timecode. If it has no moment, it has no reason.
- Change surface before adding chrome.
- Let the serif breathe — 64px minimum above any statement.
- Keep the mono tracked out; it is the difference between a timestamp and code.
- Reserve the single shadow for product imagery.

## Don't

- Don't use blue. Not anywhere. Not for links.
- Don't put a shadow on a card, a button or text.
- Don't set the serif bold, or the sans above 500.
- Don't use a pill radius on a button — that is the shape every competitor uses.
- Don't use pure `#000` or `#FFF`.
- Don't add a second accent colour, however tempting a "success green" feels.
- Don't loop any animation except the active timecode.

## Known gaps

- Form validation and error states are not yet specified.
- The dark **stage** band has no documented card treatment; it currently carries
  only type and imagery.
- The rail's behaviour on a page with more than nine sections is undefined; it
  should probably scroll independently, but that has not been designed.
