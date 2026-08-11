# Preethi Silks — Coming Soon

A single-file, drop-in "coming soon" experience. Open `index.html` directly in
a browser, or host the folder as-is (no build step, no dependencies to
install — Three.js and GSAP load from CDN).

## What's inside

- `index.html` — markup + all styling (CSS custom properties as the token system)
- `script.js` — the 3D silk visual (Three.js), entrance sequence and
  scroll-driven scenes (GSAP + ScrollTrigger), and the email capture interaction

## Design tokens

| Token | Value | Use |
|---|---|---|
| `--white` | `#FFFFFF` | Page background |
| `--ink` | `#161513` | Primary text |
| `--red` | `#9E1B32` | Accent — CTA, rim light, hairlines |
| `--grey` | `#8c8883` | Secondary / placeholder text |

Typefaces: **Instrument Serif** (display — headline, statement lines, wordmark)
paired with **Inter** (support — labels, body, CTA).

## The signature moment

One abstract silk form (a finely subdivided plane, displaced each frame with
layered sine folds) sits behind the copy for the entire scroll. It starts
folded and small, grows and turns as you scroll, and picks up a whisper of
red only along its sharpest folds — a rim light doing the work rather than
any texture or color fill. It responds to the cursor with light inertia.

## Notes for handoff

- The scroll sequence is one pinned section (`.scroll-stage`, `560vh` desktop
  / `620vh` mobile) driving five scenes via a single `ScrollTrigger` and a
  shared `state` object — adjust the `remap()` breakpoints in `script.js` to
  retime any scene.
- `prefers-reduced-motion` is respected: the entrance plays instantly, the
  pointer parallax is disabled, and scroll scrubbing is turned off in favor
  of a straightforward scroll.
- The email form is front-end only (no submission endpoint wired up yet) —
  swap the `submit` handler in `script.js` for your provider of choice
  (e.g. a serverless function, Mailchimp, or a simple POST).
- Silk mesh subdivision drops automatically on narrow viewports for
  performance.
