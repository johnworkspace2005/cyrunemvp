import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// The chapters use stable viewport heights, so mobile browser chrome should
// not refresh every scrubbed timeline as the address bar opens and closes.
ScrollTrigger.config({ignoreMobileResize:true});

export function setupTransitions(root:HTMLElement){
  const media=gsap.matchMedia();
  media.add({
    motion:'(prefers-reduced-motion: no-preference)',
    touch:'(pointer: coarse)',
  },({conditions})=>{
    if(!conditions?.motion)return;
    const q=gsap.utils.selector(root);
    const portrait=matchMedia('(max-width:960px)');
    const nativeScroll=conditions.touch && CSS.supports('view-timeline-name: --scene-entry') &&
      CSS.supports('animation-range: cover 0px cover 73dvh');
    root.toggleAttribute('data-native-handoffs',nativeScroll);
    // Measure the stationary leaves. Scroll can always reverse or stop mid-scene.
    function reveal(id:string,end=30){
      return gsap.timeline({
        defaults:{duration:1,ease:'power2.out'},
        scrollTrigger:{trigger:q(id)[0],start:'top bottom',end:'clamp(top '+end+'%)',scrub:true,invalidateOnRefresh:true}
      });
    }

    // Each leaf has a different cinematic entrance. Transforms affect only
    // the inner paper, keeping menu anchors and the scroll range stationary.
    function handoff(id:string,vars:gsap.TweenVars){
      const leaf=q(id)[0];
      gsap.from(leaf.firstElementChild,{...vars,ease:'power2.out',scrollTrigger:{
        trigger:leaf,start:'top bottom',end:'top 27%',scrub:true,invalidateOnRefresh:true
      }});
    }
    handoff('#how-it-works',{rotationX:-18,transformPerspective:1300,transformOrigin:'50% 0%',scale:.86});
    if(!nativeScroll){
      handoff('#industries',{clipPath:'polygon(0% 0%,12% 0%,0% 100%,0% 100%)'});
      handoff('#pricing',{rotation:5,xPercent:-12,transformOrigin:'90% 0%'});
      handoff('#about',{clipPath:'inset(0% 33% 0% 33% round 70px)'});
      handoff('#questions',{scaleY:.56,transformOrigin:'top'});
      handoff('#book-demo',{scale:.76,rotation:-3,transformOrigin:'50% 10%'});
    }

    // The dial drops into the distance as the demo screen tilts upright.
    const dial=document.querySelector('.dial-depth');
    if(dial)gsap.to(dial,{scale:.77,yPercent:21,opacity:.22,ease:'power1.inOut',
      scrollTrigger:{trigger:root,start:'top bottom',end:'top 5%',scrub:true}});
    reveal('#how-it-works')
      .from(q('.night-title h2'),{yPercent:64,rotationX:-52,transformPerspective:1050,transformOrigin:'50% 100%'},0)
      .from(q('.night-title p'),{y:42,opacity:.2},.12)
      .from(q('.sample-tabs'),{scale:.75,y:32},.17);
    reveal('.workbench',54)
      .from(q('.machine'),{transformPerspective:1350,rotationX:32,rotationY:-20,scale:.68,transformOrigin:'50% 90%'},0)
      .from(q('.approval'),{xPercent:12,opacity:.45},.15);
    if(!nativeScroll){
      gsap.fromTo(q('.ribbons'),{yPercent:16},{yPercent:-16,ease:'none',
        scrollTrigger:{trigger:q('#how-it-works')[0],start:'top bottom',end:'bottom top',scrub:true}});
    }

    // A photo print slides across the page as the index lines fan out.
    reveal('#industries')
      .from(q('.industry h2'),{xPercent:-18,opacity:.38},0)
      .from(q('.industry em'),{xPercent:53},0);
    reveal('.industry-body',50)
      .from(q('.sectors button'),{x:()=>portrait.matches?14:-54,stagger:.075,opacity:.27},0)
      .from(q('.scene'),{xPercent:36,rotation:12,scale:.83,transformOrigin:'bottom right'},.04);

    // The selector opens along its spine.
    reveal('#pricing').from(q('.plan-copy'),{y:75,scale:.86,transformOrigin:'bottom left'});
    reveal('.picker',50)
      .from(q('.picker'),{transformPerspective:1400,rotationY:-56,rotationZ:2,transformOrigin:'left center'},0)
      .from(q('.lineup'),{yPercent:44,scale:.63},.14)
      .from(q('.picker button'),{xPercent:13,stagger:.07},.08);

    // The sun settles behind Nila as the cloud comes up into view.
    reveal('#about',22)
      .from(q('.evening-sun'),{yPercent:-14,opacity:.4},0)
      .from(q('.evening-nila'),{yPercent:23,xPercent:-6},0)
      .from(q('.evening-stars'),{opacity:0},.35)
      .from(q('.about [data-reveal]'),{xPercent:9,opacity:.35},.04)
      .from(q('.founders span'),{y:35,stagger:.13},.18);

    // Accordion: ruled lines extend from the spine in sequence.
    reveal('#questions')
      .from(q('.questions h2'),{yPercent:39,skewY:5},0)
      .from(q('.questions em'),{xPercent:22},.08);
    reveal('.questions details',50)
      .from(q('.questions details'),{y:42,rotationX:-58,transformPerspective:850,transformOrigin:'50% 0%',stagger:.12,opacity:.36});

    // The team comes from outside the frame and settles around the invitation.
    reveal('#book-demo',18)
      .from(q('.book-ring'),{scale:1.72,rotation:-42,ease:'power1.inOut'},0)
      .from(q('.booking [data-reveal]'),{scale:.65,opacity:.32},.08);
    reveal('.end',35).from(q('.end > svg'),{yPercent:65,scaleY:.4,transformOrigin:'bottom'});
    let frame=0;
    const observer=new ResizeObserver(()=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>ScrollTrigger.refresh(true));
    });
    observer.observe(root);
    const decorations=q<HTMLElement>('.night,.about');
    const layers=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries)target.toggleAttribute('data-motion-near',isIntersecting);
    },{rootMargin:'180px 0px'});
    decorations.forEach(surface=>layers.observe(surface));
    return ()=>{
      root.removeAttribute('data-native-handoffs');
      observer.disconnect();
      layers.disconnect();
      decorations.forEach(surface=>surface.removeAttribute('data-motion-near'));
      cancelAnimationFrame(frame);
    };
  });
  return ()=>media.revert();
}
