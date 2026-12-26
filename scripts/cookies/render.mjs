import {build} from 'vite';
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {agents} from '../../src/data/agents-data.js';
const names=agents.map(a=>a.name);
const only=process.argv.find(arg=>arg.startsWith('--only='))?.slice(7);
if(only&&!names.includes(only))throw new Error('Unknown Cookie');
const dest='review/studio-robots';
for(const dir of [dest,'models/cookies'])await mkdir(dir,{recursive:true});
const bundle=await build({configFile:false,logLevel:'error',build:{write:false,lib:{entry:'scripts/cookies/studio.mjs',name:'Studio',formats:['iife']}}});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
  const p=await browser.newPage({viewport:{width:1500,height:443}});
  p.on('console',m=>{if(m.type()==='error')console.warn(m.text())});
  await p.addScriptTag({content:bundle[0].output[0].code});
  await p.evaluate(()=>{window.rig=Studio.studio()});
  const save=(path,url)=>writeFile(path,Buffer.from(url.split(',')[1],'base64'));
  const arts=[];
  for(const [i,name] of names.entries()){
    const url=await p.evaluate(i=>rig.still(i),i);
    await save(dest+'/'+name+'.png',url);
    arts.push('<div><img src="'+url+'"><span>'+name+'</span></div>');
  }
  await p.setContent('<style>body{margin:0;background:#faf9f5;font:600 19px Segoe UI;color:#14232d;display:flex;gap:10px;padding:24px}div{flex:1;border-radius:22px;background:linear-gradient(150deg,#fff,#e2e9ef);height:395px;text-align:center;position:relative;overflow:hidden}div:after{content:"";position:absolute;width:55%;height:14px;top:69%;left:22%;border-radius:50%;background:#13212b30;filter:blur(7px)}img{position:absolute;width:104%;left:-2%;top:9%;z-index:1}span{position:absolute;bottom:18px;left:0;right:0}</style>'+arts.join(''));
  await p.screenshot({path:dest+'/Lineup.png'});
  if(!process.argv.includes('--still'))for(const [i,name] of names.entries()){
    if(only&&name!==only)continue;
    await save('models/cookies/'+name+'.glb',await p.evaluate(i=>rig.model(i),i));
    const frames=dest+'/'+name.toLowerCase()+'-frames';
    await mkdir(frames,{recursive:true});
    for(let j=0;j<64;j++){
      await save(frames+'/'+j+'.png',await p.evaluate(([index,frame])=>rig.frame(index,frame),[i,j]));
    }
    console.log(name+' exported');
  }
}finally{await browser.close()}
