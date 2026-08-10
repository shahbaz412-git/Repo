import type { Config } from 'tailwindcss';

/**
 * "Studio Glass" — the Slacker AI design system.
 *
 * The vocabulary comes from broadcast/audio control surfaces rather than
 * generic dark-mode SaaS: a cool slate ramp, a single signal-amber accent
 * (teleprompter phosphor / VU meter), and a tally red reserved strictly for
 * the live-recording state. Every value here is also mirrored as a CSS custom
 * property in styles/tokens.css so the Electron overlay can theme itself
 * without loading the full app stylesheet.
 */
const config: Config = {
  content: ['./index.html', './overlay.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /*
         * Surface ramp — the app's ground, dark by decision (2026-08-06).
         *
         * `ink` is #0B0D12, which is the marketing site's *text* colour. The
         * app is grounded in the site's ink rather than in some unrelated
         * near-black, so the two systems are relatives rather than strangers.
         *
         * Hierarchy is carried by lifting the surface (ink → panel → raised →
         * overlay), never by putting opacity on white text: translucent text
         * over a lifted surface reads as disabled, not as secondary.
         *
         * The marketing site uses none of these tokens — every site file is on
         * literal hex — so this ramp moves the app without touching the site.
         */
        ink: '#0B0D12',
        panel: '#12151C',
        overlay: '#1E232E',
        /*
         * `raised` and every hairline are white at low alpha rather than an
         * opaque grey step.
         *
         * The difference is what separates a surface that reads as glass from
         * one that reads as a dark-mode panel: an opaque #232936 rule is a grey
         * line drawn on the screen, while white at 8% is the same light the
         * surface is lit by, catching an edge. It also composites correctly over
         * whatever it happens to sit on, so a chip on the canvas and the same
         * chip inside a drawer both look right without variants.
         *
         * Kept opaque: `panel` and `overlay`, which back the notes drawer and
         * menus. Those must occlude what is behind them, and alpha there would
         * let the transcript bleed through the thing covering it.
         */
        raised: 'rgba(255, 255, 255, 0.045)',
        line: {
          DEFAULT: 'rgba(255, 255, 255, 0.08)',
          soft: 'rgba(255, 255, 255, 0.045)',
          strong: 'rgba(255, 255, 255, 0.14)',
        },
        /*
         * Text ramp is deliberately binary — ink or ink-muted. Framer carries
         * hierarchy with those two plus size and tracking, not a grey ladder.
         * `faint`/`ghost` remain for the overlay's denser chrome.
         */
        fg: {
          DEFAULT: '#F4F6FA',
          muted: '#A7AFC0',
          faint: '#7A8291',
          ghost: '#5A6170',
        },
        // Framer's single chromatic accent — links, focus, selection only.
        link: '#2B65F6',
        // Gradient spotlight family: cards, never section grounds.
        spot: {
          violet: '#6A4CF5',
          magenta: '#D44DF0',
          orange: '#FF7A3D',
          coral: '#FF5577',
        },
        /*
         * The one brand accent, split by job because the ground is dark.
         *
         * `DEFAULT` fills — buttons, the recording dot — and carries white text
         * at 4.9:1. It is the site's Electric Blue unchanged, so the app and the
         * marketing site share a signal even though they sit on opposite
         * grounds. `lo` is the same hue lifted for *text*: #2B65F6 as small type
         * on #0B0D12 is 3.4:1 and fails, #7FB2FF is 8.1:1 and passes.
         */
        signal: {
          DEFAULT: '#2B65F6',
          hi: '#4E82FF',
          lo: '#7FB2FF',
          wash: 'rgba(43, 101, 246, 0.14)',
        },
        // States. `tally` is the on-air light and must not be used as decoration.
        tally: '#FF5A5A',
        good: '#3ECF8E',
        warn: '#C9C9C9',
      },
      fontFamily: {
        // Live Transcript voices. See DESIGN.md.
        display: ['"Iowan Old Style"', '"Palatino Linotype"', 'Palatino', 'Georgia', 'serif'],
        stamp: ['"SF Mono"', '"Roboto Mono"', '"IBM Plex Mono"', 'ui-monospace', 'monospace'],
        // Native-first: the app should read as a desktop binary, not a webpage.
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI Variable Text"',
          '"Segoe UI"',
          'Inter',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          'ui-monospace',
          '"SF Mono"',
          '"JetBrains Mono"',
          '"Cascadia Code"',
          'Menlo',
          'monospace',
        ],
      },
      fontSize: {
        // Console micro-label — always mono, always tracked wide.
        micro: ['10px', { lineHeight: '12px', letterSpacing: '0.08em' }],
        meta: ['11px', { lineHeight: '16px', letterSpacing: '0.02em' }],
        xs: ['12px', { lineHeight: '16px', letterSpacing: '0' }],
        sm: ['13px', { lineHeight: '20px', letterSpacing: '-0.005em' }],
        base: ['14px', { lineHeight: '22px', letterSpacing: '-0.01em' }],
        lg: ['16px', { lineHeight: '24px', letterSpacing: '-0.011em' }],
        xl: ['20px', { lineHeight: '28px', letterSpacing: '-0.018em' }],
        '2xl': ['26px', { lineHeight: '32px', letterSpacing: '-0.022em' }],
        '3xl': ['34px', { lineHeight: '40px', letterSpacing: '-0.028em' }],
        '4xl': ['46px', { lineHeight: '50px', letterSpacing: '-0.032em' }],
        '5xl': ['62px', { lineHeight: '64px', letterSpacing: '-0.036em' }],
        '6xl': ['84px', { lineHeight: '84px', letterSpacing: '-0.04em' }],
      },
      /*
       * Framer's radius scale — 4px utility chips up to 30px atmospheric
       * panels, with `pill` for every text CTA. Non-standard increments
       * (5/10/15/20/30) are intrinsic to the system, not an accident.
       */
      /*
       * Every radius derives from one number.
       *
       * `--radius: 10px` lives in styles/index.css and is the only value to
       * edit; the rest are offsets from it, so nested corners stay concentric
       * and the whole system moves together.
       *
       * The offsets were chosen to reproduce the previous hand-picked scale
       * exactly — 4/6/6/10/15/20/30 — because the marketing site is frozen and
       * uses these tokens (`rounded`, `rounded-lg`, `rounded-xl`,
       * `rounded-2xl`). This is a change of source, not of appearance: nothing
       * on screen moves, but there is now one knob instead of eight constants.
       *
       * `pill` is not derived. It is a shape rather than a size — it must stay
       * larger than half of any height it wraps, whatever the base becomes.
       */
      borderRadius: {
        xs: 'calc(var(--radius) - 6px)',
        sm: 'calc(var(--radius) - 4px)',
        DEFAULT: 'calc(var(--radius) - 4px)',
        md: 'var(--radius)',
        lg: 'calc(var(--radius) + 5px)',
        xl: 'calc(var(--radius) + 10px)',
        '2xl': 'calc(var(--radius) + 20px)',
        pill: '100px',
      },
      boxShadow: {
        // Layered, low-alpha — depth reads from stacked softness, not one big blur.
        raise: '0 1px 2px rgba(0,0,0,0.30), 0 0 0 1px rgba(255,255,255,0.04)',
        pop: '0 8px 24px -6px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.05)',
        float:
          '0 24px 60px -12px rgba(0,0,0,0.72), 0 8px 20px -8px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06)',
        tally: '0 0 0 1px rgba(255,90,90,0.30), 0 0 18px -2px rgba(255,90,90,0.35)',
        signal: '0 0 0 1px rgba(255,255,255,0.28), 0 0 20px -4px rgba(255,255,255,0.22)',

        /*
         * The primary action, and the only place this recipe is used.
         *
         * Three layers doing three jobs: an ambient shadow in the button's own
         * hue so it appears to emit light rather than to sit on a grey smudge,
         * an inset hairline drawn inside the radius where it cannot fight the
         * outer edge, and a neutral contact shadow underneath.
         *
         * Applied anywhere else this becomes the plastic look — depth is a
         * statement about importance, and everything cannot be important.
         */
        action:
          '0 8px 18px -6px rgba(43,101,246,0.45), inset 0 1px 0 0 rgba(255,255,255,0.16), 0 2px 6px -2px rgba(0,0,0,0.4)',
        'action-hover':
          '0 12px 24px -6px rgba(43,101,246,0.55), inset 0 1px 0 0 rgba(255,255,255,0.22), 0 4px 10px -3px rgba(0,0,0,0.45)',
      },
      transitionTimingFunction: {
        // Single easing vocabulary across the product.
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
        inout: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
      /*
       * Four durations, and nothing longer.
       *
       * `tap` is for state that must feel instant under the finger, `ui` is the
       * default for hover and colour, `move` for anything that travels, `enter`
       * for something arriving from off screen. The old set reached 500ms —
       * slower than anything in the reference app, and long enough on a hover
       * to feel like lag rather than polish.
       */
      transitionDuration: {
        tap: '80ms',
        ui: '140ms',
        move: '200ms',
        enter: '280ms',
      },
      /*
       * One ladder, so a new layer never has to guess.
       * base content 0 · sticky chrome 10 · dropdowns 20 · drawers 30 ·
       * scrims 40 · modals and the command palette 50.
       */
      zIndex: {
        base: '0',
        chrome: '10',
        dropdown: '20',
        drawer: '30',
        scrim: '40',
        modal: '50',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        breathe: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        'rise-in': 'rise-in 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        breathe: 'breathe 2s cubic-bezier(0.65, 0, 0.35, 1) infinite',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};

export default config;
