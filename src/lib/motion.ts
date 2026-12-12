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

  const show = (el: Element) => el.classList.add('is-visible');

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
}
