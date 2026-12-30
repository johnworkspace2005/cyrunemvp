const {chromium,expect}=require('@playwright/test');

const url=process.env.PREVIEW_URL||'http://127.0.0.1:4188/';
const cookies=['Nila','Ori','Milo','Luma','Tavi'];

async function expectCookie(page,name){
  const slug=name.toLowerCase();
  const heading=page.getByRole('region',{name:'Meet the Cookies'}).getByRole('heading',{name,exact:true});
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(page).toHaveURL(new RegExp('#'+slug+'$'));
  await expect(page.locator('.dial-stop[href="#'+slug+'"]')).toHaveAttribute('aria-current','location');
}

async function checkGallery(page){
  await page.goto(url+'#nila');
  await expectCookie(page,'Nila');
  await expect(page.locator('.dial-anchor[aria-label]')).toHaveCount(0);
  for(const name of cookies.slice(1)){
    await page.getByRole('link',{name:'Show '+name,exact:true}).press('Enter');
    await expectCookie(page,name);
  }
  await page.goBack();
  await expectCookie(page,'Luma');
  await page.goForward();
  await expectCookie(page,'Tavi');
  await page.locator('.chapter-logo').click();

  await page.getByRole('navigation',{name:'Explore CYRUNE'}).getByRole('link',{name:'AI Employees'}).press('Enter');
  await expectCookie(page,'Nila');

  await page.locator('.chapter-logo').click();
  const ori=page.getByRole('button',{name:'Meet Ori, Scheduling'});
  for(const withEscape of [true,false]){
    await ori.press('Enter');
    const cookie=page.getByRole('dialog',{name:'Ori'});
    await expect(cookie).toBeVisible();
    await cookie.getByRole('button',{name:'Tavi',exact:true}).click();
    if(withEscape)await page.keyboard.press('Escape');
    else await page.getByRole('button',{name:'Close',exact:true}).click();
    await expect(ori).toBeFocused();
  }
}

async function checkWalkthrough(page){
  await page.goto(url+'#how-it-works');
  const phone=page.locator('.owner-phone');
  await expect(phone).toHaveAccessibleName('CYRUNE Nila New enquiry Asha');
  await expect(page.getByRole('combobox',{name:'Sample business'})).toHaveAttribute('name','scenario');
  const chat=page.getByRole('button',{name:'Ask CYRUNE',exact:true});
  const overlap=async()=>{
    const [a,b]=await Promise.all([phone.boundingBox(),chat.boundingBox()]);
    return Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)>0 &&
      Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)>0;
  };
  expect(await overlap()).toBe(false);
  // Put the phone just above the viewport edge, where it used to overlap chat.
  await phone.evaluate(element=>window.scrollBy(0,element.getBoundingClientRect().bottom-innerHeight+4));
  expect(await overlap()).toBe(false);
  await phone.click();
  const owner=page.getByRole('dialog',{name:'Owner view'});
  await expect(owner.getByRole('heading',{name:'Needs you',level:3})).toBeVisible();
  await expect(owner.getByRole('heading',{name:'Activity · newest first',level:3})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(phone).toBeFocused();

  await page.locator('.sample-tabs').getByRole('button',{name:'Tavi'}).click();
  const monthly=page.getByRole('button',{name:'This month',exact:true});
  await monthly.click();
  await expect(page.locator('.review-draft')).toContainText('0 follow-ups');
  await page.locator('.sample-tabs').getByRole('button',{name:'Milo'}).click();
  await page.getByRole('button',{name:'Approve',exact:true}).click();
  await page.locator('.sample-tabs').getByRole('button',{name:'Tavi'}).click();
  await monthly.click();
  await expect(page.locator('.review-draft')).toContainText(/1 follow-up(?!s)/);

  await chat.click();
  await expect(page.getByRole('dialog',{name:'Ask CYRUNE'})).toContainText('Ask what the Cookies do');
  await expect(page.getByLabel('Your question')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(chat).toBeFocused();
}

(async()=>{
  const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await checkGallery(page);
    await page.setViewportSize({width:320,height:568});
    await checkWalkthrough(page);
    for(const route of ['#home','about','blog','privacy','terms']){
      await page.goto(url+route);
      const footer=page.locator('footer').last();
      for(const label of ['Blog','FAQ','Owner login','Privacy policy','Terms of service']){
        await expect(footer.getByRole('link',{name:label,exact:true})).toBeAttached();
      }
    }
    expect(errors).toEqual([]);
    console.log('Cookie focus/history, 320px phone hit area, report copy, chat and footer links passed.');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
