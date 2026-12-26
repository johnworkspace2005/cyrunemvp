import { PageLink } from '../site/page-link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, X } from 'lucide-react';
import { requestSignal } from '@/lib/request-signal';
import { checkRequest, contactEmail, emailContent, emailDraft, hours, indiaDate, requests } from '@/data/enquiries';
import './enquiry.css';

export type EnquiryKind='Demo'|'Callback'|'Enquiry';
type Props={initial:EnquiryKind;team:string[];industries:string[];close?:()=>void;inline?:boolean};
const endpoint='/api/enquiries';

export function Enquiry({initial,team,industries,close,inline=false}:Props){
  const [kind,choose]=useState(initial);
  const [delivery,setDelivery]=useState<'checking'|'inbox'|'draft'>('checking');
  const [date,setDate]=useState('');
  const [times,setTimes]=useState<string[]|null>(null);
  const [refresh,setRefresh]=useState(0);
  const [slotError,setSlotError]=useState(false);
  const [receipt,setReceipt]=useState({reference:'',waiting:false});
  const [status,setStatus]=useState<'editing'|'sending'|'queued'|'draft'>('editing');
  const [error,setError]=useState('');
  const [draft,setDraft]=useState({url:'',text:''});
  const attempt=useRef('');
  const sending=status==='sending';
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
    if(delivery!=='inbox'||kind!=='Demo'||!date)return;
    const abort=new AbortController();
    fetch('/api/availability?date='+encodeURIComponent(date),{cache:'no-store',signal:requestSignal(5000,abort.signal)})
      .then(async res=>{
        if(!res.ok)throw new Error();
        const result=await res.json();
        if(!Array.isArray(result.available))throw new Error();
        if(!abort.signal.aborted)setTimes(result.available);
      }).catch(()=>{if(!abort.signal.aborted)setSlotError(true)});
    return ()=>abort.abort();
  },[date,delivery,kind,refresh]);

  function edit(){
    attempt.current='';
    setError('');
    setStatus('editing');
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(sending || delivery==='checking')return;
    const fields=new FormData(event.currentTarget);
    const read=(key:string)=>String(fields.get(key)??'').trim();
    const data={kind,name:read('name'),business:read('business'),industry:read('industry'),
      email:read('email'),phone:read('phone'),message:read('message'),team:team.join(', '),
      consent:fields.has('consent'),date:read('date'),time:read('time'),website:read('website')};
    const invalid=checkRequest(data);
    if(invalid || data.website){setError(invalid||'Please check the form.');return}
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
        headers:{'Content-Type':'application/json','Idempotency-Key':attempt.current},body:JSON.stringify(data)});
      const payload=await res.json();
      if(res.status===202 && payload.state==='queued' && payload.request_id===attempt.current){
        setReceipt({reference:payload.reference,waiting:payload.notification==='waiting'});
        setStatus('queued');
        return;
      }
      if(res.status===409)setRefresh(n=>n+1);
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
            <div className="enquiry-types">
              {requests.map(mode=><button type="button" key={mode} aria-pressed={mode===kind}
                onClick={()=>{edit();choose(mode as EnquiryKind)}}>{mode}</button>)}
            </div>
            {kind==='Demo'&&<><div className="enquiry-fields">
              <label>Preferred date<input type="date" name="date" required min={indiaDate()} max={indiaDate(90)}
                value={date} onChange={e=>{setTimes(null);setDate(e.currentTarget.value)}}/></label>
              <label>Time in India<select key={date+'-'+refresh} name="time" required defaultValue="" disabled={delivery==='inbox'&&!times?.length}>
                <option disabled value="">{!date?'Date first':delivery==='inbox'&&!times?'Checking…':'Select IST'}</option>
                {(delivery==='draft'?hours:times||[]).map(time=><option key={time}>{time}</option>)}
              </select></label>
            </div>
            {slotError&&<p role="alert">Unable to load times. <button type="button" onClick={()=>setRefresh(n=>n+1)}>Try again</button> or <button type="button" onClick={()=>setDelivery('draft')}>use an email draft</button>.</p>}
            {delivery==='draft'&&<p>These are preferred times only. Sending a draft does not reserve a slot.</p>}
            {times?.length===0&&<p role="status">No times left on this date. Choose another day or request a callback.</p>}</>}
            <div className="enquiry-fields">
              <label>Your name<input required name="name" autoComplete="name" maxLength={80}/></label>
              <label>Business name<input required name="business" autoComplete="organization" maxLength={100}/></label>
              <label>Industry<select name="industry" required defaultValue="">
                <option value="" disabled>Select industry</option>
                {[...industries,'Other'].map(item=><option key={item}>{item}</option>)}
              </select></label>
              <label>Phone{kind==='Enquiry'?' (optional)':' / WhatsApp'}<input type="tel" name="phone" autoComplete="tel" required={kind!=='Enquiry'} maxLength={28}/></label>
            </div>
            <label>Email address<input type="email" name="email" autoComplete="email" required maxLength={180}/></label>
            <label>Message{kind!=='Enquiry'?' (optional)':''}<textarea rows={2} name="message" maxLength={600} required={kind==='Enquiry'}/></label>
            <input name="website" autoComplete="off" tabIndex={-1} hidden/>
            {team.length>0&&<p>Selected Cookies — {team.join(', ')}</p>}
            <label className="enquiry-consent"><input type="checkbox" required name="consent"/>I agree to be contacted by CYRUNE about my request.</label>
            <p>To {contactEmail}{delivery==='draft'?'. Send the draft in your email app to finish.':''}</p>
            {error&&<p role="alert">{error} {draft.url&&<a href={draft.url}>Open email draft</a>}</p>}
            {status==='draft'&&<div role="status">Draft prepared. If no app opened, copy these details into an email to {contactEmail}.
              <textarea aria-label="Email details" value={draft.text} readOnly rows={4} onFocus={e=>e.currentTarget.select()}/>
            </div>}
            <button className="enquiry-submit" type="submit" disabled={delivery==='checking'||(delivery==='inbox'&&kind==='Demo'&&!times?.length)}>
              {sending?'Sending…':delivery==='checking'?'Preparing…':delivery==='inbox'?'Send request':'Open email app'}<ArrowUpRight size={17}/>
            </button>
          </fieldset>
        </form>}
  </>;
  if(inline)return <section id="request" className="enquiry-sheet inline-request" tabIndex={-1}>
    <h2>{title}</h2><p>{description}</p>{content}
  </section>;
  return <Dialog.Root open onOpenChange={open=>{if(!open && !sending)close?.()}}>
    <Dialog.Portal>
      <Dialog.Overlay className="enquiry-shade"/>
      <Dialog.Content className="enquiry-sheet" data-lenis-prevent="">
        <Dialog.Close className="enquiry-close" aria-label="Close form" disabled={sending}><X size={19}/></Dialog.Close>
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Description>{description}</Dialog.Description>
        {content}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
