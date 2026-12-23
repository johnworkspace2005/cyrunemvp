const {chromium,expect}=require('@playwright/test');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1100,height:760},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 const url=process.env.PREVIEW_URL||'http://127.0.0.1:4173';
 await p.goto(url+'/',{waitUntil:'networkidle'});
 await expect(p.locator('html')).not.toHaveClass(/lenis/);
 await p.emulateMedia({reducedMotion:'no-preference'});
 await expect(p.locator('cy-tunnel-gallery')).toHaveCount(0);
 expect(await p.evaluate(()=>customElements.get('cy-tunnel-gallery')===undefined)).toBeTruthy();
 await p.mouse.wheel(0,1140);
 await expect(p.locator('.cookie-story h2')).toBeVisible();
 await expect.poll(()=>p.evaluate(()=>scrollY)).toBe(1140);
 await p.mouse.wheel(0,-1140);
 await expect.poll(()=>p.evaluate(()=>scrollY)).toBe(0);
 await expect(p.locator('.company')).toBeVisible();
 await expect(p.locator('cy-tunnel-gallery')).toHaveCount(0);
 for(const [width,height] of [[1100,760],[390,844],[768,1024]]){
 await p.setViewportSize({width,height});
 for(const t of [.65,1,1.5,2,2.5,3.5,4.5,5.68,3.5,0]){
 await p.evaluate(v=>scrollTo(0,Math.round(v*innerHeight)),t);
 await p.waitForTimeout(190);
 if(t===0){
   const scene=await p.locator('.skyline').boundingBox();
   const tower=await p.locator('.hq').boundingBox();
   expect(Math.abs(tower.x+tower.width*.51-scene.x-scene.width/2)).toBeLessThan(2);
 }
 if(t>1 && t!==2){
 const frame=await p.locator('cy-tunnel-gallery .picture:not([hidden])').boundingBox();
 const copy=await p.locator('.cookie-story').boundingBox();
 expect(frame.x+frame.width<=copy.x || frame.y+frame.height<=copy.y).toBeTruthy();
 expect(copy.y+copy.height).toBeLessThan(height*.92);
 const name=['Nila','Ori','Milo','Luma','Tavi'][Math.floor(t)-1];
 await expect(p.locator('.cookie-story h2')).toHaveText(name);
 await expect(p.locator('cy-tunnel-gallery .picture:not([hidden]) img')).toHaveAttribute('src',url+'/assets/cookies-gloss/'+name.toLowerCase()+'.png');
 }
 await p.screenshot({path:'review/tunnel-'+width+'-'+t+'.png'});
 }
 console.log(width,'passed');
 }
 expect(errors).toEqual([]);
 }finally{await browser.close()}
})();
