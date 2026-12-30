import { LayoutGroup, motion, MotionConfig } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, BatteryFull, CalendarDays, Check, ChevronDown, ClipboardList, Clock3, FileText, Pause, Play, RotateCcw, Send, Signal, Wifi, X } from 'lucide-react';
import { agents } from '@/data/agents';
import { OrbitLogo } from '../ui/wordmark';
import { advance, draft, examples, nextAction, nextStep, ownerUpdate, pending, slots, start, status, type Case, type Step } from './cookie-demo';
import './cookie-workflow.css';
import './desk.css';

type Interaction={s:Case; act:(step:Step)=>void};
const unknown='Can you offer me a special discount?';

type Line={by:'customer'|'cookie'|'owner'|'pause';agent:number;text:string};
// The whole conversation so far, in story order. The Cookie on screen adds a note while it waits.
function thread(s:Case):Line[]{
  const item=examples[s.id],lines:Line[]=[];
  const say=(by:Line['by'],agent:number,text:string)=>lines.push({by,agent,text});
  say('customer',0,item.enquiry);say('cookie',0,item.reply);
  if(s.detail){
    say('customer',0,s.detail);
    if(s.agent>0||s.slot)say('cookie',1,'Tomorrow is open at '+slots.slice(0,2).join(', ')+' or '+slots[2]+'. What works for you?');
  }else if(s.agent===1)say('pause',1,'Waiting for Nila to confirm the '+item.missing.toLowerCase());
  if(s.slot)say('customer',1,s.slot+' would be great!');
  if(s.confirmation)say(s.manual?'owner':'cookie',1,s.confirmation);
  else if(s.slot)say('pause',1,'On hold until you confirm');
  if(s.reminded)say('cookie',1,'A reminder for your '+item.meeting+' at '+s.slot+'. See you soon!');
  if(s.follow||s.agent===2){
    say('pause',2,'One day later');
    if(s.follow)say(s.followByOwner?'owner':'cookie',2,s.follow);
    else say('pause',2,'Milo’s draft is with you');
  }
  if(s.faq||s.agent===3&&!s.ticket)say('customer',3,item.faq);
  if(s.faq)say('cookie',3,item.answer);
  else if(s.agent===3&&!s.ticket)say('pause',3,'Checking the approved FAQ');
  if(s.ticket)say('customer',3,s.ticket==='complaint'?item.issue:unknown);
  if(s.resolved)say('owner',3,s.resolved);
  else if(s.ticket)say('pause',3,'With you for a personal reply');
  return lines;
}
const finished=(s:Case)=>[!!s.detail,!!s.confirmation,!!s.follow,!!s.resolved||s.faq&&!s.ticket,s.checked];

// What the customer can tap next. The owner's decisions stay in the console.
function replies(s:Case):{label:string;step:Step;pressed?:boolean}[]{
  if(s.agent===0&&!s.detail)return examples[s.id].choices.map(value=>({label:value,step:{type:'qualify',value}}));
  if(s.agent===1&&s.detail&&!s.confirmation)return slots.map(value=>({label:value,step:{type:'slot',value},pressed:s.slot===value}));
  if(s.agent===3&&!s.ticket)return [{label:'Try a complaint',step:{type:'complaint'}},{label:'Ask for a discount',step:{type:'unknown'}}];
  return [];
}

// Tavi writes to the owner, so the phone turns into yours for the evening.
function ownerMessages(s:Case):Line[]{
  const needs=pending(s),say=(text:string):Line=>({by:'cookie',agent:4,text});
  return [
    {by:'pause',agent:4,text:s.report==='daily'?'Today, 8:00 pm':'End of the month'},
    say((s.report==='daily'?'Your 8 pm summary. ':'Your month so far. ')+'1 new lead, first reply in 42 seconds, '+(s.confirmation&&!s.manual?'1 appointment':'no appointments')+', '+(s.follow?'1 follow-up':'no follow-ups')+'.'),
    ...(needs.length?needs.map(say):[say(s.checked?'Hourly check done. Nothing is stuck.':'Nothing needs you right now.')]),
  ];
}

function Phone({s,act}:Interaction){
  const box=useRef<HTMLDivElement>(null);
  const item=examples[s.id],agent=agents[s.agent],own=s.agent===4;
  const lines=own?ownerMessages(s):thread(s),options=replies(s);
  const latest=lines.findLastIndex(line=>line.agent===s.agent&&line.by!=='customer'&&line.by!=='pause');
  const last=lines.findLastIndex(line=>line.agent===s.agent);
  // Keep the newest message from this Cookie in view, without moving the page.
  useEffect(()=>{
    const host=box.current!,target=host.children[last] as HTMLElement|undefined;
    if(target)host.scrollTo({top:target.offsetTop+target.offsetHeight-host.offsetTop-host.clientHeight+14,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  },[last,lines.length,s.agent]);
  return <div className="handset">
    <span className="handset-keys" aria-hidden="true"/>
    <div className="handset-screen">
      <div className="handset-status" aria-hidden="true"><span>{own?'8:00':'9:41'}</span><i/><span><Signal size={15}/><Wifi size={15}/><BatteryFull size={18}/></span></div>
      <div className="handset-head" key={agent.name}>
        <span><img src={agent.image} width={160} height={160} alt=""/></span>
        <b>{agent.name}</b><small>{own?'Your phone, Telegram':item.name+'’s phone, '+item.business.toLowerCase()}</small>
      </div>
      <div className="handset-chat" ref={box} role="log" aria-label={own?'Messages from Tavi':'Conversation with '+item.name} aria-live="off" tabIndex={0}>
        {lines.map(({by,agent:from,text},i)=>by==='pause'?<p className="handset-note" key={from+text}>{text}</p>:
          <div key={from+by+text} data-by={by} data-agent={agents[from].name.toLowerCase()}>
            {by!=='customer'&&lines[i-1]?.agent!==from&&<small>{by==='owner'?'Business owner':agents[from].name}</small>}
            <p className={i===latest?'bubble':undefined}>{text}</p>
          </div>)}
      </div>
      <div className="handset-replies">
        {options.length?<><small>{'Reply as '+item.name}</small><div>{options.map(({label,step,pressed})=><button key={label} type="button" aria-pressed={pressed} onClick={()=>act(step)}>{label}</button>)}</div></>
          :<p aria-hidden="true">{own?'Ask /today or /stuck':'Message'}<Send size={17}/></p>}
      </div>
    </div>
  </div>;
}

// The record on the owner's side. Each field waits, then fills in with a tick.
function Fields({s}:{s:Case}){
  const item=examples[s.id],booked=!!s.confirmation&&!s.manual;
  const fields:[string,string,boolean,string][]=[
    ['Looking for',item.interest,true,''],
    [item.missing,s.detail,!!s.detail,s.agent===0?'Nila is asking':'Not known yet'],
    [item.meeting[0].toUpperCase()+item.meeting.slice(1),booked?'Tomorrow, '+s.slot:s.manual?'You are arranging it':'',booked||s.manual,s.slot?s.slot+', needs you':s.agent===1&&s.detail?'Ori is offering times':'Not booked yet'],
    ['Next step',nextAction(s).replace(' · ',': '),(s.reminded||!!s.follow||!!s.resolved)&&(!s.ticket||!!s.resolved),nextAction(s).replace(' · ',': ')],
  ];
  return <dl className="console-fields">{fields.map(([label,value,known,waiting])=><div key={label} data-known={known}><dt>{label}</dt>
    <dd key={known?value:waiting}>{known?<>{value}<Check size={13} strokeWidth={3} aria-hidden="true"/></>:<><i aria-hidden="true"/>{waiting}</>}</dd></div>)}</dl>;
}

function Tools({s,open}:{s:Case;open:()=>void}){
  const booked=!!s.confirmation&&!s.manual,update=ownerUpdate(s);
  const where=s.agent===4?(s.report==='daily'?'Today':'This month'):examples[s.id].name;
  return <div className="console-tools">
    <button type="button" className="desk-telegram" data-live="true" onClick={open} aria-haspopup="dialog" aria-label={'Telegram, '+update+', '+where} aria-description="Open the owner view"><span><Send size={19} aria-hidden="true"/></span><p><b>Telegram</b>{update}</p></button>
    <div data-live={booked}><span><CalendarDays size={19} aria-hidden="true"/></span><p><b>Google Calendar</b>{booked?(s.reminded?'Event and reminders set':'Event created'):s.manual?'Left unchanged':'After you approve'}</p></div>
    <div data-live={s.agent===4}><span><FileText size={19} aria-hidden="true"/></span><p><b>Evening report</b>{s.agent===4?'Sent to you':'At 8 pm'}</p></div>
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
          if(returnFocus.current?.classList.contains('desk-telegram')){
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
        <h3>Needs you</h3>
        {needs.length?needs.map(msg=><p className="case-alert" key={msg}>{msg}</p>):<p>No open alerts.</p>}
        <h3>Activity · newest first</h3>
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
        <p className="your-turn">Your turn. Answer Nila on {item.name}’s phone.</p>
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
          <p>{s.slot?item.name+' picked '+s.slot+'. Your approval creates a Google Calendar event and sends the reply.':'Ori checks Google Calendar for openings. The time '+item.name+' picks comes to you for confirmation.'}</p>
          {s.slot?<Approval key={s.slot} s={s} act={act}/>:<><p className="your-turn">Your turn. Pick a time on {item.name}’s phone.</p><button className="text-choice" onClick={()=>go(2)}>What if {item.name} goes quiet?</button></>}
        </>;
      case 2:return s.follow?<>
        <h3>Follow-up sent.</h3>
        <p>{item.name} received the message. If there is no reply, Milo tries again after 3 days and once more after 7.</p>
        <div className="choices">{!s.confirmation&&next(1,'Customer replies')}{next(3,'See customer care')}</div>
      </>:<>
        <h3>Milo checks in.</h3>
        <p>{s.confirmation&&!s.manual?'Milo schedules a check-in to see whether '+item.name+' needs anything else before the '+item.meeting+'.':'A day passes without a reply. Milo prepares the first of up to three follow-ups for your approval.'}</p>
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
            {s.faq&&next(4,'Continue to Tavi')}
          </div>
          <p className="your-turn">Or send something harder from {item.name}’s phone.</p>
        </>;
      default:return <>
        <h3>Tavi reports back.</h3>
        <p>Hourly checks find stuck leads, late approvals and missed hand-offs. Your 8 pm summary and monthly report use the activity in this demo.</p>
        <div className="choices">
          <button aria-pressed={s.report==='daily'} onClick={()=>act({type:'daily'})}>8 pm summary</button>
          <button aria-pressed={s.report==='monthly'} onClick={()=>act({type:'monthly'})}>This month</button>
        </div>
        <div className="review-draft">
          <small>{s.report==='daily'?'Needs you':'Month to date'}</small>
          {s.report==='monthly'&&<p>1 enquiry · 42s first reply · {Number(!!s.confirmation&&!s.manual)} booked · {s.follow?'1 follow-up':'0 follow-ups'}</p>}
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
    <div className="agent-signature"><img alt="" src={a.image}/><span>{a.name}, {a.role.toLowerCase()}</span></div>
    {body()}
  </>;
}

// Adapted from Watermelon Platform Continuous Tabs. Each group owns its layout ID.
const spring={type:'spring', stiffness:380, damping:34, mass:.9} as const;
function ContinuousTabs({active,choose,done}:{active:number;choose:(i:number)=>void;done:boolean[]}){
  return <MotionConfig reducedMotion="user"><LayoutGroup id="sample">
    <div className="sample-tabs" role="group" aria-label="Choose a Cookie example">
      {agents.map((item,i)=><button key={item.name} data-agent={item.name.toLowerCase()} aria-pressed={active===i} onClick={()=>choose(i)}>
        {active===i&&<motion.span aria-hidden="true" layoutId="active-pill" transition={spring} className="tab-surface"/>}
        <img src={item.image} width={96} height={96} loading="lazy" decoding="async" alt=""/><span>{item.name}</span>
        {done[i]&&<i><Check size={13} strokeWidth={3} aria-hidden="true"/><span className="sr-only">done</span></i>}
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
    observer.observe(document.getElementById('try-it')!);
    const pause=()=>{if(document.hidden)play(false)};
    document.addEventListener('visibilitychange',pause);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',pause)};
  },[playing]);
  function reset(){play(false);update(start(index))}
  const done=!nextStep(s);
  function togglePlay(){
    if(document.querySelector('#try-it textarea')){document.querySelector<HTMLTextAreaElement>('#try-it textarea')?.focus();return}
    if(done)reset();
    if(!playing&&matchMedia('(max-width:960px)').matches){
      // Do not race the ScrollTrigger layout refresh with a second smooth scroll.
      const controls=document.querySelector<HTMLElement>('#try-it .demo-tools')!;
      const dockOffset=parseFloat(getComputedStyle(controls).scrollMarginTop)||74;
      if(Math.abs(controls.getBoundingClientRect().top-dockOffset)>10){
        controls.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    play(!playing);
  }
  return <section id="try-it" className="leaf" aria-label="Run the desk yourself"><div className="surface night cookie-demo chapter-pad">
    <div className="night-title">
      <h2>Run the desk yourself</h2>
      <div className="demo-intro">
        <p>Follow {example.name}’s sample enquiry from the first reply to the owner’s report. Answer on the customer’s phone, decide in your console, or press play and watch.</p>
        <div className="demo-tools">
          <label><select name="scenario" aria-label="Sample business" value={index} onChange={e=>{play(false);setIndex(Number(e.target.value))}}>{examples.map((x,i)=><option value={i} key={x.business}>{x.business}</option>)}</select><ChevronDown size={16}/></label>
          <button className="watch" aria-pressed={playing} onClick={togglePlay}>{playing?<Pause size={16}/>:<Play size={16}/>}{playing?'Pause':done?'Replay':'Play demo'}</button>
          <button aria-label="Reset example" title="Reset example" onClick={reset}><RotateCcw size={17}/></button>
        </div>
      </div>
    </div>
    <ContinuousTabs active={s.agent} choose={index=>act({type:'tab',index})} done={finished(s)}/>
    <div className="desk" data-agent={agents[s.agent].name.toLowerCase()}>
      <Phone s={s} act={act}/>
      <div className="console">
        <div className="console-bar"><span aria-hidden="true"><i/><i/><i/></span><OrbitLogo/><b>CYRUNE</b><em>/</em><span>{s.agent===4?'Reports':'Conversations'}</span><strong>{status(s)}</strong></div>
        <div className="console-main">
          <div className="console-who"><span aria-hidden="true">{example.name[0]}</span><p><b>{example.name}</b>Website enquiry, {example.business.toLowerCase()}</p>
            <div className="record-line">
              <span>Sample only. Nothing is sent.</span>
              <OwnerView s={s} open={showOwner} onOpenChange={ownerDialog}/>
            </div>
          </div>
          <Fields s={s}/>
          <div className="approval">
            <div className="demo-step" onFocus={()=>play(false)} onPointerDown={()=>play(false)} key={index+'-'+s.agent+'-'+s.log.length} aria-live={playing?'off':'polite'}>
              <Panel s={s} act={act}/>
            </div>
          </div>
          <Tools s={s} open={()=>ownerDialog(true)}/>
        </div>
      </div>
    </div>
  </div></section>;
}
