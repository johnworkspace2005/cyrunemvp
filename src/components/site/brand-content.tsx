import { ArrowUpRight, ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { agents } from '@/data/agents';
import { cookies, industries } from '@/data/pages.js';
import { PageLink } from './page-link';

export function BrandButton({href='/book-demo',children='Book a demo'}:{href?:string;children?:ReactNode}){
  return <PageLink className="brand-button" href={href}>{children}<ArrowUpRight size={18} aria-hidden="true"/></PageLink>;
}

export function BookSection({href,heading='See the Cookies in action.'}:{href?:string;heading?:string}){
  return <section id="book-demo" className="brand-section brand-ink">
    <div className="site-wrap brand-cta">
      <div><h2 className="brand-title">{heading}</h2><p className="brand-intro">Bring a real customer question to a 30-minute demo.</p></div>
      <BrandButton href={href}/>
    </div>
  </section>;
}

export function CookieCards(){
  return <div className="cookie-shelf" aria-label="The five Cookies">
    {agents.map(({name,role,image},i)=><PageLink id={name.toLowerCase()} className="brand-cookie-card" href={'/cookies/'+name.toLowerCase()} key={name}>
      <div className="brand-cookie-art"><img src={image} alt="" width="1024" height="1024" loading="lazy" decoding="async"/></div>
      <h3>{name}<ArrowUpRight size={18} aria-hidden="true"/></h3>
      <p className="brand-role">{role}</p>
      <p>{cookies[i][3]}</p>
    </PageLink>)}
  </div>;
}

export function FaqList({items}:{items:string[][]}){
  return <div className="brand-faq">
    {items.map(([question,answer])=><details key={question}>
      <summary>{question}<ChevronDown size={18} aria-hidden="true"/></summary>
      <p>{question==='Who controls my customer information?'
        ?<>{answer.split('Privacy Policy')[0]}<PageLink className="brand-link" href="/privacy">Privacy Policy</PageLink>.</>
        :answer}</p>
    </details>)}
  </div>;
}

const industryNotes=[
  ['Calls pile up while the clinic is treating patients.','Nila, Ori','clinic'],
  ['Stylists can’t reply while they’re with clients.','Nila, Ori',''],
  ['Families need help comparing classes and schedules.','Nila, Milo','coaching'],
  ['Viewing requests get lost while staff are out showing properties.','Nila, Ori, Milo','real-estate'],
  ['Incomplete enquiry details delay quotes.','Nila, Milo',''],
  ['Busy sales teams miss enquiries about stock or visits.','Milo, Ori',''],
  ['Urgent requests get buried among routine jobs.','Luma, Tavi',''],
];

export function IndustryCards({featured=false}:{featured?:boolean}){
  const indices=featured?[0,2,3]:industries.map((_,index)=>index);
  return <div className="brand-grid industry-cards">
    {indices.map(index=>{
      const [name,enquiry,result]=industries[index];
      const [problem,team,scenario]=industryNotes[index];
      return <article className="brand-panel" key={name}><h3>{name}</h3><p>{problem}</p>
        <blockquote>“{enquiry}”</blockquote><p>{result}</p>
        <p className="brand-role">{team.split(', ').map((cookie,i)=><span key={cookie}>{i>0?', ':''}<PageLink className="brand-link" href={'/cookies/'+cookie.toLowerCase()}>{cookie}</PageLink></span>)}</p>
        {scenario&&<PageLink className="brand-link" href={'/how-it-works?scenario='+scenario+'#interactive-demo'}>Try the example <ArrowUpRight size={15} aria-hidden="true"/></PageLink>}
      </article>;
    })}
  </div>;
}

export function SetupSteps(){
  return <ol className="brand-grid setup-steps">
    <li className="brand-panel"><h3>Connect your calendar</h3><p>Share the hours and availability your team uses for bookings.</p></li>
    <li className="brand-panel"><h3>Set up replies</h3><p>Give us common questions, your business rules and examples of how you reply.</p></li>
    <li className="brand-panel"><h3>Approve the workflow</h3><p>Review sample conversations and decide which messages need your approval.</p></li>
    <li className="brand-panel"><h3>Go live</h3><p>Start with the Cookies you need and adjust their roles as your business changes.</p></li>
  </ol>;
}
