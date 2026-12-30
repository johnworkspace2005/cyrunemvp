const {chromium,expect}=require('@playwright/test');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const url=process.env.PREVIEW_URL||'http://127.0.0.1:4174/';
 try{
 for(const mobile of [false,true]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile});
  const errors=[];p.on('pageerror',err=>errors.push(err.message));
  await p.goto(url+'#home');
  const active=p.locator('.cookie-story[aria-hidden=false] h2');
  const expectCookie=async name=>{
    await expect(active).toHaveText(name,{timeout:2000});
    await expect(p.locator('.dial-stop[aria-current]')).toHaveAttribute('href','#'+name.toLowerCase());
    await expect(p.locator('.cookie-story[aria-hidden=false]')).toHaveCSS('opacity','1',{timeout:1500});
    const still=await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
    const suffix=still?'.webp':'-motion-hd.webp';
    const portraits=p.locator('.dial-portrait');
    await expect.poll(()=>portraits.evaluateAll(images=>images.filter(i=>i.complete&&i.style.opacity==='1')
        .map(i=>[i.currentSrc.split('/').pop(),i.naturalWidth]))).toEqual([[name.toLowerCase()+suffix,still?1024:768]]);
    await expect(p.locator('.dial-center source')).toHaveCount(1);
  };
  const cdp=await p.context().newCDPSession(p);
  const step=async dir=>{
    if(mobile){
      const touch=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:192,y}]:[]});
      await touch('touchStart',410);
      for(const d of [25,48,100,160,250])await touch('touchMove',410-dir*d);
      await touch('touchEnd');
    }else{
      await p.mouse.move(730,461);
      await p.mouse.wheel(0,dir*100);
    }
    await p.waitForTimeout(290);
  };
  await expect(p.locator('.main-dock')).toHaveAttribute('data-section','home');
  await expect(p.locator('.exterior')).toBeVisible();
  await expect.poll(()=>p.locator('.entry-film').evaluate(video=>video.readyState)).toBeGreaterThanOrEqual(2);
  const reveal=p.evaluate(()=>new Promise(resolve=>{
    const room=document.querySelector('.cookie-interior');
    const portal=document.querySelector('.lens-rings');
    const film=document.querySelector('.entry-film');
    let sawOpening=false;
    const end=performance.now()+2200;
    function sample(){
      const style=getComputedStyle(room);
      const progress=Number(style.opacity);
      if((film.currentTime>.10 && film.hasAttribute('data-playing')) ||
        (Number(getComputedStyle(portal).opacity)>.15 && progress<.96))sawOpening=true;
      if(sawOpening && progress>.99 && document.querySelector('.exterior').style.visibility==='hidden'){
        resolve(true);
      }else if(performance.now()>end)resolve(false);
      else requestAnimationFrame(sample);
    }
    sample();
  }));
  await step(1);
  await expectCookie('Nila');
  await expect(p.locator('.exterior')).toBeHidden();
  await expect(p.locator('.cookie-interior')).toHaveCSS('clip-path','none');
  expect(await reveal).toBe(true);
  if(!mobile){
    await p.locator('.chapter-logo').click();
    await expect(p.locator('.main-dock')).toHaveAttribute('data-section','home');
    await p.waitForTimeout(200);
    // All of these packets represent one trackpad gesture, including its tail.
    await p.evaluate(()=>{
      const stage=document.querySelector('.journey-stage');
      for(const deltaY of [3,8,29,58,82,46,23,11,5,2]){
        stage.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY}));
      }
    });
    await expectCookie('Nila');
    await expect(p.locator('.exterior')).toBeHidden();
    await p.locator('.chapter-logo').click();
    await expect(p.locator('.main-dock')).toHaveAttribute('data-section','home');
    await p.evaluate(()=>scrollTo({top:innerHeight*.7,behavior:'instant'}));
    await p.waitForTimeout(260);
    await step(1);
    await expectCookie('Nila');
    await expect(p.locator('.exterior')).toBeHidden();
  }
  for(const name of ['Ori','Milo','Luma','Tavi']){
    await step(1);await expectCookie(name);
  }
  const atEnd=await p.evaluate(()=>scrollY);
  await step(1);
  await expect.poll(()=>p.evaluate(()=>scrollY)).toBeGreaterThan(atEnd);
  await p.locator('.chapter-logo').click();
  await expect(p.locator('.main-dock')).toHaveAttribute('data-section','home');
  await expect.poll(()=>p.evaluate(()=>scrollY)).toBe(0);
  await expect(p.locator('.exterior')).toBeVisible();
  // Let the mobile chapter's smooth-scroll tail settle before the next click.
  if(mobile)await p.waitForTimeout(300);
  await p.locator('.site-primary [href="#nila"]').click();
  await expectCookie('Nila');
  await p.locator('.dial-stop[href="#tavi"]').click();
  await expectCookie('Tavi');
  for(const name of ['Luma','Milo','Ori','Nila']){
    await step(-1);await expectCookie(name);
  }
  const atStart=await p.evaluate(()=>scrollY);
  await step(-1);
  await expect.poll(()=>p.evaluate(()=>scrollY)).toBeLessThan(atStart);
  if(!mobile){
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.locator('.site-primary [href="#nila"]').click();
    await expectCookie('Nila');
    await p.locator('.dial-stop[href="#milo"]').click();
    await expectCookie('Milo');
    await p.waitForTimeout(190);
    for(const n of [3,7,25,60,89,53,31,18,10,3,1])await p.mouse.wheel(0,n);
    await expectCookie('Luma');
    await p.waitForTimeout(240);
    await p.mouse.wheel(0,-1000);await expectCookie('Milo');
    await p.mouse.wheel(0,900);await expectCookie('Luma');
  }
  expect(errors).toEqual([]);
  console.log(mobile?'Touch':'Wheel','both directions, entry and exit OK');
  await p.close();
 }
 }finally{await browser.close()}
})();
