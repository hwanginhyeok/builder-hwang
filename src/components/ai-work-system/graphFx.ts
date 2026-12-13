// Shared SMIL motion controller for the AI work system graph SVGs.
//
// The pulses and box glows are declarative SMIL (<animateMotion> with a 6 s
// master cycle). This controller only pauses/resumes each SVG's SMIL clock:
// paused while off-screen, while the tab is hidden, and whenever the user
// prefers reduced motion (the static graph stays fully readable).

export interface GraphFxHandle {
  dispose(): void;
}

type AnimatableSvg = SVGSVGElement & {
  pauseAnimations?: () => void;
  unpauseAnimations?: () => void;
};

export function initGraphFx(root: HTMLElement): GraphFxHandle {
  const svgs = Array.from(root.querySelectorAll<AnimatableSvg>('svg[data-aws-anim]'));
  if (!svgs.length) return { dispose() {} };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const inView = new Map<AnimatableSvg, boolean>();

  const apply = () => {
    for (const svg of svgs) {
      if (typeof svg.pauseAnimations !== 'function' || typeof svg.unpauseAnimations !== 'function') {
        continue;
      }
      const run = inView.get(svg) === true && !document.hidden && !reduced.matches;
      if (run) svg.unpauseAnimations();
      else svg.pauseAnimations();
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        inView.set(entry.target as AnimatableSvg, entry.isIntersecting);
      }
      apply();
    },
    { threshold: 0.2 },
  );
  for (const svg of svgs) {
    inView.set(svg, false);
    io.observe(svg);
  }

  const onVisibility = () => apply();
  const onReducedChange = () => apply();
  document.addEventListener('visibilitychange', onVisibility);
  reduced.addEventListener?.('change', onReducedChange);

  // Start paused; the observer reports in view right after first paint.
  apply();

  return {
    dispose() {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener?.('change', onReducedChange);
    },
  };
}
