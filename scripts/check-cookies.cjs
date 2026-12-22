const {chromium}=require('@playwright/test');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({reducedMotion:'reduce'});
p.on('pageerror',console.log);
await p.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
await p.waitForTimeout(900);
for(const [width,height] of [[1200,850],[390,844]]){
await p.setViewportSize({width,height});
await p.screenshot({path:'review/bots'+width+'.png'});
}
await p.emulateMedia({reducedMotion:'no-preference'});
await p.keyboard.press('Space');
await p.locator('.telemetry').waitFor({state:'detached',timeout:15000}); await p.screenshot({path:'review/transit.png'});
await p.getByRole('button',{name:'Explore Ori'}).waitFor({timeout:18000});
await p.waitForTimeout(1200);
await p.screenshot({path:'review/ori.png'});
console.log('Nila to Ori automatic profile change passed');
}finally{await b.close()}
})();


