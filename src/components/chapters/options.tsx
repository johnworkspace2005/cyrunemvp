import { PageLink } from '../site/page-link';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Check, Plus } from 'lucide-react';
import { agents } from '@/data/agents';
import { bookingLink, path } from '../site/site-nav';
import { SlideLabel } from './slide-label';

import { industries } from '@/data/pages.js';
export { industries };
export function Action({href,children}:{href:string;children:ReactNode}){
  return <PageLink className="action" href={href}><SlideLabel>{children}</SlideLabel></PageLink>;
}

export function Industries(){
  const [active,select]=useState(0);
  const [name,message,result]=industries[active];
  return <section id="industries" className="leaf"><div className="surface industry chapter-pad">
    <header><h2>Built around the questions your trade gets</h2>{path!=='/industries'&&<PageLink className="more" href="/industries">All industries <ArrowRight size={17} aria-hidden="true"/></PageLink>}</header>
    <div className="sectors" aria-label="Choose your industry" role="group">
      {industries.map(([label],i)=><button key={label} aria-pressed={active===i} onClick={()=>select(i)}>{label}</button>)}
    </div>
    <div className="scene" aria-live="polite">
      <blockquote key={message}>“{message}”</blockquote>
      <div className="scene-window"><img key={name} alt="" loading="lazy" src={'/assets/industries/'+active+'.webp'}/></div>
      <div className="scene-answer">
        <p>{result}</p>
        {name==='Clinics'&&<PageLink className="chapter-more" href="/?scenario=clinic#try-it">
          Try the clinic walkthrough <ArrowUpRight size={18} aria-hidden="true"/>
        </PageLink>}
      </div>
    </div>
  </div></section>
}

export function Pricing({chosen,setChosen,onQuote}:{chosen:string[];setChosen:(selection:string[])=>void;onQuote?:(event:MouseEvent<HTMLButtonElement>)=>void}){
  const selected=agents.filter(a=>chosen.includes(a.name));
  return <section id="pricing" className="leaf"><div className="surface plans chapter-pad">
    <div className="plan-copy">
      <h2>Start with one Cookie, add the rest when you need them</h2>
      <div>
        <p>Your monthly quote depends on which CYRUNE AI employees you choose and how many messages you receive. We connect your calendar and set up your replies. Founding customers get free setup.</p>
        {onQuote?<button type="button" className="action" onClick={onQuote}><SlideLabel>Get a quote on a demo</SlideLabel></button>
          :<Action href={bookingLink(chosen)}>Get a quote on a demo</Action>}
      </div>
    </div>
    <div className="picker">
      {agents.map(a=>{
        const on=chosen.includes(a.name);
        return <button key={a.name} data-agent={a.name.toLowerCase()} aria-pressed={on} disabled={on&&chosen.length===1}
          onClick={()=>setChosen(on?chosen.filter(n=>n!==a.name):[...chosen,a.name])}>
          <img src={a.image} width={1024} height={1024} loading="lazy" decoding="async" alt=""/>
          <strong>{a.name}</strong><span>{a.role}</span>{on?<Check aria-hidden="true"/>:<Plus aria-hidden="true"/>}
        </button>
      })}
    </div>
    <p className="picker-note"><span aria-live="polite">Your team: {selected.map(a=>a.name).join(', ')}</span><span>Keep at least one Cookie. You can add or pause others later.</span></p>
  </div></section>
}
