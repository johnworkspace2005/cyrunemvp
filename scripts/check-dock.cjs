const {chromium,expect}=require('@playwright/test');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const url=process.env.PREVIEW_URL||'http://127.0.0.1:4174/';
 try{
 for(const [width,height] of [[390,844],[1440,900],[320,568]]){
  const mobile=width<700;
  const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:width===320?'reduce':'no-preference'});
  p.setDefaultTimeout(6000);const errors=[];p.on('pageerror',err=>errors.push(err.message));
  await p.goto(url+'#home');
  await p.locator('.chapter-nav').waitFor();
  const dock=p.locator('.main-dock');
  const contents=p.locator('.dock-slot');
  const toggle=()=>press(p.locator('.menu-toggle'));
  const initial=await dock.boundingBox();
  expect(initial.x+initial.width).toBeLessThan(width-42);
  const press=async l=>mobile?l.tap():l.click();
  async function current(id){
    await expect(dock).toHaveAttribute('data-section',id);
    expect((await dock.boundingBox()).y).toBe(initial.y);
    const overlap=await dock.evaluate(el=>el.getBoundingClientRect().right-document.querySelector('.dock-actions').getBoundingClientRect().left);
    expect(overlap).toBeLessThanOrEqual(0);
    if(process.env.DOCK_SHOTS){
      await p.waitForTimeout(350);
      await p.screenshot({path:'review/dock-'+width+'-'+id+'.jpg',clip:{x:0,y:0,width,height:100},quality:92});
    }
  }
  async function open(id){
    await press(p.locator('.menu-toggle'));
    await press(p.locator('.chapter-links a[href="#'+id+'"]'));
    await expect(p.locator('.chapter-links')).toBeHidden();
    await expect.poll(async()=>Math.abs((await p.locator('#'+id).boundingBox()).y),{timeout:4500}).toBeLessThan(3);
    await current(id);
  }
  await current('home');
  await open('pricing');
  await expect(contents.locator('.dock-note')).toContainText('2 Cookies');
  await press(p.locator('.picker button').first());
  await expect(contents.locator('.dock-note')).toContainText('1 Cookie');
  await expect(contents.locator('a')).toHaveAttribute('href','/book-demo?team=ori');
  await open('book-demo');
  await expect(dock).toHaveAttribute('data-section','book-demo');
  await press(p.locator('.chapter-logo'));
  await current('home');
  for(const name of ['Luma','Nila','Milo','Ori','Tavi']){
    await toggle();
    const link=p.locator('.dock-agent[href="#'+name.toLowerCase()+'"]');
    await press(link);
    await expect(link).toHaveAttribute('aria-current','location');
    await expect(p.locator('.cookie-story[aria-hidden=false] h2')).toHaveText(name);
    expect((await dock.boundingBox()).y).toBe(initial.y);
  }
  await current('cookies');
  await open('how-it-works');
  const picker=contents.locator('select');
  await toggle();
  await picker.selectOption({label:'Luma'});
  await expect(p.locator('.sample-tabs button[aria-pressed=true]')).toHaveText('Luma');
  await toggle();
  await press(p.locator('.sample-tabs button').first());
  await toggle();
  console.log('demo',width,await p.evaluate(()=>[scrollY,document.querySelector('.main-dock').dataset.section,location.hash,document.querySelector('.sample-tabs').getBoundingClientRect().top]));
  await expect(picker).toHaveValue('0');
  await press(contents.getByLabel('Play walkthrough'));
  await expect(p.locator('.watch')).toHaveAttribute('aria-pressed','true');
  await press(contents.getByLabel('Pause walkthrough'));
  await expect(p.locator('.watch')).toHaveAttribute('aria-pressed','false');
  await toggle();
  await open('industries');
  await toggle();
  await picker.selectOption({label:'Home services'});
  await expect(p.locator('.sectors button[aria-pressed=true]')).toContainText('Home services');
  await toggle();
  await press(p.locator('.sectors button').nth(1));
  await expect(picker).toHaveValue('1');
  if(!mobile){
    await toggle();
    await press(contents.getByLabel('Next industry'));
    await expect(picker).toHaveValue('2');
    await press(contents.getByLabel('Previous industry'));
    await expect(picker).toHaveValue('1');
    await toggle();
  }
  const buttons=await p.locator('.sectors button').all();
  for(const item of buttons){
    const rect=await item.boundingBox();
    expect(rect.x).toBeGreaterThan(0);
    expect(rect.x+rect.width).toBeLessThanOrEqual(width);
  }
  await open('about');
  await expect(contents).toContainText('John');
  await expect(contents.locator('a')).toHaveAttribute('href','/contact');
  await toggle();
  await press(p.locator('.site-jumps [href="#contact"]'));
  await expect(dock).toHaveAttribute('data-section','contact');
  await open('questions');
  await toggle();
  await picker.selectOption({label:'Complaints'});
  await toggle();
  await expect(p.locator('.questions details[open] summary')).toContainText('complains');
  await press(p.locator('.questions summary').first());
  await expect(picker).toHaveValue('0');
  await open('book-demo');
  await toggle();
  await press(contents.locator('.dock-shortcut'));
  await expect(p.getByRole('dialog')).toHaveAccessibleName('Request a callback');
  await press(p.getByLabel('Close form'));
  await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
  await current('contact');
  await press(p.locator('.chapter-logo'));
  await expect.poll(()=>p.evaluate(()=>scrollY)).toBe(0);
  await p.goto(url+'#ori');
  await expect(p.locator('.cookie-story[aria-hidden=false] h2')).toHaveText('Ori');
  await expect(p.locator('.dock-agent[aria-current]')).toHaveAttribute('href','#ori');
  await p.goto(url+'#industries');
  await expect(dock).toHaveAttribute('data-section','industries');
  await p.reload();
  await expect(dock).toHaveAttribute('data-section','industries');
  await toggle();
  await picker.selectOption({label:'Coaching institutes'});
  const overlap=await contents.evaluate(el=>el.querySelector('select').getBoundingClientRect().right-el.getBoundingClientRect().right);
  expect(overlap).toBeLessThanOrEqual(0);
  await toggle();
  await p.evaluate(()=>document.querySelector('#pricing').scrollIntoView());
  await expect(dock).toHaveAttribute('data-section','pricing');
  await p.evaluate(()=>document.querySelector('#how-it-works').scrollIntoView());
  await expect(dock).toHaveAttribute('data-section','how-it-works');
  expect(errors).toEqual([]);console.log(width,'dock, section menu, agent links, history OK');await p.close();
 }
 }finally{await browser.close()}
})();
