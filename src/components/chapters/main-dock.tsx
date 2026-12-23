import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';
import { LayoutGroup, motion, MotionConfig } from 'motion/react';
import { agents } from '@/data/agents';
import { OrbitLogo } from '../ui/wordmark';
import { SlideLabel } from './slide-label';
import './main-dock.css';

const links=[['home','Home'],['nila','Meet the Cookies'],['how-it-works','How it works'],['industries','Industries'],['pricing','Pricing'],['about','About'],['questions','FAQ'],['book-demo','Book a demo'],['contact','Contact']] as const;

// Adapted from Watermelon Platform Continuous Tabs. Each group owns its layout ID.
const spring={type:'spring', stiffness:380, damping:30, mass:.9} as const;
export function ContinuousTabs({active,choose}:{active:number;choose:(i:number)=>void}){
  return <MotionConfig reducedMotion="user"><LayoutGroup id="sample">
    <div className="sample-tabs" role="group" aria-label="Choose a Cookie example">
      {agents.map((item,i)=><button key={item.name} aria-pressed={active===i} onClick={()=>choose(i)}>
        {active===i&&<motion.span aria-hidden="true" layoutId="active-pill" transition={spring} className="tab-surface"/>}
        <span>{item.name}</span>
      </button>)}
    </div>
  </LayoutGroup></MotionConfig>
}

type Section = typeof links[number][0];
type DockTarget = {section:Section; element:HTMLDivElement|null};
const DockContext=createContext<DockTarget|null>(null);

// A section owns its controls, even while they are displayed in the fixed bar.
export function DockContent({id,title,children}:{id:Section;title:string;children:ReactNode}){
  const dock=useContext(DockContext);
  if(!dock?.element||dock.section!==id)return null;
  return createPortal(<div className="dock-content" role="group" aria-label={title}>
    <span className="dock-title">{title}</span>
    {children}
  </div>,dock.element);
}

type SelectorProps={
  label:string; options:readonly string[]; index:number;
  onSelect:(index:number)=>void; placeholder?:string; cycle?:boolean;
};
export function DockPicker({label,options,index,onSelect,placeholder,cycle=false}:SelectorProps){
  return <div className="dock-picker">
    {cycle&&<button aria-label={'Previous '+label} onClick={()=>onSelect((index+options.length-1)%options.length)}><ChevronLeft/></button>}
    <label className="dock-choice">
      <span key={index}>{options[index]??placeholder}</span><ChevronDown/>
      <select aria-label={'Choose '+label} value={index} onChange={event=>onSelect(Number(event.target.value))}>
        {placeholder&&<option disabled value={-1}>{placeholder}</option>}
        {options.map((option,i)=><option key={option} value={i}>{option}</option>)}
      </select>
    </label>
    {cycle&&<button aria-label={'Next '+label} onClick={()=>onSelect((index+1)%options.length)}><ChevronRight/></button>}
  </div>
}

function useVisibleSection(){
  const [section,setSection]=useState<Section>('home');
  useLayoutEffect(()=>{
    const home=document.getElementById('home')!;
    const stage=home.querySelector<HTMLElement>('.journey-stage')!;
    const chapters=links.slice(2).map(([id])=>({id,el:document.getElementById(id)!}));
    let frame=0, dialStart=0, contactStart=0, previous:Section='home';
    let positions:{id:Section;top:number}[]=[];
    function update(){
      frame=0;
      const y=window.scrollY;
      let visible:Section=y>=dialStart?'nila':'home';
      for(const {id,top} of positions){
        if(top>y+innerHeight*.42)break;
        visible=id;
      }
      const next=y>=contactStart?'contact':visible;
      if(next!==previous){previous=next;setSection(next)}
    }
    function queue(){if(!frame)frame=requestAnimationFrame(update)}
    function measure(){
      dialStart=home.getBoundingClientRect().top+scrollY+stage.offsetHeight*.85;
      positions=chapters.map(({id,el})=>({id,top:el.getBoundingClientRect().top+scrollY}));
      // A short footer cannot reach the usual activation line. Switch once most of it is in view.
      const footer=chapters[chapters.length-1].el;
      contactStart=footer.getBoundingClientRect().top+scrollY+footer.offsetHeight*.65-innerHeight;
      queue();
    }
    const observer=new ResizeObserver(measure);
    [home,stage,...chapters.map(({el})=>el)].forEach(el=>observer.observe(el));
    measure();
    window.addEventListener('scroll',queue,{passive:true});
    window.addEventListener('resize',measure);
    return ()=>{
      cancelAnimationFrame(frame);observer.disconnect();
      window.removeEventListener('scroll',queue);
      window.removeEventListener('resize',measure);
    };
  },[]);
  return section;
}

export function MainDock({children,dialIndex,onDemo}:{children:ReactNode;dialIndex:number;onDemo:()=>void}){
  const [open,setOpen]=useState(false);
  const [element,setElement]=useState<HTMLDivElement|null>(null);
  const current=useVisibleSection();
  const showTeam=current==='home'||current==='nila';
  const toggle=useRef<HTMLButtonElement>(null);
  const nav=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const dismiss=(e:PointerEvent)=>{if(!nav.current?.contains(e.target as Node))setOpen(false)};
    document.addEventListener('pointerdown',dismiss);
    return ()=>document.removeEventListener('pointerdown',dismiss);
  },[]);
  return <>
  <nav className="chapter-nav" ref={nav} aria-label="Explore CYRUNE" onKeyDown={e=>{
    if(e.key==='Escape'){setOpen(false);toggle.current?.focus()}
  }} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}
    onClick={e=>{if((e.target as HTMLElement).closest('a'))setOpen(false)}}>
    <div className="main-dock" data-section={current==='nila'?'cookies':current} data-context={!showTeam}>
      <a href="#home" className="chapter-logo" aria-label="CYRUNE home"><OrbitLogo/><span>CYRUNE</span></a>
      {showTeam&&<MotionConfig reducedMotion="user"><LayoutGroup id="dock">
        {agents.map(({name},i)=>{
          const active=current==='nila'&&dialIndex===i;
          return <a key={name} className="dock-agent" href={'#'+name.toLowerCase()} aria-label={name} aria-current={active?'location':undefined}>
            {active&&<motion.span layoutId="active-pill" className="tab-surface" transition={spring}/>}
            <sup>{i+1}</sup><span>{name}</span>
          </a>
        })}
        {current==='nila'&&<span className="dock-role" key={dialIndex}>{agents[dialIndex].role}</span>}
      </LayoutGroup></MotionConfig>}
      <div className="dock-slot" ref={setElement} hidden={showTeam}/>
    </div>
    <div className="dock-actions">
      {current==='book-demo'||current==='contact'?
        <button onClick={onDemo} className="nav-book"><SlideLabel>Choose a time</SlideLabel><ArrowUpRight size={17}/></button>:
        <a href="#book-demo" className="nav-book"><SlideLabel>Book a demo</SlideLabel><ArrowUpRight size={17}/></a>}
      <button ref={toggle} className="menu-toggle" aria-expanded={open} aria-controls="chapters-list" aria-label="Menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    </div>
    <div className="chapter-links" hidden={!open} id="chapters-list" data-lenis-prevent="">
      {links.map(([id,label],i)=><a key={id} href={'#'+id} aria-current={id===current?'location':undefined}>
        <sup>0{i+1}</sup>{label}<ArrowUpRight size={18}/></a>)}
      <a href="/owner"><sup>10</sup>Owner login<ArrowUpRight size={18}/></a>
      <a href="/blog"><sup>11</sup>Blog<ArrowUpRight size={18}/></a>
    </div>
  </nav>
  <DockContext.Provider value={{section:current,element}}>{children}</DockContext.Provider>
  </>
}
