import { PageLink } from '../site/page-link';
import { Industries, Pricing, industries } from './options';
import { SlideLabel } from './slide-label';
import { useRef, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { agents } from '@/data/agents';
import { articles } from '@/data/editorial.js';
import { useChapterMotion } from './motion';
import { SiteFooter } from '../site/site-nav';
import { Connections, Control } from '../home/system';
import { Evening, Founders } from '../home/evening';
import { Walkthrough } from './cookie-workflow';
import './chapters.css';

import { Enquiry,type EnquiryKind } from './enquiry';

const questions=[
  ['Reply time','How quickly do Cookies reply?','Nila aims to reply to a new enquiry within about a minute, day or night. Messages that need your approval wait until you decide.'],
  ['Approvals','What goes out without me?','Only replies you have approved. Everything else waits for you on Telegram, where you can approve it, edit it or take over.'],
  ['Follow-ups','Will customers get too many messages?','No. Milo follows up at most three times, after 1, 3 and 7 days, and not between 9 pm and 9 am. A customer who says “stop” is not messaged again.'],
  ['Complaints','What happens if a customer complains?','Luma alerts you straight away with a “Call now” button and a suggested reply. You decide what is said.'],
  ['Data privacy','Who controls my customer information?','Your business keeps control of customer conversations. For details about information you share through this site, read our privacy policy.'],
  ['Setup','Do I need technical experience?','No. Our team connects your calendar and sets up your opening hours, business rules and preferred tone. You can start with one Cookie and add more later.'],
];
const featured=['after-hours-enquiries','appointment-confirmations','ai-employees-and-automation'].map(slug=>articles.find((post:{slug:string})=>post.slug===slug)!);
const clinic=new URLSearchParams(location.search).get('scenario')==='clinic';
function Questions(){
  return <section id="questions" className="leaf"><div className="surface questions chapter-pad">
    <div><h2>Before we talk</h2><PageLink className="more" href="/questions">Read all questions <ArrowRight size={17} aria-hidden="true"/></PageLink></div>
    <div>{questions.map(([topic,q,a],i)=>
      <details key={topic} name="questions">
        <summary>{q}<Plus aria-hidden="true"/></summary>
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
    <Walkthrough initialBusiness={clinic?'Clinic':undefined}/>
    <Connections/>
    <Control/>
    <Industries/>
    <Pricing chosen={selection??['Nila','Ori']} setChosen={choose}
      onQuote={e=>setRequest({kind:'Demo',trigger:e.currentTarget})}/>
    <Evening id="about">
      <h2>We started CYRUNE so local business owners could put down their phones after closing time</h2>
      <p>Our team sets up the Cookies around your hours, your calendar and the way you speak to customers.</p>
      <PageLink className="more" href="/about">About CYRUNE <ArrowRight size={17} aria-hidden="true"/></PageLink>
      <Founders/>
    </Evening>
    <Questions/>
    <section className="reading">
      <header><h2>From the blog</h2><PageLink className="more" href="/blog">All articles <ArrowRight size={17} aria-hidden="true"/></PageLink></header>
      <div>{featured.map(post=><PageLink key={post.slug} href={'/blog/'+post.slug} data-agent={post.agent.toLowerCase()}>
        <span className="reading-art"><img src={agents.find(a=>a.name===post.agent)!.image} width={1024} height={1024} loading="lazy" decoding="async" alt=""/></span>
        <h3>{post.title}</h3><p>{post.category}, {post.minutes} min read</p>
      </PageLink>)}</div>
    </section>
    <section id="book-demo" className="leaf"><div className="surface booking chapter-pad">
      <div className="book-copy">
        <h2>See it answer your customers</h2>
        <p>Bring a question your customers ask. In 30 minutes, we’ll show you how the team replies and how you approve it.</p>
        {selection&&<small className="agenda">Ask about {new Intl.ListFormat('en').format(selection)}. <a href="#pricing">Change team</a></small>}
        <button className="action" onClick={e=>setRequest({kind:'Demo',trigger:e.currentTarget})}><SlideLabel>Choose a demo time</SlideLabel></button>
        <button className="callback" onClick={e=>setRequest({kind:'Callback',trigger:e.currentTarget})}>Request a callback instead</button>
      </div>
      <div className="book-line" aria-hidden="true">{agents.map(a=><img key={a.name} src={a.image} width={1024} height={1024} loading="lazy" decoding="async" alt=""/>)}</div>
  </div></section>
    <SiteFooter><button type="button" onClick={e=>setRequest({kind:'Enquiry',trigger:e.currentTarget})}>Send an enquiry</button></SiteFooter>
    {request&&<Enquiry initial={request.kind} trigger={request.trigger}
      team={selection??(request.kind==='Demo'?['Nila','Ori']:[])} industries={industries.map(([label])=>label)} close={()=>setRequest(null)}/>}
  </div>
}
