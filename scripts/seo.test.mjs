import test from 'node:test';
import assert from 'node:assert/strict';
import {orbitReply} from '../src/data/orbit.js';
import {seoResponse} from '../server/seo.mjs';
import {answers} from '../src/data/pages.js';
const index='<!doctype html><html><head><title>Old</title><meta name="description" content="Old"></head><body><div id="root">Loading</div><script type="module" src="/assets/entry.js"></script></body></html>';
const get=(url,host='cyrunecreative.com')=>seoResponse({url,headers:{host}},()=>index);
test('homepage provides searchable content and canonical metadata',()=>{
  const r=get('/');assert.equal(r.status,200);
  assert.match(r.body,/<h1>CYRUNE AI employees for business/);
  assert.match(r.body,/rel="canonical" href="https:\/\/cyrunecreative.com\//);
  assert.match(r.body,/<div id="root"><main[\s\S]*?href="\/cookies\/nila"/);
  assert.doesNotMatch(r.body,/class="seo-links"/);
});
test('sitemap and robots expose only public canonical pages',()=>{
  const r=get('/sitemap.xml');assert.equal(r.status,200);
  assert.equal((r.body.match(/<url>/g)||[]).length,24);
  assert.ok(!r.body.includes('/owner'));
  assert.match(get('/robots.txt').body,/Sitemap: https:\/\/cyrunecreative.com\/sitemap.xml/);
});
test('the homepage and About page link directly to the company guide',()=>{
  for(const path of ['/', '/about']){
    assert.match(get(path).body,/href="\/blog\/what-is-cyrune-creative"[^>]*>What is CYRUNE Creative\?<\/a>/);
  }
});
test('blog routes and published policies return readable content',()=>{
  for(const path of ['/blog','/blog/what-is-an-ai-employee','/blog/after-hours-enquiries','/blog/appointment-confirmations','/blog/customer-care-handoffs']){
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
test('FAQ markup matches every answer people see',()=>{
  const {body}=get('/questions');
  const graph=JSON.parse(body.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const faq=graph['@graph'].find(n=>n['@type']==='FAQPage');
  assert.ok(faq);
  assert.equal(faq.mainEntity.length,answers.length);
  assert.ok(answers.length>=12);
  for(const {name,acceptedAnswer} of faq.mainEntity){
    assert.ok(body.includes('<h2>'+name+'</h2><p>'+acceptedAnswer.text+'</p>'),name);
  }
});
test('AI text index links to every canonical sitemap page',()=>{
  const r=get('/llms.txt');
  assert.equal(r.status,200);
  assert.match(r.headers['Content-Type'],/^text\/plain/);
  const urls=Array.from(get('/sitemap.xml').body.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
  const links=Array.from(r.body.matchAll(/\]\(([^)]+)\)/g),m=>m[1]);
  assert.deepEqual(links.filter(link=>new URL(link).origin===site).sort(),urls.sort());
  const profiles=graphOf(get('/').body).find(node=>node['@type']==='Organization').sameAs;
  assert.deepEqual(profiles,[
    'https://www.youtube.com/@cyrunecreative',
    'https://github.com/cyrunecreative',
    'https://www.crunchbase.com/organization/cyrune-creative',
    'https://www.instagram.com/cyrunecreative/'
  ]);
  assert.deepEqual(links.filter(link=>new URL(link).origin!==site),profiles);
  assert.equal(get('/llms.txt','preview.hostingersite.com').headers['X-Robots-Tag'],'noindex');
});

const site='https://cyrunecreative.com';
const urls=Array.from(get('/sitemap.xml').body.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
function graphOf(html){
  const scripts=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  assert.equal(scripts.length,1);
  return JSON.parse(scripts[0][1])['@graph'];
}

test('every public page identifies its publisher, canonical URL and place in the site',()=>{
  const titles=new Set(),descriptions=new Set(),ids=new Set();
  for(const url of urls){
    const path=new URL(url).pathname;
    const {body}=get(path);
    const graph=graphOf(body);
    const page=graph.find(n=>n['@id']===url+'#page');
    const org=graph.find(n=>n['@type']==='Organization');
    assert.equal(org.name,'CYRUNE');
    assert.equal(org.founder.length,2);
    assert.equal(page.publisher['@id'],org['@id']);
    assert.equal(page.isPartOf['@id'],site+'/#website');
    assert.equal(page.url,url);
    assert.ok(page.description&&page.name);
    titles.add(page.name);
    descriptions.add(page.description);
    assert.ok(body.includes('rel="canonical" href="'+url+'"'));
    assert.ok(!body.includes('noindex'));
    assert.ok(!body.includes('/owner'));
    for(const n of graph)ids.add(n['@id']);
    if(path==='/')continue;
    const trail=graph.find(n=>n['@id']===page.breadcrumb['@id']).itemListElement;
    assert.equal(trail[0].item,site+'/');
    assert.equal(trail.at(-1).item,url);
    trail.forEach((crumb,i)=>{
      assert.equal(crumb.position,i+1);
      assert.ok(urls.includes(crumb.item));
    });
  }
  assert.equal(titles.size,urls.length);
  assert.equal(descriptions.size,urls.length);
  for(const url of urls){
    const graph=graphOf(get(new URL(url).pathname).body);
    JSON.stringify(graph,(key,value)=>{
      if(key==='@id')assert.ok(ids.has(value),'Missing entity '+value);
      return value;
    });
  }
});
test('directory, services and articles reference their visible subject',()=>{
  for(const [path,count,type] of [['/cookies',5,'Service'],['/blog',7,'BlogPosting']]){
    const dir=graphOf(get(path).body).find(n=>n['@type']==='CollectionPage');
    assert.equal(dir.mainEntity.itemListElement.length,count);
    for(const {name,url} of dir.mainEntity.itemListElement){
      const {body}=get(new URL(url).pathname);
      const node=graphOf(body).find(n=>n['@type']===type);
      assert.equal(node.name||node.headline,name);
      assert.equal(node.url,url);
      assert.ok(body.includes(name));
      assert.ok(get('/llms.txt').body.includes(name));
    }
  }
  assert.ok(get('/industries').body.includes('Home services'));
  assert.ok(get('/cookies/tavi').body.includes('A booking needs attention'));
});
test('preview aliases and the owner inbox stay out of public structured data',()=>{
  for(const r of [get('/owner'),get('/about','preview.hostingersite.com'),get('/home'),get('/cyrune')]){
    assert.equal(r.headers['X-Robots-Tag'],'noindex');
    assert.doesNotMatch(r.body,/application\/ld\+json/);
  }
  assert.equal(get('/book-demo/?team=ori').headers.Location,site+'/book-demo?team=ori');
});

test('AI employee branding is consistent in page copy, search, social cards and chat',()=>{
  const title='CYRUNE | AI Employees for Business Operations';
  const home=get('/').body;
  assert.ok(home.includes('<title>'+title+'</title>'));
  for(const name of ['og:title','twitter:title'])assert.ok(home.includes(name+'" content="'+title+'"'));
  const oldTerm=/\bagents?\b/i;
  for(const url of urls){
    const html=get(new URL(url).pathname).body;
    assert.doesNotMatch(html,oldTerm,url);
    assert.match(html,/AI Employees/);
  }
  assert.doesNotMatch(get('/llms.txt').body,oldTerm);
  for(const prompt of ['AI employee','Who are the AI employees?','AI agents','What is CYRUNE?']){
    const {text}=orbitReply(prompt);
    assert.match(text,/AI employees/i);
    assert.doesNotMatch(text,oldTerm);
  }
});

test('search services and other visitors share the public crawl policy',()=>{
  const rules=get('/robots.txt').body.trim().split('\n');
  for(const token of ['Googlebot','bingbot','OAI-SearchBot','ChatGPT-User','Claude-SearchBot','Claude-User','PerplexityBot','Perplexity-User','Applebot','DuckDuckBot','*']){
    const row=rules.indexOf('User-agent: '+token);
    assert.ok(row>=0 && row<rules.indexOf('Allow: /'),token);
  }
  assert.deepEqual(rules.filter(l=>/^(Disallow|Allow):/.test(l)),['Allow: /','Disallow: /api/']);
  assert.equal(get('/robots.txt','preview.hostingersite.com').body,'User-agent: *\nDisallow: /\n');
});
test('the walkthrough is linked and describes the five published services without JavaScript',()=>{
  const path='/blog/what-is-an-ai-employee';
  for(const page of ['/questions','/blog'])assert.ok(get(page).body.includes('href="'+path+'"'));
  const {body}=get(path);
  const article=graphOf(body).find(n=>n['@type']==='BlogPosting');
  assert.equal(article.about.length,5);
  for(const ref of article.about){
    const service=graphOf(get(new URL(ref['@id']).pathname).body).find(n=>n['@id']===ref['@id']);
    assert.equal(service['@type'],'Service');
    assert.ok(body.split('<main>')[1].split('</main>')[0].includes(service.name));
  }
});

test('company identity and guides are available before JavaScript loads',()=>{
  const {body}=get('/about');
  assert.ok(body.includes('<h1>About CYRUNE Creative</h1>'));
  const org=graphOf(body).find(n=>n['@type']==='Organization');
  assert.equal(org.alternateName,'CYRUNE Creative');
  for(const slug of ['what-is-cyrune-creative','clinic-appointment-bookings','ai-employees-and-automation']){
    const path='/blog/'+slug;
    const article=get(path).body;
    const post=graphOf(article).find(n=>n['@type']==='BlogPosting');
    assert.equal(post.datePublished,'2026-12-26');
    assert.equal(post.publisher['@id'],org['@id']);
    assert.ok(get('/blog').body.includes('href="'+path+'"'));
    assert.ok(article.includes('href="/how-it-works"'));
    assert.ok(get('/llms.txt').body.includes(site+path));
  }
});

test('public text never names internal tools or confidential build details',()=>{
  // Set CYRUNE_PRIVATE_TERMS to a pattern to check names that stay out of this repository.
  const internal=new RegExp(['webhook',process.env.CYRUNE_PRIVATE_TERMS].filter(Boolean).join('|'),'i');
  for(const url of [...urls.map(u=>new URL(u).pathname),'/llms.txt'])assert.doesNotMatch(get(url).body,internal,url);
  for(const question of ['How do approvals work?','Do you message people at night?','Who handles bookings?'])assert.doesNotMatch(orbitReply(question).text,internal);
});
