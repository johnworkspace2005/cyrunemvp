import { useLayoutEffect, useState } from 'react';
import { SiteNav } from '../site/site-nav';

const chaptersIds=['how-it-works','industries','pricing','about','questions','book-demo','contact'] as const;
type Section='home'|'cookies'|typeof chaptersIds[number];

function useVisibleSection(){
  const [section,setSection]=useState<Section>('home');
  useLayoutEffect(()=>{
    const home=document.getElementById('home')!;
    const stage=home.querySelector<HTMLElement>('.journey-stage')!;
    const chapters=chaptersIds.map(id=>({id,el:document.getElementById(id)!}));
    let frame=0, dialStart=0, previous:Section='home';
    let positions:{id:Section;top:number}[]=[];
    function update(){
      frame=0;
      const y=window.scrollY;
      let visible:Section=y>=dialStart?'cookies':'home';
      for(const {id,top} of positions){
        if(top>y+innerHeight*.42)break;
        visible=id;
      }
      // A short footer may reach the bottom of the document before the reading line.
      const next=y+innerHeight>=document.documentElement.scrollHeight-2?'contact':visible;
      if(next!==previous){previous=next;setSection(next)}
    }
    function queue(){if(!frame)frame=requestAnimationFrame(update)}
    function measure(){
      dialStart=home.getBoundingClientRect().top+scrollY+stage.offsetHeight*.85;
      positions=chapters.map(({id,el})=>({id,top:el.getBoundingClientRect().top+scrollY}));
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

export function MainDock(){
  return <SiteNav section={useVisibleSection()}/>;
}
