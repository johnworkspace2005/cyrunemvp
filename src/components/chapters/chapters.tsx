import { MainDock, DockContent, DockPicker } from './main-dock';
import GlareHover from './GlareHover';
import { SlideLabel } from './slide-label';
import { useRef, useState, type ReactNode } from 'react';
import { ArrowUp, ArrowUpRight, Check, ChevronDown, Plus, Mail, Phone, Clock3 } from 'lucide-react';
import { agents } from '@/data/agents';
import { Wordmark } from '../ui/wordmark';
import { EveningScene } from './evening-scene';
import { useChapterMotion } from './motion';
import { Walkthrough } from './cookie-workflow';
import './chapters.css';

import { Enquiry,type EnquiryKind } from './enquiry';
import { contactEmail as email } from '@/data/enquiries';

const phone='tel:+919908221370';
const industries=[
  ['Clinics','Can I see the dentist tomorrow after work?','Ori checks the calendar, offers evening appointments and sends a reminder once the patient picks a time.'],
  ['Salons','Do you have time for a cut on Saturday?','Nila asks which stylist the client prefers while your team is busy with appointments.'],
  ['Coaching institutes','Is there a weekend class for my daughter?','Nila gathers the class and subject. Milo follows up if the parent still needs help choosing a batch.'],
  ['Real estate','Could we see the apartment this Sunday?','Ori offers available viewing times and schedules a visit for the buyer.'],
  ['Travel','What would a week in the Alps cost for four?','Nila collects travel dates, group size and budget so your team can prepare a quote.'],
  ['Showrooms','Can I see this model in person?','Milo follows up on a stock enquiry and helps the customer arrange a showroom visit.'],
  ['Home services','The kitchen pipe is leaking. Can someone come now?','Luma alerts you to the urgent repair so you can step in and coordinate a visit.'],
];
const questions=[
  ['Reply time','How quickly do Cookies reply?','They aim to reply in about a minute, day or night. Important messages wait for your approval.'],
  ['Setup help','Do I need technical experience?','No. Our team connects your calendar and sets up your opening hours, business rules and preferred tone.'],
  ['Team size','Can I start with one Cookie?','Yes. You can start with one or two, add more as demand grows or pause a Cookie when you need to.'],
  ['Complaints','What happens if a customer complains?','Luma brings the conversation to you. You can review the draft, edit it or take over the conversation yourself.'],
  ['Data privacy','Who controls my customer information?','Your business keeps control of customer conversations. For details about information you share through this site, read our privacy policy.'],
  ['Setup time','How long does setup take?','It depends on the channels, calendar and business rules you use. We’ll discuss timing on your demo call and walk you through the first week.'],
];
function Action({href,children}:{href:string;children:ReactNode}){
  return <a className="action" href={href}><SlideLabel>{children}</SlideLabel><ArrowUpRight size={20}/></a>;
}

function Industries(){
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

function Pricing({chosen,setChosen}:{chosen:string[];setChosen:(selection:string[])=>void}){
  const selected=agents.filter(a=>chosen.includes(a.name));
  return <section id="pricing" className="leaf"><div className="surface plans chapter-pad">
    <DockContent id="pricing" title="Pricing">
      <span className="dock-note" title={chosen.join(', ')}>{selected.length} {selected.length===1?'Cookie':'Cookies'}<span className="dock-wide"> selected</span></span>
      <a href="#book-demo" className="dock-shortcut">Get a quote<ArrowUpRight/></a>
    </DockContent>
    <div className="plan-copy" data-reveal>
      <h2>Start with<br/><em>one Cookie.</em></h2>
      <p>Choose the help you need today. Your monthly quote depends on your Cookies and how many messages you receive.</p>
      <p>We connect your calendar and set up your replies. Founding customers get free setup.</p>
      <Action href="#book-demo">Get a quote on a demo</Action>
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

function Questions(){
  const [active,setActive]=useState(-1);
  const list=useRef<HTMLDivElement>(null);
  function show(i:number){
    setActive(i);
    requestAnimationFrame(()=>{
      const item=list.current?.children[i];
      if(!item)return;
      const rect=item.getBoundingClientRect();
      if(rect.top<96||rect.bottom>innerHeight-18)item.scrollIntoView({block:'center'});
    });
  }
  return <section id="questions" className="leaf"><div className="surface questions chapter-pad">
    <DockContent id="questions" title="FAQ">
      <DockPicker label="FAQ topic" options={questions.map(([topic])=>topic)} index={active} placeholder="Choose a topic" onSelect={show}/>
    </DockContent>
    <h2 data-reveal>Before <em>we talk.</em></h2>
    <div ref={list}>{questions.map(([topic,q,a],i)=>
      <details key={topic} name="questions" open={active===i}>
        <summary onClick={e=>{e.preventDefault();setActive(active===i?-1:i)}}>{q}<ChevronDown/></summary>
        <p>{a}{i===4&&<> <a href="/privacy">Read the policy</a></>}</p>
      </details>
    )}</div>
  </div></section>
}

export default function Chapters({dialIndex}:{dialIndex:number}){
  const root=useRef<HTMLDivElement>(null);
  const [selection,choose]=useState<string[]|null>(null);
  const [request,setRequest]=useState<EnquiryKind|null>(null);
  useChapterMotion(root);
  return <div ref={root} className="chapters">
    <MainDock dialIndex={dialIndex} onDemo={()=>setRequest('Demo')}>
    <Walkthrough/>
    <Industries/>
    <Pricing chosen={selection??['Nila','Ori']} setChosen={choose}/>
    <section id="about" className="leaf"><div className="surface about chapter-pad">
      <DockContent id="about" title="About">
        <span className="dock-note"><span className="dock-wide">Founded by </span>John &amp; Prudvini</span>
        <a className="dock-shortcut" href="#contact">Contact<ArrowUpRight/></a>
      </DockContent>
      <EveningScene/>
      <div data-reveal>
        <h2>Evenings<br/><em>are yours.</em></h2>
        <p>We started CYRUNE so local business owners could put down their phones after closing time. Our team sets up the Cookies around your hours, your calendar and the way you speak to customers.</p>
        <div className="founders"><span>John Kothapalli<small>Founder</small></span><span>Prudvini Naidu<small>Co-founder</small></span></div>
      </div>
  </div></section>
    <Questions/>
    <section id="book-demo" className="leaf"><div className="surface booking chapter-pad">
      <DockContent id="book-demo" title="Book a demo">
        <span className="dock-note"><Clock3/>30 min</span>
        <button className="dock-shortcut" onClick={()=>setRequest('Callback')}>Callback<ArrowUpRight/></button>
      </DockContent>
      <div className="book-ring" aria-hidden="true">{agents.map((a,i)=><div key={a.name} style={{rotate:i*72+'deg'}}><img src={a.image} style={{rotate:-i*72+'deg'}} alt=""/></div>)}</div>
      <div data-reveal>
        <h2>Meet your<br/><em>Cookies.</em></h2>
        <p>Bring a question your customers ask. In 30 minutes, we’ll show you how the team replies and how you approve it.</p>
        {selection&&<small className="agenda">Ask about {new Intl.ListFormat('en').format(selection)}. <a href="#pricing">Change team</a></small>}
        <button className="action" onClick={()=>setRequest('Demo')}><SlideLabel>Choose a demo time</SlideLabel><ArrowUpRight size={20}/></button>
        <button className="callback" onClick={()=>setRequest('Callback')}>Request a callback instead</button>
      </div>
  </div></section>
    <footer className="end" id="contact">
      <DockContent id="contact" title="Contact">
        <a className="dock-shortcut" href={'mailto:'+email}><Mail/>Email</a>
        <a className="dock-shortcut" href={phone}><Phone/>Call</a>
        <a className="dock-shortcut" href="#home" aria-label="Back to top"><ArrowUp/></a>
      </DockContent>
      <div className="end-info"><a href={'mailto:'+email}>{email}</a><button onClick={()=>setRequest('Enquiry')}>Send an enquiry <ArrowUpRight size={16}/></button><a href={phone}>+91 99082 21370</a><a href="#home">Back to top <ArrowUp size={16}/></a></div>
      <Wordmark/>
      <div className="end-info"><span>© 2026 Cyrune Creative</span><a href="/blog">Blog</a><a href="/owner">Owner login</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of service</a></div>
    </footer>
    </MainDock>
    {request&&<Enquiry initial={request} team={selection??(request==='Demo'?['Nila','Ori']:[])} industries={industries.map(([label])=>label)} close={()=>setRequest(null)}/>}
  </div>
}
