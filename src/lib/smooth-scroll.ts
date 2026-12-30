import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';

let engine: Lenis | undefined;

// Scroll to a position or element. Mouse and trackpad visitors glide; touch and reduced motion go direct.
export function glide(target: number | HTMLElement, done?: () => void, seconds = 1.1) {
  if (engine) {
    engine.scrollTo(target, { duration: seconds, easing: t => 1 - (1 - t) ** 4, force: true, onComplete: done });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'instant' });
  else target.scrollIntoView({ behavior: 'instant' });
  // Two frames let a scroll-driven scene show its new state before it takes focus.
  if (done) requestAnimationFrame(() => requestAnimationFrame(done));
}

export function useSmoothScroll() {
  useEffect(() => {
    const suits = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    function choose() {
      engine?.destroy();
      engine = suits.matches ? new Lenis({
        autoRaf: true, lerp: 0.12, allowNestedScroll: true,
        virtualScroll: ({ event }) => event.type === 'wheel' && !event.defaultPrevented && !document.body.hasAttribute('data-scroll-locked'),
      }) : undefined;
    }
    choose();
    suits.addEventListener('change', choose);
    return () => { suits.removeEventListener('change', choose); engine?.destroy(); engine = undefined; };
  }, []);
}
