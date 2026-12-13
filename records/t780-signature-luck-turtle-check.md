# t780 step 5: luck-turtle signature effects — check record

Date: 2026-12-13 (times KST). Worker: t780-sig-luck-turtle.
Branch: `hih/t780-sig-luck-turtle`.

## What was built

- Header visual (slot): the real `chip.png` floating with a 6 s bob, a
  phase-locked ground shadow (shrinks/fades as the turtle rises), pointer
  parallax (±10 px) and tilt (max ±8°) on pointer devices, and a warm radial
  light breathing behind (`LtHeaderVisual.astro`).
- Flow 1 → 2 connector (`LtLiftOut.astro`): the real stall photo re-rendered
  smaller between steps 1 and 2, a ring drawing in around the taegeuk turtle
  (the turtle `chip.png` was cut from, center 180,170 in the 576x476 photo),
  then the cutout lifting out (clip-path circle 0→36%, scale, slight arc) and
  settling into a ghost of the next step's frame. Scroll-linked progress via
  one rAF-throttled update; IO-gated so nothing runs off-screen or in a
  hidden tab. Phone: ring draws once, cutout fades up. The whole block is
  `aria-hidden`, decorative, and `hidden` until the script inserts it, so
  JavaScript-off shows exactly the untouched two artifacts.
- Diagram: lines draw in with real measured lengths, arrowheads parked on a
  hidden marker twin until each line finishes, boxes fade/rise in numbered
  order (130 ms steps) on first view (`LuckTurtleDiagram.astro`).
- Docs: `docs/motion-design.md` section "luck-turtle signature effects".

## Image checks (PIL via `uv run --no-project --with pillow`)

- `chip.png` alpha scan: opaque bbox 60,71–264,262; semi-alpha px inside bbox
  4,839; whitish semi px 0; hard boundary px 0 → no white fringe. Composite
  over cream `#faf6ee` reviewed visually: soft shadowed edge, clean on warm.
- Turtle match: the taegeuk turtle at center ≈ (180, 170), width ≈ 46 px in
  `stall-photo.png` is the same turtle as `chip.png` (source
  `app/public/turtles/stall1_13.png` of `stall_01.png`).

## Build and types

- `npm run build` => exit 0: "4 page(s) built" (14:12 and 14:19).
- `npx astro check` => 0 errors, 0 warnings, 0 hints (23 files).

## Accept matrix (Playwright 1.63.0, headless Chromium, `npm run preview` on
127.0.0.1:4327 via `hih dev start t780-lt-sig`)

Script: `.hih/tmp-checks/sig_check.py` (throwaway, deleted after the run).
All PASS on 2026-12-13:

- Desktop 1440x900 and phone 390x844, after a stepped scroll-through:
  console errors none; requests to the `blocks` chunk 0;
  `scrollWidth - innerWidth = 0`; broken images none; h2 order
  `문제 | 시스템 | 흐름 | 시연 상태 | 다시 쓸 수 있는 것`.
- Connector inserted as index 1 between the flow steps on both widths
  (`["step","lt-lo","step","step","step","step","step"]`).
- Flying cutout covers no artifact caption (rect intersection 0 on both).
- Connector states (desktop): start `clip-path: circle(0%)`,
  dash 165.3 (ring hidden); mid clip `circle(36%)`, dash 0, cutout in flight;
  end cutout settled in the frame, lane drawn.
- Diagram: box opacity 0 before first view on a fresh load; after
  `#system` scrolled into view opacity 1, line and polyline
  `stroke-dashoffset 0`, `.lt-dg-in` set.
- Reduced motion (emulated): `document.getAnimations()` running count 0;
  connector settled (`dash 0`, chip opacity 1) with no animation.
- JavaScript off (1440): full-page shot shows all five sections, both real
  artifacts untouched, no connector, diagram fully drawn, tiles at final
  numbers 6/1/1/3.
- Home, ai-work-system, sns-studio: one screenshot each at 1440 — same
  layout/theme as the step-4 build (their pages build unchanged).

## dist hygiene

- Forbidden-string grep over `dist/`
  (ts.net, tailnet, macmini, dlsgur, hwang-inhyeok, 192.168., 127.0.0.1,
  localhost, api_key, Bearer): empty (run 2026-12-13).
- External URLs in dist HTML: only the `http://www.w3.org/2000/svg` namespace
  and the named public site link `https://luck-turtle.vercel.app`.

## Screenshots

`records/t780-screens/signature-luck-turtle/`: `header-1440.png`,
`header-390.png`, `liftout-start-1440.png`, `liftout-mid-1440.png`,
`liftout-end-1440.png`, `liftout-phone-390.png`, `diagram-1440.png`,
`reduced-1440.png`, `nojs-full-1440.png`, `luck-turtle-390-full.png`,
`home-top-1440.png`, `ai-work-system-1440.png`, `sns-studio-1440.png`.
All reviewed by the worker (see report for the two judged states: connector
mid/end, header desktop/phone).

## Cleanup

- Throwaway files deleted after the run: `.lt-tmp/` (PIL analysis crops),
  `.hih/tmp-checks/sig_check.py`. Preview server `t780-lt-sig` stopped.
