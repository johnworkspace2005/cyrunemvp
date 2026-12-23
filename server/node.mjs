import { seoResponse } from './seo.mjs';
import { DatabaseSync } from 'node:sqlite';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, createReadStream, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { api } from './api.mjs';
import { localStorageAdapter } from './storage.mjs';
import { maintain } from './delivery.mjs';
import { spacemailSender } from './spacemail.mjs';

export function openDatabase(file) {
  const sqlite=new DatabaseSync(file);
  sqlite.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;');
  sqlite.exec(readFileSync(new URL('./migrations/0001.sql', import.meta.url),'utf8'));
  sqlite.exec(readFileSync(new URL('./migrations/0002.sql', import.meta.url),'utf8'));
  return {db:localStorageAdapter(sqlite),close:()=>sqlite.close()};
}

// Choose only among deployment-configured names. The API still checks the
// browser Origin against the specific hostname receiving each write.
export function websiteOrigin(env,host){
  if(!env.PUBLIC_ORIGIN) return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)?'http://'+host:null;
  const primary=new URL(env.PUBLIC_ORIGIN);
  if(!Array.isArray(env.SITE_ALIASES)||!env.SITE_ALIASES.length) return primary.origin;
  const name=String(host??'').toLowerCase().replace(/:443$/,'');
  if(name===primary.host)return primary.origin;
  return env.SITE_ALIASES.includes(name)?'https://'+name:null;
}

export function openBackend(config=process.env){
  const env={...config};
  env.sendOwnerEmail ??= spacemailSender(config);
  delete env.SPACEMAIL_PASSWORD;
  const local=!env.PUBLIC_ORIGIN;
  const locked=!local && env.OWNER_SETUP_PENDING===true && !env.OWNER_PASSWORD;
  if(!local && (!/^https:\/\//.test(env.PUBLIC_ORIGIN) ||
      (!locked && (!env.OWNER_PASSWORD || env.OWNER_PASSWORD.length<16))))
    throw new Error('Set an HTTPS PUBLIC_ORIGIN and an OWNER_PASSWORD of at least 16 characters.');
  const directory=resolve(env.DATA_DIR||'../.cyrune-private');
  mkdirSync(directory,{recursive:true,mode:0o700});
  if(local && !env.OWNER_PASSWORD){
    const file=resolve(directory,'owner-password.txt');
    try{writeFileSync(file,randomBytes(24).toString('base64url'),{flag:'wx',mode:0o600})}
    catch(e){if(e.code!=='EEXIST')throw e}
    env.OWNER_PASSWORD=readFileSync(file,'utf8').trim();
    console.info('Private local owner access file:',file);
  }
  const {db,close}=openDatabase(resolve(directory,'cyrune.sqlite'));
  const schedule=promise=>promise.catch(()=>console.error('Background job failed. Will retry.'));
  const timer=setInterval(()=>schedule(maintain(db,env)),60000);
  timer.unref();
  schedule(maintain(db,env));

  async function handle(req,res){
    try{
      const origin=websiteOrigin(env,req.headers.host);
      if(!origin){res.writeHead(403).end();return}
      const method=req.method;
      const options={method,headers:req.headers};
      if(method!=='GET' && method!=='HEAD'){
        if(Number(req.headers['content-length'])>8192){res.writeHead(413).end();return}
        options.body=Readable.toWeb(req);options.duplex='half';
      }
      const request=new Request(origin+req.url,options);
      if(locked && new URL(request.url).pathname==='/api/enquiries'){
        res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'});
        res.end(JSON.stringify({error:'The owner inbox is awaiting setup.'}));
        return;
      }
      const ip=env.TRUST_PROXY==='1' && req.headers['x-real-ip'] || req.socket.remoteAddress;
      const response=await api(request,{db,env,ip,schedule});
      res.writeHead(response.status,Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    }catch(e){
      if(!res.headersSent)res.writeHead(400);
      res.end();
    }
  }
  return {handle,close(){clearInterval(timer);close()}};
}

const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp',
  '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff2':'font/woff2',
  '.mp4':'video/mp4','.ico':'image/x-icon','.glb':'model/gltf-binary','.json':'application/json','.webm':'video/webm','.avif':'image/avif'};
const routes=new Set(['/','/cyrune','/home','/nila','/ori','/milo','/luma','/tavi','/how-it-works','/industries','/pricing','/about','/questions','/book-demo','/contact','/owner','/privacy','/terms']);

export function website(env=process.env){
  const backend=openBackend(env);
  const base=resolve('dist');
  const server=createServer((req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options','DENY');
    if(req.url.startsWith('/api/'))return void backend.handle(req,res);
    if(!['HEAD','GET'].includes(req.method)){res.writeHead(405).end();return}
    const seo=seoResponse(req,()=>readFileSync(resolve(base,'index.html'),'utf8'));
    if(seo){res.writeHead(seo.status,seo.headers);res.end(req.method==='HEAD'?undefined:seo.body);return}

    try{
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const route=routes.has(path);
      const file=resolve(base,route?'index.html':'.'+path);
      const mime=path==='/assets/InstrumentSans-OFL.txt'?'text/plain; charset=utf-8':types[extname(file)];
      if(!file.startsWith(base+sep)||!mime||(!route&&path!=='/favicon.svg'&&!path.startsWith('/assets/')))throw new Error();
      const {size}=statSync(file);
      const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
      const start=range?Number(range[1]):0;
      const end=Math.min(size-1,range?.[2]?Number(range[2]):size-1);
      if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return}
      res.setHeader('Content-Type',mime);
      res.setHeader('Cache-Control',route?'no-cache':'public, max-age=3600');
      res.setHeader('Content-Length',end-start+1);
      res.setHeader('Accept-Ranges','bytes');
      if(range){res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)}
      if(req.method==='HEAD')return res.end();
      const stream=createReadStream(file,{start,end});
      stream.on('error',()=>res.destroy()).pipe(res);
      res.on('close',()=>stream.destroy());
    }catch{
      res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});
      res.end('<title>CYRUNE</title><h1>Page not found</h1><a href="/#home">Return to CYRUNE</a>');
    }
  });
  server.on('close',backend.close);
  return server;
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const host=process.env.HOST||'127.0.0.1';
  if(host!=='127.0.0.1' && !process.env.PUBLIC_ORIGIN)throw new Error('Set PUBLIC_ORIGIN before exposing this service.');
  const server=website();
  server.listen(Number(process.env.PORT||4174),host,()=>console.log('CYRUNE listening on',host,server.address().port));
  for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>server.close());
}
