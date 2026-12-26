import { PageLink } from '../site/page-link';
import { useState, type ReactNode } from 'react';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { agents } from '@/data/agents';
import { bookingLink } from '../site/site-nav';
import { DockContent, DockPicker } from './main-dock';
import GlareHover from './GlareHover';
import { SlideLabel } from './slide-label';

export const industries=[
  ['Clinics','Can I see the dentist tomorrow after work?','Ori checks the calendar, offers evening appointments and sends a reminder once the patient picks a time.'],
  ['Salons','Do you have time for a cut on Saturday?','Nila asks which stylist the client prefers while your team is busy with appointments.'],
  ['Coaching institutes','Is there a weekend class for my daughter?','Nila gathers the class and subject. Milo follows up if the parent still needs help choosing a batch.'],
  ['Real estate','Could we see the apartment this Sunday?','Ori offers available viewing times and schedules a visit for the buyer.'],
  ['Travel','What would a week in the Alps cost for four?','Nila collects travel dates, group size and budget so your team can prepare a quote.'],
  ['Showrooms','Can I see this model in person?','Milo follows up on a stock enquiry and helps the customer arrange a showroom visit.'],
  ['Home services','The kitchen pipe is leaking. Can someone come now?','Luma alerts you to the urgent repair so you can step in and coordinate a visit.'],
];
export function Action({href,children}:{href:string;children:ReactNode}){
  return <PageLink className="action" href={href}><SlideLabel>{children}</SlideLabel><ArrowUpRight size={20}/></PageLink>;
}

export function Industries(){
  const [active,select]=useState(0);
  const [previous,remember]=useState<number>();
  const [name,message,result]=industries[active];
  function choose(i:number){
    if(active===i)return;
    remember(active);select(i);
  }
  return <section id="industries" className="leaf"><div className="surface industry chapter-pad">
    <DockContent id="industries" title="Industries">
      <DockPicker label="industry" options={industries.map(([label])=>label)} index={active} onSelect={choose} cycle/>
    </DockContent>
    <h2 data-reveal>In your <em>line of work.</em></h2>
    <div className="industry-body">
      <div className="sectors" aria-label="Choose your industry" role="group">
        {industries.map(([label],i)=><button key={label} aria-pressed={active===i} onClick={()=>choose(i)}>
          <span aria-hidden="true" className="sector-index">0{i+1}</span>{label}<ArrowUpRight aria-hidden="true"/></button>)}
      </div>
      <figure className="scene" aria-live="polite" style={{backgroundImage:previous===undefined?undefined: `url(/assets/industries/${previous}.webp)`}}>
        <img key={name} alt="" loading="lazy" src={'/assets/industries/'+active+'.webp'}/>
        <figcaption key={message}><small>{name} &nbsp; / &nbsp; Example enquiry</small><blockquote>“{message}”</blockquote><p>{result}</p></figcaption>
      </figure>
    </div>
  </div></section>
}

export function Pricing({chosen,setChosen}:{chosen:string[];setChosen:(selection:string[])=>void}){
  const selected=agents.filter(a=>chosen.includes(a.name));
  return <section id="pricing" className="leaf"><div className="surface plans chapter-pad">
    <DockContent id="pricing" title="Pricing">
      <span className="dock-note" title={chosen.join(', ')}>{selected.length} {selected.length===1?'Cookie':'Cookies'}<span className="dock-wide"> selected</span></span>
      <PageLink href={bookingLink(chosen)} className="dock-shortcut">Get a quote<ArrowUpRight/></PageLink>
    </DockContent>
    <div className="plan-copy" data-reveal>
      <h2>Start with<br/><em>one Cookie.</em></h2>
      <p>Choose the help you need today. Your monthly quote depends on your Cookies and how many messages you receive.</p>
      <p>We connect your calendar and set up your replies. Founding customers get free setup.</p>
      <Action href={bookingLink(chosen)}>Get a quote on a demo</Action>
    </div>
    <GlareHover className="picker" width="100%" height="auto" variant="twin" glareOpacity={0.24} glareAngle={-38} transitionDuration={890} rimGlint>
      <div className="lineup" aria-hidden="true">{selected.map(a=><img src={a.image} key={a.name} alt=""/>)}</div>
      <p aria-live="polite">Your team <span>{selected.length} of 5 selected</span></p>
      {agents.map(a=>{
        const on=chosen.includes(a.name);
        return <button key={a.name} aria-pressed={on} disabled={on&&chosen.length===1}
          onClick={()=>setChosen(on?chosen.filter(n=>n!==a.name):[...chosen,a.name])}>
          <strong>{a.name}</strong><span>{a.role}</span>{on?<Check/>:<Plus/>}
        </button>
      })}
      <small>Keep at least one Cookie. You can add or pause others later.</small>
    </GlareHover>
  </div></section>
}
