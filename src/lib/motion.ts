// Shared motion helpers for the home prototype.
// Every helper is idempotent per element and safe to call again after an
// Astro view-transition navigation (astro:page-load).

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const POINTER_QUERY = '(hover: hover) and (pointer: fine)';

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_QUERY).matches;
}

export function isPointerDevice(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(POINTER_QUERY).matches;
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

// Observed elements are ready-flagged so repeated init calls do not stack
// observers or listeners on the same node.
function markReady(el: Element, flag: string): boolean {
  if (el.hasAttribute(flag)) return false;
  el.setAttribute(flag, '');
  return true;
}

// One-shot IntersectionObserver reveal. Content is only hidden when the inline
// head script added `bh-js`, so with JavaScript off everything stays visible.
export function initReveal(): void {
  const reduced = prefersReducedMotion();
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>('[data-reveal]'),
  ).filter((el) => markReady(el, 'data-reveal-ready'));

  if (!nodes.length) return;

  if (reduced || !('IntersectionObserver' in window)) {
    nodes.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const show = (el: Element) => {
    el.classList.add('is-visible');
    // Stagger: --reveal-delay (set inline per element by the page) delays the
    // reveal transition; cleared afterwards so hover transitions are instant.
    const raw = getComputedStyle(el).getPropertyValue('--reveal-delay').trim();
    const delay = Number.parseFloat(raw);
    if (delay > 0) {
      const node = el as HTMLElement;
      node.style.transitionDelay = `${delay}ms`;
      window.setTimeout(() => {
        node.style.transitionDelay = '0ms';
      }, delay + 700);
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // Reveal when 10% visible, and also when a fast jump left the element
        // above the viewport, so nothing stays invisible after a scrollbar jump.
        if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue;
        show(entry.target);
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -4% 0px' },
  );

  const vh = window.innerHeight || 0;
  nodes.forEach((el) => {
    const rect = el.getBoundingClientRect();
    // Already in view at load: reveal at once.
    if (rect.top < vh && rect.bottom > 0) {
      show(el);
      return;
    }
    io.observe(el);
  });

  // Safety: after 2.5 s reveal anything still hidden near the viewport.
  window.setTimeout(() => {
    document
      .querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)')
      .forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.5 && rect.bottom > -window.innerHeight * 0.5) {
          show(el);
        }
      });
  }, 2500);
}

// Pointer tilt with a pointer-following highlight. Pointer devices only.
export function initTilt(): void {
  if (!isPointerDevice() || prefersReducedMotion()) return;

  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>('[data-tilt]'),
  ).filter((el) => markReady(el, 'data-tilt-ready'));

  for (const el of nodes) {
    let frame = 0;
    let px = 0;
    let py = 0;

    const apply = () => {
      frame = 0;
      if (document.hidden) return;
      const rect = el.getBoundingClientRect();
      const nx = clamp01((px - rect.left) / (rect.width || 1));
      const ny = clamp01((py - rect.top) / (rect.height || 1));
      el.style.setProperty('--rx', `${((0.5 - ny) * 4).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((nx - 0.5) * 4).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      px = event.clientX;
      py = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(apply);
    };

    const reset = () => {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', reset, { passive: true });
  }
}

// Magnetic pull for primary controls. Pointer devices only.
export function initMagnetic(): void {
  if (!isPointerDevice() || prefersReducedMotion()) return;

  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>('[data-magnetic]'),
  ).filter((el) => markReady(el, 'data-magnetic-ready'));

  for (const el of nodes) {
    let frame = 0;
    let px = 0;
    let py = 0;

    const apply = () => {
      frame = 0;
      if (document.hidden) return;
      const rect = el.getBoundingClientRect();
      const dx = px - (rect.left + rect.width / 2);
      const dy = py - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(${(dx * 0.22).toFixed(1)}px, ${(
        dy * 0.22
      ).toFixed(1)}px, 0)`;
    };

    el.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return;
        px = event.clientX;
        py = event.clientY;
        if (frame) return;
        frame = requestAnimationFrame(apply);
      },
      { passive: true },
    );

    el.addEventListener(
      'pointerleave',
      () => {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        el.style.transform = 'translate3d(0, 0, 0)';
      },
      { passive: true },
    );
  }
}

// 0..1 progress through a tall element that pins a 100vh stage.
// 0 when the element's top reaches the viewport top, 1 when its bottom reaches
// the viewport bottom.
export function scrollProgress(el: HTMLElement): number {
  if (typeof window === 'undefined') return 0;
  const rect = el.getBoundingClientRect();
  const span = rect.height - window.innerHeight;
  if (span <= 0) return rect.top <= 0 ? 1 : 0;
  return clamp01(-rect.top / span);
}

// Header condense toggle. Listener is attached once per document.
let headerBound = false;
export function initHeader(): void {
  if (headerBound) return;
  headerBound = true;
  const header = document.querySelector('.site-header');
  if (!header) return;
  const update = () => {
    header.classList.toggle('is-condensed', window.scrollY > 40);
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// Re-init the DOM-dependent effects after a page load or navigation.
export function initPageMotion(): void {
  initHeader();
  initReveal();
  initTilt();
  initMagnetic();
  initScrollFx();
  initCountUp();
  initArtifactDepth();
}

// ---------------------------------------------------------------------------
// Project-page shared layer: section progress rail, phone progress bar and the
// flow connector line. One passive scroll handler bound per document; every
// update re-queries the DOM, so it survives Astro view transitions and is a
// no-op on pages without those elements (the home).
// ---------------------------------------------------------------------------

type PageFxState = { bound: boolean; ticking: boolean };

const pageFxStore = window as unknown as { __bhPageFx?: PageFxState };

function updateScrollFx(): void {
  const vh = window.innerHeight || 1;

  // Rail: highlight the section whose top is above the reading line (40% of
  // the viewport), choosing the last one that qualifies.
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-rail-link]'),
  );
  if (links.length) {
    const readLine = vh * 0.4;
    let currentId = '';
    for (const link of links) {
      const target = document.getElementById(
        (link.getAttribute('href') || '').replace(/^#/, ''),
      );
      if (!target) continue;
      if (target.getBoundingClientRect().top <= readLine) currentId =
        target.id;
    }
    // Above the first section (still in the header): nothing highlighted yet.
    for (const link of links) {
      const id = (link.getAttribute('href') || '').replace(/^#/, '');
      link.classList.toggle('is-current', id === currentId);
    }
  }

  // Phone progress bar: scroll progress across the project article.
  const bar = document.querySelector<HTMLElement>('[data-rail-bar]');
  const article = document.querySelector<HTMLElement>('.proj');
  if (bar && article) {
    const rect = article.getBoundingClientRect();
    const span = rect.height - vh;
    const progress = span <= 0 ? (rect.top <= 0 ? 1 : 0) : clamp01(-rect.top / span);
    bar.style.width = `${(progress * 100).toFixed(2)}%`;
  }

  // Flow connector line: fill follows the reading position. Geometry is
  // measured here (cheap, two rects) so it stays correct after image loads.
  const flowWrap = document.querySelector<HTMLElement>('.flow-wrap');
  const fill = document.querySelector<HTMLElement>('[data-flow-fill]');
  const track = document.querySelector<HTMLElement>('[data-flow-track]');
  if (flowWrap && fill && track) {
    const nums = flowWrap.querySelectorAll<HTMLElement>('.step-num');
    if (nums.length) {
      const wrapRect = flowWrap.getBoundingClientRect();
      const first = nums[0].getBoundingClientRect();
      const last = nums[nums.length - 1].getBoundingClientRect();
      const top = first.top - wrapRect.top + first.height / 2;
      const bottom = last.top - wrapRect.top + last.height / 2;
      track.style.top = `${top.toFixed(1)}px`;
      track.style.height = `${Math.max(0, bottom - top).toFixed(1)}px`;
      const readLine = vh * 0.55;
      const progress = clamp01((readLine - wrapRect.top) / (wrapRect.height || 1));
      fill.style.top = `${top.toFixed(1)}px`;
      fill.style.height = `${(progress * (bottom - top)).toFixed(1)}px`;
    }
  }
}

export function initScrollFx(): void {
  if (!pageFxStore.__bhPageFx) {
    pageFxStore.__bhPageFx = { bound: false, ticking: false };
  }
  const fx = pageFxStore.__bhPageFx;

  if (!fx.bound) {
    fx.bound = true;
    const onScroll = () => {
      if (fx.ticking) return;
      fx.ticking = true;
      requestAnimationFrame(() => {
        fx.ticking = false;
        if (!document.hidden) updateScrollFx();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }
  updateScrollFx();
}

// ---------------------------------------------------------------------------
// Demo count-up tiles. The markup already carries the final numbers, so with
// JavaScript off or reduced motion nothing changes; with JS the number starts
// at 0 and eases to the real value the first time the tile is seen.
// ---------------------------------------------------------------------------

export function initCountUp(): void {
  const reduced = prefersReducedMotion();
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>('[data-count-up]'),
  ).filter((el) => markReady(el, 'data-count-up-ready'));

  if (!nodes.length || reduced || !('IntersectionObserver' in window)) return;

  const run = (el: HTMLElement) => {
    if (el.dataset.countUpDone) return;
    el.dataset.countUpDone = 'true';
    const target = Number.parseInt(el.dataset.countUp ?? '0', 10);
    const t0 = performance.now();
    const duration = 900;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(eased * target)}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  nodes.forEach((el) => {
    el.textContent = '0';
  });

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue;
        run(entry.target as HTMLElement);
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.5 },
  );

  const vh = window.innerHeight || 0;
  nodes.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh && rect.bottom > 0) run(el);
    else io.observe(el);
  });

  // Safety: after 2.5 s finish anything still at 0 near the viewport.
  window.setTimeout(() => {
    nodes.forEach((el) => {
      if (!el.dataset.countUpDone) {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 2 && rect.bottom > -vh) run(el);
      }
    });
  }, 2500);
}

// ---------------------------------------------------------------------------
// Flow artifact depth fallback for browsers without `animation-timeline:
// view()`. One-shot: the artifact eases in when it enters the viewport. Where
// scroll timelines are supported the CSS handles it and this is a no-op.
// ---------------------------------------------------------------------------

export function initArtifactDepth(): void {
  if (prefersReducedMotion()) return;
  const supported =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline: view()');
  if (supported || !('IntersectionObserver' in window)) return;

  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>('.proj .artifact'),
  ).filter((el) => markReady(el, 'data-depth-ready'));
  if (!nodes.length) return;

  // bh-depth is only ever added by JS, so without JavaScript nothing hides.
  nodes.forEach((el) => el.classList.add('bh-depth'));

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue;
        entry.target.classList.add('is-inview');
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -4% 0px' },
  );

  const vh = window.innerHeight || 0;
  nodes.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh && rect.bottom > 0) el.classList.add('is-inview');
    else io.observe(el);
  });
}
