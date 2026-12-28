import { PageLink } from './page-link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { OrbitLogo } from '../ui/wordmark';
import './site-nav.css';

export const path=location.pathname.replace(/\/+$/,'')||'/';
const primary=[
  ['/', 'Home'],['/about','About'],['/cookies','AI Employees'],['/how-it-works','How it works'],
  ['/industries','Industries'],['/pricing','Pricing'],['/blog','Blog'],['/contact','Contact'],
];
const extra=[['/questions','FAQ'],['/owner','Owner login'],['/privacy','Privacy policy'],['/terms','Terms of service']];
export function bookingLink(names:string[]=[]){
  return '/book-demo'+(names.length?'?team='+names.map(n=>n.toLowerCase()).join(','):'');
}

export function SiteNav({section,children,team=[]}:{section?:string;children?:ReactNode;team?:string[]}){
  const [open,setOpen]=useState(false);
  const toggle=useRef<HTMLButtonElement>(null);
  const nav=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!open)return;
    function dismiss(e:PointerEvent){if(!nav.current?.contains(e.target as Node))setOpen(false)}
    document.addEventListener('pointerdown',dismiss);
    return ()=>document.removeEventListener('pointerdown',dismiss);
  },[open]);
  const home=section?'#home':'/#home';
  const current=section?(section==='home'?'/':'/'+section):path;
  const selected=(url:string)=>current===url||current.startsWith(url+'/');
  const item=([url,label]:string[])=><PageLink key={url} href={url==='/'?home:url}
    aria-current={selected(url)?section?'location':'page':undefined}>{label}</PageLink>;
  return <nav ref={nav} className="chapter-nav" aria-label="Explore CYRUNE"
    onKeyDown={e=>{if(e.key==='Escape'&&open){setOpen(false);toggle.current?.focus()}}}
    onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}
    onClick={e=>{if((e.target as Element).closest('a'))setOpen(false)}}>
    <div className="main-dock" data-section={section||path.slice(1)}>
      <PageLink href={home} className="chapter-logo" aria-label="CYRUNE home"><OrbitLogo/><span>CYRUNE</span></PageLink>
      <div className="site-primary">{primary.map(item)}</div>
    </div>
    <div className="dock-actions">
      <PageLink className="nav-book" href={path==='/book-demo'?'#request':bookingLink(team)}>
        {path==='/book-demo'?'Go to form':'Book a demo'} <ArrowUpRight size={17} aria-hidden="true"/>
      </PageLink>
      <button ref={toggle} type="button" className="menu-toggle" aria-expanded={open} aria-controls="chapters-list"
        aria-label="Menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    </div>
    <div className="chapter-links" hidden={!open} id="chapters-list" data-lenis-prevent="">
      <div className="site-secondary">{extra.map(item)}</div>
      {children}
    </div>
  </nav>
}

export function SiteFooter(){
  return <footer className="site-footer">
    <PageLink className="chapter-logo" href="/#home"><OrbitLogo/> CYRUNE</PageLink>
    <div>{path==='/book-demo'&&<PageLink href="#request">Go to booking form</PageLink>}
      {[['/contact','Contact'],...extra].map(([url,label])=><PageLink key={url} href={url}>{label}</PageLink>)}</div>
  </footer>
}
