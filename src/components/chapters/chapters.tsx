import { PageLink } from '../site/page-link';
import { MainDock, DockContent, DockPicker } from './main-dock';
import { Industries, Pricing, industries } from './options';
import { SlideLabel } from './slide-label';
import { useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, ChevronDown, Mail, Phone, Clock3 } from 'lucide-react';
import { agents } from '@/data/agents';
import { companyGuidePath, companyGuideTitle } from '@/data/editorial.js';
import { Wordmark } from '../ui/wordmark';
import { EveningScene } from './evening-scene';
import { useChapterMotion } from './motion';
import { Walkthrough } from './cookie-workflow';
import './chapters.css';

import { Enquiry,type EnquiryKind } from './enquiry';
import { contactEmail as email } from '@/data/enquiries';

const phone='tel:+919908221370';
const questions=[
  ['Reply time','How quickly do Cookies reply?','They aim to reply in about a minute, day or night. Important messages wait for your approval.'],
  ['Setup help','Do I need technical experience?','No. Our team connects your calendar and sets up your opening hours, business rules and preferred tone.'],
  ['Team size','Can I start with one Cookie?','Yes. You can start with one or two, add more as demand grows or pause a Cookie when you need to.'],
  ['Complaints','What happens if a customer complains?','Luma brings the conversation to you. You can review the draft, edit it or take over the conversation yourself.'],
  ['Data privacy','Who controls my customer information?','Your business keeps control of customer conversations. For details about information you share through this site, read our privacy policy.'],
  ['Setup time','How long does setup take?','It depends on the channels, calendar and business rules you use. We’ll discuss timing on your demo call and walk you through the first week.'],
];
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
    <div data-reveal><h2>Before <em>we talk.</em></h2><PageLink className="chapter-more" href="/questions">All questions <ArrowUpRight size={18}/></PageLink></div>
    <div ref={list}>{questions.map(([topic,q,a],i)=>
      <details key={topic} name="questions" open={active===i}>
        <summary onClick={e=>{e.preventDefault();setActive(active===i?-1:i)}}>{q}<ChevronDown/></summary>
        <p>{a}{i===4&&<> <PageLink href="/privacy">Read the policy</PageLink></>}</p>
      </details>
    )}</div>
  </div></section>
}

export default function Chapters({dialIndex}:{dialIndex:number}){
  const root=useRef<HTMLDivElement>(null);
  const [selection,choose]=useState<string[]|null>(null);
  const [request,setRequest]=useState<{kind:EnquiryKind;trigger:HTMLButtonElement}|null>(null);
  useChapterMotion(root);
  return <div ref={root} className="chapters">
    <MainDock dialIndex={dialIndex} team={selection??[]}>
    <Walkthrough/>
    <Industries/>
    <Pricing chosen={selection??['Nila','Ori']} setChosen={choose}/>
    <section id="about" className="leaf"><div className="surface about chapter-pad">
      <DockContent id="about" title="About">
        <span className="dock-note"><span className="dock-wide">Founded by </span>John &amp; Prudvini</span>
        <PageLink className="dock-shortcut" href="/contact">Contact<ArrowUpRight/></PageLink>
      </DockContent>
      <EveningScene/>
      <div data-reveal>
        <h2>Evenings<br/><em>are yours.</em></h2>
        <p>We started CYRUNE so local business owners could put down their phones after closing time. Our team sets up the Cookies around your hours, your calendar and the way you speak to customers.</p>
        <div className="founders"><span>John Kothapalli<small>Founder</small></span><span>Prudvini Naidu<small>Co-founder</small></span></div>
        <PageLink className="chapter-more" href="/about">About CYRUNE <ArrowUpRight size={18}/></PageLink>
      </div>
  </div></section>
    <Questions/>
    <section id="book-demo" className="leaf"><div className="surface booking chapter-pad">
      <DockContent id="book-demo" title="Book a demo">
        <span className="dock-note"><Clock3/>30 min</span>
        <button className="dock-shortcut" onClick={e=>setRequest({kind:'Callback',trigger:e.currentTarget})}>Callback<ArrowUpRight/></button>
      </DockContent>
      <div className="book-ring" aria-hidden="true">{agents.map((a,i)=><div key={a.name} style={{rotate:i*72+'deg'}}><img src={a.image} style={{rotate:-i*72+'deg'}} alt=""/></div>)}</div>
      <div data-reveal>
        <h2>Meet your<br/><em>Cookies.</em></h2>
        <p>Bring a question your customers ask. In 30 minutes, we’ll show you how the team replies and how you approve it.</p>
        {selection&&<small className="agenda">Ask about {new Intl.ListFormat('en').format(selection)}. <a href="#pricing">Change team</a></small>}
        <button className="action" onClick={e=>setRequest({kind:'Demo',trigger:e.currentTarget})}><SlideLabel>Choose a demo time</SlideLabel><ArrowUpRight size={20}/></button>
        <button className="callback" onClick={e=>setRequest({kind:'Callback',trigger:e.currentTarget})}>Request a callback instead</button>
      </div>
  </div></section>
    <footer className="end" id="contact">
      <DockContent id="contact" title="Contact">
        <a className="dock-shortcut" href={'mailto:'+email}><Mail/>Email</a>
        <a className="dock-shortcut" href={phone}><Phone/>Call</a>
        <a className="dock-shortcut" href="#home" aria-label="Back to top"><ArrowUp/></a>
      </DockContent>
      <div className="end-info"><a href={'mailto:'+email}>{email}</a><PageLink href="/contact">Send an enquiry <ArrowUpRight size={16}/></PageLink><a href={phone}>+91 99082 21370</a><a href="#home">Back to top <ArrowUp size={16}/></a></div>
      <Wordmark/>
      <div className="end-info"><span>© 2026 Cyrune Creative</span><PageLink href={companyGuidePath}>{companyGuideTitle}</PageLink><PageLink href="/blog">Blog</PageLink><PageLink href="/owner">Owner login</PageLink><PageLink href="/privacy">Privacy policy</PageLink><PageLink href="/terms">Terms of service</PageLink></div>
    </footer>
    </MainDock>
    {request&&<Enquiry initial={request.kind} trigger={request.trigger}
      team={selection??(request.kind==='Demo'?['Nila','Ori']:[])} industries={industries.map(([label])=>label)} close={()=>setRequest(null)}/>}
  </div>
}
