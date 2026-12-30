// How each Cookie works: every path, for every sample business. Set PREVIEW_URL to a running preview.
const {chromium,expect}=require('@playwright/test');
const base=new URL(process.env.PREVIEW_URL||'http://127.0.0.1:4174/').origin;
const paths={Nila:3,Ori:3,Milo:4,Luma:4,Tavi:4};

async function open(browser,width,height,reducedMotion,route='/how-it-works'){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<700,isMobile:width<700,reducedMotion});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+route);
  await page.locator('.engine-window').waitFor();
  return {page,close:async()=>{expect(errors).toEqual([]);await context.close()}};
}
// Step through all 18 paths. The map must follow real connections and fit its panel.
async function everyPath(browser,width,height){
  const {page,close}=await open(browser,width,height,'reduce');
  let walked=0;
  for(const business of width>700?[0,1,2]:[1]){
    await page.locator('[name=engine-business]').selectOption(String(business));
    for(const [cookie,count] of Object.entries(paths)){
      await page.locator('.engine-tabs button',{hasText:cookie}).click();
      await expect(page.locator('.engine-paths button')).toHaveCount(count);
      for(let i=0;i<count;i++){
        const choice=page.locator('.engine-paths button').nth(i);
        await choice.click();await expect(choice).toHaveAttribute('aria-pressed','true');
        const result=await page.evaluate(async()=>{
          const all=s=>[...document.querySelectorAll(s)],problems=[],pause=()=>new Promise(r=>setTimeout(r,25));
          const steps=all('.engine-steps button').length;
          for(let i=0;i<steps;i++){
            all('.engine-steps button')[i].click();await pause();
            if(all('.map [aria-current=step]').length!==1)problems.push('step '+i+' has no single current node');
            if(all('.map .live').length!==i)problems.push('step '+i+' draws '+all('.map .live').length+' connections');
            if(!document.querySelector('.engine-say').textContent.trim())problems.push('step '+i+' has no explanation');
            if(/undefined|null/.test(document.querySelector('.engine-window').textContent))problems.push('step '+i+' has missing text');
          }
          const map=document.querySelector('.map ol'),pane=document.querySelector('.pane-flow');
          if(map.offsetTop+map.offsetHeight+map.parentElement.offsetTop>pane.offsetTop+pane.offsetHeight)problems.push('map is taller than its panel');
          for(const e of all('.map li'))if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)problems.push('clipped '+e.textContent);
          return problems;
        });
        expect(result,cookie+' path '+i).toEqual([]);walked++;
      }
    }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  await close();console.log(width,walked+' paths passed');
}
async function decisions(browser){
  const {page,close}=await open(browser,1440,900,'reduce');
  // Taking over at Ori's approval leaves the calendar alone.
  await page.locator('.engine-tabs button',{hasText:'Ori'}).click();
  await page.getByRole('button',{name:/^Step 4 of/}).click();
  await expect(page.locator('.decide')).toContainText('Ori is waiting for you');
  await page.locator('.decide').getByRole('button',{name:'Take over'}).click();
  await expect(page.locator('.map [aria-current=step]')).toHaveText('You take over');
  await expect(page.locator('.pane-owner dl')).toContainText('Owner handling');
  await expect(page.locator('.pane-owner dl')).toContainText('Not booked');
  // A complaint waits for the owner before anything is sent.
  await page.locator('.engine-tabs button',{hasText:'Luma'}).click();
  await page.locator('.engine-paths').getByRole('button',{name:'Complaint'}).click();
  await page.getByRole('button',{name:/^Step 5 of/}).press('Enter');
  await expect(page.locator('.thread [data-by=owner]')).toHaveCount(0);
  await page.locator('.decide').getByRole('button',{name:'Send reply'}).click();
  await expect(page.locator('.thread [data-by=owner]')).toHaveCount(1);
  await expect(page.locator('.engine-table tbody tr')).toHaveCount(5);
  await expect(page.locator('.engine-rules > div:first-child dt')).toHaveCount(7);
  await close();
  // A Cookie page shows only its own automation.
  const profile=await open(browser,1280,800,'reduce','/cookies/milo');
  await expect(profile.page.locator('.engine-tabs')).toHaveCount(0);
  await expect(profile.page.getByRole('heading',{name:'See exactly how Milo works'})).toBeVisible();
  await profile.close();console.log('owner decisions and Cookie page passed');
  // The hands-on demo lives on the homepage and the player on How it works, never both.
  const home=await browser.newPage({viewport:{width:1525,height:730},reducedMotion:'reduce'});
  for(const [link,business] of [['/#try-it','Real estate'],['/?scenario=clinic#try-it','Clinic'],['/#how-it-works','Real estate']]){
    await home.goto('about:blank');await home.goto(base+link);
    await expect(home.locator('#try-it .desk')).toHaveCount(1);
    await expect(home.locator('.engine')).toHaveCount(0);
    await expect(home.getByLabel('Sample business').locator('option:checked')).toHaveText(business);
    await expect.poll(()=>home.locator('#try-it').evaluate(e=>Math.abs(Math.round(e.getBoundingClientRect().top-(parseFloat(getComputedStyle(e).scrollMarginTop)||0))))).toBeLessThan(4);
  }
  await home.goto(base+'/how-it-works');await home.locator('.engine-window').waitFor();
  await expect(home.locator('#try-it')).toHaveCount(0);
  await home.close();console.log('each section on its own page passed');
}
async function playback(browser,width,height){
  const {page,close}=await open(browser,width,height,'no-preference');
  await page.locator('.engine-window').evaluate(e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-90,behavior:'instant'}));
  // It starts by itself in view, can be paused, and rests when scrolled away.
  await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
  await expect(page.locator('.engine-steps [data-done=true]')).toHaveCount(2,{timeout:9000});
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  const held=await page.locator('.engine-say').textContent();await page.waitForTimeout(4200);
  await expect(page.locator('.engine-say')).toHaveText(held);
  await page.getByRole('button',{name:'Play',exact:true}).click();
  await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
  await expect(page.locator('.engine-play')).toHaveAccessibleName('Play');
  await close();console.log(width,'automatic play, pause and rest passed');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    await Promise.all([everyPath(browser,1440,900),everyPath(browser,390,844),everyPath(browser,320,640)]);
    await Promise.all([decisions(browser),playback(browser,1440,900),playback(browser,390,844)]);
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
