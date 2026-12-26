import { PageLink } from './page-link';
import { lazy, Suspense, useState } from 'react';
import { ArrowUpRight, ChevronDown, Mail, Phone } from 'lucide-react';
import { agents } from '@/data/agents';
import { answers, cookies, pages } from '@/data/pages.js';
import { contactEmail } from '@/data/enquiries';
import { EveningScene } from '../chapters/evening-scene';
import { Action, Industries, Pricing, industries } from '../chapters/options';
import { SiteFooter, SiteNav, bookingLink, path } from './site-nav';
import '../chapters/chapters.css';
import './public-page.css';

const Walkthrough=lazy(()=>import('../chapters/cookie-workflow').then(m=>({default:m.Walkthrough})));
const Enquiry=lazy(()=>import('../chapters/enquiry').then(m=>({default:m.Enquiry})));
const query=new URLSearchParams(location.search);
const selected=query.get('team')?.split(',')??[];
const requested=agents.filter(a=>selected.includes(a.name.toLowerCase())).map(a=>a.name);
const profile=cookies.findIndex(([slug])=>path==='/cookies/'+slug);
const page=pages[path as keyof typeof pages];
const examples=[
  ['A customer asks about a flat', 'Nila asks which neighbourhood they prefer and when they would like to visit.'],
  ['A patient needs an evening appointment', 'Ori offers time slots after work, then sends a reminder for the date the patient chooses.'],
  ['A buyer goes quiet after a quote', 'Milo checks whether the buyer has questions or would like to arrange a visit.'],
  ['A customer reports a missed delivery', 'Luma brings the complaint and a suggested reply to you for review.'],
  ['A booking needs attention', 'Tavi flags the calendar issue in your report so you know which appointment to check.'],
];

function Directory(){
  return <div className="leaf"><div className="surface chapter-pad agent-directory">
    <div className="directory-intro">
      <h1>Meet the <em>Cookies.</em></h1>
      <p>Five AI agents for your business. Choose one to see how it handles a customer request.</p>
    </div>
    <div className="agent-shelf">
      {agents.map(a=><PageLink key={a.name} className="agent-tile" data-agent={a.name.toLowerCase()} href={'/cookies/'+a.name.toLowerCase()}>
        <div className="agent-photo"><img width="1024" height="1024" src={a.image} alt=""/></div>
        <div><h2>{a.name}</h2><p>{a.role}</p></div><ArrowUpRight aria-hidden="true"/>
      </PageLink>)}
    </div>
    <PageLink className="chapter-more" href="/how-it-works">See how they work together <ArrowUpRight size={18}/></PageLink>
  </div></div>;
}

function Profile({index}:{index:number}){
  const [slug,name,role,,detail]=cookies[index];
  const agent=agents[index];
  const [question,result]=examples[index];
  return <div className="leaf"><div className="surface chapter-pad agent-profile" data-agent={slug}>
    <div className="profile-art">
      <picture>
        <source media="(prefers-reduced-motion: no-preference)" srcSet={agent.image.replace('.webp','-motion-hd.webp')}/>
        <img width="1024" height="1024" src={agent.image} alt={name}/>
      </picture>
    </div>
    <div className="profile-copy">
      <p className="page-label">{role}</p>
      <h1>{name}</h1>
      <p>{detail}</p>
      <div className="profile-example"><strong>{question}</strong><p>{result}</p></div>
      <div className="profile-actions"><Action href={bookingLink([name])}>Book a demo with {name}</Action>
        <PageLink href={'/#'+slug}>View in the gallery ↗</PageLink></div>
    </div>
    <nav aria-label="Explore other agents" className="profile-team">
      {agents.map(a=><PageLink key={a.name} href={'/cookies/'+a.name.toLowerCase()} aria-current={a.name===name?'page':undefined}>
        <img width="48" height="48" src={a.image} alt=""/>{a.name}</PageLink>)}
    </nav>
  </div></div>;
}

function About(){
  return <div className="leaf"><div className="surface about chapter-pad">
    <EveningScene eager/>
    <div>
      <h1>About <em>CYRUNE.</em></h1>
      <p>We started CYRUNE so local business owners could put down their phones after closing time.</p>
      <p>Our team connects your calendar and teaches the Cookies your hours, your rules and how you talk to customers. You choose which replies need your approval.</p>
      <div className="founders"><span>John Kothapalli<small>Founder</small></span><span>Prudvini Naidu<small>Co-founder</small></span></div>
      <PageLink className="chapter-more" href="/cookies">Meet the five AI agents <ArrowUpRight size={18}/></PageLink>
    </div>
  </div></div>;
}

function Questions(){
  return <div className="leaf"><div className="surface questions chapter-pad">
    <div><h1>Frequently asked <em>questions.</em></h1>
      <PageLink className="chapter-more" href="/contact">Ask us a question <ArrowUpRight size={18}/></PageLink>
    </div>
    <div>{answers.map(([q,a])=><details key={q} name="faq">
      <summary>{q}<ChevronDown aria-hidden="true"/></summary><p>{a}</p>
    </details>)}</div>
  </div></div>;
}

function RequestPage(){
  const demo=path==='/book-demo';
  return <div className="leaf"><div className="surface request-page chapter-pad">
    <div className="request-intro">
      <h1>{demo?<>Book a <em>demo.</em></>:<>Talk to <em>CYRUNE.</em></>}</h1>
      <p>{demo?'Bring a question your customers often ask. In 30 minutes, we’ll show you how the Cookies reply and where you can step in.':'Tell us what takes up your day. We’ll help you choose which tasks to hand over to the Cookies.'}</p>
      <a href={'mailto:'+contactEmail}><Mail size={19}/>{contactEmail}</a>
      <a href="tel:+919908221370"><Phone size={19}/>+91 99082 21370</a>
      <div className="request-team">{agents.map(a=><PageLink key={a.name} href={'/cookies/'+a.name.toLowerCase()}>
        <img src={a.image} width="110" height="110" alt={'Meet '+a.name}/></PageLink>)}</div>
    </div>
    <Enquiry inline initial={query.get('type')==='callback'?'Callback':demo?'Demo':'Enquiry'}
      team={requested} industries={industries.map(([label])=>label)}/>
  </div></div>;
}

export default function PublicPage(){
  const [chosen,setChosen]=useState(requested.length?requested:['Nila','Ori']);
  const team=path==='/pricing'?chosen:profile>=0?[agents[profile].name]:requested;
  const title=profile>=0?cookies[profile][1]+' — '+cookies[profile][2]+' | CYRUNE':String(page[0]);
  if(document.title!==title)document.title=title;
  return <>
    <SiteNav team={team}/>
    <main className="chapters public-page">
      <Suspense fallback={<div className="site-loading" role="status">CYRUNE</div>}>
        {profile>=0&&<Profile index={profile}/>}
        {path==='/cookies'&&<Directory/>}
        {path==='/about'&&<About/>}
        {path==='/questions'&&<Questions/>}
        {['/how-it-works','/industries','/pricing'].includes(path)&&<h1 className="sr-only">{String(page[2])}</h1>}
        {path==='/industries'&&<Industries/>}
        {path==='/how-it-works'&&<Walkthrough/>}
        {path==='/pricing'&&<Pricing chosen={chosen} setChosen={setChosen}/>}
        {(path==='/contact'||path==='/book-demo')&&<RequestPage/>}
      </Suspense>
    </main>
    <SiteFooter/>
  </>;
}
