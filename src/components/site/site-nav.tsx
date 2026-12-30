import { PageLink } from './page-link';
import { ArrowUpRight } from 'lucide-react';
import { OrbitLogo } from '../ui/wordmark';
import './site-nav.css';

export const path=location.pathname.replace(/\/+$/,'')||'/';
const primary=[
  ['/', '#home', 'Home'],
  ['/cookies', '#nila', 'AI Employees'],
  ['/how-it-works', '#how-it-works', 'How it works'],
  ['/contact', '#contact', 'Contact'],
] as const;
const footerLinks=[
  ['/about','About'],['/industries','Industries'],['/pricing','Pricing'],['/blog','Blog'],['/cookies','Cookie directory'],
  ['/questions','FAQ'],['/owner','Owner login'],['/privacy','Privacy policy'],['/terms','Terms of service'],
] as const;

export function bookingLink(names:string[]=[]){
  return '/book-demo'+(names.length?'?team='+names.map(n=>n.toLowerCase()).join(','):'');
}

export function SiteNav({section,team=[]}:{section?:string;team?:string[]}){
  const current=section==='home'?'/':section?'/'+section:path;
  const selected=(url:string)=>current===url||current.startsWith(url+'/');
  const bookTarget=section?'#book-demo':path==='/book-demo'?'#request':bookingLink(team);
  return <nav className="chapter-nav" aria-label="Explore CYRUNE">
    <div className="main-dock" data-section={section||path.slice(1)}>
      <PageLink href={section?'#home':'/'} className="chapter-logo" aria-label="CYRUNE home"><OrbitLogo/><span>CYRUNE</span></PageLink>
      <div className="site-primary">{primary.map(([url,anchor,label])=><PageLink key={url} href={section?anchor:url}
        aria-current={selected(url)?section?'location':'page':undefined}>{label}</PageLink>)}</div>
    </div>
    <PageLink className="nav-book" href={bookTarget}>
      {path==='/book-demo'?'Go to form':'Book a demo'} <ArrowUpRight size={17} aria-hidden="true"/>
    </PageLink>
  </nav>
}

export function SiteFooterLinks(){
  return footerLinks.map(([url,label])=><PageLink key={url} href={url}>{label}</PageLink>);
}

export function SiteFooter(){
  return <footer className="site-footer">
    <PageLink className="chapter-logo" href="/"><OrbitLogo/> CYRUNE Creative</PageLink>
    <div>{path==='/book-demo'&&<PageLink href="#request">Go to booking form</PageLink>}
      <PageLink href="/contact">Contact</PageLink><SiteFooterLinks/></div>
  </footer>
}
