import { emailContent } from '../src/data/enquiries.js';

const hour=3600000;
export const mailReady=env=>typeof env.sendOwnerEmail==='function';
export const workflowReady=env=>Boolean(env.N8N_WEBHOOK_URL?.startsWith('https://') && env.N8N_WEBHOOK_TOKEN);

// Do not store raw SMTP errors, which can include credentials or customer data.
// SMTP cannot deduplicate a retry if the final acknowledgement was lost.
function failure(job,error){
  if(job.channel==='workflow')return {reason:/^HTTP [0-9]{3}$/.test(error.message)?error.message:'No acknowledgement',retry:true};
  if(error.code==='EAUTH')return {reason:'Check Spacemail login',retry:false};
  if(Number.isInteger(error.responseCode)&&error.responseCode>=400&&error.responseCode<600)
    return {reason:'Spacemail rejected message ('+error.responseCode+')',retry:error.responseCode<500};
  if(error.command==='CONN'||['EDNS','ECONNECTION'].includes(error.code))
    return {reason:'Could not connect to Spacemail',retry:true};
  return {reason:'Delivery uncertain. Check Spacemail before retrying.',retry:false};
}

async function deliver(row,env,send) {
  const data=JSON.parse(row.details);
  const key='cyrune/'+row.lead_id+'/'+row.event;
  const options={method:'POST',signal:AbortSignal.timeout(10000),redirect:'error'};
  const headers={'Content-Type':'application/json','Idempotency-Key':key};
  if(row.channel==='workflow'){
    // Enable only for a trusted, business-owned workflow that deduplicates event_id.
    const res=await send(env.N8N_WEBHOOK_URL,{...options,redirect:'error',
      headers:{...headers,Authorization:'Bearer '+env.N8N_WEBHOOK_TOKEN},
      body:JSON.stringify({event_id:key,event:row.event,lead_id:row.lead_id,created_at:new Date(row.created).toISOString(),data})});
    if(!res.ok)throw new Error('HTTP '+res.status);
    return key;
  }
  const mail=emailContent(data);
  if(row.event==='reminder')mail.subject='CYRUNE / Upcoming confirmed demo';
  return env.sendOwnerEmail({requestId:row.lead_id,event:row.event,replyTo:data.email,
    subject:mail.subject+' / '+row.lead_id.slice(0,8),
    text:mail.text+'\r\n\r\nRequest ID: '+row.lead_id});
}

export async function drain(db,env,send=fetch,onlyJob=null) {
  const now=Date.now();
  const jobs=await db.all(`SELECT j.id,j.state FROM jobs j
    WHERE j.state IN ('pending','sending') AND j.due<=?
    AND (? IS NULL OR j.id=?)
    AND ((j.channel='email' AND ?=1) OR (j.channel='workflow' AND ?=1))
    ORDER BY j.due,j.id LIMIT 5`,now,onlyJob,onlyJob,mailReady(env)?1:0,workflowReady(env)?1:0);
  for(const {id,state} of jobs){
    const claim=crypto.randomUUID();
    const n=await db.write(`UPDATE jobs SET claim=?,state='sending',attempts=attempts+1,due=?,
        started=COALESCE(started,?) WHERE id=? AND state=? AND due<=?`,
        claim,Date.now()+90000,Date.now(),id,state,now);
    if(!n)continue;
    // A decision can change while an earlier job waits on a provider. Read the
    // current reservation and consent after claiming, including on lease recovery.
    const job=await db.first(`SELECT j.*,l.details,l.created,l.status,l.slot FROM jobs j JOIN leads l ON l.id=j.lead_id
      WHERE j.id=? AND j.claim=? AND j.state='sending'`,id,claim);
    if(!job)continue;
    if(JSON.parse(job.details).withdrawnAt ||
       (job.event==='reminder' && (job.status!=='confirmed'||Date.parse(job.slot+':00+05:30')<=Date.now()))){
      await db.write("UPDATE jobs SET state='cancelled' WHERE claim=?",claim);
      continue;
    }
    if(state==='sending' && job.channel==='email'){
      await db.write("UPDATE jobs SET state='failed',error='Delivery uncertain. Check Spacemail before retrying.' WHERE claim=?",claim);
      continue;
    }
    // Retain the existing time limit for unattended retries.
    if(job.started && now-job.started>=23*hour){
      await db.write("UPDATE jobs SET state='failed',error='Check provider before retrying' WHERE claim=?",claim);
      continue;
    }
    try{
      const provider=await deliver(job,env,send);
      await db.write("UPDATE jobs SET state='accepted',provider_id=?,error=NULL WHERE claim=?",provider,claim);
    }catch(e){
      const {reason,retry}=failure(job,e);
      const delay=retry&&[1,5,15,60,180,360][job.attempts-1];
      await db.write(`UPDATE jobs SET state=CASE WHEN EXISTS(SELECT 1 FROM leads WHERE id=jobs.lead_id
          AND (json_extract(details,'$.withdrawnAt') IS NOT NULL OR (jobs.event='reminder' AND status<>'confirmed')))
          THEN 'cancelled' ELSE ? END,error=?,due=? WHERE claim=?`,
        delay?'pending':'failed',reason,Date.now()+(delay||0)*60000,claim);
    }
  }
}

export async function maintain(db,env) {
  const now=Date.now();
  await db.write('DELETE FROM sessions WHERE expires<=?',now);
  await db.write('DELETE FROM limits WHERE expires<=?',now);
  await db.write("DELETE FROM blocked_slots WHERE unixepoch(slot || ':00+05:30')*1000<=?",now);
  // Retire obsolete work even when the outbound adapters are disabled.
  await db.write(`UPDATE jobs SET state='cancelled',error=NULL WHERE
    (state IN ('pending','failed') OR (state='sending' AND due<=?))
    AND EXISTS(SELECT 1 FROM leads WHERE leads.id=jobs.lead_id AND
      (json_extract(details,'$.withdrawnAt') IS NOT NULL OR
       (jobs.event='reminder' AND (status<>'confirmed' OR unixepoch(slot || ':00+05:30')*1000<=?))))`,now,now);
  await drain(db,env);
}
