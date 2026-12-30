import { ArrowRight } from 'lucide-react';
import { useSmoothScroll } from '@/lib/smooth-scroll';
import { PageLink } from '../site/page-link';
import { SiteNav } from '../site/site-nav';
import { VisitorChat } from '../ui/visitor-chat';
import Chapters from '../chapters/chapters';
import { Automations } from './automations';
import { Hero } from './hero';
import './home.css';

export default function Home() {
  useSmoothScroll();
  return <>
    <PageLink className="announce" href="/pricing">Founding customers get free setup <span>See pricing <ArrowRight size={15} aria-hidden="true" /></span></PageLink>
    <SiteNav />
    <main>
      <Hero />
      <Automations />
      <Chapters />
    </main>
    <div className="chat-dock"><VisitorChat inside={false} /></div>
  </>;
}
