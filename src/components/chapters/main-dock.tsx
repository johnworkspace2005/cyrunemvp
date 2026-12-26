import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { agents } from '@/data/agents';
import { SiteNav } from '../site/site-nav';
import './main-dock.css';

const links=[['home','Home'],['nila','Meet the Cookies'],['how-it-works','How it works'],['industries','Industries'],['pricing','Pricing'],['about','About'],['questions','FAQ'],['book-demo','Book a demo'],['contact','Contact']] as const;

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

export function MainDock({children,dialIndex,team}:{children:ReactNode;dialIndex:number;team:string[]}){
  const [element,setElement]=useState<HTMLDivElement|null>(null);
  const current=useVisibleSection();
  return <>
    <SiteNav section={current==='nila'?'cookies':current} team={team}>
      <div className="dock-slot" ref={setElement} hidden={current==='home'||current==='nila'}/>
      <p className="jump-title">On this page</p>
      <div className="site-agents">
        {agents.map(({name},i)=><a key={name} className="dock-agent" href={'#'+name.toLowerCase()}
          aria-current={current==='nila'&&dialIndex===i?'location':undefined}>{name}</a>)}
      </div>
      <div className="site-jumps">{links.slice(2).map(([id,label])=><a key={id} href={'#'+id}
        aria-current={id===current?'location':undefined}>{label}</a>)}</div>
    </SiteNav>
    <DockContext.Provider value={{section:current,element}}>{children}</DockContext.Provider>
  </>;
}
