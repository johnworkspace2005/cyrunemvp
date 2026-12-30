import { useEffect, type RefObject } from 'react';
import { glide } from '@/lib/smooth-scroll';

export function useChapterMotion(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = ref.current!;
    let active = true, clear: (() => void) | undefined;
    // Load the chapter timelines as the reader approaches them.
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      void import('./transitions').then(({ setupTransitions }) => { if (active) clear = setupTransitions(root); }).catch(() => {});
    }, { rootMargin: '150% 0px' });
    watch.observe(root);

    function navigate(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const section = link && document.getElementById(link.hash.slice(1));
      if (!section || (section.id !== 'home' && !root.contains(section))) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
      glide(section.id === 'home' ? 0 : section);
    }
    document.addEventListener('click', navigate);
    const id = location.hash.slice(1) || location.pathname.slice(1);
    // The demo used to be /#how-it-works, so older links still open it.
    const target = document.getElementById(id === 'how-it-works' ? 'try-it' : id);
    if (target && root.contains(target)) target.scrollIntoView();
    return () => {
      active = false;
      watch.disconnect();
      document.removeEventListener('click', navigate);
      clear?.();
    };
  }, [ref]);
}
