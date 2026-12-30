import { cookieArt } from '@/data/agents';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { OrbitLogo, Wordmark } from './wordmark';
import './intro.css';


const loadJourney = () => import('./cookie-journey').then(m => ({ default: m.CookieJourney }));
const CookieJourney = lazy(loadJourney);
const FaultyTerminal = lazy(() => import('./FaultyTerminal'));
type Phase = 'playing' | 'fallback' | 'title' | 'fading' | 'done';

// The five shutters follow the actual screens in a frame of the original film.
// This sequence can play even when a browser refuses all media playback.
function CrtFallback(){
  return <div className="crt-fallback" aria-hidden="true">
    <img src={cookieArt+'/crt-wall.webp'} alt="" fetchPriority="high"/>
    <i/><i/><i/><i/><i/>
  </div>;
}

export default function Home() {
  const film = useRef<HTMLVideoElement>(null);
  const skipped = useRef(false);

  const [phase, setPhase] = useState<Phase>(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash || location.pathname!=='/' ? 'done' : 'playing'
  );
  const [compact] = useState(() => {
    const connection = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection;
    return !!connection?.saveData || matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  });
  const [started,setStarted]=useState(false);
  const showingWall=phase==='playing'||phase==='fallback';

  function skipIntro(){
    skipped.current=true;
    film.current?.pause();
    setPhase('done');
  }
  useEffect(()=>{
    if(phase!=='done' || !skipped.current)return;
    window.scrollTo({top:0,behavior:'instant'});
  },[phase]);

  useEffect(()=>{
    if (showingWall) {
      // Fetch the next scene while the film plays, without mounting its canvas work.
      const timer=window.setTimeout(()=>void loadJourney().catch(()=>{}),350);
      return ()=>clearTimeout(timer);
    }
  },[showingWall]);

  useEffect(() => {
    if (phase === 'done') return;
    if (phase !== 'playing') {
      const next = {fallback:'title', title:'fading', fading:'done'} as const;
      const timer = window.setTimeout(() => setPhase(next[phase]), {fallback:4150,title:3400,fading:1050}[phase]);
      return () => clearTimeout(timer);
    }
    const video = film.current!;
    let active = true;
    let lastTime = 0;
    let lastAdvance = performance.now();
    const recover = () => {
      if (active) setPhase(current=>current==='playing' ? (video.currentTime>=3.5?'title':'fallback') : current);
    };
    video.defaultMuted=true;
    video.muted=true;
    video.playsInline=true;
    const play = () => {
      if (!document.hidden && video.paused && !video.ended) video.play()?.catch(recover);
    };
    const resume=()=>{lastAdvance=performance.now();play()};
    document.addEventListener('visibilitychange',resume);
    video.addEventListener('error',recover);
    const watchdog = window.setInterval(() => {
      const now = performance.now();
      if (document.hidden || video.currentTime > lastTime) {
        lastAdvance = now;
        lastTime = video.currentTime;
      } else if (now - lastAdvance > (lastTime ? 1800 : 2800)) recover();
    }, 250);
    if (video.error) recover();
    else play();
    return () => {
      active = false;
      clearInterval(watchdog);
      document.removeEventListener('visibilitychange',resume);
      video.removeEventListener('error',recover);
    };
  }, [phase]);

  return <div className="intro-stage">
    {!showingWall && (
      <Suspense fallback={<div className="site-loading" role="status">CYRUNE</div>}><CookieJourney ready={phase === 'done'}/></Suspense>
    )}
    {phase !== 'done' && (
      <section className={'intro-film ' + (phase==='fallback'?'playing fallback':phase)}
        aria-label="CYRUNE introduces Nila, Ori, Milo, Luma and Tavi"
        onTransitionEnd={e => { if(e.target===e.currentTarget && e.propertyName==='transform') setPhase('done') }}>
        <button type="button" className="skip-intro" onClick={skipIntro}>Skip intro</button>
        {/* Keep the background moving without compiling the shader during film startup. */}
        {showingWall ? !compact&&<div className="intro-terminal" aria-hidden="true"/> :
          <Suspense fallback={<div className="intro-terminal" aria-hidden="true"/>}>
            <FaultyTerminal className="intro-terminal" aria-hidden="true"
              tint="#CDF22B" glyphs="blocks" scale={1.5} digitSize={1.2}
              timeScale={0.5} brightness={0.75} glow={0.5} persistence={0.5}
              mouseStrength={0.5} mouseGlow={0.6} curvature={0.1} vignette={0.25}
              clickEffect="glitch" dpr={compact ? 0.65 : 0.8} pageLoadAnimation={!compact}
              variation={0.42} pause={phase==='fading'}/>
          </Suspense>}
        {showingWall ? <>
          <div className="crt-frame" aria-hidden="true">
            {phase==='fallback'?<CrtFallback/>:
              <video ref={film} autoPlay muted playsInline preload="auto" disablePictureInPicture
                poster={cookieArt+'/crt-wall.webp'} data-started={started}
                src={cookieArt+(compact?'/boot-small-v2.mp4':'/boot-hd-v2.mp4')+'?palette=cyrune'}
                onPlaying={()=>setStarted(true)} onEnded={()=>setPhase('title')}/>}
          </div>
          <div className="film-mark" aria-hidden="true"><OrbitLogo/></div>
          <div className="film-signal" aria-hidden="true"><i/><i/><i/><i/><i/></div>
        </> : (
          <div className="title-reveal" onAnimationEnd={e=>{
            if(e.animationName==='title-flight') setPhase('fading');
          }}>
            <div className="signature">
              <div className="beacons" aria-hidden="true"><i/><i/><i/><i/><i/></div>
              <div className="intro-brand"><OrbitLogo/><Wordmark/></div>
              <p>Five Cookies. One company.</p>
            </div>
          </div>
        )}
      </section>
    )}
  </div>;
}
