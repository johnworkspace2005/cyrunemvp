import { useEffect, useRef, useState, type ReactNode } from 'react';
import { agents } from '@/data/agents';
import { glide } from '@/lib/smooth-scroll';
import { LitTower } from '../ui/lit-tower';
import './home.css';
import './evening.css';

// One sample night, from closing time to opening time. `sky` picks the light over the building.
const night = [
  { time: '7:12 pm', cookie: 0, sky: 'dusk', title: 'You have closed. Nila has not', text: 'A new enquiry gets a reply in 42 seconds.' },
  { time: '8:00 pm', cookie: 4, sky: 'dusk', title: 'Tavi sends your summary', text: 'One message about the whole day, then you are done.' },
  { time: '9:00 pm', cookie: 2, sky: 'night', title: 'Milo stops for the night', text: 'Follow-ups wait until 9 am, so nobody is disturbed.' },
  { time: '2:40 am', cookie: 0, sky: 'night', title: 'Someone cannot sleep', text: 'Nila answers and asks what they need.' },
  { time: '9:00 am', cookie: 1, sky: 'dawn', title: 'You open to a plan', text: 'Ori has the new booking ready for your tap.' },
] as const;
const slug = (i: number) => agents[night[i].cookie].name.toLowerCase();

// The reason CYRUNE exists, shown as an evening off. Used on the homepage and the About page.
export function Evening({ id, children }: { id?: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const [hour, setHour] = useState(0);
  const pinned = () => matchMedia('(min-width:1041px) and (min-height:600px)').matches;

  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const box = root.current!.getBoundingClientRect(), travel = box.height - innerHeight;
      if (box.top > innerHeight || box.bottom < 0) return;
      // Pinned: scroll moves the clock. Stacked: the entry crossing the reading line is current.
      if (pinned()) setHour(Math.max(0, Math.min(night.length - 1, Math.floor(-box.top / travel * night.length))));
      else {
        const rows = [...root.current!.querySelectorAll('.night-log li')];
        setHour(Math.max(0, rows.findLastIndex(row => row.getBoundingClientRect().top < innerHeight * 0.7)));
      }
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    queue();
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
  }, []);

  function jump(i: number) {
    if (!pinned()) return setHour(i);
    const host = root.current!, top = host.getBoundingClientRect().top + scrollY;
    glide(top + (host.offsetHeight - innerHeight) * (i + 0.5) / night.length, undefined, 0.8);
  }

  return <section ref={root} id={id} className="evening" data-sky={night[hour].sky} data-agent={slug(hour)}>
    <div className="evening-pin">
      {['dusk', 'night', 'dawn'].map(sky => <div key={sky} className={'evening-sky ' + sky} data-on={night[hour].sky === sky} aria-hidden="true" />)}
      <div className="evening-inner">
        <div className="evening-copy">{children}</div>
        <div className="about-tower"><LitTower paused={false} theme={slug(hour)} /></div>
        <div className="night-log">
          <p className="night-clock" aria-hidden="true"><span key={hour}>{night[hour].time}</span></p>
          <ol aria-label="A sample night with CYRUNE">{night.map(({ time, title, text, cookie }, i) => <li key={time} data-state={i === hour ? 'now' : i < hour ? 'past' : 'ahead'} data-agent={slug(i)}>
            <button type="button" aria-current={i === hour ? 'step' : undefined} onClick={() => jump(i)}>
              <img src={agents[cookie].image} width={96} height={96} loading="lazy" decoding="async" alt="" />
              <span><small>{time}</small><b>{title}</b><i>{text}</i></span>
            </button>
          </li>)}</ol>
          <p className="night-note">A sample night</p>
        </div>
      </div>
    </div>
  </section>;
}

export function Founders() {
  return <div className="founders"><span>John Kothapalli<small>Founder</small></span><span>Prudvini Naidu<small>Co-founder</small></span></div>;
}
