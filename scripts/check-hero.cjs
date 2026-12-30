const { chromium, expect } = require('@playwright/test');
const { articles } = require('../src/data/editorial.js');

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173/';
const url = path => new URL(path, base).href;
const profiles = ['nila', 'ori', 'milo', 'luma', 'tavi'].map(slug => '/cookies/' + slug);
const destinations = ['/', '/cookies', ...profiles, '/how-it-works', '/industries', '/pricing',
  '/about', '/questions', '/blog', ...articles.map(post => '/blog/' + post.slug),
  '/contact', '/book-demo', '/owner', '/privacy', '/terms'];

async function verifyLayout(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    let shell;
    for (const path of destinations) {
      const response = await page.goto(url(path));
      expect(response.status(), path).toBe(200);
      await expect(page.getByRole('heading', { level: 1 }), path).toBeVisible();
      await expect(page.locator('footer.site-footer'), path).toHaveCount(1);
      await expect(page.locator('header.chapter-nav'), path).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path + ' width').toBe(width);
      const links = await page.locator('.site-footer a').evaluateAll(list => list.map(a => a.getAttribute('href')));
      shell ||= links;
      expect(links.map(href => href === '#request' ? '/book-demo' : href)).toEqual(shell);
      if (path === '/blog' || path.startsWith('/blog/')){
        const images = page.locator('.post-art img');
        expect(await images.count()).toBe(path === '/blog' ? articles.length : 1);
        await expect.poll(() => images.evaluateAll(list => list.every(image => image.complete && image.naturalWidth > 0))).toBeTruthy();
      }
    }
    await page.goto(url('/'));
    const story = page.locator('.team-story');
    await expect(story).toBeVisible();
    await expect(page.locator('.nav-book')).toBeInViewport();
    await expect(page.locator('.dial-stop')).toHaveCount(5);
    await expect(page.locator('#home .tower')).toHaveJSProperty('complete', true);
    if(width<1024){
      const start=await page.locator('#how-it-works').evaluate(element=>element.getBoundingClientRect().top+scrollY);
      expect(start).toBeLessThanOrEqual(2.5 * height);
    }
    if(width<1024){
      expect(await page.locator('.chapter-nav').evaluate(el => el.offsetHeight)).toBeLessThanOrEqual(64);
      const menu = page.getByRole('button', { name: 'Menu', exact: true });
      await menu.click();
      const employees = page.getByRole('button', { name: 'AI Employees' });
      await expect(employees).toBeFocused();
      await employees.click();
      await expect(page.getByRole('link', { name: 'See all', exact: true })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
      await expect(page.getByRole('navigation', { name: 'Explore CYRUNE' })).toBeHidden();
    }else{
      await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeHidden();
      await page.getByRole('button', { name: 'AI Employees' }).click();
      await page.getByRole('navigation', { name: 'Explore CYRUNE' }).getByRole('link', { name: 'Ori Scheduling' }).click();
      await expect(page).toHaveURL(url('/cookies/ori'));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ori');
      await page.goto(url('/'));
    }
    await story.getByRole('button', { name: 'Next scene' }).click();
    await expect(story).toHaveAttribute('data-step', '1');
    await expect(story).toHaveAttribute('data-playing', 'false');
    await page.locator('footer.site-footer').scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: 'Ask CYRUNE' })).toBeHidden();
    await page.getByRole('link', { name: 'Back to top' }).click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(page.getByRole('button', { name: 'Ask CYRUNE' })).toBeVisible();
    expect(errors).toEqual([]);
    console.log(width + ' px: ' + destinations.length + ' routes, navigation, artwork, reduced motion and footer passed.');
  } finally {
    await page.close();
  }
}

async function verifyPlayback(browser) {
  const cinema=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
  try{
    await cinema.goto(url('/'));
    const film=cinema.locator('.intro-film video');
    await expect.poll(()=>film.evaluate(video=>video.currentTime),{timeout:8000}).toBeGreaterThan(.15);
    await cinema.getByRole('button',{name:'Skip intro'}).click();
    const bot=cinema.locator('.bot').first();
    const initial=await bot.evaluate(element=>element.style.transform);
    await expect.poll(()=>bot.evaluate(element=>element.style.transform)).not.toBe(initial);
    await cinema.mouse.move(800,400);
    await cinema.mouse.wheel(0,450);
    await expect(cinema.locator('.cookie-interior')).toHaveAttribute('aria-hidden','false');
    await expect(cinema.getByRole('heading',{name:'Nila',exact:true})).toBeInViewport();
    await cinema.locator('.dial-stop[href="#ori"]').click();
    await expect(cinema.locator('.cookie-interior')).toHaveAttribute('data-agent','ori');
    await expect(cinema.locator('.cookie-story[aria-hidden=false] h2')).toHaveText('Ori');
    await expect(cinema.locator('.dial-portrait').nth(1)).toHaveCSS('filter',/cyrune-cookie-palette/);
  }finally{await cinema.close()}

  const page = await browser.newPage({ viewport: { width: 390, height: 655 }, reducedMotion: 'no-preference' });
  try {
    await page.clock.install();
    await page.goto(url('/#home'));
    const story = page.locator('.team-story');
    await expect(story).toHaveAttribute('data-playing', 'false');
    await story.scrollIntoViewIfNeeded();
    await expect(story).toHaveAttribute('data-playing', 'true');
    await page.clock.runFor(3100);
    await expect(story).toHaveAttribute('data-step', '1');
    await story.getByRole('button', { name: 'Pause' }).click();
    await page.clock.fastForward(4500);
    await expect(story).toHaveAttribute('data-step', '1');
    await story.getByRole('button', { name: 'Ori' }).click();
    await expect(story).toHaveAttribute('data-step', '2');
    await story.getByRole('button', { name: 'Play', exact: true }).click();
    await page.clock.runFor(3100);
    await expect(story).toContainText('Visit approved');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(story).toHaveAttribute('data-playing', 'false');
    await page.clock.fastForward(5000);
    await expect(story).toHaveAttribute('data-step', '2');
    await story.scrollIntoViewIfNeeded();
    await story.getByRole('button', { name: 'Tavi' }).click();
    await page.clock.runFor(4200);
    await expect(story.getByRole('link', { name: 'Book a demo' })).toBeVisible();
    await page.clock.runFor(3200);
    await expect(story).toHaveAttribute('data-step', '0');
    await page.goto(url('/how-it-works?scenario=coaching#interactive-demo'));
    await expect(page.getByLabel('Sample business').locator('option:checked')).toHaveText('Coaching');
    await page.getByRole('button', { name: 'Play demo' }).click();
    await expect(page.getByRole('button', { name: 'Pause', exact: true }).last()).toHaveAttribute('aria-pressed', 'true');
    await page.clock.runFor(3400);
    await expect(page.locator('.cookie-demo .sample-tabs button').nth(1)).toHaveAttribute('aria-pressed', 'true');
    console.log('Viewport autoplay, pause, scene jumps, approval, ending, loop and interactive coaching scenario passed.');
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  try {
    for (const [width, height] of [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
      await verifyLayout(browser, width, height);
    }
    await verifyPlayback(browser);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
