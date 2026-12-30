import { PageLink } from '../site/page-link';
import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { agents, cookieArt } from '@/data/agents';
import { OrbitHero } from './orbit-cards-hero';
import { VisitorChat } from './visitor-chat';
import { bindDialSteps } from './dial-steps';
// The hero and floating chat share the responsive navigation offsets.
import '../site/site-nav.css';
import './cookie-journey.css';

const Chapters=lazy(()=>import('../chapters/chapters'));
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>clamp(x)**2*(3-2*clamp(x));
const between=(x:number,start:number,end:number)=>ease((x-start)/(end-start));
const step=360/agents.length;
const distanceMax=agents.length+.68;

export function CookieJourney({ready}:{ready:boolean}){
  const track=useRef<HTMLDivElement>(null);
  const [inside,setInside]=useState(false);
  const [index,setIndex]=useState(0);
  const [focusIndex,setFocusIndex]=useState<number|null>(null);
  useLayoutEffect(()=>{
    if(!inside||focusIndex!==index)return;
    track.current?.querySelector<HTMLElement>('.cookie-story[aria-hidden=false] h2')?.focus({preventScroll:true});
    setFocusIndex(null);
  },[inside,index,focusIndex]);

  useLayoutEffect(()=>{
    if(!ready)return;
    const root=track.current!;
    const stage=root.querySelector<HTMLElement>('.journey-stage')!;
    const film=stage.querySelector<HTMLVideoElement>('.entry-film')!;
    const skyline=root.querySelector<HTMLElement>('.skyline')!;
    const tower=root.querySelector<HTMLElement>('.hq')!;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const interior=root.querySelector<HTMLElement>('.cookie-interior')!;
    const exterior=root.querySelector<HTMLElement>('.exterior')!;
    const portal=root.querySelector<HTMLElement>('.lens-rings')!;
    const room=root.querySelector<HTMLElement>('.dial-room')!;
    const copy=room.querySelector<HTMLElement>('.dial-copy')!;
    const center=room.querySelector<HTMLElement>('.orbital-dial')!;
    let shiftX=0,shiftY=0;
    const dial=root.querySelector<HTMLElement>('.dial-track')!;
    const icons=dial.querySelectorAll<HTMLElement>('.dial-stop');
    const portraits=room.querySelectorAll<HTMLElement>('.dial-portrait');
    const stories=room.querySelectorAll<HTMLElement>('.cookie-story');
    const fading=exterior.querySelectorAll<HTMLElement>('.bot,.flight-path,.company-intro,.enter-hint');
    let x=0,y=0,previousEntry=-1,previousIndex=-1,previousTurn=-1;
    let frame=0,travel=1,top=0,displayY=window.scrollY,last=0;
    let stops:number[]=[];
    let entrance:{target:number;start:number;animations:Animation[];film?:true}|null=null;
    let filmWatchdog=0;
    let filmSource:string|null=null;
    let filmLoadLimit=0;
    let preloadTimer=0;
    const gestures=bindDialSteps(()=>((window.scrollY-top)/travel)*distanceMax,()=>stops,distanceMax,{
      play:playEntrance,isPlaying:()=>entrance!==null,
    });

    function towerTransform(entry:number,scale:number){
      const pan=between(entry,.02,.65);
      return 'translate3d(calc(-51% + '+x*pan+'px),calc(-9% + '+y*pan+'px),0) scale('+scale+')';
    }
    function roomTransform(entry:number){
      const arrival=between(entry,.46,.97);
      return 'translate3d('+shiftX*(1-arrival)+'px,'+shiftY*(1-arrival)+'px,0) scale('+(.19+.81*arrival)+') rotate('+(-21*(1-arrival))+'deg)';
    }
    const portalTransform=(aperture:number)=>'scale('+aperture+') rotate('+(aperture*56)+'deg)';
    const apertureClip=(aperture:number)=>'circle('+(aperture*73)+'% at 50% 50%)';

    function stopEntrance(settle:boolean){
      const current=entrance;
      if(!current)return;
      entrance=null;
      const progress=current.film
        ?clamp(film.currentTime/Math.max(.01,film.duration||.9))
        :current.animations[0]?.effect?.getComputedTiming().progress??0;
      if(current.film){
        clearTimeout(filmWatchdog);
        film.pause();
        delete film.dataset.playing;
      }
      for(const animation of current.animations)animation.cancel();
      previousEntry=-1;
      displayY=settle?window.scrollY:top+(current.start+(1-current.start)*progress)*travel/distanceMax;
      draw(clamp((displayY-top)/travel));
    }
    function playEntrance(target:number,allowFilm=true){
      const start=clamp(((displayY-top)/travel)*distanceMax);
      if(reduce.matches || start>=.94)return false;
      cancelAnimationFrame(frame);
      frame=0;last=0;
      if(allowFilm && start<.08 && film.readyState>=2 && !film.error){
        const current={target,start,animations:[] as Animation[],film:true as const};
        entrance=current;
        setInside(true);
        film.currentTime=0;
        window.scrollTo({top:target,behavior:'instant'});
        const recover=()=>{
          if(entrance!==current)return;
          stopEntrance(false);
          if(!playEntrance(target,false))stopAtTarget();
        };
        filmWatchdog=window.setTimeout(recover,1800);
        film.play().then(()=>{
          if(entrance===current)film.dataset.playing='true';
        }).catch(recover);
        return true;
      }
      if(!tower.animate)return false;
      const card=exterior.querySelector<HTMLElement>('.telemetry');
      // Put the dial into its exact landing state before playing the shot.
      // The browser animates the separate layers without running scroll code per frame.
      draw(clamp((target-top)/travel));
      exterior.style.visibility='';
      const samples=Array.from({length:25},(_,i)=>{
        const offset=i/24;
        const entry=start+(1-start)*offset;
        return {offset,entry,aperture:between(entry,.36,.91)};
      });
      const options:KeyframeAnimationOptions={duration:760,easing:'cubic-bezier(.4,0,.22,1)',fill:'both'};
      const animate=(node:HTMLElement,make:(entry:number,aperture:number)=>Keyframe)=>
        node.animate(samples.map(({offset,entry,aperture})=>({offset,...make(entry,aperture)})),options);
      const animations=[
        animate(tower,entry=>({transform:towerTransform(entry,1+4.5*ease(entry*entry))})),
        // Keep the portal's silhouette on its own layer and dissolve through it.
        // An animated clip of the full gallery forces expensive raster work.
        animate(interior,entry=>({opacity:between(entry,.53,.91)})),
        animate(portal,(entry,aperture)=>({
          transform:portalTransform(aperture),
          opacity:between(entry,.31,.43)*(1-between(entry,.69,.94)),
        })),
        animate(room,entry=>({transform:roomTransform(entry),opacity:between(entry,.39,.52)})),
        animate(copy,entry=>({opacity:between(entry,.63,.94)})),
        ...[...fading,...(card?[card]:[])].map(node=>animate(node,entry=>({opacity:1-ease(entry/.35)}))),
      ];
      entrance={target,start,animations};
      animations[0].onfinish=()=>{
        if(entrance?.animations!==animations)return;
        stopEntrance(true);
      };
      window.scrollTo({top:target,behavior:'instant'});
      return true;
    }
    function stopAtTarget(){
      displayY=window.scrollY;
      draw(clamp((displayY-top)/travel));
    }
    const finishFilm=()=>{if(entrance?.film)stopEntrance(true)};
    film.addEventListener('ended',finishFilm);

    function draw(progress:number){
      const distance=progress*distanceMax;
      const entry=clamp(distance);
      const reduced=reduce.matches;
      if(entry!==previousEntry){
        const scale=reduced?1:1+4.5*ease(entry*entry);
        const aperture=between(entry,.36,.91);
        if(entry<.35||previousEntry<.35){
          const opacity=String(1-ease(entry/.35));
          fading.forEach(node=>node.style.opacity=opacity);
          const card=exterior.querySelector<HTMLElement>('.telemetry');
          if(card)card.style.opacity=opacity;
        }
        exterior.style.visibility=entry>=1?'hidden':'';
        interior.style.visibility=entry<=.36?'hidden':'visible';
        interior.style.opacity=String(reduced?aperture:between(entry,.36,.45));
        const through=entry>=.91||reduced;
        interior.style.clipPath=through?'none':apertureClip(aperture);
        portal.style.opacity=through?'0':String(between(entry,.36,.45)*(1-between(entry,.65,.91)));
        portal.style.transform=portalTransform(aperture);
        room.style.opacity=String(reduced?1:between(entry,.39,.52));
        copy.style.opacity=String(reduced?1:between(entry,.63,.94));
        room.style.transform=entry===1||reduced?'none':roomTransform(entry);
        tower.style.transform=towerTransform(entry,scale);
        if((entry>.02)!==(previousEntry>.02))setInside(entry>.02);
        previousEntry=entry;
      }
      if(entry<=.36)return;
      // Pause at each detent, then advance exactly one fifth of a turn.
      const phase=Math.max(0,Math.min(agents.length-1,distance-1.5));
      const from=Math.floor(phase);
      const turn=reduced?Math.round(phase):from+between(phase-from,.19,.81);
      if(turn===previousTurn)return;
      const nearest=Math.round(turn);
      if(nearest!==previousIndex){setIndex(nearest);previousIndex=nearest}
      dial.style.transform='rotate('+(-step*turn)+'deg)';
      icons.forEach((icon,i)=>{
        const delta=i-turn;
        const weight=1-clamp(Math.abs(delta));
        icon.style.transform='rotate('+(step*turn)+'deg) scale('+(.94+.06*weight)+')';
        if(!weight && Math.abs(i-previousTurn)>=1 && previousTurn>=0)return;
        const focus=ease(weight);
        const portrait=portraits[i],story=stories[i];
        portrait.style.opacity=String(focus);
        portrait.style.transform='translate3d('+(delta*28)+'%,'+(delta*13)+'%,0) rotate('+(delta*18)+'deg) scale('+(.62+.38*focus)+')';
        story.style.opacity=String(between(weight,.36,.94));
        story.style.transform='translate3d(0,'+(delta*52)+'px,0)';
      });
      previousTurn=turn;
    }
    const update=(now:number)=>{
      frame=0;
      const target=window.scrollY;
      if(target>=top+travel && displayY>=top+travel && previousTurn>=agents.length-1){
        displayY=target;last=0;return;
      }
      const dt=last?Math.min(now-last,48):16;
      const delta=target-displayY;
      if(reduce.matches||Math.abs(delta)<.65){
        displayY=target;last=0;
      }else{
        const damping=target>=stops[0] && target<=stops[stops.length-1] ? 125 : 68;
        displayY+=delta*(1-Math.exp(-dt/damping));last=now;
        frame=requestAnimationFrame(update);
      }
      draw(clamp((displayY-top)/travel));
    };
    const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
    function prepareFilm(){
      if(filmSource && !film.hasAttribute('src') && window.scrollY<filmLoadLimit){
        film.src=filmSource;
      }
    }
    const onScroll=()=>{
      const target=window.scrollY;
      prepareFilm();
      if(entrance){
        if(Math.abs(target-entrance.target)<2)return;
        stopEntrance(false);
      }
      if(target>=top+travel && displayY>=top+travel && previousTurn>=agents.length-1){
        displayY=target;
        return;
      }
      queue();
    };
    const resize=()=>{
      stopEntrance(true);
      const scene=skyline.getBoundingClientRect(),view=stage.getBoundingClientRect();
      top=root.getBoundingClientRect().top+window.scrollY;
      travel=Math.max(1,root.offsetHeight-stage.clientHeight);
      filmLoadLimit=top+view.height*.9;
      const ratio=view.width/view.height;
      const format=ratio>=.38&&ratio<=.57&&view.width<720?'tall'
        :ratio>=1.43&&ratio<=2.21&&view.width>960?'wide':null;
      const dataSaver=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
      filmSource=format&&!reduce.matches&&!dataSaver?cookieArt+'/entry-'+format+'-v2.mp4':null;
      if(film.hasAttribute('src') && film.getAttribute('src')!==filmSource){
        film.removeAttribute('src');
        film.load();
      }
      if(!preloadTimer && filmSource && !film.hasAttribute('src')){
        preloadTimer=window.setTimeout(()=>{preloadTimer=0;prepareFilm()},450);
      }
      stops=Array.from(root.querySelectorAll<HTMLElement>('.dial-anchor'),a=>top+a.offsetTop);
      gestures.sync();
      x=view.width/2-(scene.left-view.left+tower.offsetLeft-.06*tower.offsetWidth);
      y=view.height/2-(scene.top-view.top+tower.offsetTop+.32*tower.offsetHeight);
      portal.style.width=Math.hypot(interior.clientWidth,interior.clientHeight)*1.034+'px';
      room.style.transformOrigin=center.offsetLeft+'px '+center.offsetTop+'px';
      shiftX=interior.clientWidth*.5-center.offsetLeft;
      shiftY=interior.clientHeight*.5-center.offsetTop;
      previousEntry=-1;previousTurn=-1;
      displayY=window.scrollY;
      queue();
    };
    const observer=new ResizeObserver(resize);
    observer.observe(stage);
    observer.observe(skyline);
    window.addEventListener('scroll',onScroll,{passive:true});
    reduce.addEventListener('change',resize);
    resize();
    let destinationFrame=0;
    function openCookie(name:string){
      const index=agents.findIndex(agent=>agent.name.toLowerCase()===name);
      setFocusIndex(index===-1?null:index);
      if(index===-1)return;
      window.scrollTo({top:stops[index],behavior:'instant'});
      queue();
    }
    function restoreCookie(){
      cancelAnimationFrame(destinationFrame);
      destinationFrame=requestAnimationFrame(()=>openCookie(location.hash.slice(1)||location.pathname.slice(1)));
    }
    function followCookie(event:MouseEvent){
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href^="#"]'):null;
      if(!link)return;
      const name=link.hash.slice(1);
      if(!name||!agents.some(agent=>agent.name.toLowerCase()===name))return;
      event.preventDefault();
      if(location.hash!==link.hash)history.pushState(null,'',link.hash);
      openCookie(name);
    }
    document.addEventListener('click',followCookie);
    window.addEventListener('hashchange',restoreCookie);
    if(location.hash||location.pathname!=='/')restoreCookie();
    return()=>{
      document.removeEventListener('click',followCookie);
      window.removeEventListener('hashchange',restoreCookie);
      cancelAnimationFrame(destinationFrame);
      gestures.dispose();
      clearTimeout(filmWatchdog);
      clearTimeout(preloadTimer);
      film.removeEventListener('ended',finishFilm);
      film.pause();
      entrance?.animations.forEach(animation=>animation.cancel());
      entrance=null;
      window.removeEventListener('scroll',onScroll);
      reduce.removeEventListener('change',resize);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  },[ready]);

  return <><div id="home" ref={track} className="cookie-journey" data-ready={ready}>
    {agents.map((a,i)=><span key={a.name} id={a.name.toLowerCase()} className="dial-anchor" style={{top:(150+i*100)+'svh'}} aria-hidden="true"/>)}
    <div className="journey-stage">
      <div className="exterior" inert={!ready||inside}>
        <OrbitHero hiddenByIntro={!ready} inside={inside}/>
        <div className="enter-hint" aria-hidden="true">Scroll to enter <span>↓</span></div>
      </div>
      <section className="cookie-interior" data-agent={agents[index].name.toLowerCase()} aria-label="Meet the Cookies" aria-hidden={!inside} inert={!inside}>
        <div className="mobile-dial-colors" aria-hidden="true">
          {agents.map((a,i)=><div key={a.name} className="dial-wash" data-agent={a.name.toLowerCase()} data-current={i===index}/>)}
        </div>
        <div className="dial-depth"><div className="dial-room">
          <div className="gallery-count">The Cookies &nbsp; / &nbsp; {agents[index].symbol} — 05</div>
          <div className="orbital-dial" role="group" aria-label="Choose a Cookie">
            <div className="dial-center">
              <div className="mobile-dial-colors" aria-hidden="true">
                {agents.map((a,i)=><div key={a.name} className="dial-orb" data-agent={a.name.toLowerCase()} data-current={i===index}/>)}
              </div>
              {agents.map((a,i)=><picture key={a.name}>
                {inside&&i===index&&<source media="(prefers-reduced-motion: no-preference)" srcSet={a.image.replace('.webp','-motion-hd.webp')}/>}
                <img className="dial-portrait" src={a.image} decoding="async" alt=""/>
              </picture>)}
            </div>
            <div className="dial-track">
              {agents.map((a,i)=><div className="dial-spoke" key={a.name} style={{transform:'rotate('+step*i+'deg)'}}>
                <div className="dial-node" style={{transform:'rotate('+(-step*i)+'deg)'}}>
                  <PageLink className="dial-stop" href={'#'+a.name.toLowerCase()} aria-label={'Show '+a.name}
                    data-active={i===index} aria-current={i===index?'location':undefined}><img src={a.image} alt=""/></PageLink>
                </div>
              </div>)}
            </div>
          </div>
          <div className="dial-copy">
            {agents.map((a,i)=><article key={a.name} className="cookie-story" aria-hidden={i!==index}>
              <p className="cookie-role-label">{a.role}</p>
              <h2 tabIndex={-1}>{a.name}</h2>
              <p>{a.description}</p>
            </article>)}
            <PageLink className="dial-hint" href={'/cookies/'+agents[index].name.toLowerCase()}>Meet {agents[index].name} ↗</PageLink>
          </div>
        </div>
        </div>
      </section>
      <div className="lens-rings" aria-hidden="true"><i/><i/><i/></div>
      <video className="entry-film" preload="auto" muted playsInline disablePictureInPicture aria-hidden="true"/>
    </div>
  </div>
  {ready && <Suspense fallback={null}><Chapters/></Suspense>}
  {ready && <div className="chat-dock"><VisitorChat inside={inside}/></div>}</>;
}
