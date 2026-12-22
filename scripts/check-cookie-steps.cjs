const {chromium,expect}=require('@playwright/test');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const url=process.env.PREVIEW_URL||'http://127.0.0.1:4174/';
 try{
 for(const mobile of [false,true]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile});
  const errors=[];p.on('pageerror',err=>errors.push(err.message));
  await p.goto(url+'#nila');
  const active=p.locator('.cookie-story[aria-hidden=false] h2');
  const expectCookie=async name=>{
    await expect(active).toHaveText(name,{timeout:2000});
    await expect(p.locator('.dock-agent[aria-current]')).toHaveAttribute('href','#'+name.toLowerCase());
    await expect(p.locator('.cookie-story[aria-hidden=false]')).toHaveCSS('opacity','1',{timeout:1500});
  };
  await expectCookie('Nila');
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
  for(const name of ['Ori','Milo','Luma','Tavi']){
    await step(1);await expectCookie(name);
  }
  const atEnd=await p.evaluate(()=>scrollY);
  await step(1);
  await expect.poll(()=>p.evaluate(()=>scrollY)).toBeGreaterThan(atEnd);
  await p.locator('.chapter-logo').click();
  await expect(p.locator('.main-dock')).toHaveAttribute('data-section','home');
  await p.locator('.dock-agent[href="#tavi"]').click();
  await expectCookie('Tavi');
  for(const name of ['Luma','Milo','Ori','Nila']){
    await step(-1);await expectCookie(name);
  }
  const atStart=await p.evaluate(()=>scrollY);
  await step(-1);
  await expect.poll(()=>p.evaluate(()=>scrollY)).toBeLessThan(atStart);
  if(!mobile){
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.locator('.dock-agent[href="#milo"]').click();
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
