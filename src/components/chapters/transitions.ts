import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// Mobile browser chrome should not refresh every timeline as the address bar moves.
ScrollTrigger.config({ ignoreMobileResize: true });

// Two scroll moments, each explaining its section. Everything else holds still.
export function setupTransitions(root: HTMLElement) {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const q = gsap.utils.selector(root);
    // The line-up rises onto its baseline.
    gsap.from(q('.picker button'), { yPercent: 34, opacity: 0, stagger: 0.09, duration: 0.7, ease: 'power3.out', clearProps: 'all',
      scrollTrigger: { trigger: q('.picker')[0], start: 'top 82%', once: true } });
    // The Cookies peek over the edge of the last scene.
    gsap.from(q('.book-line img'), { yPercent: 70, stagger: 0.12, ease: 'power2.out',
      scrollTrigger: { trigger: q('.booking')[0], start: 'top 40%', end: 'bottom bottom', scrub: true } });
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh(true));
    });
    observer.observe(root);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  });
  return () => media.revert();
}
