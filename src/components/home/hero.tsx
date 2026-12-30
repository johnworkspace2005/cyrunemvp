import { ArrowRight, CalendarCheck, ChartNoAxesColumn, MessageSquareReply, MessagesSquare, Undo2 } from 'lucide-react';
import { agents } from '@/data/agents';
import { PageLink } from '../site/page-link';
import { flows } from './flows';
import { Skyline } from './skyline';

export const jobIcons = [MessageSquareReply, CalendarCheck, Undo2, MessagesSquare, ChartNoAxesColumn];

export function Hero() {
  return <section id="home" className="hero" aria-label="CYRUNE">
    <div className="hero-main">
      <div className="hero-copy">
        <h1>AI employees that run your customer desk</h1>
        <p>We call them Cookies. Each one is an automation with a single job, from the first reply to the evening report. You approve what matters from Telegram.</p>
        <div className="hero-actions">
          <PageLink className="action" href="/book-demo">Book a demo</PageLink>
          <PageLink className="action quiet" href="/how-it-works">See how it works</PageLink>
        </div>
      </div>
      <Skyline />
    </div>
    <nav className="jobs" aria-label="What each Cookie does">
      {agents.map((agent, i) => { const Icon = jobIcons[i]; return <PageLink key={agent.name} href={'/cookies/' + agent.name.toLowerCase()} data-agent={agent.name.toLowerCase()}>
        <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
        <span><b>{agent.role}</b>{flows[i].short}</span>
        <ArrowRight className="go" size={16} aria-hidden="true" />
      </PageLink>; })}
    </nav>
  </section>;
}
