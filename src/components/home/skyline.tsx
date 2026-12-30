import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { agents } from '@/data/agents';
import { LitTower } from '../ui/lit-tower';
import { PageLink } from '../site/page-link';
import { flows } from './flows';

const step = Math.PI * 2 / agents.length;
const slug = (name: string) => name.toLowerCase();

// The CYRUNE headquarters and its five Cookies, orbiting on the original path. Each one opens its own page.
export function Skyline({ seconds = 34 }: { seconds?: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [front, setFront] = useState(0);
  const [moving, setMoving] = useState(0);
  const elapsed = useRef(0);

  // Start the orbit straight away and bring in the animated portraits one at a time.
  useEffect(() => {
    if (paused || moving === agents.length) return;
    const next = setTimeout(() => setMoving(count => count + 1), moving ? 200 : 700);
    return () => clearTimeout(next);
  }, [moving, paused]);

  useEffect(() => {
    const host = stage.current!, bots = [...host.querySelectorAll<HTMLElement>('.bot')];
    let frame = 0, last = 0, visible = true, current = -1;
    function draw(now: number) {
      const dt = last ? Math.min(0.08, (now - last) / 1000) : 0;
      last = now;
      elapsed.current += dt;
      const t = elapsed.current, phase = t * agents.length / seconds;
      const turn = phase - 0.84 * Math.sin(phase * Math.PI * 2) / (Math.PI * 2);
      const nearest = Math.round(turn) % agents.length;
      if (nearest !== current) { current = nearest; setFront(nearest); }
      bots.forEach((bot, i) => {
        const angle = (turn - i) * step, depth = Math.cos(angle), x = Math.sin(angle), y = depth * 15 - 2 * x + Math.sin(t * 2 + i) * 0.85;
        bot.style.transform = `translate(-50%,-50%) translate(calc(var(--radius) * ${x}),calc(${y}cqh + var(--lift, 0px) * ${Math.min(depth, 0)})) scale(${0.8 + 0.24 * depth})`;
        bot.style.zIndex = depth >= 0 ? '3' : '1';
      });
      frame = !paused && visible && !document.hidden ? requestAnimationFrame(draw) : 0;
    }
    const wake = () => { if (!frame && !paused && visible && !document.hidden) { last = 0; frame = requestAnimationFrame(draw); } };
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
    watch.observe(host);
    document.addEventListener('visibilitychange', wake);
    draw(performance.now());
    return () => { cancelAnimationFrame(frame); watch.disconnect(); document.removeEventListener('visibilitychange', wake); };
  }, [paused, seconds]);

  const agent = agents[front];
  return <div ref={stage} className="skyline" data-paused={paused}>
    <LitTower paused={paused} theme={slug(agent.name)} />
    <div className="flight-path" aria-hidden="true" />
    {agents.map((a, i) => <PageLink key={a.name} className="bot" href={'/cookies/' + slug(a.name)} aria-label={`Meet ${a.name}, ${a.role}`}>
      <picture>
        {!paused && i < moving && <>
          <source media="(max-width: 900px)" srcSet={a.image.replace('.webp', '-motion-small.webp')} />
          <source srcSet={a.image.replace('.webp', '-motion.webp')} />
        </>}
        <img src={a.image} width={1024} height={1024} decoding="async" alt="" />
      </picture>
    </PageLink>)}
    <div className="now-running" data-agent={slug(agent.name)}>
      <span key={front}><b>{agent.name}</b>{flows[front].short}</span>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play motion' : 'Pause motion'}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>
    </div>
  </div>;
}
