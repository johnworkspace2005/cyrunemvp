import test from 'node:test';
import assert from 'node:assert/strict';
import {seoResponse} from '../server/seo.mjs';
const index='<!doctype html><html><head><title>Old</title><meta name="description" content="Old"></head><body><div id="root">Loading</div><script type="module" src="/assets/entry.js"></script></body></html>';
const get=(url,host='cyrunecreative.com')=>seoResponse({url,headers:{host}},()=>index);
test('homepage provides searchable content and canonical metadata',()=>{
  const r=get('/');assert.equal(r.status,200);
  assert.match(r.body,/<h1>CYRUNE AI agents for business/);
  assert.match(r.body,/rel="canonical" href="https:\/\/cyrunecreative.com\//);
  assert.match(r.body,/<div id="root"><main[\s\S]*?href="\/cookies\/nila"/);
  assert.doesNotMatch(r.body,/class="seo-links"/);
});
test('sitemap and robots expose only public canonical pages',()=>{
  const r=get('/sitemap.xml');assert.equal(r.status,200);
  assert.equal((r.body.match(/<url>/g)||[]).length,20);
  assert.ok(!r.body.includes('/owner'));
  assert.match(get('/robots.txt').body,/Sitemap: https:\/\/cyrunecreative.com\/sitemap.xml/);
});
test('blog routes and published policies return readable content',()=>{
  for(const path of ['/blog','/blog/after-hours-enquiries','/blog/appointment-confirmations','/blog/customer-care-handoffs']){
    const r=get(path);
    assert.equal(r.status,200);
    assert.ok(r.body.includes('https://cyrunecreative.com'+path));
    assert.match(r.body,/<h2>/);
  }
  const featured=get('/blog/after-hours-enquiries').body;
  assert.match(featured,/BlogPosting/);
  assert.match(featured,/og:image/);
  assert.match(featured,/href="\/cookies\/nila"/);
  assert.equal(get('/blog/missing'),null);
  assert.equal(get('/blogs').headers.Location,'/blog');
  for(const path of ['/privacy','/terms']){
    assert.match(get(path).body,/<div id="root"><main><h1>/);
    assert.doesNotMatch(get(path).body,/Draft for review/);
    assert.match(get(path).body,/og:image[^>]+cookies-studio\/social-cookies[.]jpg/);
  }
});
test('cookie pages have unique content and canonical URLs',()=>{
  for(const slug of ['nila','ori','milo','luma','tavi']){
    const r=get('/cookies/'+slug);assert.equal(r.status,200);
    assert.ok(r.body.includes('https://cyrunecreative.com/cookies/'+slug));
    assert.ok(r.body.includes('href="/#'+slug+'"'));
    assert.match(r.body,/<h1>/);
    assert.ok(r.body.includes('/assets/cookies-studio/'+slug+'.webp'));
  }
});
test('every public URL serves one title, crawlable content and the app entry point',()=>{
  const urls=Array.from(get('/sitemap.xml').body.matchAll(/<loc>(.*?)<\/loc>/g),m=>new URL(m[1]).pathname);
  assert.ok(urls.includes('/cookies'));
  for(const url of urls){
    const {status,body}=get(url);
    assert.equal(status,200,url);
    assert.equal((body.match(/<title>/g)||[]).length,1,url);
    assert.ok(body.includes('<h1>'),url);
    for(const [anchor] of body.matchAll(/<a\b[^>]*>/g)){
      assert.match(anchor,/target="_blank"/,url);
      assert.match(anchor,/rel="noopener"/,url);
    }
    assert.ok(body.includes('src="/assets/entry.js"'),url);
    assert.ok(!body.includes('Loading</div>'),url);
  }
  assert.equal(get('/book-demo?team=nila,ori').body,get('/book-demo').body);
});
test('private and preview pages are excluded',()=>{
  assert.equal(get('/owner').headers['X-Robots-Tag'],'noindex');
  assert.equal(get('/','preview.hostingersite.com').headers['X-Robots-Tag'],'noindex');
  assert.match(get('/robots.txt','preview.hostingersite.com').body,/Disallow: \//);
});
test('canonical host and old cookie paths redirect',()=>{
  assert.equal(get('/cookies/nila','www.cyrunecreative.com').status,301);
  assert.equal(get('/nila').headers.Location,'https://cyrunecreative.com/cookies/nila');
  assert.equal(get('/unknown'),null);
});
test('FAQ markup matches the nine answers people see',()=>{
  const {body}=get('/questions');
  const faq=JSON.parse(body.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(faq['@type'],'FAQPage');
  assert.equal(faq.mainEntity.length,9);
  for(const {name,acceptedAnswer} of faq.mainEntity){
    assert.ok(body.includes('<h2>'+name+'</h2><p>'+acceptedAnswer.text+'</p>'),name);
  }
});
test('AI text index links to every canonical sitemap page except the homepage',()=>{
  const r=get('/llms.txt');
  assert.equal(r.status,200);
  assert.match(r.headers['Content-Type'],/^text\/plain/);
  const urls=Array.from(get('/sitemap.xml').body.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
  const links=Array.from(r.body.matchAll(/\]\(([^)]+)\)/g),m=>m[1]);
  assert.deepEqual(links.sort(),urls.filter(url=>url!=='https://cyrunecreative.com/').sort());
  assert.equal(get('/llms.txt','preview.hostingersite.com').headers['X-Robots-Tag'],'noindex');
});
