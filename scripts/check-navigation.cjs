const {chromium,expect}=require('@playwright/test');
const origin=new URL(process.env.PREVIEW_URL||'http://127.0.0.1:4293').origin;
if(new URL(origin).hostname!=='127.0.0.1')throw Error('Use a local preview only');
const primary=['/#home','/about','/cookies','/how-it-works','/industries','/pricing','/blog','/contact'];
const agents=['nila','ori','milo','luma','tavi'];

(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-networking']});
 try{
  for(const [width,height] of [[680,667],[720,700],[850,740],[904,740],[1072,800],[1440,900],[390,844],[320,640]]){
   const mobile=width<700;
   const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
     reducedMotion:width===320?'reduce':'no-preference',serviceWorkers:'block'});
   let page=await context.newPage();
   const errors=[],seen=new Set();
   context.on('weberror',e=>errors.push(e.error().message));
   context.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
   await context.route('**/*',route=>{
     const req=route.request(),url=new URL(req.url());
     if(req.method()!=='GET'||url.origin!==origin){
       errors.push(req.method()+' '+url.pathname);return route.abort();
     }
     if(url.pathname==='/api/enquiries')return route.fulfill({json:{delivery:'inbox'}});
     if(url.pathname==='/api/availability')return route.fulfill({json:{available:['10:00','11:00']}});
     seen.add(url.pathname);
     return route.continue();
   });
   context.setDefaultTimeout(9000);
   let menu=page.locator('.menu-toggle');
   const press=async l=>mobile?l.tap():l.click();
   async function follow(link,checkSource){
     const source=page,previous=source.url(),target=new URL(await link.getAttribute('href'),previous);
     const [next]=await Promise.all([source.waitForEvent('popup'),press(link)]);
     await next.waitForURL(target.href,{waitUntil:'domcontentloaded'});
     await next.locator('.chapter-nav').waitFor();
     expect(await next.evaluate(()=>window.opener===null)).toBe(true);
     expect(source.isClosed()).toBe(false);
     expect(source.url()).toBe(previous);
     expect(context.pages()).toHaveLength(2);
     if(checkSource)await checkSource(source);
     await source.close();
     page=next;
     menu=page.locator('.menu-toggle');
   }
   const snap=async name=>{
     if(process.env.NAV_SHOTS)await page.screenshot({path:'review/nav-preview/'+width+'-'+name+'.jpg',quality:86});
   };
   async function layout(name){
     await menu.waitFor();
     await page.evaluate(()=>document.fonts.ready);
     await snap(name);
     const issues=await page.evaluate(()=>{
       const r=document.querySelector('.nav-book').getBoundingClientRect();
       const links=[...document.querySelectorAll('.site-primary a')];
       const nav=document.querySelector('.chapter-nav').getBoundingClientRect();
       const logo=document.querySelector('.chapter-logo').getBoundingClientRect();
       const result=[];
       for(const a of document.querySelectorAll('a[href]')){
         const href=a.getAttribute('href');
         if(href.startsWith('/')&&!a.hasAttribute('download')){
           if(a.target!=='_blank'||!a.relList.contains('noopener'))result.push('missing new tab '+href);
         }else if(a.target==='_blank')result.push('unexpected new tab '+href);
       }
       if(document.documentElement.scrollWidth>innerWidth+1)result.push('overflow');
       const boxes=[logo,r,document.querySelector('.menu-toggle').getBoundingClientRect()];
       if(links.length!==8)result.push('missing navigation links');
       if(links[2]?.textContent!=='AI Employees')result.push('employee navigation label');
       if(/\bagents?\b/i.test(document.body.innerText))result.push('retired product terminology');
       for(const link of links){
         const b=link.getBoundingClientRect();
         if(!b.width||b.height<30||b.left<nav.left||b.right>nav.right||b.top<nav.top||b.bottom>nav.bottom||
           link.scrollWidth>link.clientWidth+1)result.push(link.textContent+' not visible in header');
         if(boxes.some(x=>x.left<b.right&&x.right>b.left&&x.top<b.bottom&&x.bottom>b.top))result.push(link.textContent+' overlap');
         boxes.push(b);
       }
       for(const el of document.querySelectorAll('.chapter-nav,.agent-tile,.public-page h1:not(.sr-only),.inline-request,.public-page .action')){
         const b=el.getBoundingClientRect();
         if(b.left<0||b.right>innerWidth+1||el.scrollWidth>el.clientWidth+2)result.push(el.className+' clipped');
       }
       return result;
     });
     expect(issues,name+' '+width).toEqual([]);
     expect(errors).toEqual([]);
   }
   for(const path of [...primary.slice(1),'/questions','/book-demo','/privacy','/terms',...agents.map(a=>'/cookies/'+a),'/blog/after-hours-enquiries','/blog/what-is-an-ai-employee','/blog/what-is-cyrune-creative','/blog/clinic-appointment-bookings','/blog/ai-employees-and-automation']){
     await page.goto(origin+path);
     await page.locator('h1').first().waitFor({state:'attached'});
     await layout(path.slice(1).replace('/','-'));
     await expect(page.locator('h1')).toHaveCount(1);
     const links=await page.locator('.site-primary a:visible').evaluateAll(els=>els.map(el=>el.getAttribute('href')));
     expect(links).toEqual(primary);
     if(path==='/questions'){
       await press(page.locator('summary').first());
       await expect(page.locator('details[open] p')).toBeVisible();
     }
     if(path==='/industries'){
       await expect(page.locator('figcaption')).toContainText('clinic for approval');
       await follow(page.getByRole('link',{name:'Try the clinic walkthrough'}));
       await expect(page.getByRole('combobox',{name:'Sample business'}).locator('option:checked')).toHaveText('Clinic');
       await expect(page.getByText('Hi Kiran! Which clinic branch works best for you?').first()).toBeVisible();
       await page.goto(origin+path);
       await press(page.locator('.sectors button').last());
       await expect(page.locator('figcaption')).toContainText('Home services');
       await expect(page.getByRole('link',{name:'Try the clinic walkthrough'})).toHaveCount(0);
     }
     if(path==='/how-it-works'){
       await expect(page.getByRole('combobox',{name:'Sample business'}).locator('option:checked')).toHaveText('Real estate');
       await press(page.locator('.sample-tabs button').last());
       await expect(page.locator('.sample-tabs [aria-pressed=true]')).toHaveText('Tavi');
     }
   }
   expect([...seen].filter(url=>/tower-scene|cookie-journey-|entry-wide|boot-hd/.test(url))).toEqual([]);
   console.log(width,'all product, agent, editorial and legal pages passed');
   await page.goto(origin+'/pricing');
   await press(page.locator('.picker button').last());
   await follow(page.locator('.plan-copy .action'));
   await expect(page.locator('.inline-request')).toContainText('Selected Cookies — Nila, Ori, Tavi');
   await page.evaluate(()=>{window.invalid=0;document.addEventListener('invalid',()=>window.invalid++,true)});
   const date=page.locator('input[type=date]');
   await date.fill(await date.getAttribute('max'));
   await page.locator('select[name=time]').selectOption('10:00');
   await press(page.getByRole('button',{name:'Callback',exact:true}));
   await expect(date).toHaveCount(0);
   expect(await page.evaluate(()=>window.invalid)).toEqual(0);
   await press(menu);
   await page.waitForTimeout(200);
   await snap('menu');
   await page.keyboard.press('Escape');
   await expect(menu).toHaveAttribute('aria-expanded','false');
   await page.locator('input[name=name]').fill('Local preview');
   await follow(page.locator('.site-primary a[href="/cookies"]'),async source=>{
     await expect(source.locator('input[name=name]')).toHaveValue('Local preview');
   });
   await follow(page.locator('.agent-tile').last());
   await expect(page.locator('.profile-copy h1')).toHaveText('Tavi');
   await follow(page.locator('.profile-actions a').last());
   await expect(page.locator('.cookie-interior')).toHaveAttribute('data-agent','tavi');
   await page.waitForTimeout(600);
   await layout('gallery');
   const hint=page.locator('.dial-hint');
   await expect(hint).toBeInViewport();
   const hintBox=await hint.boundingBox();
   expect(hintBox.x+hintBox.width).toBeLessThan(width);
   if(width<=height)expect(Math.abs(hintBox.x+hintBox.width/2-width/2)).toBeLessThan(2);
   await expect(page.locator('.cookie-interior')).toHaveCSS('--cookie-wash-c',/ffdb53|255, 219, 83/);
   await press(page.locator('.dial-stop[href="#ori"]'));
   await expect(page.locator('.cookie-interior')).toHaveAttribute('data-agent','ori');
   await press(page.locator('.chapter-logo').first());
   await expect.poll(()=>page.evaluate(()=>scrollY)).toBeLessThan(2);
   await page.waitForTimeout(550);
   await layout('home');
   await page.locator('.bot').last().evaluate(el=>el.click());
   await expect(page.locator('.hq')).toHaveAttribute('data-theme','tavi');
   await expect(page.locator('.agent-more')).toHaveAttribute('href','/cookies/tavi');
   await page.keyboard.press('Escape');
   await expect(page.locator('.agent-dialog')).toHaveCount(0);
   await press(menu);
   await press(page.locator('.site-agents a[href="#tavi"]'));
   await expect(page.locator('.dial-hint')).toHaveAttribute('href','/cookies/tavi');
   await expect(menu).toHaveAttribute('aria-expanded','false');
   expect(context.pages()).toHaveLength(1);
   await follow(hint);
   await expect(page.locator('.profile-copy h1')).toHaveText('Tavi');
   expect(errors).toEqual([]);
   console.log(width,'navigation, gallery, selection and booking tabs passed');
   await context.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
