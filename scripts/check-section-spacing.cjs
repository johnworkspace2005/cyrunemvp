const {chromium,expect}=require('@playwright/test');

const target=process.env.PREVIEW_URL||'http://127.0.0.1:4188/';
const firstContent=['.night-title','.industry h2','.plan-copy','.evening-scene','.questions h2'];

async function measure(page,url){
  await page.goto(new URL('#how-it-works',url).href);
  await page.locator('.questions summary').last().waitFor();
  await page.evaluate(()=>document.fonts.ready);
  return page.evaluate(selectors=>{
    const rect=selector=>document.querySelector(selector).getBoundingClientRect();
    const surfaces=[...document.querySelectorAll('.chapters>.leaf>.surface')].map(el=>el.getBoundingClientRect());
    return {
      total:document.documentElement.scrollHeight,
      overflow:document.documentElement.scrollWidth-innerWidth,
      gaps:surfaces.slice(1).map((box,i)=>Math.round(box.top-surfaces[i].bottom)),
      insets:selectors.map((sel,i)=>Math.round(rect(sel).top-surfaces[i].top)),
      faq:Math.round(rect('.questions summary').top-rect('.questions h2').bottom),
    };
  },firstContent);
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const [width,height] of [[320,568],[400,655],[768,1024],[1440,900]]){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const spacing=await measure(page,target);
      expect(spacing.overflow).toBe(0);
      expect(Math.max(...spacing.gaps)).toBeLessThanOrEqual(16);
      if(width<=720){
        expect(Math.max(...spacing.gaps)).toBeLessThanOrEqual(8);
        expect(Math.max(...spacing.insets)).toBeLessThanOrEqual(28);
        expect(spacing.faq).toBeLessThanOrEqual(20);
      }
      const header=await page.locator('.chapter-nav').boundingBox();
      const top=await page.locator('.night-title').boundingBox();
      expect(top.y).toBeGreaterThanOrEqual(header.y+header.height);
      await page.locator('.nav-book').click();
      await expect(page.locator('.booking .action')).toBeInViewport();
      if(width<=720){
        const callback=await page.locator('.booking .callback').boundingBox();
        const bottomArt=await page.locator('.book-ring div').nth(2).boundingBox();
        expect(callback.y+callback.height).toBeLessThan(bottomArt.y);
      }
      const baseline=process.env.BASELINE_URL?await measure(page,process.env.BASELINE_URL):undefined;
      console.log(width,JSON.stringify({baseline,spacing}));
      await page.close();
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
