import { useEffect, type RefObject } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

export function useChapterMotion(ref:RefObject<HTMLDivElement|null>){
  useEffect(()=>{
    const root=ref.current!;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const fine=matchMedia('(hover:hover) and (pointer:fine)');
    let engine:Lenis|undefined;
    let active=true;
    let clearTransitions:(()=>void)|undefined;
    // The intro and dial have their own motion. Load the chapter timelines as
    // the reader approaches the walkthrough, independently of the fixed nav.
    const transitionWatch=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      transitionWatch.disconnect();
      void import('./transitions').then(({setupTransitions})=>{
        if(active)clearTransitions=setupTransitions(root);
      }).catch(()=>{});
    },{rootMargin:'150% 0px'});
    transitionWatch.observe(root);
    function chapterEngine(){
      return engine??=new Lenis({autoRaf:true,lerp:.145,allowNestedScroll:true,
        virtualScroll:({event})=>event.type==='wheel' && !event.defaultPrevented &&
          !document.body.hasAttribute('data-scroll-locked')});
    }
    const bounds=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.target===root){
        if(e.isIntersecting && !reduce.matches && fine.matches){
          chapterEngine();
        }else{
          engine?.destroy();
          engine=undefined;
        }
      }
    });
    const watch=()=>{bounds.disconnect();bounds.observe(root)};
    function navigate(event:MouseEvent){
      if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href^="#"]'):null;
      if(!link)return;
      const section=document.getElementById(link.hash.slice(1));
      if(!section)return;
      event.preventDefault();
      if(location.hash!==link.hash)history.pushState(null,'',link.hash);
      if(link.hash==='#home'){
        engine?.scrollTo(0,{immediate:true});
        window.scrollTo(0,0);
      }else if(section.classList.contains('dial-anchor')){
        const y=section.getBoundingClientRect().top+scrollY;
        if(engine)engine.scrollTo(y,{immediate:true});
        // The dial eases the visual rotation itself. A second native scroll
        // keeps the page moving and prevents the next swipe from being cancelled.
        else window.scrollTo({top:y,behavior:'instant'});
      }else if(fine.matches && !reduce.matches){
        // Keep a single scroll driver for the entire trip from the dial to a chapter.
        chapterEngine().scrollTo(section,{duration:.78,easing:t=>1-(1-t)**4});
      }else section.scrollIntoView({behavior:reduce.matches?'instant':'smooth'});
      section.tabIndex=-1;
      section.focus({preventScroll:true});
    }
    root.addEventListener('click',navigate);
    watch();
    reduce.addEventListener('change',watch);
    fine.addEventListener('change',watch);

    const route=location.hash.slice(1)||location.pathname.slice(1);
    const target=document.getElementById(route);
    if(target && (root.contains(target)||target.classList.contains('dial-anchor')))target.scrollIntoView();
    return ()=>{
      active=false;
      transitionWatch.disconnect();
      root.removeEventListener('click',navigate);
      clearTransitions?.();bounds.disconnect();engine?.destroy();
      reduce.removeEventListener('change',watch);
      fine.removeEventListener('change',watch);
    };
  },[ref]);
}
