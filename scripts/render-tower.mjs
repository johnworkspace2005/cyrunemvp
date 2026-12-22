import {chromium} from '@playwright/test';
import {readFileSync,writeFileSync} from 'node:fs';
const b=await chromium.launch({channel:'chrome'});
try{
 const page=await b.newPage();
 const src='data:image/png;base64,'+readFileSync('public/assets/tower-fallback.png').toString('base64');
 const result=await page.evaluate(async src=>{
 const img=new Image();img.src=src;await img.decode();
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=1000;
 const ctx=canvas.getContext('2d');
// Facades in the coordinate space of the transparent Blender render.
// Each plane starts at its two top corners and follows the floor grid.
const faces = [
 [460,159,575,171,4,3], [579,170,642,157,3,15],
 [333,262,512,280,10,26], [517,280,575,263,4,11],
 [553,540,585,546,2,15], [588,546,626,538,2,15],
 [646,538,690,526,3,15], [517,550,550,542,2,14],
];


 return [0,Math.PI/1.48].map(t=>{
   ctx.clearRect(0,0,1000,1000);
   ctx.save();
   ctx.filter='grayscale(1) contrast(1.12)';
   ctx.drawImage(img,0,0,1000,1000);
   ctx.filter='none';
   ctx.globalCompositeOperation='screen';
   for(const [x,y,x2,y2,cols,rows] of faces){
    ctx.save();
    ctx.transform(1,(y2-y)/(x2-x),0,1,x,y);
    const w=(x2-x)/cols;
    const wash=ctx.createLinearGradient(0,0,0,rows*24);
    wash.addColorStop(0,'#faffed');wash.addColorStop(.42,'#bcc4a6');wash.addColorStop(.8,'#c6e746');wash.addColorStop(1,'#f8f8ef');
    ctx.globalAlpha=.14;ctx.fillStyle=wash;ctx.fillRect(0,0,x2-x,rows*24);
    for(let row=0;row<rows;row++){
     for(let col=0;col<cols;col++){
      const seed=Math.sin(row*5.79+col*175.3+x)*978.123;
      const level=seed-Math.floor(seed);
      const wave=(1+Math.cos((y+row*24)*.021+col*.28+t*1.48))*.5;
      const intensity=.08+.46*Math.pow(wave,5)+.36*Math.pow(level,3);
      const left=col*w+1,top=row*24+2;
      ctx.globalAlpha=intensity;
      ctx.fillStyle=level>.89?'#cdf22b':wash;
      ctx.fillRect(left,top,w-2,19);
      ctx.fillStyle=level>.89?'#f3ffba':'#faf8f3';
      ctx.globalAlpha=intensity*.95;ctx.fillRect(left,top,w-2,2.1);
      if(level>.66)ctx.fillRect(left+w*.45,top+3,1,15);
     }
    }
    ctx.restore();
   }
  
   ctx.globalCompositeOperation='destination-in';
   ctx.drawImage(img,0,0,1000,1000);
   ctx.restore();
   return canvas.toDataURL('image/webp',.97);
 });
 },src);
 result.forEach((data,i)=>writeFileSync('public/assets/tower-lit-'+i+'.webp',Buffer.from(data.split(',')[1],'base64')));
}finally{await b.close()}
