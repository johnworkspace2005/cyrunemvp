const {chromium,expect}=require('@playwright/test');

const base=new URL(process.env.PREVIEW_URL||'http://127.0.0.1:4188/').origin;
const primary=['Home','AI Employees','How it works','Contact','Book a demo'];
const secondary=['About','Industries','Pricing','Blog','Cookie directory','FAQ','Owner login','Privacy policy','Terms of service'];

async function layout(page){
  const nav=page.getByRole('navigation',{name:'Explore CYRUNE'});
  await expect(nav.locator('.site-primary a, .nav-book')).toHaveText(primary);
  const issues=await nav.evaluate(element=>{
    const navBox=element.getBoundingClientRect();
    const boxes=[];
    const issues=[];
    for(const link of element.querySelectorAll('a')){
      const box=link.getBoundingClientRect();
      if(box.left<navBox.left||box.right>navBox.right||box.top<navBox.top||box.bottom>navBox.bottom||
        box.height<30||link.scrollWidth>link.clientWidth+1)issues.push('clipped '+link.textContent);
      if(boxes.some(b=>b.left<box.right&&b.right>box.left&&b.top<box.bottom&&b.bottom>box.top))issues.push('overlap '+link.textContent);
      boxes.push(box);
    }
    if(document.documentElement.scrollWidth>innerWidth+1)issues.push('page overflow');
    if(document.querySelector('a[target="_blank"][href^="/"]'))issues.push('same-site link opens a second tab');
    return issues;
  });
  expect(issues).toEqual([]);
  return nav;
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const [width,height] of [[320,568],[390,844],[579,800],[580,800],[768,1024],[1440,900]]){
      const context=await browser.newContext({viewport:{width,height},hasTouch:width<720,isMobile:width<720,reducedMotion:'reduce'});
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base+'/#home');
      const nav=await layout(page);
      for(const label of secondary)await expect(page.locator('footer').getByRole('link',{name:label,exact:true})).toBeAttached();

      await nav.getByRole('link',{name:'AI Employees'}).click();
      await expect(page.getByRole('heading',{name:'Nila',exact:true})).toBeFocused();
      await nav.getByRole('link',{name:'How it works'}).click();
      await expect(page.locator('#how-it-works')).toBeInViewport();
      await nav.getByRole('link',{name:'Book a demo'}).click();
      await expect(page.locator('.booking .action')).toBeInViewport();
      await page.locator('.booking .action').click();
      await expect(page.getByRole('dialog',{name:'Request a demo'})).toBeVisible();
      await page.keyboard.press('Escape');
      await nav.getByRole('link',{name:'Contact'}).click();
      await expect(page).toHaveURL(base+'/#contact');
      await page.getByRole('button',{name:'Send an enquiry'}).click();
      await expect(page.getByRole('dialog',{name:'Get in touch'})).toBeVisible();
      await page.keyboard.press('Escape');

      await page.locator('footer').getByRole('link',{name:'Pricing',exact:true}).click();
      await expect(page).toHaveURL(base+'/pricing');
      await layout(page);
      await page.locator('.plan-copy .action').click();
      await expect(page).toHaveURL(base+'/book-demo?team=nila,ori');
      await expect(page.locator('.inline-request')).toContainText('Selected Cookies — Nila, Ori');
      expect(context.pages()).toHaveLength(1);
      expect(errors).toEqual([]);
      console.log(width,'compact navigation, anchors, modal actions, footer and same-tab booking passed');
      await context.close();
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
