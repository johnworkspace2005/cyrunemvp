// Run after a local build: node scripts/check-enquiry-validation.cjs
// Serve the bundle from disk in Chrome. Never forward requests to an app or mail provider.
const {chromium,expect} = require('@playwright/test');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const context = await browser.newContext({
      viewport:{width:1440,height:900}, locale:'en-US', serviceWorkers:'block'
    });
    const root = path.resolve('dist');
    const origin = 'http://127.0.0.1:48321';
    const blocked = [];
    await context.route('**/*',route => {
      const req = route.request();
      const url = new URL(req.url());
      if (req.method()==='GET' && url.origin===origin) {
        if (url.pathname==='/api/enquiries') return route.fulfill({json:{delivery:'inbox',email:false}});
        if (url.pathname==='/api/availability') return route.fulfill({json:{available:['10:00','12:30','18:30']}});
        const file = path.resolve(root,url.pathname==='/'?'index.html':'.'+url.pathname);
        if (file.startsWith(root+path.sep)) return route.fulfill({path:file});
      }
      blocked.push(req.method()+' '+url.pathname);
      return route.abort();
    });

    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    await page.goto(origin+'/#book-demo');
    await page.locator('.booking .action').click();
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
    await field('date').fill(new Date(Date.now()+3*86400000).toISOString().slice(0,10));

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

    // Positive control. The same browser should focus Business name on intentional validation.
    await time.selectOption('12:30');
    await field('business').fill('');
    await button('Send request').click();
    await expect(field('business')).toBeFocused();
    expect(await events()).toEqual(['send click','invalid:business']);
    expect(blocked).toEqual([]);
    console.log('Desktop Chrome passed. Time choices and tab switches did not validate or submit. Explicit validation detected.');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
