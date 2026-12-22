"use client";

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Pause, Play, X, Plus, MoveUpRight } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { agents } from '@/data/agents';
import { cn } from '@/lib/utils';
const TowerScene = lazy(() => import('./tower-scene'));

export interface OrbitHeroProps { brand?: string; titleLine1?: string; titleLine2?: string; subtitle?: string; ringSeconds?: number; className?: string }

function BrandMark() { return <svg width="29" height="29" viewBox="0 0 32 32" aria-hidden="true"><path d="M24 7a12 12 0 1 0 0 18" fill="none" stroke="currentColor" strokeWidth="6"/><circle cx="25" cy="6" r="5" fill="var(--lime)"/></svg>; }

export function OrbitHero({brand='CYRUNE',titleLine1='Your business.',titleLine2='In brilliant company.',subtitle='Five intelligent agents. One beautifully connected team.\nA little less to do. A lot more room to grow.',ringSeconds=46,className}:OrbitHeroProps) {
 const root=useRef<HTMLElement>(null);
 const cards=useRef<(HTMLButtonElement|null)[]>([]);
 const stage=useRef<HTMLDivElement>(null);
 const [paused,setPaused]=useState(false);
 const [reduced,setReduced]=useState(false);
 const [selected,setSelected]=useState<number|null>(null);
 const [open,setOpen]=useState(false);
 const angle=useRef(0);
 const [webgl,setWebgl]=useState(false);
 const stopped=paused||reduced||open;
 useEffect(()=>{
  const query=matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setReduced(query.matches);update();query.addEventListener('change',update);
  const c=document.createElement('canvas');const gl=c.getContext('webgl2');setWebgl(!!gl);gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return()=>query.removeEventListener('change',update);
 },[]);
 useEffect(()=>{
  let raf=0,last=performance.now();let visible=true;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});if(root.current)observer.observe(root.current);
  const loop=(now:number)=>{
   const delta=Math.min((now-last)/1000,.05);last=now;
   if(!stopped&&visible&&!document.hidden)angle.current+=delta*Math.PI*2/Math.max(12,ringSeconds);
   const width=stage.current?.clientWidth||900;const radius=width<600?width*.36:Math.min(390,width*.365);
   cards.current.forEach((card,i)=>{
    if(!card)return;const a=angle.current+i*Math.PI*2/5+.34;
    const depth=Math.sin(a);const x=Math.cos(a)*radius;const y=depth*(width<600?75:108)-x*.13;
    card.style.transform=`translate3d(${x}px,${y}px,0) scale(${.82+(depth+1)*.09})`;
    card.style.zIndex=depth>.05?'5':'1';card.style.setProperty('--depth',String(.78+(depth+1)*.11));
   });raf=requestAnimationFrame(loop);
  };raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);observer.disconnect();};
 },[stopped,ringSeconds]);
 useEffect(()=>{
  let ticking=false;const update=()=>{const h=window.innerHeight;const p=Math.max(0,Math.min(1,window.scrollY/(h*.65)));root.current?.style.setProperty('--journey',String(p));ticking=false;};
  const scroll=()=>{if(!ticking){requestAnimationFrame(update);ticking=true;}};update();window.addEventListener('scroll',scroll,{passive:true});return()=>window.removeEventListener('scroll',scroll);
 },[]);
 const agent=agents[selected??0];
 return <main className={cn('orbit-page',className)}>
  <section ref={root} className={cn('orbit-hero',reduced&&'reduced')} aria-label="CYRUNE company hero">
   <header className="site-header">
    <a href="#" className="brand" aria-label="CYRUNE home"><BrandMark/><span>{brand}</span><sup>®</sup></a>
    <div className="header-note"><span className="tiny-cross">+</span> INTELLIGENCE, IN GOOD COMPANY <span className="tiny-cross">+</span></div>
    <div className="header-actions"><span className="online"><i/> SYSTEM ONLINE</span><button className="motion-button" aria-label={stopped?'Play ambient motion':'Pause ambient motion'} aria-pressed={stopped} onClick={()=>{setPaused(!stopped);if(reduced)setReduced(false);}}>{stopped?<Play size={15}/>:<Pause size={15}/>}</button></div>
   </header>
   <div className="hero-heading">
    <p className="eyebrow"><span/> A NEW KIND OF COMPANY</p>
    <h1><span>{titleLine1}</span><em>{titleLine2}</em></h1>
    <p className="subtitle">{subtitle.split('\n').map((line,i)=><span key={i}>{line}</span>)}</p>
   </div>
   <div className="visual-stage" ref={stage}>
    <div className="coordinates left-coordinate">EST. FOR WHAT’S NEXT<br/><span>HQ / 01</span></div>
    <div className="orbit-track back-track"/><div className="orbit-track outer-track"/>
    <div className="tower-holder" role="img" aria-label="Glossy CYRUNE headquarters with a glowing rooftop sign">
     {!webgl?<img className="tower-fallback" src="/assets/tower-fallback.png" alt=""/>:<Suspense fallback={<img className="tower-fallback" src="/assets/tower-fallback.png" alt=""/>}><TowerScene paused={stopped}/></Suspense>}
    </div>
    {agents.map((a,i)=><button key={a.name} ref={el=>{cards.current[i]=el}} className="cookie-position" aria-label={`Meet ${a.name}, ${a.role}`} onClick={()=>{setSelected(i);setOpen(true);}}>
     <span className="cookie-card"><span className="cookie-number">{a.symbol}<Plus size={12}/></span><img src={a.image} alt="" width={150} height={150}/><span className="cookie-label"><b>{a.name}</b><ArrowUpRight size={15}/></span><span className="cookie-role">{a.role}</span></span>
    </button>)}
    <div className="side-note"><span className="signal-wave">{[1,2,3,4,5].map(n=><i key={n}/>)}</span><p>Small team.<br/><em>Extraordinary possibilities.</em></p></div>
    <div className="building-caption"><span className="caption-line"/> THE CYRUNE HEADQUARTERS <span className="caption-line"/></div>
   </div>
   <footer className="hero-footer">
    <div className="team-label"><span className="mini-avatars">{agents.map(a=><img src={a.image} alt="" key={a.name}/>)}</span><p>Five minds. <span>Working as one.</span></p></div>
    <div className="scroll-cue"><span className="scroll-icon"><ArrowDown size={17}/></span><span>SCROLL TO GET CLOSER</span></div>
    <div className="chapter"><span>01</span><i/> THE COMPANY <MoveUpRight size={16}/></div>
   </footer>
  </section>
  <div className="scroll-space" aria-hidden="true"/>
  <Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Portal><Dialog.Overlay className="dialog-overlay"/><Dialog.Content className="agent-dialog" aria-describedby="agent-description">
   <Dialog.Close className="dialog-close" aria-label="Close agent details"><X size={20}/></Dialog.Close>
   <div className="dialog-art"><span className="dialog-orbit"/><img src={agent.image} alt={`${agent.name}, a futuristic CYRUNE agent`}/></div>
   <div className="dialog-copy"><p className="eyebrow">COOKIE {agent.symbol} / {agent.role.toUpperCase()}</p><Dialog.Title>{agent.name}<span>®</span></Dialog.Title><h3>{agent.verb}</h3><Dialog.Description id="agent-description">{agent.description}</Dialog.Description><div className="agent-switcher" aria-label="Explore the five Cookies">{agents.map((a,i)=><button key={a.name} onClick={()=>setSelected(i)} aria-pressed={selected===i} aria-label={`Show ${a.name}`}>{a.name}</button>)}</div></div>
  </Dialog.Content></Dialog.Portal></Dialog.Root>
 </main>;
}
export default OrbitHero;
