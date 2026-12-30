import { useEffect, useState } from 'react';
import { VisitorChat } from '../ui/visitor-chat';

export function SiteChat({inside=false}:{inside?:boolean}={}){
  const [nearFooter,setNearFooter]=useState(false);
  useEffect(()=>{
    const observer=new IntersectionObserver(entries=>setNearFooter(entries[0].isIntersecting));
    function attach(){
      const footer=document.querySelector('footer.site-footer');
      if(!footer)return;
      pending.disconnect();
      observer.observe(footer);
    }
    const pending=new MutationObserver(attach);
    pending.observe(document.body,{subtree:true,childList:true});
    attach();
    return ()=>{pending.disconnect();observer.disconnect()};
  },[]);
  return <div className="chat-dock"><VisitorChat inside={inside} hideLauncher={nearFooter}/></div>;
}
