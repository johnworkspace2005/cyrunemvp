import { checkRequest, contactEmail, halfHour, indiaDate, slotStamp } from '../src/data/enquiries.js';
import { availability, dateOK, hoursFor } from './availability.mjs';
import { drain, mailReady, workflowReady } from './delivery.mjs';
import { orbitReply, orbitSections } from '../src/data/orbit.js';

const msDay=86400000;
const UUID=/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{...headers,...extra}});
function fail(status,error){throw json({error},status)}
async function requireSchema(db){
  // Without the insert trigger a receipt could exist without a notification.
  const schema=await db.first(`SELECT count(*) AS present FROM sqlite_master WHERE
    (type='table' AND name IN ('leads','activity','jobs','blocked_slots','sessions','limits'))
    OR (type='trigger' AND name IN ('lead_created','lead_updated','lead_withdrawn','reminder_closed'))
    OR (type='index' AND name='reserved')`);
  if(schema?.present!==11)fail(503,'The inbox is temporarily unavailable.');
}
async function digest(input){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input));
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
async function matches(value,secret){
  const [left,right]=await Promise.all([digest(value),digest(secret)]);
  let diff=0;
  for(let i=0;i<left.length;i++)diff|=left.charCodeAt(i)^right.charCodeAt(i);
  return diff===0;
}
async function payload(req){
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')fail(415,'Please send JSON.');
  const reader=req.body?.getReader();
  if(!reader)fail(400,'Missing request.');
  let text='',size=0;
  const decoder=new TextDecoder();
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    if((size+=value.length)>8192){await reader.cancel();fail(413,'Request too large.')}
    text+=decoder.decode(value,{stream:true});
  }
  try{
    const data=JSON.parse(text+decoder.decode());
    if(data && typeof data==='object' && !Array.isArray(data))return data;
  }catch{}
  fail(400,'Invalid request.');
}
async function limit(db,key,ip,max,minutes=10){
  const now=Date.now();
  const name=key+'-'+await digest(ip);
  const row=await db.first(`INSERT INTO limits(name,count,expires) VALUES(?,1,?)
    ON CONFLICT(name) DO UPDATE SET count=CASE WHEN expires<=? THEN 1 ELSE count+1 END,
    expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING count`,name,now+minutes*60000,now,now);
  if(row.count>max)fail(429,'Too many requests. Please try again later.');
}
async function saveLead(db,request,ip,env,schedule){
  const key=request.headers.get('Idempotency-Key');
  if(!key||!UUID.test(key))fail(400,'Missing request ID.');
  await limit(db,'enquiry',ip,12);
  const body=await payload(request);
  if(body.website)fail(400,'Invalid request.');
  const fields=['kind','name','business','industry','email','phone','message','team','date','time'];
  const data=Object.fromEntries(fields.map(k=>[k,typeof body[k]==='string'?body[k].trim():'']));
  data.consent=body.consent===true;
  if(data.kind!=='Demo'){data.date='';data.time=''}
  const details=JSON.stringify(data);
  const fingerprint=await digest(details);
  const existing=()=>db.first("SELECT id,fingerprint,json_extract(details,'$.withdrawnAt') AS withdrawn FROM leads WHERE request_key=?",key);
  const receipt=row=>{
    if(row.withdrawn)fail(409,'Contact permission was withdrawn for this request.');
    if(row.fingerprint!==fingerprint)fail(409,'This request ID is already in use. Review the details and submit again.');
    return json({state:'queued',request_id:key,reference:row.id.slice(0,8).toUpperCase(),
      notification:mailReady(env)?'queued':'waiting'},202);
  };
  const prev=await existing();
  if(prev)return receipt(prev);
  const invalid=checkRequest(data);
  if(invalid)fail(400,invalid);
  await requireSchema(db);
  const slot=data.kind==='Demo'?data.date+'T'+data.time:null;
  if(slot&&!dateOK(data.date))fail(400,'Choose a date in the next 90 days.');
  if(slot&&!hoursFor(data.date,env).includes(data.time))fail(409,'That time is outside our schedule. Please choose another slot.');
  const id=crypto.randomUUID(),now=Date.now();
  // A partial unique index protects slots even when clients race or retry.
  const changed=await db.write(`INSERT OR IGNORE INTO leads(id,request_key,fingerprint,created,updated,kind,details,slot,workflow)
    SELECT ?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM blocked_slots WHERE slot=?)`,
    id,key,fingerprint,now,now,data.kind,JSON.stringify({...data,consentAt:now,consentPolicy:'website-contact-v1'}),slot,workflowReady(env)?1:0,slot);
  if(!changed){
    const retry=await existing();
    if(retry)return receipt(retry);
    fail(409,'That time is no longer available. Please choose another slot.');
  }
  if(mailReady(env) || workflowReady(env))schedule(drain(db,env));
  return receipt({id,fingerprint});
}

function calendar(row){
  if(!row.slot || row.status!=='confirmed')fail(409,'Confirm the demo before adding it to a calendar.');
  const stamp=value=>new Date(value).toISOString().replaceAll(/[-:]/g,'').replace(/\.\d{3}/,'');
  const start=slotStamp(row.slot);
  const detail=JSON.parse(row.details);
  const label=(detail.business||detail.name).replace(/([\\,;])/g,'\\$1');
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CYRUNE//Demos//EN','BEGIN:VEVENT',
    'UID:'+row.id+'@cyrunecreative.com','DTSTAMP:'+stamp(row.updated),
    'DTSTART:'+stamp(start),'DTEND:'+stamp(start+1800000),'SUMMARY:CYRUNE demo - '+label,
    'STATUS:CONFIRMED','END:VEVENT','END:VCALENDAR',''].join('\r\n');
  return new Response(ics,{headers:{...headers,'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'attachment; filename="cyrune-demo.ics"'}});
}

async function inbox(db,env,url){
  const search=(url.searchParams.get('search')||'').trim().slice(0,90);
  const key=url.searchParams.get('filter')||'all';
  const filters={all:'1',pending:"status='pending'",demos:"kind='Demo'",confirmed:"status='confirmed' AND slot>=?",
    followup:"status='pending' AND created<=?",mail:"EXISTS(SELECT 1 FROM jobs WHERE lead_id=leads.id AND state IN ('failed','pending') AND channel='email' AND event='received')",
    failed:"EXISTS(SELECT 1 FROM jobs WHERE lead_id=leads.id AND state='failed')",
    withdrawn:"json_extract(details,'$.withdrawnAt') IS NOT NULL",
    support:"kind='Enquiry'",closed:"status IN ('closed','cancelled')"};
  if(!Object.hasOwn(filters,key))fail(400,'Unknown filter.');
  const page=Math.max(0,Math.min(100000,Number.parseInt(url.searchParams.get('page')||'0',10)||0));
  const args=key==='followup'?[Date.now()-msDay]:key==='confirmed'?[new Date(Date.now()+330*60000).toISOString().slice(0,16)]:[];
  const pattern='%'+search.replace(/[\\%_]/g,'\\$&')+'%';
  const where=filters[key]+" AND (details LIKE ? ESCAPE '\\' OR id LIKE ? ESCAPE '\\')";
  const order=key==='confirmed'?'slot ASC':'created DESC';
  const items=await db.all(`SELECT id,kind,created,updated,version,slot,status,note,details,
    (SELECT state FROM jobs WHERE lead_id=leads.id AND channel='email' AND event='received') AS mail
    FROM leads WHERE ${where} ORDER BY ${order},id LIMIT 26 OFFSET ?`,...args,pattern,pattern,page*25);
  const stats=await db.first(`SELECT count(*) AS total, count(*) FILTER(WHERE status='pending') AS pending,
    count(*) FILTER(WHERE status='confirmed' AND slot>=?) AS booked,
    count(*) FILTER(WHERE status='pending' AND created<=?) AS followup,
    count(*) FILTER(WHERE kind='Enquiry' AND status='pending') AS support FROM leads`,
    new Date(Date.now()+330*60000).toISOString().slice(0,16),Date.now()-msDay);
  const issues=await db.first("SELECT COUNT(*) AS failed FROM jobs WHERE state='failed'");
  return json({items:items.slice(0,25).map(row=>({...row,details:JSON.parse(row.details)})),more:items.length>25,stats,
    recipient:contactEmail,mailConfigured:mailReady(env),workflow:workflowReady(env),failed:issues.failed});
}

async function owner(db,env,request,url,ip,schedule){
  const method=request.method, path=url.pathname.slice('/api/owner'.length);
  const secure=url.protocol==='https:';
  const name=secure?'__Host-cyrune_owner':'cyrune_owner';
  const token=request.headers.get('cookie')?.split(/;\s*/).find(c=>c.startsWith(name+'='))?.slice(name.length+1);
  const cookie=(value,seconds)=>({'Set-Cookie':name+'='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+seconds+(secure?'; Secure':'')});
  if(path==='/login'&&method==='POST'){
    if(!env.OWNER_PASSWORD || env.OWNER_PASSWORD.length<16)fail(503,'Owner access has not been configured.');
    await limit(db,'login',ip,8,15);
    const data=await payload(request);
    if(typeof data.password!=='string'||!(await matches(data.password,env.OWNER_PASSWORD)))fail(401,'Check your password.');
    const session=crypto.randomUUID()+crypto.randomUUID();
    await db.write('INSERT INTO sessions(digest,expires) VALUES (?,?)',await digest(session+env.OWNER_PASSWORD),Date.now()+8*3600000);
    return json({ok:true},200,cookie(session,28800));
  }
  const hash=token?await digest(token+env.OWNER_PASSWORD):'';
  if(!env.OWNER_PASSWORD || !hash || !(await db.first('SELECT 1 FROM sessions WHERE digest=? AND expires>?',hash,Date.now())))fail(401,'Sign in to view requests.');
  if(path==='/logout'&&method==='POST'){
    await db.write('DELETE FROM sessions WHERE digest=?',hash);
    return json({ok:true},200,cookie('',0));
  }
  if(path==='/requests' && method==='GET')return inbox(db,env,url);
  if(path==='/reports' && method==='GET'){
    const month=indiaDate().slice(0,7);
    const start=Date.parse(month+'-01T00:00:00+05:30');
    const daily=await db.all(`SELECT date(created/1000,'unixepoch','+330 minutes') AS day,kind,
        count(*) AS count FROM leads WHERE created>=? GROUP BY day,kind ORDER BY day DESC`,start);
    const decisions=await db.all(`SELECT status,count(*) AS count FROM leads WHERE created>=? GROUP BY status`,start);
    const due=await db.all(`SELECT id,status,kind,created,coalesce(nullif(json_extract(details,'$.business'),''),json_extract(details,'$.name')) AS business FROM leads
      WHERE status='pending' AND created<=? ORDER BY created LIMIT 15`,Date.now()-msDay);
    return json({month,daily,decisions,due});
  }
  if(path==='/calendar'){
    if(method==='POST'){
      const {slot,block}=await payload(request);
      if(typeof slot!=='string' || !dateOK(slot.slice(0,10)) || slot[10]!=='T' || !halfHour(slot.slice(11)) ||
         slotStamp(slot)<=Date.now() || typeof block!=='boolean')fail(400,'Select a future slot.');
      if(block){
        if(!hoursFor(slot.slice(0,10),env).includes(slot.slice(11)))fail(400,'Time outside the schedule.');
        const changed=await db.write(`INSERT OR IGNORE INTO blocked_slots(slot)
          SELECT ? WHERE NOT EXISTS(SELECT 1 FROM leads WHERE slot=? AND status IN ('confirmed','pending'))`,slot,slot);
        if(!changed)fail(409,'Time already reserved or blocked.');
      }else await db.write('DELETE FROM blocked_slots WHERE slot=?',slot);
      return json({ok:true});
    }
    if(method==='GET'){
      const date=url.searchParams.get('date');
      if(!dateOK(date))fail(400,'Choose a date in the next 90 days.');
      const slots=await availability(db,env,date,true);
      const blocked=await db.all('SELECT slot FROM blocked_slots WHERE slot LIKE ?',date+'T%');
      const booked=await db.all("SELECT id,slot,status,coalesce(nullif(json_extract(details,'$.business'),''),json_extract(details,'$.name')) AS business FROM leads WHERE slot LIKE ? AND status IN ('pending','confirmed') ORDER BY slot",date+'T%');
      return json({...slots,blocked:blocked.map(b=>b.slot.slice(11)),booked});
    }
  }
  const match=path.match(/^\/requests\/([a-f0-9-]{36})(?:\/(calendar\.ics|retry))?$/);
  if(!match)fail(404,'Page not found.');
  const [,id,action]=match;
  const row=await db.first('SELECT id,details,slot,status,note,created,updated,version,kind FROM leads WHERE id=?',id);
  if(!row)fail(404,'Request not found.');
  if(method==='GET'&&action==='calendar.ics')return calendar(row);
  if(method==='GET'&&!action){
    const activity=await db.all('SELECT at,actor,event FROM activity WHERE lead_id=? ORDER BY seq DESC',id);
    const jobs=await db.all('SELECT id,channel,event,state,error,attempts,started,due FROM jobs WHERE lead_id=? ORDER BY id DESC',id);
    return json({...row,details:JSON.parse(row.details),activity,jobs:jobs.map(j=>({...j,
      retryable:j.state==='failed' && (!j.started||j.started>Date.now()-23*3600000)
        && (j.channel==='workflow'?workflowReady(env):mailReady(env))
        && (j.event!=='reminder'||(row.status==='confirmed'&&slotStamp(row.slot)>Date.now()))}))});
  }
  if(method==='POST'&&action==='retry'){
    const {job}=await payload(request);
    if(!Number.isSafeInteger(job))fail(400,'Invalid job.');
    const now=Date.now();
    const changed=await db.write(`UPDATE jobs SET state='pending',error=NULL,due=?,attempts=0
      WHERE id=? AND lead_id=? AND state='failed' AND (started IS NULL OR started>?)
      AND ((channel='workflow' AND ?=1) OR (channel='email' AND ?=1))
      AND EXISTS(SELECT 1 FROM leads WHERE leads.id=jobs.lead_id AND json_extract(details,'$.withdrawnAt') IS NULL
        AND (jobs.event<>'reminder' OR (status='confirmed' AND unixepoch(slot || ':00+05:30')*1000>?)))`,
      now,job,id,now-23*3600000,workflowReady(env)?1:0,mailReady(env)?1:0,now);
    if(!changed)fail(409,'Check the provider before resending an old or accepted notification.');
    schedule(drain(db,env,fetch,job));
    return json({ok:true},202);
  }
  if(method==='PATCH'&&!action){
    const {status,note,version}=await payload(request);
    if(typeof note!=='string'||note.length>2000)fail(400,'Notes can contain up to 2,000 characters.');
    if(status==='withdrawn'){
      if(version!==row.version||JSON.parse(row.details).withdrawnAt)fail(409,'Reload the latest request.');
      const now=Date.now();
      const changed=await db.write(`UPDATE leads SET status='closed',workflow=0,note=?,updated=?,version=version+1,
        details=json_set(details,'$.withdrawnAt',?,'$.consent',json('false')) WHERE id=? AND version=?`,
        note.trim(),now,now,id,version);
      if(!changed)fail(409,'Please reload this request.');
      return json({ok:true});
    }
    const allowed=row.slot?['pending','confirmed','cancelled','closed']:['pending','contacted','closed'];
    if(!allowed.includes(status))fail(400,'Invalid status.');
    if(version!==row.version)fail(409,'Request changed. Reload the latest version.');
    if(status!==row.status){
      if(['cancelled','closed'].includes(row.status)||status==='pending')fail(409,'This decision is final.');
      if(status==='confirmed'&&slotStamp(row.slot)<=Date.now())fail(409,'The time has passed.');
    }
    const changed=await db.write('UPDATE leads SET status=?,note=?,updated=?,version=version+1 WHERE id=? AND version=?',
      status,note.trim(),Date.now(),id,version);
    if(!changed)fail(409,'Please reload this request.');
    if(workflowReady(env))schedule(drain(db,env));
    return json({ok:true});
  }
  fail(405,'Method not allowed.');
}

export async function api(request,{db,env,ip,schedule}){
  const url=new URL(request.url);
  const path=url.pathname, method=request.method;
  try{
    if(method!=='GET'&&request.headers.get('Origin')!==url.origin)fail(403,'Please use the website form.');
    if(method==='GET'&&path==='/api/health'){
      await requireSchema(db);
      hoursFor(indiaDate(),env);
      return json({status:'ok'});
    }
    if(path==='/api/enquiries'){
      if(method==='GET'){
        await requireSchema(db);
        return json({delivery:'inbox',email:mailReady(env)});
      }
      if(method==='POST')return await saveLead(db,request,ip,env,schedule);
    }
    if(path==='/api/availability'&&method==='GET'){
      const date=url.searchParams.get('date');
      if(!dateOK(date))fail(400,'Choose a date in the next 90 days.');
      return json(await availability(db,env,date));
    }
    if(path==='/api/orbit'&&method==='POST'){
      await limit(db,'orbit',ip,45,1);
      const {question,section,...extra}=await payload(request);
      if(typeof question!=='string'||!question.trim()||question.length>600)fail(400,'Enter a question of up to 600 characters.');
      if(Object.keys(extra).length||(section!==undefined&&!orbitSections.includes(section)))fail(400,'Unknown chat context.');
      return json(orbitReply(question));
    }
    if(path.startsWith('/api/owner/'))return await owner(db,env,request,url,ip,schedule);
    fail(404,'Unknown API route.');
  }catch(e){
    if(e instanceof Response)return e;
    console.error('CYRUNE service error',path.split('/').slice(0,3).join('/'),e.code||e.name);
    return json({error:'Service temporarily unavailable. Please try again.'},503);
  }
}
