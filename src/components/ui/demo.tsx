import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { OrbitLogo, Wordmark } from './wordmark';
import './intro.css';
import FaultyTerminal from './FaultyTerminal';


const CookieJourney = lazy(() => import('./cookie-journey').then(m => ({ default: m.CookieJourney })));

export default function Home() {
  const film = useRef<HTMLVideoElement>(null);

  const [phase, setPhase] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash || location.pathname!=='/' ? 'done' : 'playing'
  );
  const [source] = useState(() => {
    const connection = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection;
    return connection?.saveData || matchMedia('(max-width: 760px)').matches
      ? '/assets/boot-small.mp4' : '/assets/boot-hd.mp4';
  });

  useEffect(() => {
    if (phase === 'done') return;
    if (phase !== 'playing') {
      const timer = window.setTimeout(() => setPhase('done'), phase === 'title' ? 4400 : 1100);
      return () => clearTimeout(timer);
    }
    const video = film.current!;
    let active = true;
    let lastTime = 0;
    let lastAdvance = performance.now();
    const finish = () => { if (active) setPhase('title'); };
    const watchdog = window.setInterval(() => {
      const now = performance.now();
      if (document.hidden || video.currentTime > lastTime) {
        lastAdvance = now;
        lastTime = video.currentTime;
      } else if (now - lastAdvance > 1800) finish();
    }, 250);
    video.play().catch(finish);
    return () => { active = false; clearInterval(watchdog); };
  }, [phase]);

  return <div className="intro-stage">
    {phase !== 'playing' && (
      <Suspense fallback={null}><CookieJourney ready={phase === 'done'}/></Suspense>
    )}
    {phase !== 'done' && (
      <section className={'intro-film ' + phase}
        aria-label="CYRUNE introduces Nila, Ori, Milo, Luma and Tavi"
        onTransitionEnd={e => { if(e.target===e.currentTarget && e.propertyName==='transform') setPhase('done') }}>
        <FaultyTerminal className="intro-terminal" aria-hidden="true"
          tint="#A7EF9E" glyphs="blocks" scale={1.5} digitSize={1.2}
          timeScale={0.5} brightness={0.75} glow={0.5} persistence={0.5}
          mouseStrength={0.5} mouseGlow={0.6} curvature={0.1} vignette={0.25}
          clickEffect="glitch" dpr={1} variation={0.42} pause={phase==='fading'}/>
        {phase === 'playing' ? (
          <video ref={film} autoPlay muted playsInline preload="auto" src={source}
            onEnded={() => setPhase('title')} onError={() => setPhase('title')} />
        ) : (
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
