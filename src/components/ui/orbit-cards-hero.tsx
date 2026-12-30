"use client";
import { PageLink } from '../site/page-link';
import { useEffect, useRef, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { agents } from '@/data/agents';
import TechText from './TechText.jsx';
import ScrambledText from './ScrambledText.jsx';
import { LitTower } from './lit-tower';
import { OrbitLogo } from './wordmark';
import '../../shared/hero.js';
import '../../shared/surface.js';
import './orbit.css';

const tasks = [
 ['Reply sent','Nila answers a new enquiry and learns what the customer needs.'],
 ['Meeting booked','Ori offers available times and sends a calendar reminder.'],
 ['Follow-up sent','Milo checks back with a lead who hasn’t replied.'],
 ['Question answered','Luma answers routine questions and escalates complaints to the owner.'],
 ['Report ready','Tavi checks the team’s work and sends you a daily report.'],
] as const;




const step=Math.PI*2/agents.length;

export function OrbitHero({ringSeconds=32,hiddenByIntro=false,inside=false}:{ringSeconds?:number;hiddenByIntro?:boolean;inside?:boolean}) {
 const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [selected,select]=useState<number|null>(null);
 const [front,setFront]=useState<number|null>(null);
 const [towerAgent,setTowerAgent]=useState(0);
 const [animatedPortraits, setAnimatedPortraits] = useState(0);
 const startPhase=useRef(paused?0:-.46);
 const stage=useRef<HTMLElement>(null);
 const trigger=useRef<HTMLButtonElement|null>(null);
 function openCookie(index:number,button:HTMLButtonElement){
   trigger.current=button;
   select(index);
 }
 const elapsed=useRef(0);
 const stopped=hiddenByIntro||inside||paused||selected!==null;
 const running=useRef(!stopped);
 const wake=useRef<()=>void>(()=>{});
 useEffect(()=>{
   running.current=!stopped;
   if(!stopped)wake.current();
 },[stopped]);
 useEffect(()=>{
   if(stopped || animatedPortraits===agents.length)return;
   // Start the orbit immediately. Stagger the image decodes after the hero becomes interactive.
   const next=window.setTimeout(()=>setAnimatedPortraits(count=>count+1),animatedPortraits===0?90:180);
   return ()=>clearTimeout(next);
 },[animatedPortraits,stopped]);
 useEffect(()=>{
   const toggle=(e:KeyboardEvent)=>{
     if(e.code==='Space' && !e.repeat && !hiddenByIntro && !inside && selected===null && e.target===document.body){
       e.preventDefault();setPaused(value=>!value);
     }
   };
   window.addEventListener('keydown',toggle);
   return()=>window.removeEventListener('keydown',toggle);
 },[selected,hiddenByIntro,inside]);
 useEffect(()=>{
   const el=stage.current!;
   const buttons=Array.from(el.querySelectorAll<HTMLButtonElement>('.bot'));
   const portraits=buttons.map(button=>button.querySelector('img')!);
   let frame=0,last=0,current:number|null=null;
   function tick(now:number){
     frame=running.current?requestAnimationFrame(tick):0;
     if(!running.current && last)return;
     const dt=last?Math.min(.08,(now-last)/1000):0;
     last=now;
     if(running.current)elapsed.current+=dt;
     const t=elapsed.current,phase=startPhase.current+t*agents.length/ringSeconds;
     const turn=phase-.84*Math.sin(phase*Math.PI*2)/(Math.PI*2);
     // The same angle drives the model and its profile. Leave the transit arc empty.
     const nearest=Math.round(turn);
     const next=Math.abs(turn-nearest)<.15 ? nearest%agents.length : null;
     if(next!==current){
       current=next;
       setFront(next);
       if(next!==null)setTowerAgent(next);
     }
     buttons.forEach((btn,i)=>{
       const angle=(turn-i)*step,depth=Math.cos(angle);
       const x=Math.sin(angle),y=depth*15-2*x+Math.sin(t*2+i)*.85;
       btn.style.transform='translate(-50%,-50%) translate(calc(var(--radius) * '+x+'),calc('+y+'cqh + var(--lift, 0px) * '+Math.min(depth,0)+')) scale('+( .8+.24*depth)+')';
       btn.style.zIndex=depth>=0?'3':'1';
       btn.style.pointerEvents=depth<-.94?'none':'auto';
       const beat=t*2.4+i;
       portraits[i].style.transform='rotate('+(1.3*Math.sin(beat*.68))+'deg) scale('+(1.08+.008*Math.cos(beat*.68))+')';
     });
   }
   wake.current=()=>{
     if(!frame){last=0;frame=requestAnimationFrame(tick)}
   };
   tick(performance.now());
   return()=>{wake.current=()=>{};cancelAnimationFrame(frame)};
 },[ringSeconds]);
 const active=selected??front;
 const agent=agents[active??0];
 const focus=front===null ? null : agents[front];
 return <main className={'company '+(stopped?'frozen':'')}>
  <cy-hero>
   <cy-surface>
    <header className="company-intro">
      <h1 aria-label="CYRUNE">
        <TechText text="CYRUNE" align="left" fontFamily="OrbitInter" fontWeight={600}
          fontSize={160} reveal="letter" dashLength={4} dashGap={2} specks={15}
          intro="none" clickKick guides={false} sweep={!stopped} />
      </h1>
      <ScrambledText deferred={hiddenByIntro} effect="scramble" scrambleChars=".:" clickBurst>
        We build AI employees called Cookies. They answer enquiries, book appointments, follow up with leads and send you daily reports.
      </ScrambledText>
      <PageLink className="hero-book" href="#book-demo">Book a demo <span aria-hidden="true">↓</span></PageLink>
    </header>
  <section ref={stage} className="skyline" aria-label="CYRUNE headquarters and the five Cookies">
    <LitTower paused={stopped} theme={agents[selected??towerAgent].name.toLowerCase()}/>
    <div className="flight-path" aria-hidden="true"/>
    {agents.map((a,i)=><button key={a.name} className="bot" aria-label={'Meet '+a.name+', '+a.role} aria-haspopup="dialog"
      onClick={event=>openCookie(i,event.currentTarget)}>
      <picture>
        {!stopped&&i<animatedPortraits&&<>
          <source media="(max-width: 900px) and (prefers-reduced-motion: no-preference), (max-height: 1050px) and (max-resolution: 1.25dppx) and (prefers-reduced-motion: no-preference)" srcSet={a.image.replace('.webp','-motion-small.webp')}/>
          <source media="(prefers-reduced-motion: no-preference)" srcSet={a.image.replace('.webp','-motion.webp')}/>
        </>}
        <img src={a.image} width="1024" height="1024" decoding="async" alt=""/>
      </picture>
    </button>)}
    {focus && front!==null && <button className="telemetry" aria-haspopup="dialog" onClick={event=>openCookie(front,event.currentTarget)}>
      <span className="readout" key={front}>
        <span className="signal"><i/> COOKIE {focus.symbol} / 05 <span>{focus.role}</span></span>
        <strong>{focus.name}<span aria-hidden="true">↗</span></strong>
        <span className="summary">{focus.description}</span>
      </span>
      <span className="segments" aria-hidden="true">{agents.map((a,i)=><i key={a.name} className={i===front?'lit':''}/>)}</span>
    </button>}
  </section>
   </cy-surface>
  </cy-hero>
  <Dialog.Root open={selected!==null} onOpenChange={v=>{if(!v)select(null)}}><Dialog.Portal>
   <Dialog.Overlay className="dialog-overlay"/>
   <Dialog.Content className="agent-dialog" onCloseAutoFocus={event=>{
     event.preventDefault();
     const button=trigger.current;
     requestAnimationFrame(()=>button?.focus({preventScroll:true}));
   }}>
    <Dialog.Close className="dialog-close" aria-label="Close"><X size={20}/></Dialog.Close>
    <div className="dialog-art"><span className="dialog-orbit"/><img src={agent.image} alt=""/></div>
    <div className="dialog-copy"><p className="eyebrow"><Sparkles size={14}/> COOKIE {agent.symbol} / {agent.role.toUpperCase()}</p>
    <Dialog.Title>{agent.name}</Dialog.Title><h3>{tasks[selected??0][0]}</h3>
    <Dialog.Description id="agent-description">{tasks[selected??0][1]}</Dialog.Description>
    <PageLink className="agent-more" href={'/cookies/'+agent.name.toLowerCase()}>Meet {agent.name} ↗</PageLink>
    <div className="agent-switcher">{agents.map((a,i)=><button key={a.name} aria-pressed={active===i} onClick={()=>select(i)}>{a.name}</button>)}</div></div>
   </Dialog.Content>
  </Dialog.Portal></Dialog.Root>
 </main>;
}
export default OrbitHero;
