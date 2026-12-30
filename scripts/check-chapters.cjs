const {chromium,expect}=require('@playwright/test');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const url=process.env.PREVIEW_URL||'http://127.0.0.1:4174/';
try{
for(const width of [1440,390]){
const p=await browser.newPage({viewport:{width,height:880}});
p.setDefaultTimeout(5500);
const errors=[];p.on('pageerror',err=>errors.push(err.message));
await p.goto(url+'#how-it-works');await p.locator('.chapters').waitFor();
await p.waitForTimeout(1250);
console.log('initial',width,await p.evaluate(()=>[scrollY,document.documentElement.className]));
const click=async(name)=>p.getByRole('button',{name,exact:true}).click();
const agent=async name=>p.locator('.sample-tabs button',{hasText:name}).click();
const heading=async text=>expect(p.locator('.approval h3')).toHaveText(text);
await click('Jubilee Hills');await click('See available times');await click('2:00 pm');
await click('Edit');await p.locator('.approval textarea').fill('See you tomorrow at 2.');
await click('Confirm & send');await expect(p.locator('.bubble')).toHaveText('See you tomorrow at 2.');
await click('Preview reminder');await heading('Reminder sent.');
await click('Meet Milo');await click('Use a sample voice note');await click('Approve');
await click('See customer care');await click('Answer from FAQ');await heading('Answer verified.');
await click('Try a complaint');await click('See this alert in Tavi’s report');
await expect(p.locator('.review-draft')).toContainText('Urgent complaint');
await click('Run hourly check');await click('Simulate sync failure');
await expect(p.locator('.review-draft')).toContainText('Calendar sync failed');
await click('Restore sync');await click('This month');
await expect(p.locator('.review-draft')).toContainText('1 booked');
await click('Review support ticket');await click('Send reply');
await p.locator('.view-log').click();
await expect(p.locator('.case-file')).toContainText('2 total · 0 open');
await expect(p.locator('.case-file li').first()).toContainText('Replied to the support ticket');
await click('Close owner view');
await p.getByLabel('Sample business').selectOption({label:'Clinic'});
await agent('Ori');await click('Answer Nila');await click('Lake Road clinic');await click('See available times');
await click('5:30 pm');await click('Take over');await expect(p.locator('.approval textarea')).toHaveValue('');
await expect(p.getByRole('button',{name:'Send sample'})).toBeDisabled();await click('Cancel');
await click('Take over');await p.locator('.approval textarea').fill('I will call back today.');await click('Send sample');
await agent('Tavi');await click('This month');await expect(p.locator('.review-draft')).toContainText('0 booked');
await agent('Luma');await click('Ask for a discount');await heading('Over to you.');
await p.getByLabel('Sample business').selectOption({label:'Coaching'});
await click('Online');await heading('Ready for Ori.');await click('Reset example');await heading('Nila replies first.');
await p.getByLabel('Sample business').selectOption({label:'Real estate'});
await heading('Owner replied.');await click('Reset example');
async function goto(id){
 await p.locator('#'+id).evaluate(el=>el.scrollIntoView({behavior:'instant'}));
 await p.waitForTimeout(1050);
 const chapter=p.locator('#'+id);
 const y=(await chapter.boundingBox()).y;
 const anchor=await chapter.evaluate(el=>parseFloat(getComputedStyle(el).scrollMarginTop));
 console.log(id,y);expect(Math.abs(y-anchor)).toBeLessThan(3);
}
await goto('industries');
for(const item of await p.locator('.sectors button').all()){
 await item.click();await p.locator('.scene img').evaluate(el=>el.decode());
}
await goto('pricing');
await p.locator('.picker button').first().click();
await expect(p.locator('.picker button').nth(1)).toBeDisabled();
await p.locator('.picker button').last().click();
await expect(p.locator('.picker button').nth(1)).toBeEnabled();
await goto('about');
await p.locator('.evening-nila').evaluate(image=>image.decode());
await expect(p.locator('.evening-nila')).toBeVisible();
await goto('questions');
for(const item of await p.locator('summary').all()){await item.click();await expect(p.locator('details[open]')).toHaveCount(1)}
await expect(p.locator('.nav-book')).toHaveAttribute('href','#book-demo');
await goto('book-demo');
await expect(p.locator('.agenda')).toContainText('Ori and Tavi');
await p.locator('.booking .action').click();
await expect(p.getByRole('dialog')).toContainText('info@cyrunecreative.com');
await p.getByLabel('Close form').click();
await p.locator('.chapter-logo').click();
await expect(p.locator('.main-dock')).toHaveAttribute('data-section','home');
await p.locator('.site-primary [href="#nila"]').click();
await expect(p.locator('.cookie-story[aria-hidden=false] h2')).toHaveText('Nila');
await p.locator('.dial-stop[href="#milo"]').click();
await expect(p.locator('.cookie-story[aria-hidden=false] h2')).toHaveText('Milo');
await expect(p.locator('.dial-stop[aria-current]')).toHaveAttribute('href','#milo');
await p.locator('.end a[href="#home"]').click();
await p.waitForTimeout(1900);console.log('home',await p.evaluate(()=>[scrollY,location.href]));
expect(await p.evaluate(()=>scrollY)).toBe(0);
expect(errors).toEqual([]);await p.close()
}
}finally{await browser.close()}
})();
