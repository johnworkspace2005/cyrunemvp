const {chromium,expect}=require('@playwright/test');
(async()=>{
 const url=process.env.PREVIEW_URL||'http://127.0.0.1:4174/';
 const origin=new URL(url).origin;
 if(new URL(url).hostname!=='127.0.0.1')throw Error('Use a local preview only');
 const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
 try{
 for(const width of [1440,390]){
  const context=await browser.newContext({serviceWorkers:'block',viewport:{width,height:width===390?844:900},hasTouch:width===390,isMobile:width===390,reducedMotion:'reduce'});
  context.setDefaultTimeout(9000);
  const p=await context.newPage();
  const errors=[];context.on('weberror',err=>errors.push(err.error().message));
  await context.route('**/*',route=>{
    const request=route.request();
    return request.method()==='GET'&&new URL(request.url()).origin===origin?route.continue():route.abort();
  });
  async function follow(page,link){
    const previous=page.url(),href=await link.getAttribute('href');
    const [next]=await Promise.all([page.waitForEvent('popup'),link.click()]);
    await next.waitForURL(new URL(href,previous).href,{waitUntil:'domcontentloaded'});
    expect(page.url()).toBe(previous);
    expect(await next.evaluate(()=>window.opener===null)).toBe(true);
    return next;
  }
  const posts=[];
  let delivery='draft';
  // Exercise the static fallback and transient errors without creating any leads.
  await context.route(origin+'/api/enquiries',async route=>{
    const req=route.request();
    if(req.method()==='GET')return route.fulfill({json:{delivery}});
    const id=req.headers()['idempotency-key'];
    posts.push({id,data:req.postDataJSON()});
    return posts.length===1?route.fulfill({status:502,json:{error:'Test error'}}):route.fulfill({status:202,json:{request_id:id,reference:'ABCDEF12',state:'queued'}});
  });
  await p.goto(url+'#book-demo');
  await expect(p.locator('.main-dock')).toHaveAttribute('data-section','book-demo');
  await p.locator('.booking .action').click();
  let enquiryPage,dialog=p.locator('.enquiry-sheet');
  await expect(dialog.getByText('Open email app')).toBeVisible();
  await expect(dialog).toContainText('info@cyrunecreative.com');
  await p.screenshot({path:'review/contact-'+width+'.jpg',quality:92});
  expect(await dialog.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThan(2);
  await p.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  delivery='inbox';
  await context.route(origin+'/api/availability?*',route=>route.fulfill({json:{available:['12:30']}}));
  const fill=async()=>{
    for(const [name,value] of Object.entries({name:'Demo Person',business:'Test Co',email:'example@example.invalid',phone:'+91 90000 00000',message:'A sample question.'}))
      await dialog.locator('[name='+name+']').fill(value);
    await dialog.locator('[name=industry]').selectOption('Travel');
    await dialog.getByRole('checkbox').check();
  };
  for(const kind of ['Demo','Callback','Enquiry']){
    if(kind==='Demo')await p.locator('.booking .action').click();
    if(kind==='Callback')await p.locator('.booking .callback').click();
    if(kind==='Enquiry'){
      enquiryPage=await follow(p,p.locator('.end-info a[href="/contact"]'));
      dialog=enquiryPage.locator('.inline-request');
    }
    await expect(dialog.getByRole('button',{name:kind,exact:true})).toHaveAttribute('aria-pressed','true');
    await fill();
    if(kind==='Demo'){
      await dialog.locator('[name=date]').fill(new Date(Date.now()+86400000*3).toISOString().slice(0,10));
      await dialog.locator('[name=time]').selectOption('12:30');
    }
    const send=dialog.getByRole('button',{name:'Send request'});
    await send.click();
    if(kind==='Demo'){
      await expect(dialog.getByRole('alert')).toBeVisible();
      await send.click();
      expect(posts[1].id).toBe(posts[0].id);
    }
    await expect(dialog).toContainText('Request received');
    expect(posts.at(-1).data.kind).toBe(kind);
    expect(posts.at(-1).data.email).toBe('example@example.invalid');
    if(kind==='Enquiry'){
      const home=await follow(enquiryPage,dialog.getByRole('link',{name:'Done'}));
      await home.close();
      await enquiryPage.close();
      await p.bringToFront();
    }else await dialog.getByRole('button',{name:'Done'}).click();
  }
  await expect(p.locator('.end-info a').first()).toHaveAttribute('href','mailto:info@cyrunecreative.com');
  await context.route(origin+'/api/orbit',route=>route.fulfill({json:{text:'Contact info@cyrunecreative.com',action:'contact'}}));
  await p.getByRole('button',{name:'Ask CYRUNE'}).click();
  await p.getByLabel('Your question').fill('Contact email');
  await p.getByLabel('Your question').press('Enter');
  await expect(p.locator('.ask-reply')).toContainText('info@cyrunecreative.com');
  const contact=await follow(p,p.locator('.ask-reply a'));
  await expect(contact.locator('.inline-request')).toBeVisible();
  expect(errors).toEqual([]);console.log(width,'draft, demo retry, callback, enquiry and Orbit passed');
  await context.close();
 }
 }finally{await browser.close()}
})();
