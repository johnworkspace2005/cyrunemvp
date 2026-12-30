import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CircleCheck, Plus, UserCheck, Zap } from 'lucide-react';
import { agents } from '@/data/agents';
import { glide } from '@/lib/smooth-scroll';
import { PageLink } from '../site/page-link';
import { customer, flows, type Node } from './flows';

const icons = { trigger: Zap, step: Check, approval: UserCheck, done: CircleCheck };
const slugs = agents.map(agent => agent.name.toLowerCase());

export function Flow({ nodes }: { nodes: Node[] }) {
  return <ol className="flow">{nodes.map(({ kind, label, detail }, i) => { const Icon = icons[kind]; return <li key={label} data-kind={kind} style={{ '--i': i } as React.CSSProperties}>
    <span className="flow-dot"><Icon size={16} strokeWidth={2} aria-hidden="true" /></span>
    <div><b>{label}</b><p>{detail}</p></div>
  </li>; })}</ol>;
}

// Five numbered panels, one per automation. On wide screens scrolling opens them in order.
export function Automations() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const wide = () => matchMedia('(min-width:961px) and (min-height:620px)').matches;

  useEffect(() => {
    const host = root.current!;
    let frame = 0;
    function update() {
      frame = 0;
      if (!wide()) return;
      const box = host.getBoundingClientRect(), travel = box.height - innerHeight;
      if (box.top > innerHeight || box.bottom < 0 || travel < 1) return;
      setActive(Math.max(0, Math.min(4, Math.floor(-box.top / travel * 5))));
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
  }, []);

  function open(i: number, move = true) {
    setActive(i);
    const host = root.current!;
    if (!wide()) return;
    const travel = host.offsetHeight - innerHeight, top = host.getBoundingClientRect().top + scrollY + travel * (i + 0.5) / 5;
    if (move) glide(top, undefined, 0.7); else window.scrollTo({ top, behavior: 'instant' });
  }
  // Links from other pages, such as /#ori, open that panel.
  useEffect(() => {
    const visit = () => {
      const i = slugs.indexOf(location.hash.slice(1));
      if (i < 0) return;
      if (wide()) open(i, false);
      else { setActive(i); requestAnimationFrame(() => document.getElementById(slugs[i])?.scrollIntoView({ behavior: 'instant' })); }
    };
    const frame = requestAnimationFrame(visit);
    window.addEventListener('hashchange', visit);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('hashchange', visit); };
  }, []);

  return <section ref={root} id="cookies" className="automations" aria-label="Meet the Cookies">
    <div className="automations-pin">
      <header>
        <h2>One enquiry, five automations</h2>
        <p>{customer} asks a clinic for a check-up. Follow the sample from the first message to your evening summary.</p>
      </header>
      <div className="panels">
        {agents.map((agent, i) => { const on = i === active; return <article key={agent.name} id={slugs[i]} className="panel" data-agent={slugs[i]} data-open={on}>
          <button type="button" className="panel-tab" aria-expanded={on} aria-controls={slugs[i] + '-run'} onClick={() => open(i)}>
            <span className="panel-number">0{i + 1}</span><span className="panel-name">{agent.name}</span><Plus size={18} aria-hidden="true" />
          </button>
          <div className="panel-body" id={slugs[i] + '-run'} inert={!on}>
            <div className="panel-copy">
              <h3>{agent.name}<span>{agent.role}</span></h3>
              <p>{flows[i].line}</p>
              <PageLink className="more" href={'/cookies/' + slugs[i]}>Explore {agent.name} <ArrowRight size={17} aria-hidden="true" /></PageLink>
              <img src={agent.image} width={1024} height={1024} loading="lazy" decoding="async" alt="" />
            </div>
            <div className="window">
              <div className="window-bar"><span>{agent.role}</span><span>Sample run</span></div>
              <Flow key={String(on)} nodes={flows[i].nodes} />
            </div>
          </div>
        </article>; })}
      </div>
    </div>
  </section>;
}
