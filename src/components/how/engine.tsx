import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Bell, Check, ChevronDown, CircleCheck, GitFork, Pause, Play, RotateCcw, SkipBack, SkipForward, TriangleAlert, UserCheck, Zap } from 'lucide-react';
import { agents } from '@/data/agents';
import { examples } from '../chapters/cookie-demo';
import { jobIcons } from '../home/hero';
import { PageLink } from '../site/page-link';
import { commands, engines, rules, type Engine as Plan, type Kind, type Moment, type Pane } from './engine-data';
import './engine.css';

const kinds: Record<Kind, typeof Zap> = { trigger: Zap, step: Check, decision: GitFork, approval: UserCheck, done: CircleCheck, alert: TriangleAlert };
const panes: [Pane, string][] = [['customer', 'Customer'], ['flow', 'Automation'], ['owner', 'You']];
const pace = ({ say, approval }: Moment) => approval ? 6500 : Math.max(2800, 1300 + say.length * 36);

type Line = { key: string; d: string; label?: string; x: number; y: number };

// The automation as a map. Lines are measured from the steps themselves, so they fit at any width.
function FlowMap({ plan, visited, current }: { plan: Plan; visited: string[]; current: string }) {
  const map = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  useLayoutEffect(() => {
    const host = map.current!;
    function measure() {
      const at = (id: string) => {
        const e = host.querySelector<HTMLElement>(`[data-node="${id}"]`)!;
        return { l: e.offsetLeft, r: e.offsetLeft + e.offsetWidth, t: e.offsetTop, b: e.offsetTop + e.offsetHeight, x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight / 2 };
      };
      setLines(plan.edges.map(([from, to, label]) => {
        const a = at(from), b = at(to), key = from + '-' + to;
        if (Math.abs(a.l - b.l) < 4) return { key, label, d: `M${a.x} ${a.b}V${b.t}`, x: a.x + 10, y: (a.b + b.t) / 2 };
        if (a.l < b.l) {
          if (Math.abs(a.y - b.y) < 12) return { key, label, d: `M${a.r} ${a.y}H${b.l}`, x: a.r + 8, y: a.y - 13 };
          const mid = b.l - 12, start = a.y + 14;
          return { key, label, d: `M${a.r} ${start}H${mid - 8}Q${mid} ${start} ${mid} ${start + 8}V${b.y - 8}Q${mid} ${b.y} ${mid + 8} ${b.y}H${b.l}`, x: a.r + 8, y: start + 15 };
        }
        return { key, label, d: `M${a.x} ${a.b}V${b.y - 10}Q${a.x} ${b.y} ${a.x - 10} ${b.y}H${b.r}`, x: a.x + 10, y: (a.b + b.y) / 2 };
      }));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, [plan]);
  const travelled = new Set(visited.slice(1).map((id, i) => visited[i] + '-' + id));
  const latest = visited.length > 1 ? visited.at(-2) + '-' + visited.at(-1) : '';
  return <div className="map" ref={map}>
    <svg aria-hidden="true">{lines.map(({ key, d }) => <g key={key}><path d={d} />{travelled.has(key) && <path key={key + (key === latest)} className="live" data-latest={key === latest} pathLength={1} d={d} />}</g>)}</svg>
    {lines.map(({ key, label, x, y }) => label && <span key={key} className="map-label" data-live={travelled.has(key)} style={{ left: x, top: y }}>{label}</span>)}
    <ol>{plan.nodes.map(({ id, kind, label, col, row }) => {
      const Icon = kinds[kind], state = id === current ? 'now' : visited.includes(id) ? 'past' : 'ahead';
      return <li key={id} data-node={id} data-kind={kind} data-state={state} aria-current={state === 'now' ? 'step' : undefined} style={{ gridColumn: col, gridRow: row }}>
        <span><Icon size={16} strokeWidth={2} aria-hidden="true" /></span>{label}
      </li>;
    })}</ol>
  </div>;
}

export function Engine({ only, initial = 0, business: first = 1, heading = 'See exactly how each Cookie works' }: { only?: number; initial?: number; business?: number; heading?: string }) {
  const root = useRef<HTMLElement>(null), thread = useRef<HTMLDivElement>(null);
  const [cookie, setCookie] = useState(only ?? initial);
  const [business, setBusiness] = useState(first);
  const [path, setPath] = useState(0);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pane, setPane] = useState<Pane | null>(null);
  const plan = engines[cookie], agent = agents[cookie], item = examples[business];
  const paths = useMemo(() => plan.paths(item), [plan, item]);
  const moments = paths[path].moments, now = moments[at], ended = at === moments.length - 1;
  const slug = agent.name.toLowerCase();

  const seen = moments.slice(0, at + 1);
  const chat = seen.flatMap((moment, i) => (moment.chat ?? []).map((line, k) => ({ ...line, key: i + '-' + k })));
  const record = Object.assign({}, ...seen.map(moment => moment.record)) as Record<string, string>;
  const notices = seen.flatMap((moment, i) => moment.notice ? [{ ...moment.notice, key: i }] : []).reverse();

  useEffect(() => {
    if (!playing) return;
    if (ended) { setPlaying(false); return; }
    const timer = setTimeout(() => setAt(at + 1), pace(now));
    return () => clearTimeout(timer);
  }, [playing, at, ended, now]);
  // Start once the player is on screen, and rest whenever it leaves.
  useEffect(() => {
    let begun = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return setPlaying(false);
      if (!begun && entry.intersectionRatio > 0.45) { begun = true; setPlaying(true); }
    }, { threshold: [0, 0.45, 0.5] });
    watch.observe(root.current!.querySelector('.engine-window')!);
    const hide = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', hide);
    return () => { watch.disconnect(); document.removeEventListener('visibilitychange', hide); };
  }, []);
  useEffect(() => { const box = thread.current!; box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }); }, [chat.length]);
  useEffect(() => { setPane(null); }, [at, cookie, path]);

  function begin(next: { cookie?: number; business?: number; path?: number }, play = true) {
    if (next.cookie !== undefined) setCookie(next.cookie);
    if (next.business !== undefined) setBusiness(next.business);
    setPath(next.path ?? 0); setAt(0); setPlaying(play);
  }
  // Change what happens next from the moment the two stories part.
  function branch(next: number, forward = false) {
    if (next < 0) { setAt(Math.min(at + 1, moments.length - 1)); setPlaying(true); return; }
    const other = paths[next].moments;
    let parts = 0;
    while (parts < other.length - 1 && parts < moments.length && other[parts].node === moments[parts].node && other[parts].say === moments[parts].say) parts++;
    setPath(next);
    setAt(forward ? Math.min(at + 1, other.length - 1) : Math.min(parts, other.length - 1));
    setPlaying(true);
  }
  const go = (to: number) => { setPlaying(false); setAt(Math.max(0, Math.min(moments.length - 1, to))); };
  const shown = pane ?? now.look;
  const names = { customer: item.name, cookie: agent.name, owner: 'You', time: '' };

  return <section ref={root} id="how-it-works" className="engine" data-agent={slug} aria-label="How each Cookie works">
    <header className="engine-head">
      <div><h2>{heading}</h2><p>Press play to follow one sample enquiry. Then change what happens and watch the automation take another path.</p></div>
      <label className="engine-business">Show it for <span><select name="engine-business" value={business} onChange={event => begin({ business: Number(event.target.value) })}>
        {examples.map((example, i) => <option key={example.business} value={i}>{example.business}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></span></label>
    </header>
    {only === undefined && <div className="engine-tabs" role="group" aria-label="Choose a Cookie">
      {agents.map((a, i) => { const Icon = jobIcons[i]; return <button key={a.name} type="button" data-agent={a.name.toLowerCase()} aria-pressed={i === cookie} onClick={() => begin({ cookie: i })}>
        <img src={a.image} width={96} height={96} loading="lazy" decoding="async" alt="" /><span><b>{a.name}</b>{a.role}</span><Icon size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>; })}
    </div>}

    <div className="engine-window" data-pane={shown}>
      <div className="engine-paths" role="group" aria-label="Change what happens">
        <span>What if</span>
        {paths.map(({ label }, i) => <button key={label} type="button" aria-pressed={i === path} onClick={() => i === path ? begin({ path: i }) : branch(i)}>{label}</button>)}
      </div>
      <div className="engine-panes" role="group" aria-label="Choose a view">
        {panes.map(([id, label]) => <button key={id} type="button" aria-pressed={shown === id} onClick={() => { setPlaying(false); setPane(id); }}>{label}</button>)}
      </div>

      <div className="pane pane-customer">
        <h3>What {item.name} sees</h3>
        <div className="thread" ref={thread}>
          {chat.map(({ key, by, name, text }) => <p key={key} data-by={by}>{by !== 'time' && <b>{name ?? names[by]}</b>}{text}</p>)}
          {!chat.length && <p className="thread-empty">{cookie === 4 ? 'Nothing. Tavi works in the background.' : 'No message yet'}</p>}
        </div>
      </div>
      <div className="pane pane-flow">
        <h3>What {agent.name} does</h3>
        <FlowMap plan={plan} visited={seen.map(moment => moment.node)} current={now.node} />
      </div>
      <div className="pane pane-owner">
        <h3>What reaches you</h3>
        {now.approval && <div className="decide" key={at}>
          <p><UserCheck size={17} aria-hidden="true" />{agent.name} is waiting for you</p>
          <blockquote>{now.approval.draft}</blockquote>
          <div>{now.approval.options.map(({ label, path: next }) => <button key={label} type="button" onClick={() => branch(next, true)}>{label}</button>)}</div>
        </div>}
        {notices.map(({ key, title, text, tone, action }) => <div key={key} className="notice" data-tone={tone}><Bell size={16} aria-hidden="true" /><p><b>{title}</b>{text}{action && <span>{action}</span>}</p></div>)}
        {!now.approval && !notices.length && <p className="quiet">Nothing yet. {agent.name} only contacts you when it matters.</p>}
        <dl>{Object.entries(record).map(([key, value]) => <div key={key}><dt>{key}</dt><dd key={value}>{value}</dd></div>)}</dl>
      </div>

      <div className="engine-bar">
        <div className="engine-steps">{moments.map((moment, i) => <button key={i} type="button" data-done={i <= at} aria-label={`Step ${i + 1} of ${moments.length}: ${plan.nodes.find(n => n.id === moment.node)!.label}`} aria-current={i === at ? 'step' : undefined} onClick={() => go(i)}>
          <i key={String(playing && i === at)} data-running={playing && i === at && !ended} style={{ animationDuration: pace(moment) + 'ms' }} /></button>)}</div>
        <button type="button" className="engine-play" aria-label={playing ? 'Pause' : ended ? 'Play again' : 'Play'} onClick={() => { if (ended) setAt(0); setPlaying(!playing); }}>
          {playing ? <Pause size={20} aria-hidden="true" /> : ended ? <RotateCcw size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}</button>
        <p className="engine-say" aria-live={playing ? 'off' : 'polite'}><span key={cookie + '-' + path + '-' + at}>{now.say}</span></p>
        <div className="engine-move">
          <button type="button" aria-label="Previous step" disabled={!at} onClick={() => go(at - 1)}><SkipBack size={18} aria-hidden="true" /></button>
          <button type="button" aria-label="Next step" disabled={ended} onClick={() => go(at + 1)}><SkipForward size={18} aria-hidden="true" /></button>
          {ended && only === undefined && cookie < 4 && <button type="button" className="engine-next" onClick={() => begin({ cookie: cookie + 1 })}>See {agents[cookie + 1].name} <ArrowRight size={17} aria-hidden="true" /></button>}
        </div>
      </div>
    </div>

    <dl className="engine-facts">
      {[['Starts when', plan.starts], ['Works with', plan.uses], ['When you hear from it', plan.asks], ['Hands over to', plan.passes]].map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}
    </dl>
    <p className="engine-note"><span>Sample messages and times. Nothing is sent.</span>
      {only === undefined && <PageLink className="more" href={'/cookies/' + slug}>More about {agent.name} <ArrowRight size={17} aria-hidden="true" /></PageLink>}</p>
  </section>;
}

// The same facts for all five, side by side.
export function EngineTable() {
  return <section className="engine-table">
    <h2>The five Cookies at a glance</h2>
    <div role="region" aria-label="Cookie comparison" tabIndex={0}><table>
      <thead><tr><th scope="col">Cookie</th><th scope="col">Starts when</th><th scope="col">Works with</th><th scope="col">When you hear from it</th><th scope="col">Hands over to</th></tr></thead>
      <tbody>{engines.map((plan, i) => <tr key={i} data-agent={agents[i].name.toLowerCase()}>
        <th scope="row"><PageLink href={'/cookies/' + agents[i].name.toLowerCase()}><img src={agents[i].image} width={96} height={96} loading="lazy" decoding="async" alt="" /><span><b>{agents[i].name}</b>{agents[i].role}</span></PageLink></th>
        <td data-label="Starts when">{plan.starts}</td><td data-label="Works with">{plan.uses}</td><td data-label="When you hear from it">{plan.asks}</td><td data-label="Hands over to">{plan.passes}</td>
      </tr>)}</tbody>
    </table></div>
  </section>;
}

// What every Cookie obeys, and what the owner can do from Telegram.
export function EngineRules() {
  return <section className="engine-rules" aria-label="Rules and owner control">
    <div>
      <h2>Seven rules every Cookie follows</h2>
      <dl>{rules.map(([rule, meaning]) => <div key={rule}><dt>{rule}</dt><dd>{meaning}</dd></div>)}</dl>
    </div>
    <div className="owner-control">
      <h3>You stay in charge from Telegram</h3>
      <ul>
        <li><b>Approve, Edit or Take over</b>Decide on any draft before it reaches a customer.</li>
        <li><b>Approve a reply type once</b>Let it go out on its own from then on.</li>
        <li><b>Answer with a voice note</b>Say it in your own words and the Cookie writes the message.</li>
      </ul>
      <p>Or ask at any time</p>
      <dl>{commands.map(([command, result]) => <div key={command}><dt>{command}</dt><dd>{result}</dd></div>)}</dl>
    </div>
  </section>;
}
