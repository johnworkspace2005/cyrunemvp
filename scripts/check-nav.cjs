const {chromium,expect}=require('@playwright/test');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const p=await browser.newPage({reducedMotion:'reduce'});
await p.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
await p.locator('.models-ready').waitFor({timeout:5000});
for(const [width,height] of [[1200,850],[390,844],[768,1024],[375,667]]){
 await p.setViewportSize({width,height});
 await p.waitForTimeout(300);
 await p.screenshot({path:'review/nav-'+width+'.png'});
 if(width<768)await p.getByRole('button',{name:'Open menu'}).click({timeout:2000});
 await p.getByRole('link',{name:'Milo'}).click({timeout:2000});
 await expect(p.getByRole('heading',{name:'Milo'})).toBeVisible();
 await p.keyboard.press('Escape');
 await expect(p.getByRole('dialog')).toHaveCount(0);
 await expect(p.locator('cy-nav')).not.toHaveAttribute('open','');
 console.log(width,'passed');
}
}finally{await browser.close()}
})();
