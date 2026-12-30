// Run from website/ against a built dist directory. No server, network or user profile.
const {chromium,expect} = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const base=path.resolve(process.argv[2]||'dist');
const out=path.resolve(process.argv[3]||'review/mobile');
const original=process.argv.includes('--baseline');
const origin='https://cyrune.invalid';
fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp',
  '.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.svg':'image/svg+xml','.mp4':'video/mp4'};
async function exercise(browser,mode,width,height) {
  const touch=width<1100;
  const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,
    offline:true,serviceWorkers:'block',reducedMotion:mode==='reduce'?'reduce':'no-preference'});
  const errors=[], fetched=new Set();
  try {
    await ctx.route('**/*',async r=>{
      const req=r.request(), url=new URL(req.url());
      if(url.origin!==origin||req.method()!=='GET'){errors.push('network blocked '+req.method()+' '+url.pathname);return r.abort()}
      if(mode==='slots'&&url.pathname==='/api/enquiries')return r.fulfill({json:{delivery:'inbox'}});
      if(mode==='slots'&&url.pathname==='/api/availability')return r.fulfill({json:{available:['12:30','13:00']}});
      if(url.pathname.startsWith('/api/'))return r.fulfill({json:{available:[],error:'Offline preview'},status:503});
      const name=req.resourceType()==='document'?'index.html':url.pathname.slice(1);
      const file=path.resolve(base,name);
      if(!file.startsWith(base+path.sep)||!fs.existsSync(file)){errors.push('missing '+name);return r.abort()}
      fetched.add(name);
      if(name.endsWith('.mp4')&&mode==='stall')return;
      if(name.endsWith('.mp4')&&mode==='error')return r.abort();
      const data=fs.readFileSync(file),range=req.headers().range?.match(/^bytes=(\d+)-(\d*)$/);
      const start=Number(range?.[1]||0),end=Math.min(data.length-1,Number(range?.[2]||data.length-1));
      const headers={'accept-ranges':'bytes','content-length':String(end-start+1)};
      if(range)headers['content-range']='bytes '+start+'-'+end+'/'+data.length;
      return r.fulfill({contentType:types[path.extname(name)],status:range?206:200,headers,body:data.subarray(start,end+1)});
    });
    const page=await ctx.newPage();
    page.setDefaultTimeout(13000);
    page.on('pageerror',e=>{errors.push(e.message);console.error(mode,e.message)});
    if(process.env.MEDIA_LOG)page.on('console',m=>{if(m.text().startsWith('video:'))console.log(mode,m.text())});
    await page.addInitScript(mode=>{
      for(const name of ['loadedmetadata','playing','error','waiting','ended']){
        document.addEventListener(name,e=>{
          if(e.target instanceof HTMLVideoElement)console.debug('video:',name,e.target.currentTime,e.target.error?.message||'');
        },true);
      }
      if(mode==='blocked'){
        const context=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...options){
          return type==='webgl2'?null:context.call(this,type,...options);
        };
      }
      if(['book','slots','owner'].includes(mode)){
        Object.defineProperty(AbortSignal,'any',{value:undefined});
        Object.defineProperty(AbortSignal,'timeout',{value:undefined});
      }
      if(mode==='blocked'){
        HTMLMediaElement.prototype.play=()=>Promise.reject(new DOMException('Blocked','NotAllowedError'));
      }
      const phases=window.observed=[];
      new MutationObserver(()=>{
        const phase=document.querySelector('.intro-film')?.className||document.querySelector('.cookie-journey')?.dataset.ready;
        if(phase&&phases.at(-1)!==phase)phases.push(phase);
      }).observe(document,{childList:true,attributes:true,subtree:true});
    },mode);
    const snap=async label=>page.screenshot({path:path.join(out,mode+'-'+label+'.png')});
    const booking=['book','slots'].includes(mode);
    const intro=!booking&&!['reduce','short','landscape','tablet','owner'].includes(mode);
    await page.goto(origin+(intro||mode==='reduce'?'/':booking?'/book-demo':mode==='owner'?'/owner':'/home'),{waitUntil:'domcontentloaded'});
    if(mode==='owner'){
      await expect(page.getByLabel('Owner password')).toBeVisible();
      await expect(page.getByRole('button',{name:'Sign in'})).toBeInViewport();
      expect(errors).toEqual([]);
      return;
    }
    if(intro) {
      if(mode==='phone'||mode==='desktop'){
        await page.waitForFunction(()=>document.querySelector('video')?.currentTime>2.8);
        await snap('film');
      } else {
        if(!original)await page.locator('.crt-fallback').waitFor({timeout:5500});
        await page.waitForTimeout(original?950:2250);
        await snap('early');
      }
      await page.locator('.title-reveal').waitFor();
      const terminal=page.locator('.intro-film.title .intro-terminal');
      await expect(terminal).toBeVisible({timeout:1800});
      await page.waitForTimeout(880);
      const renderer=await terminal.evaluate(el=>el.dataset.rendering||
        getComputedStyle(el,'::before').animationName);
      console.log(mode,'title',renderer);
      if(mode==='blocked')expect(renderer).toBe('terminal-sweep');
      if(process.env.TEST_GL==='1'&&mode!=='blocked')expect(renderer).toBe('webgl');
      expect(['terminal-sweep','webgl']).toContain(renderer);
      await snap('title');
    }
    await page.locator('.chapter-nav').waitFor();
    await page.locator('.intro-film').waitFor({state:'detached'});
    const phases=await page.evaluate(()=>window.observed);
    console.log(mode,width,height,phases.join(' > '));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    if(booking) {
      await expect(page.locator('#book-demo')).toBeInViewport();
      await page.locator('#book-demo button.action').click();
      const form=page.locator('.enquiry-sheet');
      const date=form.locator('[name=date]');
      await expect(form.locator('button[type=submit]')).toContainText(mode==='slots'?'Send request':'Open email app');
      await date.fill(new Date(Date.now()+3*86400000).toISOString().slice(0,10));
      await form.locator('[name=time]').selectOption({label:'12:30'});
      await snap('booking');
      expect(await form.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
      await form.getByRole('button',{name:'Callback',exact:true}).click();
      await expect(form.locator('h2')).toHaveText('Request a callback');
      await form.getByRole('button',{name:'Close form'}).click();
    }else{
      await expect(page.locator('.company-intro')).toBeInViewport();
      if(!original&&touch)expect([...fetched].some(s=>s.includes('-motion.webp'))).toBe(false);
      if(mode==='reduce'){
        expect([...fetched].some(s=>s.endsWith('.mp4'))).toBe(false);
      }else {
        await page.locator('.telemetry').waitFor({timeout:6000});
        await page.waitForTimeout(650);
        if(!original)await expect(page.locator('.models-ready .bot')).toHaveCount(5);
      }
      await snap('hero');
      if(!original && mode==='phone'){
        const cdp=await ctx.newCDPSession(page);
        const swipe=async()=>{
          const tap=(type,cy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:cy?[{x:160,y:cy}]:[]});
          await tap('touchStart',620);
          for(const y of [590,500,360,250])await tap('touchMove',y);
          await tap('touchEnd');
        };
        await swipe();
        await expect(page.locator('.dial-stop[aria-current]')).toHaveAttribute('href','#nila');
        await page.waitForTimeout(620);
        await swipe();
      }else {
        await page.locator('.site-primary [href="#nila"]').click();
        await expect(page.locator('.dial-stop[aria-current]')).toHaveAttribute('href','#nila');
        await page.locator('.dial-stop[href="#ori"]').click();
      }
      await expect(page.locator('.cookie-story[aria-hidden=false] h2')).toHaveText('Ori');
      await page.waitForTimeout(600);
      await snap('dial');
      await page.locator('.nav-book').click();
      await expect(page.locator('#book-demo')).toBeInViewport({timeout:5000});
    }
    expect(errors).toEqual([]);
  }finally{await ctx.close()}
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--disable-accelerated-video-decode','--host-resolver-rules=MAP * ~NOTFOUND']});
  try{
    const rows=[['blocked',390,844],['stall',360,740],['phone',390,844],['error',412,915],['desktop',1440,900],['reduce',360,640],['short',320,568],['landscape',844,390],['tablet',768,1024],['book',375,667]];
    rows.push(['slots',320,568],['owner',390,844]);
    const selected=rows.filter(r=>!process.env.MODES||process.env.MODES.split(',').includes(r[0]));
    // Give each full-speed film its own decoder and GPU budget on shared runners.
    const playback=row=>row[0]==='phone'||row[0]==='desktop';
    const batches=selected.filter(playback).map(row=>[row]);
    const rest=selected.filter(row=>!playback(row));
    for(let i=0;i<rest.length;i+=3)batches.push(rest.slice(i,i+3));
    for(const batch of batches){
      await Promise.all(batch.map(async row=>{
        try{await exercise(browser,...row);console.log('PASS',row[0])}catch(e){console.error('FAIL',row[0],e.stack.slice(0,530));process.exitCode=1}
      }));
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,800));process.exitCode=1});
