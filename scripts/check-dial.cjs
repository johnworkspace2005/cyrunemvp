const {chromium,expect}=require('@playwright/test');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4174/');
 await p.locator('.models-ready').waitFor();
 await expect(p.locator('cy-tunnel-gallery')).toHaveCount(0);
 const go=async t=>{await p.evaluate(v=>scrollTo(0,Math.round(innerHeight*v)),t); await p.waitForTimeout(65)};
 await go(1.5);
 const active=p.locator('.cookie-story[aria-hidden=false]');
 await expect(active).toBeVisible();
 await expect(active.locator('h2')).toHaveText('Nila');
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.waitForTimeout(180);
 console.log(await p.evaluate(async()=>{
 const times=[];for(let n=0;n<100;n++){
 times.push(await new Promise(requestAnimationFrame));scrollTo(0,1350+9*n);
 }
 const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
 return {p95:gaps[94],worst:gaps.at(-1),over50:gaps.filter(t=>t>50).length}
 }));
 await p.waitForTimeout(500);await expect(active.locator('h2')).toHaveText('Ori');
 await p.emulateMedia({reducedMotion:'reduce'});
 for(const [width,height] of [[1440,900],[390,844],[768,1024],[320,568],[844,390]]){
 await p.setViewportSize({width,height});
 await go(0);
 for(const j of [0,1,2,3,4,2,0]){
 await go(j+1.5);
 const name=['Nila','Ori','Milo','Luma','Tavi'][j];
 await expect(active.locator('h2')).toHaveText(name);
 await expect(p.locator('.dial-stop[data-active=true] img')).toHaveAttribute('src','/assets/cookies-studio/'+name.toLowerCase()+'.webp');
 const info=await active.locator('p:last-child').boundingBox(),head=await active.locator('h2').boundingBox();
 expect(head.y+head.height).toBeLessThanOrEqual(info.y+1);
 expect(info.y+info.height).toBeLessThanOrEqual(height);
 if(j===0||j===3)await p.screenshot({path:'review/dial-'+width+'-'+j+'.png'});
 }
 await go(0);await expect(p.locator('.exterior')).toBeVisible();
 console.log(width,'ok');
 }
 expect(errors).toEqual([]);
}finally{await b.close()}
})();
