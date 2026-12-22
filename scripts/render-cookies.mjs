import {build} from 'vite';
import {chromium} from '@playwright/test';
import {writeFileSync} from 'node:fs';
// Render one periodic cycle of the original 3D rig offline, leaving orbit placement live.
const bundle=await build({configFile:false,build:{write:false,lib:{entry:'src/components/ui/cookie-studio.ts',name:'Studio',formats:['iife']}}});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage();
 await page.addScriptTag({content:bundle[0].output[0].code});
 await page.evaluate(()=>{
   const surface=side=>Object.assign(document.createElement('canvas'),{width:side,height:side});
   const frames=Array.from({length:5},()=>surface(256));
   const studio=Studio.cookieStudio(frames);
   window.sheets=frames.map(()=>surface(2048));
   for(let i=0;i<64;i++){
     const phase=i*Math.PI*2/64;
     studio.draw(phase/2.4,frames.map((_,j)=>.45*Math.sin(phase+j)));
     frames.forEach((frame,j)=>sheets[j].getContext('2d').drawImage(frame,i%8*256,Math.floor(i/8)*256));
   }
   studio.dispose();
 });
 for(const [index,name] of ['nila','ori','milo','luma','tavi'].entries()){
   const data=await page.evaluate(i=>sheets[i].toDataURL('image/webp',.9),index);
   writeFileSync('public/assets/'+name+'-motion.webp',Buffer.from(data.split(',')[1],'base64'));
 }
}finally{await browser.close()}
