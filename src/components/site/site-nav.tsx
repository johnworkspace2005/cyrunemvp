import { PageLink } from './page-link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { agents } from '@/data/agents';
import { cookies } from '@/data/pages.js';
import { companyGuidePath, companyGuideTitle } from '@/data/editorial.js';
import { contactEmail } from '@/data/enquiries';
import { OrbitLogo, Wordmark } from '../ui/wordmark';
import './site-nav.css';

export const path=location.pathname.replace(/\/+$/,'')||'/';
const primary=[
  ['/how-it-works','How it works'],['/industries','Industries'],['/pricing','Pricing'],['/blog','Blog'],['/about','About'],['/contact','Contact'],
] as const;

export function bookingLink(names:string[]=[]){
  return '/book-demo'+(names.length?'?team='+names.map(n=>n.toLowerCase()).join(','):'');
}

// One floating dock on every page. Each item is a real page, so links can be shared and opened in a tab.
export function SiteNav({team=[]}:{team?:string[]}){
  const here=(url:string)=>path===url||path.startsWith(url+'/')?'page' as const:undefined;
  const [open,setOpen]=useState<''|'cookies'|'menu'>('');
  const root=useRef<HTMLElement>(null);
  const closing=useRef(0),pinned=useRef(false);
  useEffect(()=>{
    if(!open)return;
    const key=(event:KeyboardEvent)=>{
      if(event.key!=='Escape')return;
      setOpen('');
      root.current?.querySelector<HTMLElement>(open==='menu'?'.nav-toggle':'.products-toggle')?.focus();
    };
    const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen('')};
    window.addEventListener('keydown',key);
    window.addEventListener('pointerdown',outside);
    return ()=>{window.removeEventListener('keydown',key);window.removeEventListener('pointerdown',outside)};
  },[open]);
  const mouse=(event:React.PointerEvent)=>event.pointerType==='mouse'&&matchMedia('(min-width:1041px)').matches;
  const hover={
    onPointerEnter:(event:React.PointerEvent)=>{if(mouse(event)){clearTimeout(closing.current);setOpen('cookies')}},
    onPointerLeave:(event:React.PointerEvent)=>{if(mouse(event))closing.current=window.setTimeout(()=>{pinned.current=false;setOpen('')},180)},
  };
  return <nav ref={root} className="chapter-nav" aria-label="Explore CYRUNE" data-open={open}>
    <PageLink href="/" className="chapter-logo" aria-label="CYRUNE home"><OrbitLogo/><span>CYRUNE</span></PageLink>
    <div className="site-primary" id="site-links">
      <div className="products" {...hover}>
        <button type="button" className="products-toggle" aria-expanded={open==='cookies'} aria-controls="products-menu" data-current={!!here('/cookies')}
          onClick={()=>{
            // Hovering has already opened the menu, so the first click keeps it.
            const close=open==='cookies'&&(pinned.current||!matchMedia('(hover:hover) and (min-width:1041px)').matches);
            pinned.current=!close;setOpen(close?'':'cookies');
          }}>Cookies <ChevronDown size={16} aria-hidden="true"/></button>
        <div className="products-menu" id="products-menu">
          <div className="products-list">
            {agents.map((agent,i)=><PageLink key={agent.name} href={'/cookies/'+agent.name.toLowerCase()} data-agent={agent.name.toLowerCase()}>
              <img src={agent.image} width={96} height={96} loading="lazy" decoding="async" alt=""/>
              <span><b>{agent.name}</b>{cookies[i][3]}</span>
            </PageLink>)}
            <PageLink className="products-all" href="/cookies">Compare all five <ArrowRight size={16} aria-hidden="true"/></PageLink>
          </div>
          <PageLink className="products-card" href="/#try-it">
            <img src="/assets/tower-lit-1.webp" width={1000} height={1000} loading="lazy" decoding="async" alt=""/>
            <span><b>Run the desk yourself</b>Take one enquiry through all five Cookies</span>
          </PageLink>
        </div>
      </div>
      {primary.map(([url,label])=><PageLink key={url} href={url} aria-current={here(url)}>{label}</PageLink>)}
      <PageLink className="nav-owner" href="/owner">Owner login</PageLink>
    </div>
    <PageLink className="nav-book" href={path==='/book-demo'?'#request':bookingLink(team)}>{path==='/book-demo'?'Go to form':'Book a demo'}</PageLink>
    <button type="button" className="nav-toggle" aria-expanded={open==='menu'} aria-controls="site-links" aria-label={open==='menu'?'Close menu':'Open menu'}
      onClick={()=>setOpen(open==='menu'?'':'menu')}><i/><i/></button>
  </nav>
}

const columns=[
  ['Cookies',[...agents.map(a=>['/cookies/'+a.name.toLowerCase(),a.name]),['/cookies','Cookie directory']]],
  ['Product',[['/how-it-works','How it works'],['/industries','Industries'],['/pricing','Pricing'],['/questions','FAQ']]],
  ['Company',[['/about','About'],[companyGuidePath,companyGuideTitle],['/blog','Blog'],['/contact','Contact']]],
  ['Account',[['/owner','Owner login'],['/privacy','Privacy policy'],['/terms','Terms of service']]],
] as [string,[string,string][]][];

export function SiteFooter({children}:{children?:React.ReactNode}){
  return <footer className="site-footer" id="contact">
    <div className="footer-top">
      <div className="footer-brand">
        <PageLink className="chapter-logo" href="/"><OrbitLogo/><span>CYRUNE Creative</span></PageLink>
        <p>AI employees for local businesses</p>
        <div className="end-info"><a href={'mailto:'+contactEmail}>{contactEmail}</a><a href="tel:+919908221370">+91 99082 21370</a>{children}</div>
        {path==='/book-demo'&&<PageLink href="#request">Go to booking form</PageLink>}
      </div>
      {columns.map(([title,links])=><div key={title}><h2>{title}</h2><ul>{links.map(([url,label])=><li key={url}><PageLink href={url}>{label}</PageLink></li>)}</ul></div>)}
    </div>
    <p className="footer-note">© 2026 CYRUNE Creative</p>
    <div className="footer-mark" aria-hidden="true"><Wordmark/></div>
  </footer>
}
