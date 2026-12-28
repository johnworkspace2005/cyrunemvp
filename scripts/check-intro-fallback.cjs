const { chromium, expect } = require('@playwright/test');
const url=process.env.PREVIEW_URL || 'http://127.0.0.1:4173/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const mode of ['blocked','stalled','skip','reduced']){
   const p=await browser.newPage({reducedMotion:mode==='reduced'?'reduce':'no-preference'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/boot-*.mp4',route=>['stalled','skip'].includes(mode)?undefined:route.abort());
   await p.goto(url,{waitUntil:'domcontentloaded'});
   if(mode==='skip')await p.getByRole('button',{name:'Skip intro'}).click();
   if(mode==='blocked'||mode==='stalled')await expect(p.locator('.crt-fallback')).toBeVisible({timeout:4500});
   await expect(p.locator('.cookie-journey[data-ready="true"]')).toHaveCount(1,{timeout:mode==='skip'?2400:14000});
   await expect(p.locator('.intro-film')).toHaveCount(0);
   await expect(p.locator('.tower')).toBeVisible();
   expect(errors).toEqual([]);
   await p.close();
   console.log(mode,'passed');
  }
 }finally{await browser.close()}
})();
