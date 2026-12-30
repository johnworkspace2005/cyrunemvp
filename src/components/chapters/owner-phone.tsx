import { useEffect, useRef } from 'react';
import { agents } from '@/data/agents';
import { OrbitLogo } from '../ui/wordmark';
import { examples, pending, type Case } from './cookie-demo';
import './owner-phone.css';

function updateFor(s: Case){
  switch(s.agent){
    case 0: return s.detail?'Qualified lead':'New enquiry';
    case 1:
      if(s.manual)return 'Owner replied';
      if(s.reminded)return 'Reminder sent';
      if(s.confirmation)return 'Booked · '+s.slot;
      if(s.slot)return 'Approve '+s.slot;
      return s.detail?'Times offered':'Waiting for details';
    case 2: return s.follow?'Follow-up sent':s.voice?'Voice draft ready':'Review draft';
    case 3:
      if(s.resolved)return 'Ticket closed';
      if(s.ticket)return s.ticket==='complaint'?'Urgent ticket':'Review request';
      return s.faq?'FAQ answered':'Checking FAQ';
    default: {
      const count=pending(s).length;
      if(s.alert)return 'Sync failed';
      if(count)return count===1?'1 open alert':count+' open alerts';
      return s.checked?'All clear':s.report==='daily'?'Daily report':'Monthly report';
    }
  }
}

export function OwnerPhone({s,open}:{s:Case;open:()=>void}){
  const shell=useRef<HTMLButtonElement>(null);
  const screen=useRef<HTMLSpanElement>(null);
  const agent=agents[s.agent];
  const name=examples[s.id].name;
  const message=updateFor(s);
  const noticeDetail=s.agent===4?(s.report==='daily'?'Today':'This month'):name;
  useEffect(()=>{
    const device=shell.current!, panel=screen.current!;
    // The touch layout already uses the Blender render and moving HTML notification.
    // Load the WebGL version on devices that can actually use its pointer tilt.
    if (!matchMedia('(any-hover:hover) and (any-pointer:fine)').matches) return;
    const lifecycle=new AbortController();
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      observer.disconnect();
      import('./phone-scene').then(({mountPhone})=>{
        if(!lifecycle.signal.aborted)return mountPhone(device,panel,lifecycle.signal);
      }).catch(()=>{
        // The matching Blender render stays in place with the same live display.
        delete device.dataset.rendered;
        panel.style.removeProperty('transform');
      });
    },{rootMargin:'320px'});
    observer.observe(device);
    return ()=>{observer.disconnect();lifecycle.abort()};
  },[]);

  return <button ref={shell} className="owner-phone" type="button" onClick={open}
    aria-haspopup="dialog" aria-label={'CYRUNE '+agent.name+' '+message+' '+noticeDetail}
    aria-description="Open sample owner updates">
    <span className="phone-body" aria-hidden="true">
      <img className="phone-frame" loading="lazy" src="/assets/cookie-phone.webp" alt=""/>
      <canvas/>
      <span className="phone-screen" ref={screen} data-cookie={agent.name}>
        <span className="phone-content">
          <span className="phone-brand"><OrbitLogo/>CYRUNE</span>
          <img key={agent.name} className="phone-agent" src={agent.image} alt=""/>
          <span className="phone-notice" key={[s.id,agent.name,message].join('-')}>
            <span><i/>{agent.name}</span>
            <strong>{message}</strong>
            <span>{noticeDetail}</span>
          </span>
        </span>
      </span>
    </span>
  </button>;
}
