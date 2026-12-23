import { useState, useEffect, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronRight, LogOut, RefreshCw, Search } from 'lucide-react';
import { contactEmail, indiaDate, hours } from '@/data/enquiries';
import { OrbitLogo } from '../ui/wordmark';
import { requestSignal } from '@/lib/request-signal';
import './office.css';

type RequestInfo={id:string;kind:string;status:string;slot:string|null;created:number;version:number;note:string;mail:string;
  details:{name:string;business:string;industry:string;email:string;phone:string;message:string;team:string;
    consentAt?:number;consentPolicy?:string;withdrawnAt?:number}};
type RecordInfo=RequestInfo & {jobs:{id:number;channel:string;event:string;state:string;error:string|null;retryable:boolean}[];
  activity:{at:number;actor:string;event:string}[]};
type Inbox={items:RequestInfo[];more:boolean;mailConfigured:boolean;workflow:boolean;failed:number;stats:Record<string,number>};
type Day={hours:string[];blocked:string[];available:string[];booked:{id:string;slot:string;status:string;business:string}[]};
type Report={month:string;daily:{day:string;kind:string;count:number}[];decisions:{status:string;count:number}[];
  due:{id:string;business:string;created:number;kind:string}[]};
const filters={all:'All requests',pending:'Pending',demos:'Demos',confirmed:'Upcoming demos',support:'Enquiries',
  followup:'Over 24 hours',mail:'Unsent request emails',failed:'Failed notifications',withdrawn:'Permission withdrawn',closed:'Closed'};
const fmt=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'});
const when=(n:number)=>fmt.format(n);
const slotTime=(s:string)=>when(Date.parse(s+':00+05:30'))+' IST';
const endpoint='/api/owner';
const officeTitle=location.pathname==='/owner'?'Owner inbox':location.pathname==='/privacy'?'Privacy policy':'Terms of service';
document.title=officeTitle+' — CYRUNE';

function Brand(){
  return <a className="office-brand" href="/#home"><OrbitLogo/> CYRUNE</a>
}

function Information(){
  return <main className="office">
    <header><Brand/><a href="/#contact">Contact us <ArrowRight size={17}/></a></header>
    <article className="office-text">
      <h1>{officeTitle}</h1>
      {location.pathname==='/privacy'?<>
        <h2>When you contact us</h2>
        <p>When you request a demo or callback, or send an enquiry, we collect your name, business, industry, contact details, Cookie selection, message, consent and any preferred time. We use these details to handle your request and follow up with you.</p>
        <h2>Where your details go</h2>
        <p>Requests are stored in CYRUNE’s private inbox. Website notifications go to <a href={'mailto:'+contactEmail}>{contactEmail}</a>. Our hosting, email and automation providers process information as needed to run these services. If you choose to open a draft, your own email app handles that message.</p>
        <h2>Orbit and the walkthrough</h2>
        <p>Orbit processes your questions to return information about CYRUNE. The walkthrough uses fictional examples. Neither creates a client record. Please keep passwords and sensitive information out of these tools.</p>
        <h2>Access and choices</h2>
        <p>We use a session cookie for signed-in owners and temporarily limit requests to prevent abuse. Email us to correct your details, withdraw your contact request or ask for deletion. Include your reference number if you have it.</p>
      </>:<>
        <h2>Using the site</h2>
        <p>Use the site to explore CYRUNE’s Cookies, ask questions or request a conversation. Please use accurate contact details and submit information you have permission to share.</p>
        <h2>Demo requests</h2>
        <p>Times are in India Standard Time. A request holds a preferred time pending review. Please wait for our team to confirm before making plans. To change or cancel a request, contact us with your reference number.</p>
        <h2>Product examples</h2>
        <p>Example conversations, calendar entries and reports illustrate possible workflows. They do not contact real customers. Your services, integrations and pricing depend on your agreed setup.</p>
        <h2>Contact</h2>
        <p>For questions about the website or your request, write to <a href={'mailto:'+contactEmail}>{contactEmail}</a>.</p>
      </>}
      <a href="/#home"><ArrowLeft size={17}/> Back to CYRUNE</a>
    </article>
  </main>
}

function Owner(){
  const [signed,setSigned]=useState<boolean|null>(null);
  const [inbox,setInbox]=useState<Inbox|null>(null);
  const [tab,setTab]=useState('Inbox');
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('all');
  const [page,setPage]=useState(0);
  const [day,setDay]=useState(indiaDate);
  const [calendar,setCalendar]=useState<Day|null>(null);
  const [report,setReport]=useState<Report|null>(null);
  const [record,setRecord]=useState<RecordInfo|null>(null);
  const [revision,update]=useState(0);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  function clear(){
    setSigned(false);setInbox(null);setRecord(null);setReport(null);setCalendar(null);
    setQuery('');setPage(0);setTab('Inbox');setFilter('all');
  }
  async function call(path:string,method='GET',body?:object,signal?:AbortSignal){
    const res=await fetch(endpoint+path,{method,cache:'no-store',signal:requestSignal(12000,signal),
      headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined});
    if(!res.headers.get('content-type')?.includes('application/json'))throw new Error('Owner service unavailable. Use the CYRUNE backend server.');
    const data=await res.json();
    if(res.status===401&&path!=='/login'){clear();throw new Error('Please sign in to continue.')}
    if(!res.ok)throw new Error(data.error||'Unable to complete that request.');
    return data;
  }
  function refresh(){update(n=>n+1)}
  async function action(run:()=>Promise<void>){
    setError('');setBusy(true);
    try{await run()}catch(e){setError((e as Error).message)}finally{setBusy(false)}
  }
  useEffect(()=>{
    if(signed===false)return;
    const ctrl=new AbortController();
    const load=async()=>{
      try{
        const get=(route:string)=>call(route,'GET',undefined,ctrl.signal);
        const result=await get('/requests?'+new URLSearchParams({filter,search:query,page:String(page)}));
        if(ctrl.signal.aborted)return;
        setSigned(true);setInbox(result);
        if(tab==='Calendar')setCalendar(await get('/calendar?date='+day));
        if(tab==='Reports')setReport(await get('/reports'));
      }catch(e){
        if(!ctrl.signal.aborted && signed!==null)setError((e as Error).message);
        if(!ctrl.signal.aborted && signed===null)setSigned(false);
      }
    };
    const timer=setTimeout(load,query?200:0);
    const auto=setInterval(()=>{if(!document.hidden)refresh()},60000);
    return ()=>{ctrl.abort();clearTimeout(timer);clearInterval(auto)};
  },[filter,query,page,day,tab,revision,signed]);
  function open(id:string){
    action(async()=>{setRecord(await call('/requests/'+id));window.scrollTo(0,0)});
  }
  function login(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const password=new FormData(event.currentTarget).get('password');
    action(async()=>{await call('/login','POST',{password});setSigned(true)});
  }
  if(!signed)return <main className="office office-login">
    <header><Brand/><a href="/#home">Back to site <ArrowRight size={16}/></a></header>
    <section><img src="/assets/cookies-gloss/tavi.png" alt=""/>
      <h1>Owner <em>inbox.</em></h1>
      <p>Review enquiries and manage your demo calendar.</p>
      {signed===null?<p role="status">Checking session…</p>:<form onSubmit={login}>
        <label>Owner password<input type="password" autoComplete="current-password" name="password" required/></label>
        {error&&<p role="alert">{error}</p>}
        <button className="office-primary" disabled={busy}>Sign in <ArrowRight size={18}/></button>
      </form>}
    </section>
  </main>
  function chooseTab(name:string){
    setRecord(null);setTab(name);setError('');setPage(0);refresh();
  }
  function setView(name:string){
    setQuery('');setFilter(name);chooseTab('Inbox');
  }
  async function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(!record)return;
    const fields=new FormData(e.currentTarget);
    if(fields.get('status')==='withdrawn'&&!window.confirm('Withdraw contact permission for this request? This closes the request, releases the time and cancels queued notifications. It cannot recall messages already in transit.'))return;
    await action(async()=>{
      await call('/requests/'+record.id,'PATCH',{version:record.version,note:fields.get('note'),status:fields.get('status')});
      setRecord(await call('/requests/'+record.id));refresh();window.scrollTo(0,0);
    });
  }
  const client=record?.details;
  return <main className="office office-dashboard">
    <header><Brand/><button onClick={()=>action(async()=>{await call('/logout','POST');clear()})}>Sign out <LogOut size={16}/></button></header>
    <div className="office-tabs">
      {['Inbox','Calendar','Reports'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>chooseTab(t)}>{t}</button>)}
      <button aria-label="Refresh" disabled={busy} onClick={()=>record?open(record.id):chooseTab(tab)}><RefreshCw size={17}/></button>
    </div>
    {error&&<p role="alert">{error}</p>}
    {record&&client?<section className="office-record" key={record.id+record.version}>
      <div>
        <button onClick={()=>{setRecord(null);setError('')}}><ArrowLeft size={16}/> Back to {tab.toLowerCase()}</button>
        <h1>{client.business}</h1>
        <p>{record.kind} · {record.id.slice(0,8).toUpperCase()} · {record.status}</p>
        <h2>{client.name}</h2>
        <p>{client.industry}</p>
        {!client.withdrawnAt&&<a href={'mailto:'+client.email}>{client.email}</a>}
        {!client.withdrawnAt&&client.phone&&<a href={'tel:'+client.phone}>{client.phone}</a>}
        {record.slot&&<p><CalendarDays size={17}/> {slotTime(record.slot)}</p>}
        {record.status==='confirmed'&&<a download href={endpoint+'/requests/'+record.id+'/calendar.ics'}>Download calendar event</a>}
        {client.team&&<p>Cookies — {client.team}</p>}
        <p className="office-message">{client.message||'No additional message.'}</p>
        <p>Contact permission given {when(client.consentAt??record.created)} IST{client.consentPolicy?' · '+client.consentPolicy:''}.</p>
        {client.withdrawnAt&&<p role="status">Permission withdrawn {when(client.withdrawnAt)} IST. Do not contact this client. Check any external workflows separately.</p>}
        <h2>Activity</h2>
        {record.activity.map((a,i)=><p key={i}>{a.actor} · {a.event} · {when(a.at)}</p>)}
      </div>
      <div>
        <form onSubmit={save}>
          <label>Status<select name="status" defaultValue={record.status}>
            {(record.slot?['pending','confirmed','cancelled','closed']:['pending','contacted','closed']).filter(s=>s===record.status||
              (s!=='pending'&&!['closed','cancelled'].includes(record.status))).map(s=><option key={s}>{s}</option>)}
            {!client.withdrawnAt&&<option value="withdrawn">Withdraw contact permission</option>}
          </select></label>
          <label>Private notes<textarea name="note" defaultValue={record.note} rows={4} maxLength={2000}/></label>
          <p>Closing or cancelling is final and releases the time. Contact the client separately to confirm changes.</p>
          <button disabled={busy} className="office-primary"><Check size={17}/> Save changes</button>
        </form>
        <h2>Notifications</h2>
        {record.jobs.map(j=><div className="office-job" key={j.id}>
          <p>{j.channel} · {j.event} · {j.state}{j.error?' — '+j.error:''}</p>
          {j.state==='failed'&&!j.retryable&&<p>Check the provider and delivery history before taking further action.</p>}
          {j.retryable&&<button disabled={busy} onClick={()=>action(async()=>{
            await call('/requests/'+record.id+'/retry','POST',{job:j.id});
            setRecord(await call('/requests/'+record.id));refresh();
          })}>Retry</button>}
        </div>)}
      </div>
    </section>:!inbox?<p role="status">Loading…</p>:<>
    <h1>{tab==='Inbox'?'Client requests':tab==='Calendar'?'Demo calendar':'Monthly report'}</h1>
    <div className="office-counts">{[['pending','Pending'],['confirmed','Upcoming demos'],['followup','Over 24 hours'],['all','Total requests']].map(([key,label],i)=>
      <button key={key} onClick={()=>setView(key)}><strong>{inbox.stats[['pending','booked','followup','total'][i]]}</strong>{label}</button>)}</div>
    {!inbox.mailConfigured&&<p className="office-warning">Requests are saved here. Email to {contactEmail} is waiting for sender setup.</p>}
    {inbox.failed>0&&<p role="alert"><button onClick={()=>setView('failed')}>Review failed notifications ({inbox.failed})</button></p>}
    {tab==='Inbox'&&<>
      <div className="office-toolbar">
        <label><Search size={18}/><input aria-label="Search requests" type="search" value={query} placeholder="Search name, business or reference" onChange={e=>{setQuery(e.target.value);setPage(0)}}/></label>
        <select aria-label="Filter requests" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0)}}>
          {Object.entries(filters).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select>
      </div>
      {inbox.items.length===0&&<div className="office-empty">
        <img src="/assets/cookies-gloss/nila.png" alt=""/><h2>{inbox.stats.total?'No matching requests':'Your inbox is clear'}</h2>
        <p>{inbox.stats.total?'Try another filter or search.':'New demo requests, callbacks and enquiries will appear here.'}</p>
      </div>}
      {inbox.items.map(r=><button className="office-row" key={r.id} onClick={()=>open(r.id)}>
        <span><strong>{r.details.business}</strong>{r.details.name}</span>
        <span>{r.kind}<small>{r.slot?slotTime(r.slot):when(r.created)+' IST'}</small></span>
        <span>{r.details.withdrawnAt?'Permission withdrawn':r.status}<small>Email {r.mail}</small></span><ChevronRight size={18}/>
      </button>)}
      {(page>0||inbox.more)&&<div className="office-tools"><button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
        <span>Page {page+1}</span><button disabled={!inbox.more} onClick={()=>setPage(page+1)}>Next</button></div>}
    </>}
    {tab==='Calendar'&&<>
      <div className="office-toolbar"><input type="date" aria-label="Calendar day" min={indiaDate()} value={day}
        max={indiaDate(90)}
        onChange={e=>{if(e.target.value){setCalendar(null);setDay(e.target.value);setError('')}}}/>
      <p>30-minute slots in India Standard Time</p></div>
      {calendar?.hours?.length===0&&<p>No demo times scheduled for this day.</p>}
      {calendar&&(calendar.hours??hours).map(t=>{
        const booked=calendar.booked.find(b=>b.slot.endsWith('T'+t));
        const blocked=calendar.blocked.includes(t);
        const past=!blocked&&!booked&&!calendar.available.includes(t);
        return <div key={t} className="office-time"><strong>{t}</strong>
          {booked?<button onClick={()=>open(booked.id)}>{booked.business} · {booked.status} <ChevronRight size={17}/></button>:
            past?<span>Past</span>:<button disabled={busy} onClick={()=>action(async()=>{
              await call('/calendar','POST',{slot:day+'T'+t,block:!blocked});refresh();
            })}>{blocked?'Reopen':'Block'}</button>}</div>
      })}
    </>}
    {tab==='Reports'&&report&&<div className="office-report">
      <h2>Requests by day · {report.month}</h2>
      {report.daily.length===0&&<p>No requests this month.</p>}
      {report.daily.map(row=><div key={row.day+row.kind} className="office-time"><span>{row.day} · {row.kind}</span><strong>{row.count}</strong></div>)}
      <h2>Current status of this month’s requests</h2>
      {report.decisions.map(row=><div key={row.status} className="office-time"><span>{row.status}</span><strong>{row.count}</strong></div>)}
      <h2>Oldest unanswered requests</h2>
      {!report.due.length&&<p>No pending requests over 24 hours old.</p>}
      {report.due.map(r=><button key={r.id} className="office-time" onClick={()=>open(r.id)}><span>{r.business} · {r.kind}</span><span>{when(r.created)}</span></button>)}
    </div>}
    </>}
  </main>
}

export default function Office(){return location.pathname==='/owner'?<Owner/>:<Information/>}
