const {chromium,expect}=require('@playwright/test');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try {
const page=await browser.newPage();
page.on('console',m=>console.log(m.text().slice(0,300)));const errors=[];page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
for(const [name,width,height] of [['desktop',1440,981],['mobile',390,844],['tablet',768,1024]]){
 await page.setViewportSize({width,height});
 await page.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4173/',{waitUntil:'networkidle',timeout:10000});
 const film=page.locator('.intro-film video');
 await expect.poll(()=>film.evaluate(v=>!v.paused && v.currentTime>2.5),{timeout:7000,intervals:[100]}).toBeTruthy();
 await expect(page.locator('.tower,cy-tunnel-gallery')).toHaveCount(0);
 await page.screenshot({path:'review/'+name+'-intro.png'});
 await page.mouse.wheel(0,700);
 await page.locator('.title-reveal').waitFor(); await page.waitForTimeout(1500);
 await page.screenshot({path:'review/'+name+'-title.png'});
 await expect(page.locator('.intro-film')).toHaveCount(0,{timeout:6000});
 expect(await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('gallery-stage')))).toBe(false);
 expect(await page.evaluate(()=>scrollY)).toBe(0);
 const heading=page.getByRole('heading',{name:'CYRUNE'});
 await expect(heading).toBeVisible();
 const canvas=heading.locator('canvas');
 const before=await canvas.evaluate(c=>c.toDataURL());
 await canvas.hover({timeout:3000});
 await page.waitForTimeout(650);
 expect(await canvas.evaluate(c=>c.toDataURL())).not.toEqual(before);
 await page.screenshot({path:'review/'+name+'-tech.png'});
 await canvas.click();
 await page.mouse.move(2,2);
 await page.waitForTimeout(1200);
 await expect(page.locator('.tower')).toHaveJSProperty('complete',true);
 expect(await page.locator('.tower').evaluate(e=>e.naturalWidth)).toBeGreaterThan(0);
 await expect(page.locator('.models-ready .bot')).toHaveCount(5); const spin=page.locator('.bot').first();
 const initial=await spin.evaluate(e=>getComputedStyle(e).transform);
 await page.waitForTimeout(150);
 expect(await spin.evaluate(e=>getComputedStyle(e).transform)).not.toEqual(initial);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 await page.keyboard.press('Space');
 const frozen=await spin.evaluate(e=>getComputedStyle(e).transform);
 await page.waitForTimeout(220);
 expect(await spin.evaluate(e=>getComputedStyle(e).transform)).toEqual(frozen);
 await page.screenshot({path:'review/'+name+'.png'});
 await page.locator('.telemetry').click({timeout:2000});
 for(const agent of ['Nila','Ori','Milo','Luma','Tavi']){
   await page.getByRole('dialog').getByRole('button',{name:agent}).click();
   await expect(page.getByRole('heading',{name:agent})).toBeVisible();
 }
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).toHaveCount(0);
}
expect(errors).toEqual([]);console.log('Passed desktop, mobile and tablet checks');
}finally{await browser.close()}
})();
