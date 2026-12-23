import test from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../server/api.mjs';
import { openDatabase, websiteOrigin } from '../server/node.mjs';
import { runtime, privateDirectory, managedMailSettings } from '../server/hostinger-node.mjs';
import { spacemailSender } from '../server/spacemail.mjs';
import { createTransport } from 'nodemailer';
import { drain, maintain } from '../server/delivery.mjs';
import { indiaDate } from '../src/data/enquiries.js';
import { validOrbitReply } from '../src/data/orbit.js';
import worker from '../server/worker.mjs';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

// Requests are in-memory Web API objects. Fail closed if a test forgets to supply a mock transport.
const network=test.mock.method(globalThis,'fetch',()=>{throw new Error('Unexpected network request')});
test.after(()=>assert.equal(network.mock.callCount(),0));

const password='Test-only-passphrase-01';
const date=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
const demo={name:'Demo Visitor',kind:'Demo',phone:'+91 90000 00000',business:'Studio % Test',
  industry:'Travel',email:'demo@example.invalid',date,time:'12:30',message:'Need a demo',team:'Nila, Ori',consent:true};
const env={OWNER_PASSWORD:password};
const mailbox='info@cyrunecreative.com';
const smtpConfig={CYRUNE_EMAIL_ENABLED:'true',SPACEMAIL_PASSWORD:'offline fixture'};
const accepted=()=>({accepted:[mailbox],rejected:[],response:'250 2.0.0 queued'});
const mockedMail=sendMail=>({sendOwnerEmail:spacemailSender(smtpConfig,()=>({sendMail}))});
const origin='http://localhost';
test('Hostinger aliases share storage but accept writes only from the matching HTTPS origin', async t=>{
  const aliases=['example.invalid','www.example.invalid'];
  const config=runtime('preview.invalid','test-data',{},aliases);
  assert.equal(config.OWNER_SETUP_PENDING,true);
  assert.equal(config.OWNER_PASSWORD,undefined);
  assert.equal(config.sendOwnerEmail,undefined);
  assert.equal(privateDirectory('preview.invalid','/home/test'),privateDirectory('preview.invalid','/home/test/domains/preview.invalid'));
  assert.throws(()=>runtime('preview.invalid','test-data',{},['example.invalid/other']));
  for(const host of ['example.invalid.evil.invalid','untrusted.invalid','example.invalid:4000',undefined])
    assert.equal(websiteOrigin(config,host),null);
  assert.equal(websiteOrigin(config,'WWW.EXAMPLE.INVALID:443'),'https://www.example.invalid');
  const {db,close}=openDatabase(':memory:');
  t.after(close);
  for(const host of ['preview.invalid', ...aliases]){
    const expected='https://'+host;
    const base=websiteOrigin(config,host);
    assert.equal(base,expected);
    for(const originHeader of [expected,'http://'+host,host===aliases[0]?'https://preview.invalid':'https://example.invalid']){
      const req=new Request(base+'/api/orbit',{method:'POST',headers:{Origin:originHeader,'Content-Type':'application/json'},body:JSON.stringify({question:'What is CYRUNE?'})});
      const res=await api(req,{db,env:config,ip:'test'});
      assert.equal(res.status,originHeader===expected?200:403);
    }
  }
});
function setup(t){
  const {db,close}=openDatabase(':memory:');
  t.after(close);
  let cookie='';
  async function call(path,body,options={}){
    const method=options.method||(body?'POST':'GET');
    const headers={Origin:origin,Cookie:cookie,'Idempotency-Key':crypto.randomUUID(),'Content-Type':'application/json',...options.headers};
    const res=await api(new Request(origin+'/api/'+path,{headers,method,body:body&&JSON.stringify(body)}),
      {db,env:options.env||env,ip:'127.0.0.1',schedule:options.schedule||(()=>assert.fail('Tests must not contact real providers'))});
    const result=res.headers.get('Content-Type')?.includes('json')?await res.json():await res.text();
    if(options.expect)assert.equal(res.status,options.expect,JSON.stringify(result));
    return {result,res};
  }
  async function login(){
    const {res}=await call('owner/login',{password},{expect:200});
    const value=res.headers.get('Set-Cookie');
    assert.match(value,/HttpOnly; SameSite=Strict/);
    cookie=value.split(';')[0];
  }
  const get=async(path,expect=200)=>(await call(path,null,{expect})).result;
  const post=async(body=demo,expect=202,id=crypto.randomUUID())=>(await call('enquiries',body,{expect,headers:{'Idempotency-Key':id}})).result;
  return {db,call,get,post,login};
}

test('public availability and request validation',async t=>{
  const {get,post,call,db}=setup(t);
  assert.equal((await get('health')).status,'ok');
  assert.equal((await get('enquiries')).email,false);
  assert.equal((await get('availability?date='+date)).available.length,19);
  for(const d of ['2024-02-31','2099-01-01','bad'])await get('availability?date='+d,400);
  for(const invalid of [{consent:false},{website:'spam'},{kind:'Unknown'},{time:'11:45'},{team:'Guest'},
    {email:'bad@example.invalid?subject=spam'},{phone:'000'},{kind:'Enquiry',message:''},{date:'2099-01-01'}]){
    await post({...demo,...invalid},400);
  }
  await call('enquiries',demo,{headers:{Origin:'https://external.invalid'},expect:403});
  await call('enquiries',{message:'q'.repeat(8400)},{expect:413});
  assert.equal(db.first('SELECT count(*) AS n FROM leads').n,0);
  const {result}=await call('orbit',{question:'Contact email'},{expect:200});
  assert.match(result.text,/info@cyrunecreative.com/);
});

test('concurrent reservations, retry receipts and conflict handling',async t=>{
  const {call,db,post,get}=setup(t);
  const keys=[crypto.randomUUID(),crypto.randomUUID()];
  const results=await Promise.all(keys.map(id=>call('enquiries',demo,{headers:{'Idempotency-Key':id}})));
  assert.deepEqual(results.map(r=>r.res.status).sort(),[202,409]);
  const ok=results.find(r=>r.res.status===202).result;
  assert.deepEqual(await post(demo,202,ok.request_id),ok);
  await post({...demo,name:'Changed'},409,ok.request_id);
  assert.equal(db.first('SELECT count(*) AS n FROM jobs').n,1);
  assert.equal((await get('availability?date='+date)).available.includes(demo.time),false);
});

test('owner authentication, password rotation, logout, expiry and throttling',async t=>{
  const {get,login,db,call}=setup(t);
  await get('owner/requests',401);
  await call('owner/login',{password:'wrong'},{expect:401});
  await login();
  await get('owner/requests');
  await call('owner/requests',null,{env:{OWNER_PASSWORD:password+'!'},expect:401});
  await call('owner/logout',null,{method:'POST',expect:200});
  await get('owner/requests',401);
  await login();
  db.write('UPDATE sessions SET expires=0');
  await maintain(db,env);
  await get('owner/requests',401);
  for(let i=1;i<=6;i++)await call('owner/login',{password:'wrong'},{expect:i===6?429:401});
});

test('owner calendar, reservations, version checks, history, reminders and cancellation',async t=>{
  const {login,post,get,call,db}=setup(t);
  await login();
  const slot=date+'T'+demo.time;
  const block=async(block,expect=200)=>call('owner/calendar',{slot,block},{expect});
  await block(true);
  await post(demo,409);
  assert.deepEqual((await get('owner/calendar?date='+date)).blocked,[demo.time]);
  await block(false);
  await post();
  await block(true,409);
  const {items}=await get('owner/requests?filter=demos&search=%25');
  assert.equal(items.length,1);
  const path='owner/requests/'+items[0].id;
  const patch=(status,version,expect=200)=>call(path,{status,version,note:'Private note'},{method:'PATCH',expect});
  await get(path+'/calendar.ics',409);
  await patch('confirmed',1);
  await patch('closed',1,409);
  assert.equal((await get('owner/requests?filter=confirmed')).stats.booked,1);
  const ics=await get(path+'/calendar.ics');
  assert.ok(ics.includes('DTSTART:'+date.replaceAll('-','')+'T070000Z'));
  assert.ok(!ics.includes('Private note'));
  assert.equal((await get(path)).activity.length,2);
  assert.equal(db.first("SELECT state FROM jobs WHERE event='reminder'").state,'pending');
  await patch('cancelled',2);
  assert.equal(db.first("SELECT state FROM jobs WHERE event='reminder'").state,'cancelled');
  await patch('confirmed',3,409);
  await post();
});

test('callbacks, support, follow-ups and monthly totals',async t=>{
  const {post,login,get,call,db}=setup(t);
  await post({...demo,kind:'Callback'});
  await post({...demo,kind:'Enquiry',phone:''});
  await login();
  const report=await get('owner/reports');
  assert.equal(report.month,indiaDate().slice(0,7));
  assert.equal(report.daily.length,2);
  const {items}=await get('owner/requests?filter=support');
  assert.equal(items.length,1);
  assert.equal(items[0].slot,null);
  await call('owner/requests/'+items[0].id,{status:'contacted',version:1,note:'Done'},{method:'PATCH',expect:200});
  db.write('UPDATE leads SET created=created-90000000');
  assert.equal((await get('owner/requests?filter=followup')).items.length,1);
  assert.equal((await get('owner/reports')).due.length,1);
  await get('owner/requests?filter=invalid',400);
});

test('Hostinger requires owner access, a mailbox secret and explicit opt-in to send',async t=>{
  const {call}=setup(t);
  const host=vars=>runtime('example.invalid','test-data',vars);
  for(const vars of [smtpConfig,{...env,SPACEMAIL_PASSWORD:'test'},{...env,CYRUNE_EMAIL_ENABLED:'true'},
    {...env,...smtpConfig,CYRUNE_EMAIL_ENABLED:'false'}, {...env,...smtpConfig,SPACEMAIL_PASSWORD:' '}]){
    const config=host(vars);
    assert.equal(config.sendOwnerEmail,undefined);
    assert.equal(config.SPACEMAIL_PASSWORD,undefined);
  }
  const config=host({...env,...smtpConfig});
  assert.equal(typeof config.sendOwnerEmail,'function');
  assert.equal(config.SPACEMAIL_PASSWORD,undefined);
  assert.equal((await call('enquiries',null,{env:config,expect:200})).result.email,true);
});

test('Hostinger processes use the same saved sending flag even with stale environment variables',async t=>{
  const {call}=setup(t);
  const run=async (saved,processFlag,expected)=>{
    const settings=managedMailSettings('/site/cyrune-private',file=>{
      assert.equal(file.replaceAll('\\','/'),'/site/hbuilds/config/.env');
      return saved+'\nOWNER_PASSWORD=unrelated\n';
    });
    assert.equal(settings.OWNER_PASSWORD,undefined);
    const config=runtime('example.invalid','test-data',{...env,...smtpConfig,CYRUNE_EMAIL_ENABLED:processFlag},[],settings);
    assert.equal(config.OWNER_PASSWORD,password);
    assert.equal(config.SPACEMAIL_PASSWORD,undefined);
    assert.equal((await call('enquiries',null,{env:config,expect:200})).result.email,expected);
  };
  await run('CYRUNE_EMAIL_ENABLED="true"\nSPACEMAIL_PASSWORD=fixture','false',true);
  await run('CYRUNE_EMAIL_ENABLED=false\nSPACEMAIL_PASSWORD=fixture','true',false);
  await run('CYRUNE_EMAIL_ENABLED=true','true',false);
  t.mock.method(console,'warn',()=>{});
  assert.deepEqual(managedMailSettings('/site/cyrune-private',()=>{throw Error('missing')}),{});
});

test('Spacemail uses TLS and composes the actual headers with an offline mail stream',async t=>{
  const {db,call}=setup(t);
  let raw;
  const sendOwnerEmail=spacemailSender(smtpConfig,options=>{
    assert.equal(options.secure,true);
    assert.equal(options.tls.rejectUnauthorized,true);
    assert.equal(options.host,'mail.spacemail.com');
    assert.equal(options.port,465);
    assert.equal(options.auth.user,mailbox);
    assert.equal(options.auth.pass,smtpConfig.SPACEMAIL_PASSWORD);
    assert.ok(options.disableUrlAccess && options.disableFileAccess);
    const stream=createTransport({streamTransport:true,buffer:true});
    return {sendMail:async message=>{
      const built=await stream.sendMail(message);
      assert.deepEqual(built.envelope,{from:mailbox,to:[mailbox]});
      raw=built.message.toString();
      return accepted();
    }};
  });
  const tasks=[];
  const receipt=await call('enquiries',{...demo,to:'elsewhere@example.invalid',message:'Hello\nBcc: nobody@example.invalid'},
    {env:{...env,sendOwnerEmail},schedule:p=>tasks.push(p),expect:202});
  assert.equal(receipt.result.notification,'queued');
  await Promise.all(tasks);
  assert.equal(db.first('SELECT state FROM jobs').state,'accepted');
  const head=raw.split('\r\n\r\n')[0];
  assert.match(head,/^From: CYRUNE Website <info@cyrunecreative\.com>/m);
  assert.match(head,/^To: info@cyrunecreative\.com/m);
  assert.match(head,/^Reply-To: demo@example\.invalid/m);
  assert.doesNotMatch(head,/^Bcc:|elsewhere@/im);
  assert.ok(!raw.includes(smtpConfig.SPACEMAIL_PASSWORD));
});

test('delivery succeeds only after acknowledgement, retries with the same ID and restricts recipients',async t=>{
  const {post,db}=setup(t);
  for(const kind of ['Demo','Enquiry','Callback'])await post({...demo,kind,to:'wrong@example.invalid'});
  const calls=[];
  const mail=mockedMail(async message=>{
    calls.push(message);
    if(calls.length===1)throw Object.assign(Error('Temporary failure'),{responseCode:451});
    return accepted();
  });
  await drain(db,{});
  assert.equal(calls.length,0);
  await Promise.all([drain(db,mail),drain(db,mail)]);
  assert.equal(calls.length,3);
  assert.equal(db.first("SELECT count(*) AS n FROM jobs WHERE state='pending'").n,1);
  db.write('UPDATE jobs SET due=0');
  await drain(db,mail);
  assert.equal(calls.length,4);
  assert.equal(calls[0].messageId,calls.at(-1).messageId);
  for(const body of calls){
    assert.equal(body.from.address,mailbox);
    assert.deepEqual(body.to,['info@cyrunecreative.com']);
    assert.equal(body.replyTo.address,demo.email);
    assert.ok(body.text.includes(demo.business));
  }
  assert.equal(db.first("SELECT count(*) AS n FROM jobs WHERE state='accepted'").n,3);
});

test('uncertain SMTP deliveries, failed login and abandoned sends require review without leaking secrets',async t=>{
  const {db,post}=setup(t);
  for(const kind of ['Demo','Enquiry','Callback'])await post({...demo,kind});
  db.write("UPDATE jobs SET state='sending',due=0 WHERE id=1");
  let count=0;
  const mail=mockedMail(async()=>{
    if(++count===1)throw Object.assign(Error('sensitive SMTP response'),{code:'EAUTH'});
    return {messageId:'generated-only',accepted:[mailbox]};
  });
  await maintain(db,mail);
  db.write('UPDATE jobs SET due=0');
  await maintain(db,mail);
  assert.equal(count,2);
  assert.equal(db.first("SELECT count(*) AS n FROM jobs WHERE state='failed' AND provider_id IS NULL").n,3);
  assert.equal(db.first("SELECT count(*) AS n FROM jobs WHERE error LIKE '%sensitive%'").n,0);
});

test('automation events require opt-in at intake and omit private owner notes',async t=>{
  const {db,post}=setup(t);
  await post({...demo,kind:'Enquiry'});
  assert.equal(db.first("SELECT count(*) AS n FROM jobs WHERE channel='workflow'").n,0);
  db.write("INSERT INTO leads(id,request_key,fingerprint,created,updated,kind,details,workflow) VALUES('test','k','h',0,0,'Callback',?,1)",JSON.stringify({...demo,kind:'Callback'}));
  db.write("UPDATE leads SET status='contacted',version=2,note='Private notes here' WHERE id='test'");
  const events=[];
  await drain(db,{N8N_WEBHOOK_URL:'https://example.invalid/test',N8N_WEBHOOK_TOKEN:'test'},async(url,init)=>{
    events.push(JSON.parse(init.body));return Response.json({ok:true});
  });
  assert.deepEqual(events.map(e=>e.event),['received','contacted.2']);
  assert.ok(!JSON.stringify(events).includes('Private notes here'));
});

test('IST midnight, the 90-day limit and custom hours apply to availability and writes',async t=>{
  t.mock.method(Date,'now',()=>Date.parse('2030-04-30T19:00:00Z'));
  const {call,login}=setup(t);
  await login();
  const day='2030-05-01';
  assert.equal(indiaDate(),day);
  assert.equal(indiaDate(90),'2030-07-30');
  const custom={...env,DEMO_WEEKLY_HOURS:JSON.stringify({wed:['09:00','01:00','00:00','09:00']})};
  const invoke=(route,body,expect=200)=>call(route,body,{env:custom,expect});
  const times=async(d,expect)=>(await invoke('availability?date='+d,null,expect)).result.available;
  assert.deepEqual(await times(day),['01:00','09:00']);
  assert.deepEqual(await times('2030-05-02'),[]);
  await times('2030-04-30',400);
  await times('2030-07-30',200);
  await times('2030-07-31',400);
  await invoke('enquiries',{...demo,date:day},409);
  await invoke('enquiries',{...demo,date:day,time:'01:00'},202);
  await invoke('owner/calendar',{slot:day+'T09:00',block:true});
  await invoke('owner/calendar',{slot:day+'T10:00',block:true},400);
  assert.deepEqual(await times(day),[]);
  const {result}=await call('owner/calendar?date='+day,null,{env:{...env,DEMO_WEEKLY_HOURS:'{}'},expect:200});
  assert.equal(result.booked.length,1);
  assert.deepEqual(result.hours,['01:00','09:00']);
  assert.deepEqual(result.available,[]);
});

test('withdrawal records consent history, releases the slot and stops pending and failed work',async t=>{
  const {db,post,login,get,call}=setup(t);
  const receipt=await post({...demo,consentPolicy:'edited',consentAt:99});
  await login();
  const row=(await get('owner/requests')).items[0];
  const path='owner/requests/'+row.id;
  assert.equal(row.details.consentAt,row.created);
  assert.equal(row.details.consentPolicy,'website-contact-v1');
  const change=(status,version,expect=200)=>call(path,{version,status,note:''},{method:'PATCH',expect});
  await change('confirmed',1);
  db.write("INSERT INTO jobs(lead_id,channel,event,due,state) VALUES(?,'workflow','received',0,'failed')",row.id);
  await change('withdrawn',1,409);
  assert.equal((await get('owner/requests?filter=failed')).items.length,1);
  await change('withdrawn',2);
  const detail=await get(path);
  assert.equal(detail.details.consent,false);
  assert.equal(detail.details.withdrawnAt,detail.updated);
  assert.ok(detail.activity.some(entry=>entry.event==='Contact permission withdrawn'));
  assert.equal(detail.jobs.length,3);
  assert.ok(detail.jobs.every(j=>j.state==='cancelled'&&!j.retryable));
  assert.equal((await get('owner/requests?filter=withdrawn')).items.length,1);
  assert.equal((await get('owner/requests?filter=failed')).failed,0);
  await call(path+'/retry',{job:detail.jobs[0].id},{expect:409});
  await get(path+'/calendar.ics',409);
  await post(demo,409,receipt.request_id);
  assert.ok((await get('availability?date='+date)).available.includes(demo.time));
});

test('expired leases and cancelled reminders cannot send obsolete notifications',async t=>{
  const {db,post,login,get,call}=setup(t);
  await login();
  await post();
  const path='owner/requests/'+(await get('owner/requests')).items[0].id;
  const change=(status,version)=>call(path,{version,status,note:''},{method:'PATCH',expect:200});
  await change('confirmed',1);
  // Run the receipt first. Cancel during its in-flight mock, before the
  // worker reclaims the second job. Already dispatched calls cannot be recalled.
  db.write("UPDATE jobs SET due=0 WHERE event='received'");
  db.write("UPDATE jobs SET state='sending',due=1 WHERE event='reminder'");
  const sent=[];
  await drain(db,mockedMail(async message=>{
    sent.push(message.subject);
    await change('cancelled',2);
    return accepted();
  }));
  assert.equal(sent.length,1);
  assert.match(sent[0],/Demo request/);
  assert.equal(db.first("SELECT state FROM jobs WHERE event='reminder'").state,'cancelled');
  db.write("UPDATE jobs SET state='failed' WHERE event='reminder'");
  await maintain(db,{});
  assert.equal(db.first("SELECT state FROM jobs WHERE event='reminder'").state,'cancelled');
});

test('provider errors back off, expose failed jobs and retry only the selected notification',async t=>{
  const {db,post,login,get,call}=setup(t);
  await login();
  await post();
  const mock=t.mock.fn(async()=>accepted());
  const config={...env,...mockedMail(mock)};
  const path='owner/requests/'+(await get('owner/requests')).items[0].id;
  for(const minutes of [1,5,15,60,180,360,0]){
    db.write('UPDATE jobs SET due=0');
    const start=Date.now();
    await drain(db,mockedMail(async()=>{throw Object.assign(Error('Busy'),{responseCode:421})}));
    const job=db.first('SELECT state,due FROM jobs');
    assert.equal(job.state,minutes?'pending':'failed');
    assert.ok(job.due>=start+minutes*60000&&job.due<=Date.now()+minutes*60000);
  }
  const {result}=await call(path,null,{env:config,expect:200});
  const job=result.jobs[0].id;
  assert.ok(result.jobs[0].retryable);
  assert.equal((await get(path)).jobs[0].retryable,false);
  await call(path+'/retry',{job},{expect:409});
  await post({...demo,kind:'Callback'});
  const tasks=[];
  const retry=expect=>call(path+'/retry',{job},{env:config,expect,schedule:p=>tasks.push(p)});
  await retry(202);
  await Promise.all(tasks);
  assert.equal(mock.mock.callCount(),1);
  assert.equal((await get(path)).jobs[0].state,'accepted');
  assert.equal(db.first("SELECT count(*) AS n FROM jobs WHERE state='pending'").n,1);
  await retry(409);
  db.write("UPDATE jobs SET state='failed',started=? WHERE id=?",Date.now()-24*3600000,job);
  await retry(409);
});

test('Orbit returns fixed actions, rejects unknown context and never captures a lead',async t=>{
  const {db,call}=setup(t);
  for(const [question,action] of [['How much?','book_demo'],['Who handles appointments?','walkthrough'],
    ['Your name?','none'],['Contact email','contact'],['I need a callback','book_demo']]){
    const {result}=await call('orbit',{question,section:'home'},{expect:200});
    assert.ok(validOrbitReply(result));
    assert.equal(result.action,action);
  }
  assert.equal(validOrbitReply({text:'ok',action:'https://example.invalid'}),false);
  assert.equal(validOrbitReply({text:{},action:'contact'}),false);
  await call('orbit',{question:'Test',section:'admin'},{expect:400});
  await call('orbit',{question:'Test',business_id:'sample'},{expect:400});
  await call('orbit',{question:'x'.repeat(601)},{expect:400});
  assert.equal(db.first('SELECT COUNT(*) AS n FROM leads').n,0);
});

test('Worker and scheduled handler use D1-shaped bindings on isolated SQLite',async t=>{
  const sql=new DatabaseSync(':memory:');
  t.after(()=>sql.close());
  for(const file of ['0001','0002'])sql.exec(readFileSync(new URL('../server/migrations/'+file+'.sql',import.meta.url),'utf8'));
  const DB={prepare(query){
    const stmt=sql.prepare(query);
    const bind=(...params)=>({
      bind, first:async()=>stmt.get(...params)??null,all:async()=>({results:stmt.all(...params)}),
      run:async()=>({meta:stmt.run(...params)})
    });
    return bind();
  }};
  const tasks=[],ctx={waitUntil:p=>tasks.push(p)};
  const req=new Request(origin+'/api/enquiries',{method:'POST',body:JSON.stringify(demo),
    headers:{Origin:origin,'Content-Type':'application/json','Idempotency-Key':crypto.randomUUID()}});
  assert.equal((await worker.fetch(req.clone(),{},ctx)).status,503);
  assert.equal((await worker.fetch(req,{DB},ctx)).status,202);
  const res=await worker.fetch(new Request(origin+'/api/availability?date='+date),{DB},ctx);
  assert.equal((await res.json()).available.includes(demo.time),false);
  sql.exec("INSERT INTO blocked_slots VALUES('2000-01-01T11:00')");
  worker.scheduled(null,{DB},ctx);
  await Promise.all(tasks);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM blocked_slots').get().n,0);
  assert.equal(sql.prepare("SELECT state FROM jobs").get().state,'pending');
});

test('readiness and new intake require the full schema, upgrading older records is repeatable',async t=>{
  const {db,post,get}=setup(t);
  const before=await post({...demo,kind:'Enquiry'});
  db.write('DROP TRIGGER lead_withdrawn');
  await get('health',503);
  await get('enquiries',503);
  await post(demo,503);
  assert.equal(db.first('SELECT count(*) AS n FROM leads').n,1);
  assert.equal(db.first('SELECT count(*) AS n FROM jobs').n,1);
  const migration=readFileSync(new URL('../server/migrations/0002.sql',import.meta.url),'utf8');
  for(let run=0;run<2;run++){
    for(const stmt of migration.split(/(?=CREATE TRIGGER)/).filter(sql=>sql.startsWith('CREATE')))db.write(stmt);
  }
  await get('health');
  assert.deepEqual(await post({...demo,kind:'Enquiry'},202,before.request_id),before);
  await post(demo);
});

test('a confirmed demo sends only one simulated reminder at the 30-minute threshold',async t=>{
  const {db,post,login,call,get}=setup(t);
  await login();
  await post();
  const path='owner/requests/'+(await get('owner/requests')).items[0].id;
  const sent=[];
  const transport=mockedMail(async message=>{
    sent.push(message);
    return accepted();
  });
  const run=()=>drain(db,transport);
  await run();
  await call(path,{version:1,status:'confirmed',note:''},{method:'PATCH',expect:200});
  const start=Date.parse(date+'T12:30:00+05:30');
  let now=start-1800001;
  t.mock.method(Date,'now',()=>now);
  await run();
  assert.equal(sent.length,1);
  now++;
  await Promise.all([run(),run()]);
  assert.equal(sent.length,2);
  assert.match(sent[1].subject,/Upcoming confirmed demo/);
  assert.deepEqual(sent[1].to,['info@cyrunecreative.com']);
  assert.match(sent[1].text,/12:30 IST/);
});
