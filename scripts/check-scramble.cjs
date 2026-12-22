const {chromium,expect}=require('@playwright/test');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:981}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4173/');
 const text=p.locator('.scrambled-text p');
 const changed=()=>text.evaluate(el=>Array.from(el.querySelectorAll('span[style*="visibility: hidden"]')).filter(s=>s.nextElementSibling.textContent!==s.textContent).length);
 await p.locator('.intro-film').waitFor({state:'visible',timeout:4000});
 await p.locator('.intro-film').waitFor({state:'detached',timeout:18000});
 await expect.poll(changed).toBeGreaterThan(0);
 await expect.poll(changed).toBe(0);
 for(const [width,height] of [[1440,981],[390,844]]){
   await p.setViewportSize({width,height});
   await p.waitForTimeout(350);
   const box=await text.boundingBox();
   await text.hover();await expect.poll(changed).toBeGreaterThan(0);
   await text.click();await p.waitForTimeout(180);
   await text.screenshot({path:'review/scramble-'+width+'.png'});
   await expect.poll(changed).toBe(0);
   expect((await text.boundingBox()).height).toEqual(box.height);
   await text.screenshot({path:'review/resolved-'+width+'.png'});
 }
 expect(errors).toEqual([]);
 console.log('Intro, hover, click and recovery passed');
 }finally{await browser.close()}
})();


