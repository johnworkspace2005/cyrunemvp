const {chromium,expect}=require('@playwright/test');

// The dock and footer on every width: real page links, the Cookies menu, keyboard use and forms.
const base=new URL(process.env.PREVIEW_URL||'http://127.0.0.1:4188/').origin;
const pages=[['How it works','/how-it-works'],['Industries','/industries'],['Pricing','/pricing'],['Blog','/blog'],['About','/about'],['Contact','/contact'],['Owner login','/owner']];
const footer=['About','Industries','Pricing','Blog','Cookie directory','FAQ','Owner login','Privacy policy','Terms of service'];

async function openLinks(nav){
  const toggle=nav.getByRole('button',{name:'Open menu'});
  if(await toggle.isVisible())await toggle.click();
}
async function run(browser,width,height){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<720,isMobile:width<720,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/');
  const nav=page.getByRole('navigation',{name:'Explore CYRUNE'});
  await expect(nav.locator('.nav-book')).toHaveAttribute('href','/book-demo');
  const box=await nav.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width);
  await openLinks(nav);
  for(const [label,href] of pages){
    const link=nav.locator('.site-primary').getByRole('link',{name:label,exact:true});
    await expect(link).toHaveAttribute('href',href);
    await expect(link).toBeVisible();
    expect(await link.evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThan(2);
  }
  // The Cookies menu opens from the keyboard and Escape returns focus.
  const cookies=nav.getByRole('button',{name:'Cookies',exact:true});
  await cookies.press('Enter');
  await expect(cookies).toHaveAttribute('aria-expanded','true');
  await expect(nav.locator('.products-list a')).toHaveCount(6);
  await expect(nav.locator('.products-list a').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(cookies).toHaveAttribute('aria-expanded','false');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  for(const label of footer)await expect(page.locator('footer').getByRole('link',{name:label,exact:true})).toBeAttached();

  await page.locator('.booking .action').click();
  await expect(page.getByRole('dialog',{name:'Request a demo'})).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Send an enquiry'}).click();
  await expect(page.getByRole('dialog',{name:'Get in touch'})).toBeVisible();
  await page.keyboard.press('Escape');

  await openLinks(nav);
  await cookies.click();
  await nav.locator('.products-list a[href="/cookies/ori"]').click();
  await expect(page).toHaveURL(base+'/cookies/ori');
  await expect(page.getByRole('heading',{name:'Ori',exact:true})).toBeVisible();
  await page.locator('footer').getByRole('link',{name:'Pricing',exact:true}).click();
  await expect(page).toHaveURL(base+'/pricing');
  await page.locator('.plan-copy .action').click();
  await expect(page).toHaveURL(base+'/book-demo?team=nila,ori');
  await expect(page.locator('.inline-request')).toContainText('Selected Cookies — Nila, Ori');
  expect(context.pages()).toHaveLength(1);
  expect(errors).toEqual([]);
  console.log(width,'dock, Cookies menu, page links, forms and footer passed');
  await context.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const sizes=[[320,568],[390,844],[579,800],[768,1024],[1041,800],[1440,900]];
    for(let i=0;i<sizes.length;i+=3)await Promise.all(sizes.slice(i,i+3).map(size=>run(browser,...size)));
    // The enquiry form scrolls under the dock and fits a laptop screen.
    for(const route of ['/contact','/book-demo']){
      const form=await browser.newPage({viewport:{width:1525,height:730},reducedMotion:'reduce'});
      await form.goto(base+route);await form.locator('.inline-request .enquiry-submit').waitFor();
      if(route==='/contact')expect((await form.locator('#request').boundingBox()).y+(await form.locator('#request').boundingBox()).height).toBeLessThanOrEqual(730);
      await form.evaluate(()=>window.scrollTo({top:document.querySelector('#request').getBoundingClientRect().top+scrollY-10,behavior:'instant'}));
      expect(await form.locator('.chapter-nav').evaluate(nav=>{const b=nav.getBoundingClientRect();return [.1,.5,.7,.95].every(x=>nav.contains(document.elementFromPoint(b.left+b.width*x,b.top+b.height/2)))})).toBe(true);
      await form.close();
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
