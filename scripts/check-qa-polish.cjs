const {chromium,expect}=require('@playwright/test');

const url=process.env.PREVIEW_URL||'http://127.0.0.1:4188/';
const cookies=['Nila','Ori','Milo','Luma','Tavi'];

async function checkGallery(page){
  // Links such as /#ori open that automation, and Back returns to the one before.
  await page.goto(url+'#nila');
  for(const name of cookies){
    const slug=name.toLowerCase();
    await page.evaluate(hash=>{location.hash=hash},slug);
    await expect(page.locator('#'+slug)).toHaveAttribute('data-open','true');
    await expect(page.locator('.panel[data-open=true]')).toHaveCount(1);
    await expect(page.locator('#'+slug).getByRole('link',{name:'Explore '+name})).toHaveAttribute('href','/cookies/'+slug);
  }
  await page.goBack();
  await expect(page.locator('#luma')).toHaveAttribute('data-open','true');
}

async function checkWalkthrough(page){
  await page.goto(url+'#try-it');
  const phone=page.locator('.desk-telegram');
  await expect(phone).toHaveAccessibleName('Telegram, New enquiry, Asha');
  await expect(page.getByRole('combobox',{name:'Sample business'})).toHaveAttribute('name','scenario');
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

  // The visitor assistant lives on the homepage.
  await page.goto(url);
  const chat=page.getByRole('button',{name:'Ask CYRUNE',exact:true});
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
    for(const route of ['','about','blog','privacy','terms']){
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
