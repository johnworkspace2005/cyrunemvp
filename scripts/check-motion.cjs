const {chromium}=require('@playwright/test');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
p.on('pageerror',e=>console.error(e.message));
await p.goto('http://127.0.0.1:4174/',{waitUntil:'networkidle'});
await p.emulateMedia({reducedMotion:'no-preference'});
await p.keyboard.press('Space');
await p.waitForTimeout(800);
console.log('models',await p.locator('.models-ready').count());
for(const [name,a,z] of [['hero',0,0],['entry',0,1.1],['tunnel',1.1,3.1]]){
console.log(name,await p.evaluate(([a,z])=>new Promise(resolve=>{
 const samples=[];let start,last;
 function sample(now){
 start??=now;
 if(last)samples.push(now-last);
 last=now;
 const t=(now-start)/2600;
 if(a!==z)scrollTo(0,innerHeight*(a+t*(z-a)));
 if(t<1)return requestAnimationFrame(sample);
 samples.sort((x,y)=>x-y);
 resolve({fps:Math.round(1000*samples.length/(now-start)),p95ms:Math.round(samples[Math.floor(samples.length*.95)])});
 }
 requestAnimationFrame(sample);
}),[a,z]));
}
}finally{await b.close()}
})();

