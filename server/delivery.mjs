import { contactEmail, emailContent } from '../src/data/enquiries.js';

const hour=3600000;
export const workflowReady=env=>Boolean(env.N8N_WEBHOOK_URL?.startsWith('https://') && env.N8N_WEBHOOK_TOKEN);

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
  const res=await send('https://api.resend.com/emails',{...options,
    headers:{...headers,Authorization:'Bearer '+env.RESEND_API_KEY},
    body:JSON.stringify({from:'CYRUNE Website <website@cyrunecreative.com>',to:[contactEmail],
      reply_to:data.email,subject:mail.subject+' / '+row.lead_id.slice(0,8),
      text:mail.text+'\r\n\r\nRequest ID: '+row.lead_id})});
  if(!res.ok)throw new Error('HTTP '+res.status);
  const {id}=await res.json();
  if(!id)throw new Error('Invalid acknowledgement');
  return id;
}

export async function drain(db,env,send=fetch,onlyJob=null) {
  const now=Date.now();
  const jobs=await db.all(`SELECT j.id FROM jobs j
    WHERE j.state IN ('pending','sending') AND j.due<=?
    AND (? IS NULL OR j.id=?)
    AND ((j.channel='email' AND ?=1) OR (j.channel='workflow' AND ?=1))
    ORDER BY j.due,j.id LIMIT 5`,now,onlyJob,onlyJob,env.RESEND_API_KEY?1:0,workflowReady(env)?1:0);
  for(const {id} of jobs){
    const claim=crypto.randomUUID();
    const n=await db.write(`UPDATE jobs SET claim=?,state='sending',attempts=attempts+1,due=?,
        started=COALESCE(started,?) WHERE id=? AND state IN ('pending','sending') AND due<=?`,
        claim,Date.now()+60000,Date.now(),id,now);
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
    // Avoid automatic replays outside the provider's deduplication period.
    if(job.started && now-job.started>=23*hour){
      await db.write("UPDATE jobs SET state='failed',error='Check provider before retrying' WHERE claim=?",claim);
      continue;
    }
    try{
      const provider=await deliver(job,env,send);
      await db.write("UPDATE jobs SET state='accepted',provider_id=?,error=NULL WHERE claim=?",provider,claim);
    }catch(e){
      const reason=/^HTTP [0-9]{3}$/.test(e.message)?e.message:'No acknowledgement';
      const delay=[1,5,15,60,180,360][job.attempts-1];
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
