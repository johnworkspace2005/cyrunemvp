const {chromium,expect}=require('@playwright/test');
const {mkdirSync,mkdtempSync,unlinkSync,rmdirSync,existsSync}=require('node:fs');

(async()=>{
 const {website}=await import('../server/node.mjs');
 mkdirSync('review',{recursive:true});
 const folder=mkdtempSync('review/temporary-backend-');
 const config={OWNER_PASSWORD:'Temporary-test-only-credential',DATA_DIR:folder};
 let server,browser;
 const start=async()=>{
   server=website(config);
   await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
   return 'http://127.0.0.1:'+server.address().port;
 };
 const stop=async()=>{if(server?.listening)await new Promise(resolve=>server.close(resolve))};
 try{
  const url=await start();
  browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  for(const width of [1440,390]){
   const p=await browser.newPage({viewport:{width,height:width===390?844:900},hasTouch:width===390,isMobile:width===390,reducedMotion:'reduce'});
   p.setDefaultTimeout(9000);
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   p.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400&&r.status()!==401)errors.push(r.status()+' '+r.url())});
   const date=new Date(Date.now()+(width===390?3:2)*86400000).toISOString().slice(0,10);
   const button=name=>p.getByRole('button',{name,exact:true});
   const fit=async()=>expect(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThan(2);
   await p.goto(url+'/#book-demo');
   await expect(p.locator('#book-demo')).toBeInViewport();
   await p.getByRole('button',{name:'Choose a demo time'}).click();
   await expect(p.getByRole('dialog')).toBeVisible();
   await p.keyboard.press('Escape');
   await expect(p.getByRole('dialog')).toHaveCount(0);
   for(const kind of ['Demo','Callback','Enquiry']){
     if(kind==='Demo')await p.locator('.site-footer').getByRole('link',{name:'Book a demo',exact:true}).click();
     else await p.goto(url+(kind==='Callback'?'/contact?type=callback#request':'/contact'));
     const form=p.locator('.inline-request');
     if(kind==='Enquiry')await expect(form.locator('.enquiry-types')).toHaveCount(0);
     else{
       await expect(form.getByRole('button',{name:kind,exact:true})).toHaveAttribute('aria-pressed','true');
       await expect(form.locator('.enquiry-types button')).toHaveCount(2);
     }
     const field=name=>form.locator('[name='+name+']');
     const phone={Demo:'+91 90000 00000',Callback:'+44 20 7946 0958',Enquiry:'+1 202 555 0144'}[kind];
     for(const [name,value] of Object.entries({name:'Client '+width,email:'preview-'+width+'@example.invalid',phone}))
       await field(name).fill(value);
     if(kind==='Enquiry'){
       await field('business').fill('Studio '+width);
       await field('industry').selectOption('Travel');
       await field('message').fill('Example client message');
     }
     if(kind==='Demo'){
       await field('date').fill(date);
       await expect(field('time')).toBeEnabled();
       await field('time').selectOption('12:30');
     }
     await form.getByRole('checkbox').check();
     await button('Send request').click();
     await expect(form).toContainText('Request received');
     await expect(form).toContainText(/Reference [A-F0-9]{8}/);
     await expect(form).toContainText('info@cyrunecreative.com');
   }
   await p.goto(url+'/#home');
   await button('Ask CYRUNE').click();
   await p.getByLabel('Your question').fill('Contact email');
   await p.getByLabel('Your question').press('Enter');
   await expect(p.locator('.ask-reply')).toContainText('info@cyrunecreative.com');
   console.log(width,'three public submission types and Orbit passed');
   for(const path of ['/privacy','/terms','/owner']){
     await p.goto(url+path);
     await expect(p.locator('h1')).toBeVisible();
     await fit();
   }
   await p.getByLabel('Owner password').fill(config.OWNER_PASSWORD);
   await button('Sign in').click();
   await p.getByLabel('Search requests').fill('preview-'+width+'@example.invalid');
   const rows=p.locator('.office-row');
   await expect(rows).toHaveCount(3);
   await fit();
   await p.screenshot({path:'review/office-'+width+'.jpg',quality:86});
   await rows.filter({hasText:'Demo'}).first().click();
   await p.getByLabel('Private notes').fill('Called the client');
   await p.locator('select[name=status]').selectOption('confirmed');
   await button('Save changes').click();
   const ics=p.getByText('Download calendar event');
   await expect(ics).toBeVisible();
   const event=await p.request.get(url+await ics.getAttribute('href'));
   expect(await event.text()).toContain('STATUS:CONFIRMED');
   await fit();
   await button('Calendar').click();
   await p.getByLabel('Calendar day').fill(date);
   await expect(p.locator('.office-time').filter({hasText:'confirmed'})).toHaveCount(1);
   const time=p.locator('.office-time').filter({hasText:'10:30'});
   await time.getByText('Block').click();
   await time.getByText('Reopen').click();
   await expect(time).toContainText('Block');
   await fit();
   await button('Reports').click();
   await expect(p.locator('.office-report')).toContainText('Callback');
   await fit();
   await button('Sign out').click();
   await expect(p.getByLabel('Owner password')).toBeVisible();
   expect(errors).toEqual([]);
   console.log(width,'legal pages, owner search, decision, ICS, calendar, reports and logout passed');
   await p.close();
  }
  const {snapshot}=await import('../server/backup.mjs');
  const {DatabaseSync}=require('node:sqlite');
  const {dirname}=require('node:path');
  const copy=await snapshot(folder);
  const db=new DatabaseSync(copy,{readOnly:true});
  try{
    expect(db.prepare('SELECT count(*) AS n FROM leads').get().n).toBe(6);
    expect(db.prepare('SELECT count(*) AS n FROM jobs').get().n).toBe(8);
  }finally{db.close()}
  unlinkSync(copy);
  rmdirSync(dirname(copy));
  rmdirSync(dirname(dirname(copy)));
  console.log('Live backup validated with six requests and eight notifications.');
  await stop();
  const base=await start();
  const auth=await fetch(base+'/api/owner/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({password:config.OWNER_PASSWORD})});
  const restored=await fetch(base+'/api/owner/requests',{headers:{Cookie:auth.headers.get('set-cookie').split(';')[0]}});
  const inbox=await restored.json();
  expect(inbox.stats.total).toBe(6);
  expect(inbox.stats.booked).toBe(2);
  expect(inbox.items.every(i=>i.mail==='pending')).toBe(true);
  for(const path of ['/.env','/server/api.mjs','/owner-password.txt','/../cyrune.sqlite'])expect((await fetch(base+path)).status).toBe(404);
  expect((await fetch(base+'/assets/cookies-studio/boot-small-v2.mp4',{headers:{Range:'bytes=0-63'}})).status).toBe(206);
  console.log('Restart persistence, static access restrictions and intro playback range passed.');
 }finally{
  await browser?.close();
  await stop();
  for(const suffix of ['','-wal','-shm']){
    const file=folder+'/cyrune.sqlite'+suffix;
    if(existsSync(file))unlinkSync(file);
  }
  try{rmdirSync(folder)}catch{console.warn('Review remaining temporary files in',folder)}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
