import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { agents } from '@/data/agents';
import { PageLink } from './page-link';

const enquiry="I’m looking for a two-bedroom flat. Could I visit this week?";
const scenes=[
  {duration:3000,caption:'A customer asks a question.',chat:[enquiry],owner:'Waiting for a qualified enquiry.'},
  {duration:4000,caption:'Nila replies and finds out what they need.',chat:['Nila · Which neighbourhood would you like to visit?','Asha · Jubilee Hills.'],owner:'Viewing enquiry · Jubilee Hills'},
  {duration:5000,caption:'Ori offers a time. You approve it.',chat:['Ori · Thursday 2 pm or Friday 11 am?','Asha · Thursday at 2 pm.'],owner:'Approve visit?'},
  {duration:4000,caption:'Milo follows up with quiet leads.',chat:['Milo · Still interested in arranging a visit?','Customer · Yes, Friday would work.'],owner:'Quiet lead replied'},
  {duration:4000,caption:'Luma answers questions and brings complaints to you.',chat:['Customer · Is there visitor parking?','Luma · Yes, visitor parking is available.','Customer · My confirmation hasn’t arrived.'],owner:'Complaint forwarded · Review needed'},
  {duration:4000,caption:'Tavi sends your daily report.',chat:['The team handled the day’s enquiries.'],owner:'Daily report · 2 enquiries · 1 visit · 1 follow-up · 1 issue'},
];

export function TeamStory({heading='h2',footerAction=true,sectionId='how-it-works'}:{heading?:'h1'|'h2';footerAction?:boolean;sectionId?:string}){
  const Heading=heading;
  const headingId=sectionId+'-heading';
  const section=useRef<HTMLElement>(null);
  const left=useRef(scenes[0].duration);
  const revision=useRef(0);
  const [step,setStep]=useState(0);
  const [run,setRun]=useState(0);
  const [approved,setApproved]=useState(false);
  const [visible,setVisible]=useState(false);
  const [inTab,setInTab]=useState(!document.hidden);
  const [paused,setPaused]=useState(false);
  const [reduce,setReduce]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const end=step===scenes.length;
  const active=end?-1:step-1;
  const scene=scenes[Math.min(step,scenes.length-1)];
  const playing=visible&&inTab&&!paused&&!reduce;

  function jump(target:number){
    revision.current+=1;
    left.current=scenes[target]?.duration??3000;
    setApproved(false);
    setStep(target);
    setRun(n=>n+1);
  }

  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.intersectionRatio>=.25),{threshold:.25});
    observer.observe(section.current!);
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    function onMotion(){setReduce(motion.matches);if(motion.matches)setStep(value=>Math.min(value,scenes.length-1));}
    function onVisibility(){setInTab(!document.hidden)}
    motion.addEventListener('change',onMotion);
    document.addEventListener('visibilitychange',onVisibility);
    return ()=>{
      observer.disconnect();
      motion.removeEventListener('change',onMotion);
      document.removeEventListener('visibilitychange',onVisibility);
    };
  },[]);

  useEffect(()=>{
    if(!playing)return;
    const generation=revision.current;
    const duration=left.current;
    const start=performance.now();
    let finished=false;
    const timer=window.setTimeout(()=>{
      finished=true;
      jump(end?0:step+1);
    },duration);
    const visitElapsed=scenes[2].duration-duration;
    const approval=step===2&&!approved?window.setTimeout(()=>setApproved(true),Math.max(0,2950-visitElapsed)):0;
    return ()=>{
      clearTimeout(timer);
      clearTimeout(approval);
      if(!finished&&generation===revision.current)left.current=Math.max(0,duration-(performance.now()-start));
    };
  },[end,playing,run,step]); // The approval cue shares the scene clock.

  return <section id={sectionId} className="brand-section brand-ink team-story" ref={section}
    data-playing={playing} data-step={step} aria-labelledby={headingId}>
    <div className="site-wrap">
      <Heading className="brand-title" id={headingId}>How CYRUNE <em>works.</em></Heading>
      <p className="brand-intro">Follow one enquiry from the first reply to the owner’s daily report.</p>
      <div className="story-stage">
        <div className="story-screen">
          <h3>Customer chat</h3>
          <div className="story-screen-copy" key={'chat-'+run}>
            {scene.chat.map((line,i)=><p className="story-bubble" key={line} data-reply={i===1}>{line}</p>)}
          </div>
        </div>
        <div className="story-team" data-active={active} aria-label={active<0?'The Cookie team':agents[active].name+' is handling this step'}>
          <span className="story-dot" aria-hidden="true" style={{left:((step===0?0:end?100:10+(step-1)*20))+'%'}}/>
          {agents.map((cookie,index)=><div className="story-cookie" key={cookie.name} data-current={index===active} data-ensemble={end||step===0}>
            <img src={cookie.image} alt="" width="1024" height="1024" loading="lazy"/>
            <span>{cookie.name}</span>
          </div>)}
        </div>
        <div className="story-screen story-owner">
          <h3>Owner’s phone</h3>
          <div className="story-screen-copy" key={'owner-'+run}>
            <p className="story-bubble">{step===2&&(approved||reduce)?'Visit approved · Thursday at 2 pm':scene.owner}
              {step===2&&!approved&&!reduce&&<span className="story-approve">Approve</span>}</p>
          </div>
        </div>
      </div>
      <p className="story-caption" aria-live={playing?'off':'polite'}>{end?'Five Cookies, working together.':scene.caption}</p>
      <div className="story-controls">
        {reduce?<div className="story-control-pair">
          <button type="button" aria-label="Previous scene" onClick={()=>jump(Math.max(0,step-1))} disabled={step===0}><ChevronLeft size={17}/></button>
          <button type="button" aria-label="Next scene" onClick={()=>jump(Math.min(scenes.length-1,step+1))} disabled={step===scenes.length-1}><ChevronRight size={17}/></button>
        </div>:<div className="story-control-pair">
          <button type="button" onClick={()=>setPaused(value=>!value)}>{paused?<Play size={16}/>:<Pause size={16}/>} {paused?'Play':'Pause'}</button>
          <button type="button" aria-label="Replay" onClick={()=>{jump(0);setPaused(false)}}><RotateCcw size={16}/></button>
        </div>}
        <div className="story-tabs" role="group" aria-label="Jump to a Cookie scene">
          {agents.map((cookie,i)=><button type="button" key={cookie.name} aria-pressed={i===active} onClick={()=>jump(i+1)}>{cookie.name}</button>)}
        </div>
        <span className="story-sample">Sample only</span>
      </div>
      {footerAction&&!reduce&&<div className="story-action" data-visible={end}><PageLink className="brand-button" href="#book-demo">Book a demo <ArrowUpRight size={17} aria-hidden="true"/></PageLink></div>}
    </div>
  </section>;
}
