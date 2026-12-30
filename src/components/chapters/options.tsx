import { PageLink } from '../site/page-link';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { agents } from '@/data/agents';
import { bookingLink } from '../site/site-nav';
import GlareHover from './GlareHover';
import { SlideLabel } from './slide-label';

import { industries } from '@/data/pages.js';
export { industries };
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
    {name==='Clinics'&&<PageLink className="chapter-more" href="/how-it-works?scenario=clinic">
      Try the clinic walkthrough <ArrowUpRight size={18} aria-hidden="true"/>
    </PageLink>}
  </div></section>
}

export function Pricing({chosen,setChosen,onQuote}:{chosen:string[];setChosen:(selection:string[])=>void;onQuote?:(event:MouseEvent<HTMLButtonElement>)=>void}){
  return <section id="pricing" className="leaf"><div className="surface plans chapter-pad">
    <div className="plan-copy" data-reveal>
      <h2>Start with<br/><em>one Cookie.</em></h2>
      <p>Your monthly quote depends on which CYRUNE AI employees you choose and how many messages you receive.</p>
      <p>We connect your calendar and set up your replies. Founding customers get free setup.</p>
      {onQuote?<button type="button" className="action" onClick={onQuote}><SlideLabel>Get a quote on a demo</SlideLabel><ArrowUpRight size={20} aria-hidden="true"/></button>
        :<Action href={bookingLink(chosen)}>Get a quote on a demo</Action>}
    </div>
    <CookiePicker chosen={chosen} setChosen={setChosen}/>
  </div></section>
}

export function CookiePicker({chosen,setChosen}:{chosen:string[];setChosen:(selection:string[])=>void}){
  const selected=agents.filter(a=>chosen.includes(a.name));
  return <GlareHover className="picker" width="100%" height="auto" variant="twin" glareOpacity={0.24} glareAngle={-38} transitionDuration={890} rimGlint>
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
}
