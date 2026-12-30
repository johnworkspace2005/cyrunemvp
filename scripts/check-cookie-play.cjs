const {chromium,expect}=require('@playwright/test');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  const url=process.env.PREVIEW_URL||'http://127.0.0.1:4174/';
  async function run(width){
    const mobile=width===390;
    const viewport={width,height:mobile?844:960};
    const recordVideo=!mobile&&process.env.RECORD_COOKIES?{dir:'review/cookie-capture',size:viewport}:undefined;
    const p=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile,recordVideo});
    const errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    await p.goto(url+'#try-it');
    const watch=p.locator('.watch');
    await watch.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(1000);
    await p.screenshot({path:'review/Cookie-journey-'+width+'.png'});
    await watch.click();
    if(mobile){
      await watch.click();
      await p.waitForTimeout(3350);
      await expect(p.locator('.demo-step h3')).toHaveText('Nila replies first.');
      await watch.click();
    }
    for (const title of ['Ready for Ori.','Ori finds a time.','Confirm the time.','Booking confirmed.','Reminder sent.','Milo checks in.','Follow-up sent.','Luma handles support.','Answer verified.','Complaint escalated.','Tavi reports back.']){
      await expect(p.locator('.demo-step h3')).toHaveText(title,{timeout:10500});
      await p.waitForTimeout(540);
      const rect=await p.locator('.demo-step h3').boundingBox();
      expect(rect.y).toBeGreaterThan(65);
      expect(rect.y+rect.height).toBeLessThan(viewport.height);
      if(mobile){
        const nav=await p.locator('.chapter-nav').boundingBox();
        const y=(await watch.boundingBox()).y;
        expect(y).toBeGreaterThanOrEqual(nav.y+nav.height-2);
        expect(y).toBeLessThan(nav.y+nav.height+54);
      }
      // The newest message on the phone stays in view.
      await expect.poll(()=>p.evaluate(()=>{
        const box=document.querySelector('.handset-chat');
        return [...box.children].at(-1).getBoundingClientRect().bottom<=box.getBoundingClientRect().bottom+1;
      })).toBe(true);
      if(title==='Confirm the time.')await p.screenshot({path:'review/Approval-'+width+'.png'});
    }
    await expect(watch).toHaveText('Replay',{timeout:6600});
    await p.locator('.view-log').click();
    await expect(p.locator('.case-file')).toContainText('Urgent complaint');
    await p.waitForTimeout(900);
    await p.screenshot({path:'review/Owner-view-'+width+'.png'});
    await p.waitForTimeout(1800);
    await p.keyboard.press('Escape');
    await watch.click();
    await expect(p.locator('.demo-step h3')).toHaveText('Nila replies first.');
    await expect(watch).toHaveText('Pause');
    await watch.click();
    expect(errors).toEqual([]);
    await p.close();
    if(recordVideo)await p.video().saveAs('review/Cookie-journey.webm');
    console.log(width,'Playback and replay passed');
  }
  try{await Promise.all([run(1440),run(390)])}finally{await browser.close()}
})();
