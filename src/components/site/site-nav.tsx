import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { contactEmail } from '@/data/enquiries';
import { agents } from '@/data/agents';
import { OrbitLogo } from '../ui/wordmark';
import { PageLink } from './page-link';
import './site-nav.css';

export const path=location.pathname.replace(/\/+$/,'')||'/';
const navLinks=[['/how-it-works','How it works'],['/industries','Industries'],['/pricing','Pricing'],['/about','About'],['/contact','Contact']] as const;
const supportLinks=[['/questions','FAQ'],['/contact','Contact'],['/book-demo','Book a demo'],['/owner','Owner login']] as const;
const legalLinks=[['/privacy','Privacy policy'],['/terms','Terms of service']] as const;
const homePaths=['/','/home','/cyrune'];
const isHome=homePaths.includes(path);
const phone='+91 99082 21370';
export function bookingLink(names:string[]=[]){
  return '/book-demo'+(names.length?'?team='+names.map(n=>n.toLowerCase()).join(','):'');
}

function Brand(){
  return <PageLink href="/" className="chapter-logo" aria-label="CYRUNE home"><OrbitLogo/><span>CYRUNE</span></PageLink>;
}

const cookieLinks=agents.map(({name,role})=>({href:'/cookies/'+name.toLowerCase(),name,role}));
export function SiteNav({team=[],overlay=false}:{team?:string[];overlay?:boolean}){
  const [menu,setMenu]=useState(false);
  const [employees,setEmployees]=useState(false);
  const header=useRef<HTMLElement>(null);
  const menuButton=useRef<HTMLButtonElement>(null);
  const cookieButton=useRef<HTMLButtonElement>(null);
  const navigationId=useId();
  const cookiesId=useId();
  const book=path==='/book-demo'?'#request':overlay?'#book-demo':bookingLink(team);
  function close(){setMenu(false);setEmployees(false)}
  useEffect(()=>{if(menu)cookieButton.current?.focus()},[menu]);
  useEffect(()=>{
    const hash=location.hash.slice(1);
    if(overlay||!hash||hash==='request')return;
    let frame=0;
    function reveal(){
      const target=document.getElementById(hash);
      if(!target)return;
      observer.disconnect();
      frame=requestAnimationFrame(()=>target.scrollIntoView({block:'start',inline:'nearest'}));
    }
    const observer=new MutationObserver(reveal);
    observer.observe(document.querySelector('main')??document.body,{childList:true,subtree:true});
    reveal();
    return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
  },[overlay]);
  useEffect(()=>{
    const desktop=matchMedia('(min-width:1024px)');
    function outside(event:PointerEvent){
      if(!header.current?.contains(event.target as Node))close();
    }
    desktop.addEventListener('change',close);
    document.addEventListener('pointerdown',outside);
    return ()=>{
      desktop.removeEventListener('change',close);
      document.removeEventListener('pointerdown',outside);
    };
  },[]);
  return <header className="chapter-nav" data-overlay={overlay} ref={header} onKeyDown={event=>{
    if(event.key!=='Escape')return;
    if(menu){close();menuButton.current?.focus();}
    else if(employees){setEmployees(false);cookieButton.current?.focus();}
    else return;
    event.preventDefault();
  }} onBlur={event=>{
    if(event.relatedTarget&&!event.currentTarget.contains(event.relatedTarget))close();
  }}>
    <div className="site-nav-inner">
      <Brand/>
      <nav className="site-primary" aria-label="Explore CYRUNE" id={navigationId} data-open={menu}>
        <div className="nav-employee">
          <button ref={cookieButton} type="button" aria-expanded={employees} aria-controls={cookiesId}
            data-current={path==='/cookies'||cookieLinks.some(({href})=>href===path)}
            onClick={()=>setEmployees(!employees)}>AI Employees <ChevronDown size={16} aria-hidden="true"/></button>
          <ul className="nav-cookies" id={cookiesId} hidden={!employees}>
            {cookieLinks.map(({href,name,role})=><li key={href}><PageLink href={href} onClick={close} aria-current={path===href?'page':undefined}>{name} <span>{role}</span></PageLink></li>)}
            <li><PageLink href="/cookies" onClick={close} aria-current={path==='/cookies'?'page':undefined}>See all</PageLink></li>
          </ul>
        </div>
        {navLinks.map(([href,label])=><PageLink key={href} href={href} aria-current={path===href?'page':undefined} onClick={close}>{label}</PageLink>)}
        <PageLink className="brand-button nav-mobile-book" href={book} onClick={close}>Book a demo <ArrowUpRight size={17} aria-hidden="true"/></PageLink>
      </nav>
      <PageLink className="brand-button nav-book" href={book} onClick={close} aria-current={path==='/book-demo'?'page':undefined}>Book a demo <ArrowUpRight size={17} aria-hidden="true"/></PageLink>
      <button ref={menuButton} className="menu-toggle" type="button" aria-expanded={menu} aria-controls={navigationId}
        aria-label={menu?'Close menu':'Menu'} onClick={()=>{if(menu)close();else setMenu(true)}}>
        {menu?<X aria-hidden="true"/>:<Menu aria-hidden="true"/>}
      </button>
    </div>
  </header>;
}

export function SiteFooter({onEnquiry}:{onEnquiry?:(button:HTMLButtonElement)=>void}={}){
  const footer=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(isHome&&location.hash==='#contact')footer.current?.scrollIntoView({block:'start'});
  },[]);
  return <footer className="site-footer" id={isHome?'contact':undefined} ref={footer}>
    <div className="site-wrap">
      <div className="footer-columns">
        <div className="footer-brand"><Brand/><p>AI employees for local businesses.</p>
          <a href={'mailto:'+contactEmail}>{contactEmail}</a><a href="tel:+919908221370">{phone}</a></div>
        <div><h2>AI Employees</h2>{cookieLinks.map(({href,name})=><PageLink href={href} key={href}>{name}</PageLink>)}</div>
        <div><h2>Explore</h2>{[...navLinks.filter(([href])=>href!=='/contact'),['/blog','Blog']].map(([href,label])=><PageLink key={href} href={href}>{label}</PageLink>)}</div>
        <div><h2>Support</h2>{supportLinks.map(([href,label])=><PageLink key={href} href={href==='/book-demo'&&path===href?'#request':href}>{label}</PageLink>)}
          {onEnquiry&&<button className="footer-enquiry" type="button" onClick={event=>onEnquiry(event.currentTarget)}>Send an enquiry</button>}</div>
      </div>
      <div className="footer-bottom"><span>© 2026 Cyrune Creative</span>
        {legalLinks.map(([href,label])=><PageLink key={href} href={href}>{label}</PageLink>)}
        <a href="#site-top">Back to top <ArrowUp size={15} aria-hidden="true"/></a>
      </div>
    </div>
  </footer>;
}
