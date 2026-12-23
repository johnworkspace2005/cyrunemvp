"use client";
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
 const startPhase=useRef(paused?0:-.46);
 const stage=useRef<HTMLElement>(null);
 const elapsed=useRef(0);
 const stopped=hiddenByIntro||inside||paused||selected!==null;
 const running=useRef(!stopped);
 const wake=useRef<()=>void>(()=>{});
 useEffect(()=>{
   running.current=!stopped;
   if(!stopped)wake.current();
 },[stopped]);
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
   // Keep orbit positions independent of the pre-rendered 3D gesture loop.
   const compact=matchMedia('(pointer: coarse), (max-width: 900px)').matches;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const size=compact?128:256;
   const sheets=agents.map(agent=>{
     const image=new Image();
     image.decoding='async';
     image.fetchPriority='low';
     if(!reduced)image.src=agent.image.replace('.png',compact?'-motion-compact.webp':'-motion.webp');
     return image;
   });
   const targets=buttons.map(b=>{
     const canvas=b.querySelector('canvas')!;
     canvas.width=canvas.height=size;
     return canvas.getContext('2d');
   });
   let ready=false;
   let frame=0,last=0,rendered=-1,current:number|null=null,disposed=false;
   function tick(now:number){
     frame=running.current?requestAnimationFrame(tick):0;
     const dt=last?Math.min(.08,(now-last)/1000):0;
     last=now;
     if(!running.current && rendered>=0)return;
     if(running.current)elapsed.current+=dt;
     const t=elapsed.current,phase=startPhase.current+t*agents.length/ringSeconds;
     const turn=phase-.84*Math.sin(phase*Math.PI*2)/(Math.PI*2);
     // The same angle drives the model and its profile. Leave the transit arc empty.
     const nearest=Math.round(turn);
     const next=Math.abs(turn-nearest)<.15 ? nearest%agents.length : null;
     if(next!==current){current=next;setFront(next)}
     buttons.forEach((btn,i)=>{
       const angle=(turn-i)*step,depth=Math.cos(angle);
       const x=Math.sin(angle),y=depth*15-2*x+Math.sin(t*2+i)*.85;
       btn.style.transform='translate(-50%,-50%) translate(calc(var(--radius) * '+x+'),calc('+y+'cqh + var(--lift, 0px) * '+Math.min(depth,0)+')) scale('+( .8+.24*depth)+')';
       btn.style.zIndex=depth>=0?'3':'1';
       btn.style.pointerEvents=depth<-.94?'none':'auto';

     });
     const pose=Math.floor(t*2.4*64/(2*Math.PI))%64;
     if(ready && rendered!==pose){
       targets.forEach((ctx,i)=>{
         if(!ctx)return;
         ctx.clearRect(0,0,size,size);
         ctx.drawImage(sheets[i],(pose%8)*size,Math.floor(pose/8)*size,size,size,0,0,size,size);
       });
       if(rendered<0)el.classList.add('models-ready');
     }
     rendered=pose;
   }
   wake.current=()=>{
     if(!frame){last=0;frame=requestAnimationFrame(tick)}
   };
   tick(performance.now());
   async function decodeSheets(){
     for(const image of sheets){
       if(disposed)return;
       await image.decode();
       // Give the title animation a paint between large image decodes.
       await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
     }
   }
   if(!reduced&&targets.every(Boolean))decodeSheets().then(()=>{
     if(disposed)return;
     ready=true;
     rendered=-1;
     wake.current();
   }).catch(()=>el.classList.remove('models-ready'));
   return()=>{disposed=true;wake.current=()=>{};cancelAnimationFrame(frame)};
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
        We build AI agents called Cookies. They answer enquiries, book appointments, follow up with leads and send you daily reports.
      </ScrambledText>
    </header>
  <section ref={stage} className="skyline" aria-label="CYRUNE headquarters and the five Cookies">
    <LitTower paused={stopped}/>
    <div className="flight-path" aria-hidden="true"/>
    {agents.map((a,i)=><button key={a.name} className="bot" aria-label={'Meet '+a.name+', '+a.role}
      onClick={()=>select(i)}>
      <img src={a.image} alt=""/><canvas width="256" height="256" aria-hidden="true"/>
    </button>)}
    {focus && <button className="telemetry" onClick={()=>select(front)} aria-label={'Explore '+focus.name}>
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
   <Dialog.Content className="agent-dialog">
    <Dialog.Close className="dialog-close" aria-label="Close"><X size={20}/></Dialog.Close>
    <div className="dialog-art"><span className="dialog-orbit"/><img src={agent.image} alt=""/></div>
    <div className="dialog-copy"><p className="eyebrow"><Sparkles size={14}/> COOKIE {agent.symbol} / {agent.role.toUpperCase()}</p>
    <Dialog.Title>{agent.name}</Dialog.Title><h3>{tasks[selected??0][0]}</h3>
    <Dialog.Description id="agent-description">{tasks[selected??0][1]}</Dialog.Description>
    <div className="agent-switcher">{agents.map((a,i)=><button key={a.name} aria-pressed={active===i} onClick={()=>select(i)}>{a.name}</button>)}</div></div>
   </Dialog.Content>
  </Dialog.Portal></Dialog.Root>
 </main>;
}
export default OrbitHero;
