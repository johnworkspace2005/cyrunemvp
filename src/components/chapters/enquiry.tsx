import { PageLink } from '../site/page-link';
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, X } from 'lucide-react';
import { requestSignal } from '@/lib/request-signal';
import { bookingWindowDays, checkRequest, contactEmail, dateOK, emailContent, emailDraft, hours, indiaDate,
  requestFieldErrors, requests, slotStamp } from '@/data/enquiries';
import './enquiry.css';

export type EnquiryKind='Demo'|'Callback'|'Enquiry';
type Props={initial:EnquiryKind;team:string[];industries:string[];close?:()=>void;inline?:boolean;trigger?:HTMLElement;modes?:EnquiryKind[]};
const endpoint='/api/enquiries';
const emptyDetails={name:'',business:'',industry:'',email:'',phone:'',message:''};
type Detail=keyof typeof emptyDetails;
type Field=Detail|'date'|'time'|'consent';
const formatDay=new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeZone:'UTC'});

export function Enquiry({initial,team,industries,close,inline=false,trigger,modes=requests as EnquiryKind[]}:Props){
  const id=useId();
  const [kind,choose]=useState(initial);
  const [details,setDetails]=useState(emptyDetails);
  const [consent,setConsent]=useState(false);
  const [touched,setTouched]=useState<Partial<Record<Field,boolean>>>({});
  const [delivery,setDelivery]=useState<'checking'|'inbox'|'draft'>('checking');
  const [date,setDate]=useState('');
  const [time,setTime]=useState('');
  const [times,setTimes]=useState<string[]|null>(null);
  const [refresh,setRefresh]=useState(0);
  const [slotError,setSlotError]=useState(false);
  const [receipt,setReceipt]=useState({reference:'',waiting:false});
  const [status,setStatus]=useState<'editing'|'sending'|'queued'|'draft'>('editing');
  const [error,setError]=useState('');
  const [draft,setDraft]=useState({url:'',text:''});
  const attempt=useRef('');
  const inlineSection=useRef<HTMLElement>(null);
  const sending=status==='sending';
  const firstDate=indiaDate();
  const lastDate=indiaDate(bookingWindowDays);
  const validDate=dateOK(date,firstDate,lastDate);
  const data={kind,name:details.name.trim(),business:details.business.trim(),industry:details.industry,
    email:details.email.trim(),phone:details.phone.trim(),message:details.message.trim(),team:team.join(', '),
    consent,date:kind==='Demo'?date:'',time:kind==='Demo'?time:''};
  const fieldErrors:Partial<Record<Field,string>>=requestFieldErrors(data);
  const visibleErrors=(field:Field)=>{
    const show=touched[field]||(field==='date'&&date!=='');
    return show?fieldErrors[field]:undefined;
  };
  const lookupSlots=delivery==='draft'?hours.filter(slot=>slotStamp(date+'T'+slot)>Date.now()):times||[];
  const slots=validDate?lookupSlots:[];
  const waitingForSlots=delivery==='inbox' && validDate && times===null && !slotError;
  const canSend=delivery!=='checking' && !sending && !Object.keys(fieldErrors).length && (kind!=='Demo'||slots.includes(time));
  let slotPrompt='Select IST';
  if(!validDate)slotPrompt='Date first';
  else if(waitingForSlots||delivery==='checking')slotPrompt='Checking times…';
  else if(slotError)slotPrompt='Times unavailable';
  else if(!slots.length)slotPrompt='No times available';

  useEffect(()=>{
    if(inline && location.hash==='#request')inlineSection.current?.scrollIntoView({block:'start'});
  },[inline]);
  useEffect(()=>{
    const abort=new AbortController();
    fetch(endpoint,{signal:requestSignal(3000,abort.signal),cache:'no-store'})
      .then(res=>res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null)
      .then(config=>setDelivery(config?.delivery==='inbox'?'inbox':'draft'))
      .catch(()=>{if(!abort.signal.aborted)setDelivery('draft')});
    return ()=>abort.abort();
  },[]);

  useEffect(()=>{
    setSlotError(false);
    setTimes(null);
    if(delivery!=='inbox'||kind!=='Demo'||!validDate)return;
    const abort=new AbortController();
    fetch('/api/availability?date='+encodeURIComponent(date),{cache:'no-store',signal:requestSignal(5000,abort.signal)})
      .then(async res=>{
        if(!res.ok)throw new Error();
        const result=await res.json();
        if(!Array.isArray(result.available))throw new Error();
        if(!abort.signal.aborted)setTimes(result.available);
      }).catch(()=>{if(!abort.signal.aborted)setSlotError(true)});
    return ()=>abort.abort();
  },[date,validDate,delivery,kind,refresh]);

  function edit(){
    attempt.current='';
    setError('');
    setStatus('editing');
  }
  const errorId=(field:Field)=>id+'-'+field+'-error';
  const labelId=(field:Field)=>id+'-'+field+'-label';
  const labelText=(field:Field,label:string)=><span id={labelId(field)}>{label}</span>;
  const accessibility=(field:Field, description?:string)=>{
    const invalid=Boolean(visibleErrors(field));
    return {
      'aria-invalid':invalid||undefined,
      'aria-labelledby':labelId(field),
      'aria-describedby':[description,invalid?errorId(field):undefined].filter(Boolean).join(' ')||undefined,
      onBlur:()=>setTouched(current=>({...current,[field]:true})),
    };
  };
  const feedback=(field:Field)=>{
    const message=visibleErrors(field);
    return message&&<span id={errorId(field)} className="field-error">{message}</span>;
  };
  const detail=(field:Detail)=>({name:field,value:details[field],...accessibility(field),
    onChange:(event:ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>)=>{
      const value=event.currentTarget.value;
      setDetails(current=>({...current,[field]:value}));
    },
  });
  function switchMode(mode:EnquiryKind){
    if(mode===kind)return;
    edit();
    setTime('');
    setTouched(current=>({...current,time:false}));
    choose(mode);
  }
  function retrySlots(){
    setTime('');
    setSlotError(false);
    setTimes(null);
    setRefresh(value=>value+1);
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!canSend)return;
    const website=String(new FormData(event.currentTarget).get('website')||'').trim();
    const invalid=checkRequest(data);
    if(invalid || website){setError(invalid||'Please check the form.');return}
    setError('');
    const url=emailDraft(data);
    setDraft({url,text:emailContent(data).text});
    if(delivery==='draft'){
      setStatus('draft');
      window.location.href=url;
      return;
    }
    setStatus('sending');
    try{
      attempt.current ||= crypto.randomUUID();
      const res=await fetch(endpoint,{method:'POST',signal:requestSignal(13000),
        headers:{'Content-Type':'application/json','Idempotency-Key':attempt.current},body:JSON.stringify({...data,website})});
      const payload=await res.json();
      if(res.status===202 && payload.state==='queued' && payload.request_id===attempt.current){
        setReceipt({reference:payload.reference,waiting:payload.notification==='waiting'});
        setStatus('queued');
        return;
      }
      if(res.status===409 && kind==='Demo')retrySlots();
      setError([400,409,429].includes(res.status)?payload.error:'We couldn’t confirm your request. Retry or use your email app.');
    }catch{setError('We couldn’t confirm your request. Retry or use your email app.')}
    setStatus('editing');
  }
  const title=status==='queued'?'Request received':kind==='Demo'?'Request a demo':kind==='Callback'?'Request a callback':'Get in touch';
  const description=status==='queued'?'Your request is saved with CYRUNE. Reference '+receipt.reference+'.':
          kind==='Demo'?'Pick a preferred 30-minute slot. Our team will confirm availability by email.':'Tell us about your business and how we can help.';
  const content=<>
        {status==='queued'?<>
          <p role="status">{kind==='Demo'?'Your preferred time is on hold pending confirmation.':'Our team can now review your request.'}</p>
          {receipt.waiting&&<p className="receipt-note">Automatic email is pending. You can also <a href={draft.url}>email your details to {contactEmail}</a>.</p>}
          {inline?<PageLink className="enquiry-submit" href="/#home">Done</PageLink>:<Dialog.Close className="enquiry-submit">Done</Dialog.Close>}</>:
        <form onSubmit={submit} onChange={edit}>
          <fieldset disabled={sending}>
            {modes.length>1&&<div className="enquiry-types" style={{gridTemplateColumns:'repeat('+modes.length+', minmax(0,1fr))'}}>
              {modes.map(mode=><button type="button" key={mode} aria-pressed={mode===kind}
                onClick={()=>switchMode(mode)}>{mode}</button>)}
            </div>}
            {kind==='Demo'&&<><div className="enquiry-fields">
              <label>{labelText('date','Preferred date')}<input type="date" name="date" required min={firstDate} max={lastDate}
                {...accessibility('date',id+'-date-range')} value={date} onChange={e=>{
                  setTime('');setTouched(current=>({...current,time:false}));
                  setSlotError(false);setTimes(null);setDate(e.currentTarget.value);
                }}/>{feedback('date')}</label>
              <label>{labelText('time','Time in India')}<select name="time" required value={time} disabled={!slots.length} {...accessibility('time')}
                onChange={e=>setTime(e.currentTarget.value)}>
                <option disabled value="">{slotPrompt}</option>
                {slots.map(slot=><option key={slot}>{slot}</option>)}
              </select>{feedback('time')}</label>
            </div>
            <p id={id+'-date-range'} className="form-hint">Booking window in India: {formatDay.format(new Date(firstDate))} to {formatDay.format(new Date(lastDate))}.</p>
            {slotError&&validDate&&<p role="alert">Unable to load times. <button type="button" onClick={retrySlots}>Try again</button> or <button type="button" onClick={()=>{setSlotError(false);setDelivery('draft')}}>use an email draft</button>.</p>}
            {delivery==='draft'&&<p>These are preferred times only. Sending a draft does not reserve a slot.</p>}
            {times?.length===0&&<p role="status">No times left on this date. Choose another day or request a callback.</p>}</>}
            <div className="enquiry-fields">
              <label>{labelText('name','Your name')}<input required autoComplete="name" maxLength={80} {...detail('name')}/>{feedback('name')}</label>
              <label>{labelText('phone',kind==='Enquiry'?'Phone (optional)':'Phone')}<input type="tel" autoComplete="tel" required={kind!=='Enquiry'} maxLength={28} {...detail('phone')}/>{feedback('phone')}</label>
            </div>
            <label>{labelText('email','Email address')}<input type="email" autoComplete="email" required maxLength={180} {...detail('email')}/>{feedback('email')}</label>
            <div className="enquiry-fields">
              <label>{labelText('business',kind==='Enquiry'?'Business name':'Business name (optional)')}<input required={kind==='Enquiry'} autoComplete="organization" maxLength={100} {...detail('business')}/>{feedback('business')}</label>
              <label>{labelText('industry',kind==='Enquiry'?'Industry':'Industry (optional)')}<select required={kind==='Enquiry'} {...detail('industry')}>
                <option value="">Select industry</option>
                {[...industries,'Other'].map(item=><option key={item}>{item}</option>)}
              </select>{feedback('industry')}</label>
            </div>
            <label>{labelText('message',kind==='Enquiry'?'Message':'Message (optional)')}<textarea rows={2} maxLength={600} required={kind==='Enquiry'} {...detail('message')}/>{feedback('message')}</label>
            <input name="website" autoComplete="off" tabIndex={-1} hidden/>
            {team.length>0&&<p>Selected Cookies — {team.join(', ')}</p>}
            <label className="enquiry-consent"><input type="checkbox" required name="consent" checked={consent}
              onChange={e=>setConsent(e.currentTarget.checked)} {...accessibility('consent')}/>{labelText('consent','I agree to be contacted by CYRUNE about my request.')}</label>
            {feedback('consent')}
            <p>To {contactEmail}{delivery==='draft'?'. Send the draft in your email app to finish.':''}</p>
            {error&&<p role="alert">{error} {draft.url&&<a href={draft.url}>Open email draft</a>}</p>}
            {status==='draft'&&<div role="status">Draft prepared. If no app opened, copy these details into an email to {contactEmail}.
              <textarea aria-label="Email details" value={draft.text} readOnly rows={4} onFocus={e=>e.currentTarget.select()}/>
            </div>}
            {!canSend&&delivery!=='checking'&&!sending&&<p className="form-hint">Complete the required fields to continue. Fields marked optional can be left blank.</p>}
            <button className="enquiry-submit" type="submit" disabled={!canSend} aria-busy={sending||delivery==='checking'}>
              {sending?'Sending…':delivery==='checking'?'Preparing…':delivery==='inbox'?'Send request':'Open email app'}<ArrowUpRight size={17}/>
            </button>
          </fieldset>
        </form>}
  </>;
  if(inline)return <section ref={inlineSection} id="request" className="enquiry-sheet inline-request" tabIndex={-1}>
    <h2>{title}</h2><p>{description}</p>{content}
  </section>;
  return <Dialog.Root open onOpenChange={open=>{if(!open && !sending)close?.()}}>
    <Dialog.Portal>
      <Dialog.Overlay className="enquiry-shade"/>
      <Dialog.Content className="enquiry-sheet" data-lenis-prevent="" onCloseAutoFocus={event=>{
        if(trigger?.isConnected){event.preventDefault();trigger.focus({preventScroll:true})}
      }}>
        <Dialog.Close className="enquiry-close" aria-label="Close form" disabled={sending}><X size={19}/></Dialog.Close>
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Description>{description}</Dialog.Description>
        {content}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
