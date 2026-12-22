// Run from an isolated directory with public/ and api/ extracted there.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

if (!process.permission || ['net','child','worker','fs.write'].some(scope => process.permission.has(scope))) {
  throw Error('Run with restrictive Node permissions. No network or file writes allowed.');
}
const read = path => readFileSync(path,'utf8');
const sends = [];
globalThis.fetch = async (url, options) => {
  assert.equal(url, 'https://api.resend.com/emails');
  sends.push(JSON.parse(options.body));
  return Response.json({id:'mock-ack'});
};
console.log('Offline check. Network, children, workers and writes denied. Mock email and in-memory SQLite only.');
const worker = (await import(pathToFileURL(resolve('api/server/hostinger-worker.mjs')))).default;

test('public files, entry assets, fallback and Hostinger rewrite patterns', () => {
  assert.deepEqual(readdirSync('public').sort(), ['.htaccess','assets','favicon.svg','index.html']);
  const assets = readdirSync('public/assets',{recursive:true});
  assert.ok(assets.every(file => !/(^|[\\/])\.|\.map$|\.sql|\.env|password|secret/i.test(file)));
  const html = read('public/index.html');
  const linked = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)];
  assert.ok(linked.length >= 3);
  for (const [,path] of linked) assert.ok(readFileSync('public'+path).length > 0);
  const code = assets.filter(f => f.endsWith('.js')).map(f => read('public/assets/'+f)).join('\n');
  for (const text of ['use an email draft','/api/enquiries','/api/owner','/api/availability','/api/orbit']) {
    assert.ok(code.includes(text), text);
  }
  assert.doesNotMatch(code, /RESEND_API_KEY|OWNER_PASSWORD|N8N_WEBHOOK_TOKEN/);
  const rules = read('public/.htaccess');
  const pattern = new RegExp(rules.match(/^RewriteRule (\S+) index\.html /m)[1]);
  for (const page of ['book-demo','privacy','terms','about','owner','contact','tavi']) assert.ok(pattern.test(page));
  for (const file of ['api/enquiries','api/owner/login','assets/missing','server/worker.mjs']) assert.ok(!pattern.test(file));
  assert.ok(rules.includes('^api(?:/|$) - [R=503,L]'));
});

test('production and staging have separate origins, API-only routes, D1 placeholders and schedules', () => {
  for (const stage of ['staging','production']) {
    const config=JSON.parse(read('api/wrangler.'+stage+'.jsonc'));
    const origin=stage==='staging'?'https://preview.cyrunecreative.com':'https://cyrunecreative.com';
    assert.equal(config.name,'cyrune-api-'+stage);
    assert.equal(config.main,'server/hostinger-worker.mjs');
    assert.equal(config.workers_dev,false);
    assert.equal(config.preview_urls,false);
    assert.deepEqual(config.vars,{PUBLIC_ORIGIN:origin});
    assert.deepEqual(config.routes,[{pattern:origin+'/api/*',zone_name:'cyrunecreative.com'}]);
    assert.deepEqual(config.triggers.crons,['* * * * *']);
    assert.deepEqual(config.d1_databases,[{binding:'DB',database_name:'cyrune-'+stage,
      database_id:'REPLACE_WITH_'+stage.toUpperCase()+'_D1_ID',migrations_dir:'server/migrations'}]);
  }
});

test('API refuses other hosts, non-API paths, HTTP and incomplete setup', async () => {
  const env={PUBLIC_ORIGIN:'https://stage.invalid'};
  for (const path of ['http://stage.invalid/api/health','https://other.invalid/api/health','https://stage.invalid/owner']) {
    assert.equal((await worker.fetch(new Request(path),env,{})).status,404);
  }
  const request = new Request(env.PUBLIC_ORIGIN+'/api/enquiries');
  for(const settings of [{},{DB:{}},{DB:{},OWNER_PASSWORD:'short'},{OWNER_PASSWORD:'x'.repeat(20)}]) {
    assert.equal((await worker.fetch(request,{...env,...settings},{})).status,503);
  }
});

test('booking, slot, private owner inbox and scheduled delivery in the extracted Worker', async t => {
  const sqlite = new DatabaseSync(':memory:');
  t.after(()=>sqlite.close());
  for(const name of ['0001','0002']) sqlite.exec(read('api/server/migrations/'+name+'.sql'));
  const DB={prepare(query){
    const statement=sqlite.prepare(query);
    const bind=(...args)=>({bind,first:async()=>statement.get(...args)??null,
      all:async()=>({results:statement.all(...args)}),run:async()=>({meta:statement.run(...args)})});
    return bind();
  }};
  const origin='https://stage.invalid';
  const env={DB,PUBLIC_ORIGIN:origin,OWNER_PASSWORD:'x'.repeat(20)};
  const queue=[];
  const ctx={waitUntil:promise=>queue.push(promise)};
  const call=(path,data,headers={})=>worker.fetch(new Request(origin+'/api/'+path,{
    method:data?'POST':'GET',body:data?JSON.stringify(data):undefined,
    headers:{Origin:origin,'Content-Type':'application/json','Idempotency-Key':crypto.randomUUID(),...headers}
  }),env,ctx);
  assert.deepEqual(await (await call('health')).json(),{status:'ok'});
  assert.deepEqual(await (await call('enquiries')).json(),{delivery:'inbox',email:false});
  const date=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
  const available=async()=> (await (await call('availability?date='+date)).json()).available;
  const time=(await available())[0];
  assert.ok(time);
  const body={kind:'Demo',name:'Test Visitor',business:'Fictional',email:'sample@example.invalid',
    industry:'Studio',message:'Offline demo',phone:'+91 90000 00000',team:'Nila',consent:true,date,time};
  assert.equal((await call('enquiries',body,{Origin:'https://other.invalid'})).status,403);
  assert.equal((await call('enquiries',body)).status,202);
  assert.equal((await available()).includes(time),false);
  assert.equal((await call('enquiries',body)).status,409);
  assert.equal((await call('owner/requests')).status,401);
  const login=await call('owner/login',{password:env.OWNER_PASSWORD});
  assert.equal(login.status,200);
  const session=login.headers.get('set-cookie');
  assert.match(session,/^__Host-cyrune_owner=.*HttpOnly.*Secure/);
  const auth={Cookie:session.split(';')[0]};
  const inbox=await (await call('owner/requests',null,auth)).json();
  assert.equal(inbox.items.length,1);
  assert.equal(inbox.recipient,'info@cyrunecreative.com');
  assert.equal((await call('owner/logout',{},auth)).status,200);
  assert.equal((await call('owner/requests',null,auth)).status,401);
  assert.equal(sends.length,0);
  for(let i=0;i<2;i++){
    worker.scheduled(null,{...env,RESEND_API_KEY:'mock-only'},ctx);
    await Promise.all(queue.splice(0));
  }
  assert.equal(sends.length,1);
  assert.deepEqual(sends[0].to,['info@cyrunecreative.com']);
  assert.equal(sends[0].reply_to,body.email);
  assert.equal(sends[0].from,'CYRUNE Website <website@cyrunecreative.com>');
});
