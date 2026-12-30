// The hero, orbit and automation panels: node scripts/check-hero.cjs with a preview or `npm start` running.
const {chromium,expect}=require('@playwright/test');
const url=process.env.PREVIEW_URL||'http://127.0.0.1:4173/';
const cookies=['Nila','Ori','Milo','Luma','Tavi'];

async function run(browser,name,width,height,touch=false,reduced=false){
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:reduced?'reduce':'no-preference'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url);
  const heading=page.getByRole('heading',{level:1});
  await expect(heading).toHaveText('AI employees that run your customer desk');
  await expect(heading).toBeInViewport();
  const [dock,title]=await Promise.all([page.locator('.chapter-nav').boundingBox(),heading.boundingBox()]);
  expect(title.y).toBeGreaterThanOrEqual(dock.y+dock.height-4);
  // The original building and robots, each linked to its own page.
  await expect(page.locator('.hero .tower')).toHaveAttribute('src','/assets/tower-lit-0.webp');
  await expect.poll(()=>page.locator('.hero .tower').evaluate(e=>e.complete&&e.naturalWidth)).toBeGreaterThan(0);
  for(const cookie of cookies){
    const slug=cookie.toLowerCase();
    await expect(page.locator('.bot[href="/cookies/'+slug+'"] img')).toHaveAttribute('src','/assets/cookies-studio/'+slug+'.webp');
    await expect(page.locator('.jobs a[href="/cookies/'+slug+'"]')).toBeVisible();
  }
  const bot=page.locator('.bot').nth(1),place=()=>bot.evaluate(e=>e.style.transform);
  // The orbit rests while it is off screen, so bring it into view first.
  await page.locator('.skyline').scrollIntoViewIfNeeded();
  const before=await place();
  if(reduced){await page.waitForTimeout(400);expect(await place(),name).toBe(before)}
  else{
    await expect.poll(place,{message:name+' orbit should move'}).not.toBe(before);
    await page.getByRole('button',{name:'Pause motion'}).click();
    await page.waitForTimeout(100);const held=await place();await page.waitForTimeout(250);
    expect(await place(),name).toBe(held);
  }
  // Every automation opens, one at a time, and shows its own run.
  for(const [i,cookie] of cookies.entries()){
    const panel=page.locator('#'+cookie.toLowerCase());
    if(width>960&&height>=620){
      await page.evaluate(i=>{const e=document.querySelector('.automations');window.scrollTo({top:e.getBoundingClientRect().top+scrollY+(e.offsetHeight-innerHeight)*(i+.5)/5,behavior:'instant'})},i);
    }else if(i)await panel.locator('.panel-tab').click();
    await expect(panel).toHaveAttribute('data-open','true');
    await expect(page.locator('.panel[data-open=true]')).toHaveCount(1);
    await expect(panel.locator('.flow li')).toHaveCount(4);
    await expect(panel.locator('.flow li').last()).toBeVisible();
  }
  await page.waitForTimeout(1500);
  const open=page.locator('#tavi'),[frame,flow]=await Promise.all([open.boundingBox(),open.locator('.window').boundingBox()]);
  expect(flow.y+flow.height).toBeLessThanOrEqual(frame.y+frame.height+1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  expect(errors).toEqual([]);
  console.log(name,'hero, orbit, links and five automations passed');
  await context.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    await Promise.all([run(browser,'desktop',1440,900),run(browser,'laptop',1366,660),run(browser,'mobile',390,844,true)]);
    await Promise.all([run(browser,'small',320,568,true),run(browser,'tablet',820,1180,true),run(browser,'reduced motion',1280,800,false,true)]);
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
