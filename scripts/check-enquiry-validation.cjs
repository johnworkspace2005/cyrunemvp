// Run after a local build: node scripts/check-enquiry-validation.cjs
// Serve the bundle from disk in Chrome. Never forward requests to an app or mail provider.
const {chromium,expect} = require('@playwright/test');
const path = require('node:path');

(async () => {
  const {indiaDate}=await import('../src/data/enquiries.js');
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const context = await browser.newContext({
      viewport:{width:1440,height:900}, locale:'en-US', serviceWorkers:'block'
    });
    const root = path.resolve('dist');
    const origin = 'http://127.0.0.1:48321';
    const blocked = [];
    const lookedUp = [];
    let failLookup=false;
    await context.route('**/*',route => {
      const req = route.request();
      const url = new URL(req.url());
      if (req.method()==='GET' && url.origin===origin) {
        if (url.pathname==='/api/enquiries') return route.fulfill({json:{delivery:'inbox',email:false}});
        if (url.pathname==='/api/availability') {
          lookedUp.push(url.searchParams.get('date'));
          if(failLookup)return route.fulfill({status:503,json:{error:'Offline test'}});
          return route.fulfill({json:{available:['10:00','12:30','18:30']}});
        }
        const file = path.resolve(root,['/','/contact','/book-demo'].includes(url.pathname)?'index.html':'.'+url.pathname);
        if (file.startsWith(root+path.sep)) return route.fulfill({path:file});
      }
      blocked.push(req.method()+' '+url.pathname);
      return route.abort();
    });

    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    await page.goto(origin+'/#book-demo');
    const openingTrigger=page.locator('.booking .action');
    await openingTrigger.click();
    const dialog = page.getByRole('dialog');
    const button = name => dialog.getByRole('button',{name,exact:true});
    const field = name => dialog.locator('[name='+name+']');
    const time = field('time');
    await dialog.locator('form').evaluate(form => {
      window.formEvents = [];
      // Native invalid events do not bubble. They also precede any React submit handler.
      form.addEventListener('invalid',e=>window.formEvents.push('invalid:'+e.target.name),true);
      form.addEventListener('submit',()=>window.formEvents.push('submit'),true);
      form.querySelector('[type=submit]').addEventListener('click',()=>window.formEvents.push('send click'));
    });
    const events = () => page.evaluate(()=>window.formEvents);
    for(const offset of [-1,91]){
      await field('date').fill(indiaDate(offset));
      await expect(dialog.getByText('Choose a date within the booking window below.')).toBeVisible();
      await expect(time).toBeDisabled();
      await expect(button('Send request')).toBeDisabled();
    }
    expect(lookedUp).toEqual([]);
    for(const offset of [0,90,3]){
      await field('date').fill(indiaDate(offset));
      await expect(time).toBeEnabled();
      await expect(dialog.getByText('Choose a date within the booking window below.')).toHaveCount(0);
    }
    expect(lookedUp).toEqual([indiaDate(),indiaDate(90),indiaDate(3)]);
    failLookup=true;
    await field('date').fill(indiaDate(4));
    await expect(dialog.getByRole('alert')).toContainText('Unable to load times.');
    await expect(time.locator('option')).toHaveText('Times unavailable');
    failLookup=false;
    await button('Try again').click();
    await expect(time).toBeEnabled();
    await expect(dialog.getByRole('alert')).toHaveCount(0);

    for (const mode of ['empty','missing business','complete']) {
      if (mode==='missing business') await field('name').fill('Sample');
      if (mode==='complete') {
        await field('business').fill('Offline example');
        await field('industry').selectOption('Travel');
        await field('email').fill('test@example.invalid');
        await field('phone').fill('+91 90000 00000');
        await field('consent').check();
      }
      for (const key of ['click','Enter','Space']) {
        await expect(time).toBeEnabled();
        if (key==='click') {
          await time.selectOption('12:30');
        } else {
          await time.click();
          await page.keyboard.press('ArrowDown');
          await page.keyboard.press('Enter');
        }
        await expect(time).not.toHaveValue('');
        if (mode==='complete') await expect(dialog.locator('form :invalid')).toHaveCount(0);
        expect(await events()).toEqual([]);
        if (key==='click') await button('Callback').click();
        else await button('Callback').press(key);
        await expect(button('Callback')).toHaveAttribute('aria-pressed','true');
        await expect(time).toHaveCount(0);
        await button('Enquiry').click();
        await button('Demo').click();
        expect(await events()).toEqual([]);
        expect(blocked).toEqual([]);
      }
    }

    // Required values and phone formats gate every mode, including switches.
    await time.selectOption('12:30');
    await expect(button('Send request')).toBeEnabled();
    await field('business').fill('   ');
    await field('phone').fill('abc');
    await field('email').focus();
    await expect(field('business')).toHaveAttribute('aria-invalid','true');
    await expect(field('phone')).toHaveAttribute('aria-invalid','true');
    for(const mode of ['Callback','Enquiry','Demo']){
      await button(mode).click();
      await expect(button('Send request')).toBeDisabled();
    }
    await button('Enquiry').click();
    await field('phone').fill('');
    await field('business').fill('Offline example');
    await field('message').fill('Fictional enquiry.');
    await expect(button('Send request')).toBeEnabled();
    await expect(field('phone')).not.toHaveAttribute('aria-invalid','true');
    expect(await events()).toEqual([]);
    expect(blocked).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(openingTrigger).toBeFocused();
    const callbackTrigger=page.locator('.booking .callback');
    await callbackTrigger.click();
    await button('Close form').click();
    await expect(callbackTrigger).toBeFocused();

    await page.goto(origin+'/book-demo?team=ori');
    await expect(page.locator('#request')).toContainText('Selected Cookies');
    for(const selector of ['.nav-book','.site-footer a[href="#request"]']){
      await page.locator(selector).click();
      await expect(page).toHaveURL(origin+'/book-demo?team=ori#request');
      await expect(page.locator('#request')).toBeInViewport();
      expect(context.pages()).toHaveLength(1);
    }
    console.log('Booking routes, date boundaries, all three request modes, no unintended submissions, and dialog focus passed.');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
