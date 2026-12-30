import { ArrowRight, CalendarDays, Check, CircleHelp, Clock3, Globe, Inbox, Send, FileText } from 'lucide-react';
import { agents } from '@/data/agents';
import { OrbitLogo } from '../ui/wordmark';
import { PageLink } from '../site/page-link';

const comesIn = [[Globe, 'Website forms'], [CircleHelp, 'Website chat'], [Inbox, 'Email'], [Clock3, 'Leads gone quiet']] as const;
const goesOut = [[CalendarDays, 'Google Calendar'], [Send, 'Telegram approvals'], [Inbox, 'Owner inbox'], [FileText, '8 pm summary']] as const;
const lanes = [40, 120, 200, 280];

// What feeds the Cookies and where their work lands.
export function Connections() {
  return <section className="connections">
    <div className="connections-copy">
      <h2>From the first message to your calendar</h2>
      <p>All five Cookies read and write one shared customer record, so nothing is lost when one hands over to the next. We connect your calendar and set your hours, rules and tone.</p>
      <PageLink className="more" href="/questions">How setup works <ArrowRight size={17} aria-hidden="true" /></PageLink>
    </div>
    <div className="wiring">
      <ul>{comesIn.map(([Icon, label]) => <li key={label}><Icon size={18} strokeWidth={1.75} aria-hidden="true" />{label}</li>)}</ul>
      <div className="core">
        <svg viewBox="0 0 400 320" preserveAspectRatio="none" aria-hidden="true">
          {lanes.map((y, i) => <g key={y} style={{ '--i': i } as React.CSSProperties}>
            <path d={`M0 ${y}C110 ${y} 90 160 200 160`} /><path className="pulse" pathLength={100} d={`M0 ${y}C110 ${y} 90 160 200 160`} />
            <path d={`M200 160C310 160 290 ${y} 400 ${y}`} /><path className="pulse late" pathLength={100} d={`M200 160C310 160 290 ${y} 400 ${y}`} />
          </g>)}
        </svg>
        <div className="core-mark"><OrbitLogo /></div>
      </div>
      <ul>{goesOut.map(([Icon, label]) => <li key={label}><Icon size={18} strokeWidth={1.75} aria-hidden="true" />{label}</li>)}</ul>
    </div>
  </section>;
}

function Points({ items }: { items: string[] }) {
  return <ul className="points">{items.map(item => <li key={item}><Check size={16} strokeWidth={2.25} aria-hidden="true" />{item}</li>)}</ul>;
}

export function Control() {
  return <section className="control">
    <div className="split">
      <div>
        <h2>Nothing important goes out without you</h2>
        <Points items={['Approve, edit or take over any draft from Telegram', 'Approve a type of reply once and let it go out on its own', 'Answer with a voice note and the Cookie writes the message', 'Complaints reach you at once, with a “Call now” button']} />
        <PageLink className="more" href="/blog/customer-care-handoffs">When a Cookie hands over <ArrowRight size={17} aria-hidden="true" /></PageLink>
      </div>
      <div className="stage" data-agent="luma">
        <div className="window">
          <div className="window-bar"><span>Telegram</span><span>Sample</span></div>
          <div className="approval-card">
            <p className="from"><img src={agents[3].image} width={64} height={64} loading="lazy" alt="" /><span><b>Luma</b>Complaint from Asha</span></p>
            <p className="quote">I arrived for my visit, but nobody was there.</p>
            <p className="draft"><b>Suggested reply</b>I’m sorry about that, Asha. I’ll look into it and get back to you today.</p>
            <div className="verdict" aria-hidden="true"><span>Approve</span><span>Edit</span><span>Take over</span></div>
          </div>
        </div>
      </div>
    </div>
    <div className="split flip">
      <div>
        <h2>Know what happened by 8 pm</h2>
        <Points items={['Hourly checks find stuck leads, late approvals and missed hand-offs', 'One grouped alert, so your phone is not flooded', 'New leads, reply speed and appointments every evening', 'Bookings, reply times, won and lost every month']} />
        <PageLink className="more" href="/cookies/tavi">See what Tavi reports <ArrowRight size={17} aria-hidden="true" /></PageLink>
      </div>
      <div className="stage" data-agent="tavi">
        <div className="window">
          <div className="window-bar"><span>8 pm summary</span><span>Sample</span></div>
          <dl className="tally">{[['New leads', 1], ['Booked', 1], ['To approve', 0], ['Open tickets', 0]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <p className="attention"><b>First reply</b><span>42 seconds</span></p>
          <p className="attention"><b>Needs you</b><span>Nothing tonight</span></p>
        </div>
      </div>
    </div>
  </section>;
}
