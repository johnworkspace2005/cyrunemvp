import { lazy, Suspense, useState } from 'react';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { agents } from '@/data/agents';
import { companyGuidePath, companyGuideTitle } from '@/data/editorial.js';
import { answers, cookies, industries, pages } from '@/data/pages.js';
import { profiles } from '@/data/cookie-profiles';
import { contactEmail } from '@/data/enquiries';
import { BookSection, CookieCards, FaqList, IndustryCards, SetupSteps } from './brand-content';
import { PageLink } from './page-link';
import { SiteFooter, SiteNav, bookingLink, path } from './site-nav';
import { TeamStory } from './team-story';
import { EveningScene } from '../chapters/evening-scene';
import { CookiePicker } from '../chapters/options';
import '../chapters/chapters.css';

const Walkthrough=lazy(()=>import('../chapters/cookie-workflow').then(m=>({default:m.Walkthrough})));
const Enquiry=lazy(()=>import('../chapters/enquiry').then(m=>({default:m.Enquiry})));
const query=new URLSearchParams(location.search);
const requested=agents.filter(a=>query.get('team')?.split(',').includes(a.name.toLowerCase())).map(a=>a.name);
const profile=cookies.findIndex(([slug])=>path==='/cookies/'+slug);
const page=pages[path as keyof typeof pages];

function Directory(){
  return <>
    <section className="brand-section brand-white">
      <div className="site-wrap"><h1 className="brand-title">Meet the <em>Cookies.</em></h1>
      <p className="brand-intro">Five AI employees, each with a role in how your business talks to customers.</p><CookieCards/></div>
    </section>
    <section className="brand-section brand-paper">
      <div className="site-wrap"><h2 className="brand-title">How they work together.</h2>
        <ol className="workflow-strip">{agents.map(({name,role})=><li key={name}><PageLink href={'/cookies/'+name.toLowerCase()}>{name}<span>{role}</span></PageLink></li>)}</ol>
        <PageLink className="brand-link" href="/how-it-works">Follow a customer enquiry <ArrowUpRight size={17} aria-hidden="true"/></PageLink>
      </div>
    </section>
    <BookSection/>
  </>;
}

function Profile({index}:{index:number}){
  const [,name,role,,detail]=cookies[index];
  const agent=agents[index];
  const details=profiles[index];
  return <>
    <section className="brand-section brand-paper">
      <div className="site-wrap profile-lead">
        <div><p className="brand-role">{role}</p><h1 className="brand-title">{name}</h1><p className="brand-intro">{detail}</p></div>
        <picture className="profile-robot">
          <source media="(prefers-reduced-motion: no-preference)" srcSet={agent.image.replace('.webp','-motion-hd.webp')}/>
          <img width="1024" height="1024" src={agent.image} alt={name}/>
        </picture>
      </div>
    </section>
    <section className="brand-section brand-white">
      <div className="site-wrap brand-split">
        <div><h2 className="brand-title">What {name} does.</h2><ul className="brand-list">{details.tasks.map(task=><li key={task}>{task}</li>)}</ul></div>
        <div className="brand-panel profile-chat"><h3>Sample chat</h3>{details.sample.map(line=><p key={line}>{line}</p>)}</div>
      </div>
    </section>
    <section className="brand-section brand-paper">
      <div className="site-wrap brand-split"><div><h2 className="brand-subtitle">What needs your approval</h2><p>{details.approval}</p></div>
        <div><h2 className="brand-subtitle">Who takes over next</h2><p>{details.next}</p>
          <PageLink className="brand-link" href={'/cookies/'+details.handoff.toLowerCase()}>Meet {details.handoff} <ArrowUpRight size={16} aria-hidden="true"/></PageLink>
        </div></div>
    </section>
    <section className="brand-section brand-white"><div className="site-wrap"><h2 className="brand-title">Questions about {name}.</h2><FaqList items={details.faq}/></div></section>
    <BookSection href={bookingLink([name])}/>
  </>;
}

function About(){
  return <>
    <section className="brand-section brand-paper"><div className="site-wrap profile-lead about-lead">
      <div>
      <h1 className="brand-title">About <em>CYRUNE Creative.</em></h1>
      <p className="brand-intro">We build AI employees called Cookies for local businesses.</p>
      <p className="brand-prose">We started CYRUNE so owners could put down their phones after closing time. The Cookies handle routine enquiries, appointments and follow-ups. Owners decide where they want to step in.</p>
      <PageLink className="brand-link" href={companyGuidePath}>{companyGuideTitle} <ArrowUpRight size={17} aria-hidden="true"/></PageLink>
      </div>
      <EveningScene eager/>
    </div></section>
    <section className="brand-section brand-white"><div className="site-wrap">
      <h2 className="brand-title">Our founders.</h2>
      <div className="brand-grid">
        <article className="brand-panel founder"><span aria-hidden="true">JK</span><div><h3>John Kothapalli</h3><p>Founder of CYRUNE Creative.</p></div></article>
        <article className="brand-panel founder"><span aria-hidden="true">PN</span><div><h3>Prudvini Naidu</h3><p>Co-founder of CYRUNE Creative.</p></div></article>
      </div>
    </div></section>
    <section className="brand-section brand-paper"><div className="site-wrap"><h2 className="brand-title">How we work with you.</h2><SetupSteps/></div></section>
    <BookSection/>
  </>;
}

const faqGroups=[
  ['About',[0,2,12]],
  ['Cookies',[1,3,4,5,6,9]],
  ['Setup',[7,13,11]],
  ['Pricing',[8,10]],
] as const;

function Questions(){
  return <>
    <section className="brand-section brand-white"><div className="site-wrap"><h1 className="brand-title">Frequently asked <em>questions.</em></h1>
      <p className="brand-intro">Find answers about Cookies, setup, pricing and owner approvals.</p>
      <div className="faq-groups">{faqGroups.map(([label,indices])=><section key={label}><h2 className="brand-subtitle">{label}</h2><FaqList items={indices.map(i=>answers[i])}/></section>)}</div>
      <PageLink className="brand-link" href="/contact">Ask us a question <ArrowUpRight size={17} aria-hidden="true"/></PageLink>
    </div></section>
    <BookSection/>
  </>;
}

function HowItWorks(){
  const scenario=query.get('scenario');
  const business=scenario==='clinic'?'Clinic':scenario==='coaching'?'Coaching':'Real estate';
  return <>
    <TeamStory heading="h1"/>
    <section className="brand-section brand-white" id="interactive-demo">
      <div className="site-wrap"><h2 className="brand-title">Try the <em>interactive demo.</em></h2>
        <p className="brand-intro">Choose an industry and try each step yourself.</p>
        <div className="chapters brand-legacy"><Walkthrough initialBusiness={business} sectionId="cookie-walkthrough"/></div>
      </div>
    </section>
    <section className="brand-section brand-paper"><div className="site-wrap"><h2 className="brand-title">Get set up.</h2><SetupSteps/></div></section>
    <BookSection/>
  </>;
}

function PricingPage({chosen,setChosen}:{chosen:string[];setChosen:(team:string[])=>void}){
  return <>
    <section className="brand-section brand-white" id="pricing"><div className="site-wrap">
      <h1 className="brand-title">Pricing for <em>your Cookie team.</em></h1>
      <p className="brand-intro">Your monthly quote depends on the Cookies you choose and the number of messages you receive.</p>
      <div className="brand-grid"><article className="brand-panel"><h3>What’s included</h3><p>We help set up your replies, business hours and calendar. Owners can review requests and choose which replies need approval.</p></article>
        <article className="brand-panel"><h3>Free setup for founding customers</h3><p>Ask about the founding customer offer when we discuss your quote.</p></article></div>
    </div></section>
    <section className="brand-section brand-paper"><div className="site-wrap brand-split">
      <div><h2 className="brand-title">Choose your <em>Cookies.</em></h2><p className="brand-intro">Use the picker to tell us which roles you’d like to discuss.</p></div>
      <div className="chapters price-selector" aria-label="Choose Cookies" role="group">
        <CookiePicker chosen={chosen} setChosen={setChosen}/>
      </div>
    </div></section>
    <section className="brand-section brand-white"><div className="site-wrap"><h2 className="brand-title">Pricing questions.</h2>
      <FaqList items={[answers[10],answers[8],['Is setup included?','Founding customers get free setup. We’ll discuss what setup involves during your demo.']]}/>
    </div></section>
    <BookSection href={bookingLink(chosen)}/>
  </>;
}

function RequestPage(){
  const demo=path==='/book-demo';
  const callback=query.get('type')==='callback';
  return <section className="brand-section brand-paper">
    <div className="site-wrap brand-split request-layout">
      <div className="request-intro">
        <h1 className="brand-title">{demo?<>Book a <em>demo.</em></>:<>Talk to <em>CYRUNE.</em></>}</h1>
        <p className="brand-intro">{demo?'Bring one question your customers often ask. In 30 minutes, we’ll show how the Cookies reply and where you can step in.':'Ask about CYRUNE’s AI employees or tell us which customer tasks you need help with.'}</p>
        <ul className="request-links">
          <li><a href={'mailto:'+contactEmail}><Mail size={19} aria-hidden="true"/>{contactEmail}</a></li>
          <li><a href="tel:+919908221370"><Phone size={19} aria-hidden="true"/>+91 99082 21370</a></li>
          {!demo&&<><li><PageLink href={bookingLink(requested)}>Book a demo <ArrowUpRight size={17} aria-hidden="true"/></PageLink></li>
            <li><PageLink href={bookingLink(requested)+(requested.length?'&':'?')+'type=callback#request'}>Ask for a callback <ArrowUpRight size={17} aria-hidden="true"/></PageLink></li></>}
        </ul>
      </div>
      <Enquiry inline initial={demo?(callback?'Callback':'Demo'):'Enquiry'} modes={demo?['Demo','Callback']:['Enquiry']}
        team={requested} industries={industries.map(([label])=>label)}/>
    </div>
  </section>;
}

export default function PublicPage(){
  const [chosen,setChosen]=useState(requested.length?requested:['Nila','Ori']);
  const team=path==='/pricing'?chosen:profile>=0?[agents[profile].name]:requested;
  const title=profile>=0?cookies[profile][1]+' — '+cookies[profile][2]+' | CYRUNE':String(page[0]);
  if(document.title!==title)document.title=title;
  return <>
    <SiteNav team={team}/>
    <main className="public-brand-page">
      <Suspense fallback={<div className="site-loading" role="status">CYRUNE</div>}>
        {profile>=0&&<Profile index={profile}/>}
        {path==='/cookies'&&<Directory/>}
        {path==='/about'&&<About/>}
        {path==='/questions'&&<Questions/>}
        {path==='/industries'&&<><section className="brand-section brand-paper"><div className="site-wrap">
          <h1 className="brand-title">AI employees for <em>local businesses.</em></h1>
          <p className="brand-intro">See an example of what Cookies can handle in your line of work.</p>
          <IndustryCards/>
        </div></section><BookSection/></>}
        {path==='/how-it-works'&&<HowItWorks/>}
        {path==='/pricing'&&<PricingPage chosen={chosen} setChosen={setChosen}/>}
        {(path==='/contact'||path==='/book-demo')&&<RequestPage/>}
      </Suspense>
    </main>
    <SiteFooter/>
  </>;
}
