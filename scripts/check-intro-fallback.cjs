const { chromium, expect } = require('@playwright/test');
const url=process.env.PREVIEW_URL || 'http://127.0.0.1:4173/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const mode of ['blocked','stalled','reduced']){
   const p=await browser.newPage({reducedMotion:mode==='reduced'?'reduce':'no-preference'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/boot-*.mp4',route=>mode==='stalled'?undefined:route.abort());
   await p.goto(url,{waitUntil:'domcontentloaded'});
   await expect(p.locator('.cookie-journey[data-ready="true"]')).toHaveCount(1,{timeout:7500});
   await expect(p.locator('.intro-film')).toHaveCount(0);
   await expect(p.locator('.tower')).toBeVisible();
   expect(errors).toEqual([]);
   await p.close();
   console.log(mode,'passed');
  }
 }finally{await browser.close()}
})();
