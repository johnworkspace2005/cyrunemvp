import { PageLink } from '../site/page-link';
import { MainDock } from './main-dock';
import { Industries, Pricing, industries } from './options';
import { SlideLabel } from './slide-label';
import { useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, ChevronDown } from 'lucide-react';
import { agents } from '@/data/agents';
import { companyGuidePath, companyGuideTitle } from '@/data/editorial.js';
import { Wordmark } from '../ui/wordmark';
import { EveningScene } from './evening-scene';
import { useChapterMotion } from './motion';
import { SiteFooterLinks } from '../site/site-nav';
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
  return <section id="questions" className="leaf"><div className="surface questions chapter-pad">
    <div data-reveal><h2>Before <em>we talk.</em></h2></div>
    <div>{questions.map(([topic,q,a],i)=>
      <details key={topic} name="questions">
        <summary>{q}<ChevronDown aria-hidden="true"/></summary>
        <p>{a}{i===4&&<> <PageLink href="/privacy">Read the policy</PageLink></>}</p>
      </details>
    )}</div>
  </div></section>
}

export default function Chapters(){
  const root=useRef<HTMLDivElement>(null);
  const [selection,choose]=useState<string[]|null>(null);
  const [request,setRequest]=useState<{kind:EnquiryKind;trigger:HTMLButtonElement}|null>(null);
  useChapterMotion(root);
  return <div ref={root} className="chapters home-chapters">
    <MainDock/>
    <Walkthrough/>
    <Industries/>
    <Pricing chosen={selection??['Nila','Ori']} setChosen={choose}
      onQuote={e=>setRequest({kind:'Demo',trigger:e.currentTarget})}/>
    <section id="about" className="leaf"><div className="surface about chapter-pad">
      <EveningScene/>
      <div data-reveal>
        <h2>Evenings<br/><em>are yours.</em></h2>
        <p>We started CYRUNE so local business owners could put down their phones after closing time. Our team sets up the Cookies around your hours, your calendar and the way you speak to customers.</p>
        <div className="founders"><span>John Kothapalli<small>Founder</small></span><span>Prudvini Naidu<small>Co-founder</small></span></div>
      </div>
  </div></section>
    <Questions/>
    <section id="book-demo" className="leaf"><div className="surface booking chapter-pad">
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
      <div className="end-info"><a href={'mailto:'+email}>{email}</a><button type="button" onClick={e=>setRequest({kind:'Enquiry',trigger:e.currentTarget})}>Send an enquiry <ArrowUpRight size={16} aria-hidden="true"/></button><a href={phone}>+91 99082 21370</a><a href="#home">Back to top <ArrowUp size={16} aria-hidden="true"/></a></div>
      <Wordmark/>
      <div className="end-info"><span>© 2026 CYRUNE Creative</span><PageLink href={companyGuidePath}>{companyGuideTitle}</PageLink><SiteFooterLinks/></div>
    </footer>
    {request&&<Enquiry initial={request.kind} trigger={request.trigger}
      team={selection??(request.kind==='Demo'?['Nila','Ori']:[])} industries={industries.map(([label])=>label)} close={()=>setRequest(null)}/>}
  </div>
}
