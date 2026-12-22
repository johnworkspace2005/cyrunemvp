const {chromium}=require('@playwright/test');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({viewport:{width:1440,height:900}});
p.on('pageerror',e=>console.error(e.message));
await p.addInitScript(()=>{
 window.framesLog=[];window.longTasks=[];
 new PerformanceObserver(l=>longTasks.push(...l.getEntries().map(e=>[e.startTime,e.duration]))).observe({type:'longtask'});
 function log(t){framesLog.push(t);requestAnimationFrame(log)}
 requestAnimationFrame(log);
});
await p.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4174/',{waitUntil:'networkidle'});
await p.locator('.intro-film').waitFor({state:'detached',timeout:45000});
async function report(scene){
 console.log(scene,await p.evaluate(()=>{
 const times=framesLog.splice(0);
 const gaps=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b);
 return {stalls:times.slice(1).flatMap((v,i)=>v-times[i]>50?[[Math.round(v),Math.round(v-times[i])]]:[]),tasks:longTasks.slice(),over50:gaps.filter(v=>v>50).length,worst:Math.round(gaps.at(-1)),p95:Math.round(gaps[Math.floor(gaps.length*.95)]),longTasks:longTasks.splice(0).length,scrollY}
 }));
}
await report('intro');
await p.waitForTimeout(4200);
await report('hero');
for(const label of ['entry','tunnel']){
 for(let i=0;i<14;i++){await p.mouse.wheel(0,90);await p.waitForTimeout(70)}
 await p.waitForTimeout(800);await report(label);
}
}finally{await b.close()}
})();


