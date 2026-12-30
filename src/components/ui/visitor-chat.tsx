import { PageLink } from '../site/page-link';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import * as Dialog from '@radix-ui/react-dialog';

import Avatar from './components-primitives-avatar';
import { requestSignal } from '@/lib/request-signal';
import { orbitReply, orbitLinks, validOrbitReply } from '@/data/orbit';
import PromptBar from './PromptBar';
import './visitor-chat.css';

function ChatOrb({inside,open,anchor}:{inside:boolean;open:boolean;anchor:RefObject<HTMLButtonElement|null>}) {
  const drag=useRef<{id:number;x:number;y:number;left:number;top:number}|null>(null);
  const moved=useRef(false);
  const glide=useRef<Animation|null>(null);

  function place(button:HTMLButtonElement,x:number,y:number){
    const stage=button.offsetParent as HTMLElement;
    const fraction=(value:number,range:number)=>Math.min(1,Math.max(0,(value-8)/Math.max(1,range-16)));
    const style=button.style;
    style.setProperty('--orb-x',String(fraction(x,stage.clientWidth-button.offsetWidth)));
    style.setProperty('--orb-y',String(fraction(y,stage.clientHeight-button.offsetHeight)));
    button.dataset.placed='true';
  }

  function dock(button:HTMLButtonElement,dx=0,dy=0){
    const stage=button.offsetParent as HTMLElement;
    const before=button.getBoundingClientRect();
    const right=dx ? dx>0 : button.offsetLeft+button.offsetWidth/2>=stage.clientWidth/2;
    const bottom=dy ? dy>0 : button.offsetTop+button.offsetHeight/2>=stage.clientHeight/2;
    glide.current?.cancel();
    place(button,right?stage.clientWidth:0,bottom?stage.clientHeight:0);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const after=button.getBoundingClientRect();
    glide.current=button.animate([
      {transform:'translate('+ (before.left-after.left)+'px,'+(before.top-after.top)+'px)'},
      {transform:'translate(0,0)'}
    ],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
  }

  return <Dialog.Trigger ref={anchor} className="ask-launch" data-inside={inside} aria-label="Ask CYRUNE"
    title="Open chat · Drag or use arrow keys to dock in a corner"
    onPointerDown={e=>{
      if(!e.isPrimary || e.button!==0)return;
      // Avoid a compatibility mousedown stealing focus from the new prompt.
      if(e.pointerType==='touch')e.preventDefault();
      const button=e.currentTarget;
      glide.current?.cancel();
      moved.current=false;
      drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:button.offsetLeft,top:button.offsetTop};
      button.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e=>{
      const start=drag.current;
      if(!start || start.id!==e.pointerId)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if(!moved.current && dx*dx+dy*dy<36)return;
      moved.current=true;
      place(e.currentTarget,start.left+dx,start.top+dy);
    }}
    onPointerUp={e=>{
      const start=drag.current;
      if(start?.id!==e.pointerId)return;
      drag.current=null;
      if(moved.current){
        place(e.currentTarget,start.left+e.clientX-start.x,start.top+e.clientY-start.y);
        dock(e.currentTarget);
        return;
      }
      if(e.pointerType==='touch' && !moved.current){
        // A recent drag can suppress the browser's synthesized tap.
        // Activate once and ignore any trailing compatibility click.
        moved.current=true;
        e.currentTarget.click();
      }
    }}
    onLostPointerCapture={e=>{
      if(drag.current?.id!==e.pointerId)return;
      drag.current=null;
      if(moved.current)dock(e.currentTarget);
    }}
    onClick={e=>{if(moved.current && e.detail!==0)e.preventDefault()}}
    onKeyDown={e=>{
      const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
      const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
      if(!dx&&!dy)return;
      e.preventDefault();
      dock(e.currentTarget,dx,dy);
    }}>
    <Avatar color="eclipse" blinking={!open}/>
    <span className="ask-caption" aria-hidden="true">Ask CYRUNE</span>
  </Dialog.Trigger>;
}

export function VisitorChat({inside,hideLauncher=false}:{inside:boolean;hideLauncher?:boolean}) {
  const [open,setOpen]=useState(false);
  const sending=useRef<AbortController|null>(null);
  const [draft,setDraft]=useState('');
  const [reply,setReply]=useState({text:'',action:'none',id:0});
  const link=Object.hasOwn(orbitLinks,reply.action)?orbitLinks[reply.action as keyof typeof orbitLinks]:null;
  const input=useRef<HTMLTextAreaElement>(null);
  const anchor=useRef<HTMLButtonElement>(null);
  const [panel,setPanel]=useState<HTMLDivElement|null>(null);
  useLayoutEffect(()=>{
    const orb=anchor.current;
    if(!panel || !orb)return;
    const viewport=window.visualViewport;
    function position(){
      if(!panel || !orb)return;
      const rect=orb.getBoundingClientRect();
      const x=rect.left+rect.width/2, y=rect.top+rect.height/2;
      const vx=viewport?.offsetLeft??0, vy=viewport?.offsetTop??0;
      const width=viewport?.width??window.innerWidth, height=viewport?.height??window.innerHeight;
      const w=Math.min(448,width-16), h=panel.offsetHeight;
      // Grow toward the side with more room, keeping the reveal centered on the orb.
      const left=Math.max(vx+8,Math.min(x-(x<vx+width/2?32:w-32),vx+width-w-8));
      const top=Math.max(vy+8,Math.min(y-h/2,vy+height-h-8));
      const above=top-vy, below=vy+height-top-h;
      Object.assign(panel.style,{left:left+'px',top:top+'px',width:w+'px'});
      panel.style.setProperty('--start-x',x-left+'px');
      panel.style.setProperty('--start-y',y-top+'px');
      panel.style.setProperty('--start-radius',(rect.width/2-4)+'px');
      panel.style.setProperty('--reply-room',Math.max(44,Math.max(above,below)-24)+'px');
      panel.dataset.reply=above>below?'above':'below';
    }
    position();
    const observer=new ResizeObserver(position);
    observer.observe(panel);
    observer.observe(orb);
    window.addEventListener('resize',position);
    viewport?.addEventListener('resize',position);
    viewport?.addEventListener('scroll',position);
    return ()=>{
      observer.disconnect();
      window.removeEventListener('resize',position);
      viewport?.removeEventListener('resize',position);
      viewport?.removeEventListener('scroll',position);
    };
  },[panel]);
  return <Dialog.Root open={open} onOpenChange={value=>{
    setOpen(value);
    if(!value){sending.current?.abort();setReply({text:'',action:'none',id:0})}
  }}>
    <div className="chat-launch-wrap" hidden={hideLauncher&&!open}>
      <ChatOrb inside={inside} open={open} anchor={anchor}/>
    </div>
    <Dialog.Portal>
      <Dialog.Overlay className="ask-shade"/>
      <Dialog.Content ref={setPanel} className="ask-panel" onOpenAutoFocus={e=>{e.preventDefault();input.current?.focus({preventScroll:true})}}>
        <Dialog.Title className="sr-only">Ask CYRUNE</Dialog.Title>
        <Dialog.Description className="sr-only">Use Send or press Enter to ask about CYRUNE. Press Escape to close.</Dialog.Description>
        <Dialog.Close className="sr-only focus:not-sr-only">Close chat</Dialog.Close>
        {!reply.text && <p className="ask-welcome">Ask what the Cookies do, how setup works, or how to book a demo.</p>}
        <div role="status" aria-live="polite">
          {reply.text && <p className="ask-reply" key={reply.id}>{reply.text}
            {link&&<Dialog.Close asChild><PageLink className="block underline" href={link.href}>{link.label}</PageLink></Dialog.Close>}
          </p>}
        </div>
        <PromptBar inputRef={input} value={draft} onChange={setDraft} onSend={async(question:string)=>{
          sending.current?.abort();
          const current=new AbortController();
          sending.current=current;
          setReply(previous=>({text:'Thinking…',action:'none',id:previous.id+1}));
          setDraft('');
          input.current?.focus();
          let answer={...orbitReply(question),action:'contact'};
          try{
            const res=await fetch('/api/orbit',{method:'POST',headers:{'Content-Type':'application/json'},
              body:JSON.stringify({question}),signal:requestSignal(4500,current.signal)});
            const result=res.ok?await res.json():null;
            if(validOrbitReply(result))answer={text:result.text,action:result.action};
          }catch{ /* The site's local answers work offline too. */ }
          if(!current.signal.aborted)setReply(previous=>({...answer,id:previous.id+1}));
        }}/>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
