import { LayoutGroup, motion, MotionConfig } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, Check, ChevronDown, ClipboardList, Clock3, Pause, Play, RotateCcw, X } from 'lucide-react';
import { agents } from '@/data/agents';
import { OrbitLogo } from '../ui/wordmark';
import { OwnerPhone } from './owner-phone';
import { DockContent, DockPicker } from './main-dock';
import { advance, draft, examples, nextAction, nextStep, pending, slots, start, status, type Case, type Step } from './cookie-demo';
import '../../shared/laptop.js';
import './cookie-workflow.css';

type Interaction={s:Case; act:(step:Step)=>void};
const unknown='Can you offer me a special discount?';

const ribbonLines=Array.from({length:39},(_,i)=>
  `<path d="M-20 ${760-i*7} C 470 ${75+i*20}, 760 ${1250-i*14}, 1530 ${160+i*7}" stroke-width="${.6+i*.036}"/>`
).join('');
const ribbonImage='data:image/svg+xml,'+encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 900" preserveAspectRatio="none" fill="none" stroke="white">${ribbonLines}</svg>`
);

function conversation(s:Case){
  const item=examples[s.id];
  switch(s.agent){
    case 0:return [item.enquiry,item.reply,s.detail];
    case 1:
      if(!s.detail)return [item.enquiry,'Waiting for Nila to confirm the '+item.missing.toLowerCase()+'.'];
      if(!s.slot)return ['When can I come in?', 'Tomorrow is open at '+slots.slice(0,2).join(', ')+' or '+slots[2]+'. What works for you?'];
      return [s.slot+' would be great!',s.reminded?'A reminder for your '+item.meeting+' at '+s.slot+'. See you soon!':s.confirmation||'Your time is on hold while the owner checks it.'];
    case 2:return [s.slot?s.slot+' would be great!':item.enquiry,s.follow||'No follow-up sent yet. The draft is with the owner.'];
    case 3:
      if(s.ticket)return [s.ticket==='complaint'?item.issue:unknown,s.resolved||'Your message is with the owner for a personal reply.'];
      return [item.faq,s.faq?item.answer:'Checking the approved FAQ…'];
    default:return [];
  }
}

function Monitor({s,open}:{s:Case;open:()=>void}){
  const item=examples[s.id], agent=agents[s.agent];
  const [request,reply,detail]=conversation(s);
  const owner=s.agent===3&&s.resolved||s.agent===1&&s.manual||s.agent===2&&s.followByOwner;
  const booked=Boolean(s.confirmation&&!s.manual);
  return <div className="machine">
    <cy-laptop yaw="-9" pitch="9" opening="101" label={'Sample '+agent.name+' workflow'}>
      <div className="demo-display">
        <div className="display-mast"><OrbitLogo/> CYRUNE <span>{s.agent===4?'Owner report':'Customer view'}</span></div>
        {s.agent===4?<div className="display-report">
          <h4>{s.report==='daily'?'8 pm summary':'This month'}</h4>
          <div>{[['Leads',1],['Qualified',Number(!!s.detail)],['Booked',Number(booked)],['Follow-ups',Number(!!s.follow)]].map(([key,value])=><p key={key}><strong>{value}</strong>{key}</p>)}</div>
          <p>{pending(s).length?'Needs attention · '+pending(s).length:'No open alerts'} &nbsp; / &nbsp; First reply · 42s</p>
        </div>:<div className="display-chat" key={s.agent+':'+s.log.length}>
          <small>{item.name} · {s.agent===3?'Support':'Website'}</small>
          <p>{request}</p>
          <small>{owner?'Business owner':agent.name+' · '+agent.role}</small>
          <p className="bubble">{reply}</p>
          {detail&&<p>{detail}</p>}
        </div>}
      </div>
    </cy-laptop>
    <OwnerPhone s={s} open={open}/>
  </div>;
}

function OwnerView({s,open,onOpenChange}:{s:Case;open:boolean;onOpenChange:(value:boolean)=>void}){
  const item=examples[s.id];
  const needs=pending(s);
  const booked=s.confirmation&&!s.manual;
  const returnFocus=useRef<HTMLElement|null>(null);
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Trigger className="view-log"><ClipboardList size={17}/>Owner view <span>{s.log.length}</span></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="case-shade"/>
      <Dialog.Content className="case-file" data-lenis-prevent=""
        onOpenAutoFocus={()=>{returnFocus.current=document.activeElement as HTMLElement}}
        onCloseAutoFocus={event=>{
          if(returnFocus.current?.classList.contains('owner-phone')){
            event.preventDefault();
            returnFocus.current.focus({preventScroll:true});
          }
        }}>
        <header><Dialog.Title>Owner view</Dialog.Title><Dialog.Close aria-label="Close owner view"><X/></Dialog.Close></header>
        <Dialog.Description>Read-only sample · {item.business} · Website enquiry</Dialog.Description>
        <div className="case-customer"><strong>{item.name}</strong><span>{status(s)}</span></div>
        <dl>
          <dt>Interest</dt><dd>{item.interest}</dd>
          <dt>{item.missing}</dt><dd>{s.detail||'Waiting for reply'}</dd>
          <dt>Appointment</dt><dd>{booked?'Tomorrow, '+s.slot+' IST':s.manual?'Owner handling':s.slot?'Awaiting confirmation':'Not booked'}</dd>
          <dt>Next action</dt><dd>{nextAction(s)}</dd>
          <dt>Follow-ups</dt><dd>{Number(!!s.follow)} sent</dd>
          <dt>Tickets</dt><dd>{Number(s.faq)+Number(!!s.ticket)} total · {Number(!!s.ticket&&!s.resolved)} open</dd>
        </dl>
        <details className="case-conversation">
          <summary>Customer conversation</summary>
          <p><b>{item.name}</b> {item.enquiry}</p>
          <p><b>Nila</b> {item.reply}</p>
          {s.detail&&<p><b>{item.name}</b> {s.detail}</p>}
          {s.slot&&<p><b>{item.name}</b> {s.slot} would be great!</p>}
          {s.confirmation&&<p><b>{s.manual?'Owner':'Ori'}</b> {s.confirmation}</p>}
          {s.reminded&&<p><b>Ori</b> A reminder for your {item.meeting} at {s.slot}.</p>}
          {s.follow&&<p><b>{s.followByOwner?'Owner':'Milo'}</b> {s.follow}</p>}
          {s.faq&&<><p><b>{item.name}</b> {item.faq}</p><p><b>Luma</b> {item.answer}</p></>}
          {s.ticket&&<p><b>{item.name}</b> {s.ticket==='complaint'?item.issue:unknown}</p>}
          {s.resolved&&<p><b>Owner</b> {s.resolved}</p>}
        </details>
        <h4>Needs you</h4>
        {needs.length?needs.map(msg=><p className="case-alert" key={msg}>{msg}</p>):<p>No open alerts.</p>}
        <h4>Activity · newest first</h4>
        <ol>{s.log.map(({by,text},i)=><li key={s.log.length-i}><b>{by}</b><span>{text}</span></li>)}</ol>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

function Approval({s,act}:Interaction){
  const [mode,setMode]=useState<'review'|'edit'|'take'>('review');
  const [text,write]=useState('');
  const original=draft(s);
  return <div className="review-draft">
    <small>{s.agent===3?'Owner reply':'Telegram · Owner approval'}</small>
    {mode==='review'?<>
      <p>{original}</p>
      <div className="choices">
        <button className="primary" onClick={()=>act({type:'send',value:original,manual:false})}><Check size={16}/>{s.agent===3?'Send reply':'Approve'}</button>
        <button onClick={()=>{write(original);setMode('edit')}}>Edit</button>
        <button onClick={()=>{write('');setMode('take')}}>Take over</button>
      </div>
    </>:<form onSubmit={e=>{e.preventDefault();if(text.trim())act({type:'send',value:text,manual:mode==='take'})}}>
      <small>Send or cancel your edit to resume playback.</small>
      {mode==='take'&&s.agent===1&&<p>You’re replying directly. Ori won’t create a calendar event.</p>}
      <textarea autoFocus rows={3} aria-label="Your reply" maxLength={105} value={text} onChange={e=>write(e.target.value)} placeholder="Write a sample reply"/>
      <div className="choices">
        <button disabled={!text.trim()} className="primary">{mode==='edit'&&s.agent===1?'Confirm & send':'Send sample'}</button>
        <button type="button" onClick={()=>setMode('review')}>Cancel</button>
      </div>
    </form>}
  </div>;
}

function Panel({s,act}:Interaction){
  const item=examples[s.id],a=agents[s.agent];
  const go=(index:number)=>act({type:'tab',index});
  const next=(index:number,label:string)=><button className="primary" onClick={()=>go(index)}>{label}<ArrowRight size={17}/></button>;
  function body(){
    switch(s.agent){
      case 0:return s.detail?<>
        <h3>Ready for Ori.</h3>
        <p>Nila saved {item.name}’s answer, marked the lead as qualified and passed the request to Ori.</p>
        <p className="proof"><Check size={17}/>{item.missing} · {s.detail}</p>
        <div className="choices">{next(1,'See available times')}</div>
      </>:<>
        <h3>Nila replies first.</h3>
        <p>Nila saves the enquiry, spots what’s missing and alerts you on Telegram. Here, {item.name} gets a reply in 42 seconds.</p>
        <div className="review-draft">
          <small>Reply as {item.name}</small>
          <p>{item.reply}</p>
          <div className="choices">{item.choices.map(value=><button key={value} onClick={()=>act({type:'qualify',value})}>{value}<ArrowRight size={15}/></button>)}</div>
        </div>
      </>;
      case 1:
        if(!s.detail)return <><h3>Ori checks the lead.</h3><p>Ori offers free times to qualified leads. Nila still needs {item.name}’s {item.missing.toLowerCase()}.</p><div className="choices">{next(0,'Answer Nila')}</div></>;
        if(s.confirmation)return <>
          <h3>{s.manual?'You took over.':s.reminded?'Reminder sent.':'Booking confirmed.'}</h3>
          <p>{s.manual?'Your reply went straight to '+item.name+'. Ori left the calendar unchanged.':'Ori added the '+item.meeting+' to the sample calendar for tomorrow at '+s.slot+' IST.'}</p>
          <div className="choices">{!s.manual&&!s.reminded?<button className="primary" onClick={()=>act({type:'remind'})}>Preview reminder <Clock3 size={17}/></button>:next(2,'Meet Milo')}</div>
        </>;
        return <>
          <h3>{s.slot?'Confirm the time.':'Ori finds a time.'}</h3>
          <p>{s.slot?item.name+' picked '+s.slot+'. Your approval creates a Google Calendar event and sends the reply.':'Ori checks Google Calendar for openings. Pick a time as '+item.name+' to send it to the owner for confirmation.'}</p>
          <small>Tomorrow · Sample times in IST</small>
          <div className="choices">{slots.map(value=><button key={value} aria-pressed={s.slot===value} onClick={()=>act({type:'slot',value})}>{value}</button>)}</div>
          {s.slot?<Approval key={s.slot} s={s} act={act}/>:<button className="text-choice" onClick={()=>go(2)}>What if {item.name} goes quiet?</button>}
        </>;
      case 2:return s.follow?<>
        <h3>Follow-up sent.</h3>
        <p>{item.name} received the message. Milo logged the next check for tomorrow at 10 am IST.</p>
        <div className="choices">{!s.confirmation&&next(1,'Customer replies')}{next(3,'See customer care')}</div>
      </>:<>
        <h3>Milo checks in.</h3>
        <p>{s.confirmation&&!s.manual?'Milo schedules a check-in to see whether '+item.name+' needs anything else before the '+item.meeting+'.':'A day passes without a reply. Milo schedules the next contact and prepares a message for your approval.'}</p>
        {s.voice?<p className="proof">Sample voice note · “{item.voice}”</p>:<button className="text-choice" onClick={()=>act({type:'voice'})}>Use a sample voice note</button>}
        <Approval key={String(s.voice)} s={s} act={act}/>
      </>;
      case 3:
        if(s.ticket)return <>
          <h3>{s.resolved?'Owner replied.':s.ticket==='unknown'?'Over to you.':'Complaint escalated.'}</h3>
          <p>{s.resolved?'Luma logged your reply and closed the ticket.':s.ticket==='unknown'?'Luma won’t promise a discount. The question goes to the owner.':'Luma opens an urgent support ticket and alerts you on Telegram.'}</p>
          {s.resolved?<div className="choices">{next(4,'See Tavi’s report')}</div>:<><Approval s={s} act={act}/><button className="text-choice" onClick={()=>go(4)}>See this alert in Tavi’s report</button></>}
        </>;
        return <>
          <h3>{s.faq?'Answer verified.':'Luma handles support.'}</h3>
          <p>{s.faq?item.answer:'Luma answers routine questions from an approved FAQ. Complaints and questions outside the FAQ go to you.'}</p>
          {s.faq&&<p className="proof"><Check size={16}/> Sample source · {item.source}</p>}
          <div className="choices">
            {!s.faq&&<button className="primary" onClick={()=>act({type:'faq'})}>Answer from FAQ</button>}
            <button onClick={()=>act({type:'complaint'})}>Try a complaint</button>
            <button onClick={()=>act({type:'unknown'})}>Ask for a discount</button>
          </div>
          {s.faq&&<button className="text-choice" onClick={()=>go(4)}>Continue to Tavi</button>}
        </>;
      default:return <>
        <h3>Tavi reports back.</h3>
        <p>Hourly checks catch stalled leads. Your 8 pm summary and monthly report use the activity in this demo.</p>
        <div className="choices">
          <button aria-pressed={s.report==='daily'} onClick={()=>act({type:'daily'})}>8 pm summary</button>
          <button aria-pressed={s.report==='monthly'} onClick={()=>act({type:'monthly'})}>This month</button>
        </div>
        <div className="review-draft">
          <small>{s.report==='daily'?'Needs you':'Month to date'}</small>
          {s.report==='monthly'&&<p>1 enquiry · 42s first reply · {Number(!!s.confirmation&&!s.manual)} booked · {Number(!!s.follow)} follow-ups</p>}
          {pending(s).length?pending(s).map(msg=><p key={msg}>{msg}</p>):<p>No open alerts.</p>}
          <div className="choices">
            {!s.checked&&<button onClick={()=>act({type:'check'})}>Run hourly check</button>}
            <button onClick={()=>act({type:'alert'})}>{s.alert?'Restore sync':'Simulate sync failure'}</button>
          </div>
        </div>
        {s.ticket&&!s.resolved&&<button className="text-choice" onClick={()=>go(3)}>Review support ticket</button>}
        {s.checked&&!s.follow&&!s.slot&&<button className="text-choice" onClick={()=>go(2)}>Review Milo’s follow-up</button>}
        {s.slot&&!s.confirmation&&<button className="text-choice" onClick={()=>go(1)}>Review appointment</button>}
      </>;
    }
  }
  return <>
    <div className="agent-signature"><img alt="" src={a.image}/><span>{a.name} · {a.role}</span>{s.agent>1&&<span className="preview-flag">Preview</span>}</div>
    {body()}
  </>;
}

// Adapted from Watermelon Platform Continuous Tabs. Each group owns its layout ID.
const spring={type:'spring', stiffness:380, damping:30, mass:.9} as const;
function ContinuousTabs({active,choose}:{active:number;choose:(i:number)=>void}){
  return <MotionConfig reducedMotion="user"><LayoutGroup id="sample">
    <div className="sample-tabs" role="group" aria-label="Choose a Cookie example">
      {agents.map((item,i)=><button key={item.name} aria-pressed={active===i} onClick={()=>choose(i)}>
        {active===i&&<motion.span aria-hidden="true" layoutId="active-pill" transition={spring} className="tab-surface"/>}
        <span>{item.name}</span>
      </button>)}
    </div>
  </LayoutGroup></MotionConfig>
}

export function Walkthrough({initialBusiness='Real estate'}:{initialBusiness?:typeof examples[number]['business']}={}){
  const [runs,setRuns]=useState(()=>examples.map((_,i)=>start(i)));
  const [showOwner,setShowOwner]=useState(false);
  function ownerDialog(open:boolean){
    if(open)play(false);
    setShowOwner(open);
  }
  const [index,setIndex]=useState(()=>Math.max(0,examples.findIndex(example=>example.business===initialBusiness)));
  const [playing,play]=useState(false);
  const s=runs[index];
  const example=examples[index];
  function update(next:Case){
    setRuns(old=>old.map((v,i)=>i===index?next:v));
  }
  function act(step:Step){
    play(false);
    update(advance(s,step));
  }
  useEffect(()=>{
    if(!playing)return;
    const step=nextStep(s);
    if(!step){play(false);return}
    const timer=setTimeout(()=>{
      if(!document.hidden)setRuns(old=>old.map((v,i)=>i===index?advance(v,step):v));
      else play(false);
    },3200);
    return ()=>clearTimeout(timer);
  },[index,s,playing]);
  useEffect(()=>{
    if(!playing)return;
    const observer=new IntersectionObserver(([e])=>{if(!e.isIntersecting)play(false)});
    observer.observe(document.getElementById('how-it-works')!);
    const pause=()=>{if(document.hidden)play(false)};
    document.addEventListener('visibilitychange',pause);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',pause)};
  },[playing]);
  function reset(){play(false);update(start(index))}
  const done=!nextStep(s);
  function togglePlay(){
    if(document.querySelector('#how-it-works textarea')){document.querySelector<HTMLTextAreaElement>('#how-it-works textarea')?.focus();return}
    if(done)reset();
    if(!playing&&matchMedia('(max-width:960px)').matches){
      // Do not race the ScrollTrigger layout refresh with a second smooth scroll.
      const controls=document.querySelector<HTMLElement>('#how-it-works .demo-tools')!;
      const dockOffset=parseFloat(getComputedStyle(controls).scrollMarginTop)||74;
      if(Math.abs(controls.getBoundingClientRect().top-dockOffset)>10){
        controls.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    play(!playing);
  }
  return <section id="how-it-works" className="leaf" aria-label="How the Cookies work"><div className="surface night cookie-demo">
    <DockContent id="how-it-works" title="How it works">
      <DockPicker label="demo Cookie" options={agents.map(a=>a.name)} index={s.agent} onSelect={index=>act({type:'tab',index})}/>
      <span className="dock-note dock-wide">{agents[s.agent].role}</span>
      <button className="dock-shortcut" onClick={togglePlay} aria-label={playing?'Pause walkthrough':done?'Replay walkthrough':'Play walkthrough'}>
        {playing?<Pause/>:done?<RotateCcw/>:<Play/>}<span className="dock-wide">{playing?'Pause':done?'Replay':'Play'}</span>
      </button>
    </DockContent>
    <img className="ribbons" src={ribbonImage} alt="" aria-hidden="true" decoding="async"/>
    <div className="night-title">
      <h2>One enquiry.<br/><em>Five Cookies.</em></h2>
      <div className="demo-intro">
        <p>Follow {example.name}’s sample enquiry from the first reply to the owner’s report. Play the demo or try each step yourself.</p>
        <div className="demo-tools">
          <label><select aria-label="Sample business" value={index} onChange={e=>{play(false);setIndex(Number(e.target.value))}}>{examples.map((x,i)=><option value={i} key={x.business}>{x.business}</option>)}</select><ChevronDown size={16}/></label>
          <button className="watch" aria-pressed={playing} onClick={togglePlay}>{playing?<Pause size={16}/>:<Play size={16}/>}{playing?'Pause':done?'Replay':'Play demo'}</button>
          <button aria-label="Reset example" title="Reset example" onClick={reset}><RotateCcw size={17}/></button>
        </div>
      </div>
    </div>
    <ContinuousTabs active={s.agent} choose={index=>act({type:'tab',index})}/>
    <div className="workbench">
      <Monitor s={s} open={()=>ownerDialog(true)}/>
      <div className="approval">
        <div className="demo-step" onFocus={()=>play(false)} onPointerDown={()=>play(false)} key={index+'-'+s.agent+'-'+s.log.length} aria-live={playing?'off':'polite'}>
          <Panel s={s} act={act}/>
        </div>
        <div className="record-line">
          <OwnerView s={s} open={showOwner} onOpenChange={ownerDialog}/>
          <span>Sample only. Nothing is sent.</span>
        </div>
      </div>
    </div>
  </div></section>;
}
