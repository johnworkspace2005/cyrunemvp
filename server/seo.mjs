import { cookies, answers, pages, examples } from '../src/data/pages.js';
import { articles, blogDescription, companyGuidePath, companyGuideTitle } from '../src/data/editorial.js';
import { agents, cookieArt } from '../src/data/agents-data.js';
import { websitePolicies } from '../src/data/website-policies.js';

const origin='https://cyrunecreative.com';
const brand='CYRUNE';
// Search and user-requested fetches share the public policy, including its API exclusion.
const searchBots=['Googlebot','bingbot','OAI-SearchBot','ChatGPT-User','Claude-SearchBot','Claude-User','PerplexityBot','Perplexity-User','Applebot','DuckDuckBot'];
const publicRobots=[...searchBots,'*'].map(bot=>'User-agent: '+bot).join('\n')+
 '\nAllow: /\nDisallow: /api/\n\nSitemap: '+origin+'/sitemap.xml\n';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cookiePath=c=>'/cookies/'+c[0];
const link=(p,t,cta=false)=>'<a href="'+escape(p)+'" target="_blank" rel="noopener" title="Opens in a new tab"'+(cta?' class="seo-cta"':'')+'>'+escape(t)+'</a>';
const navigation=()=>'<nav aria-label="Explore CYRUNE">'+link("/","Home")+" "+link("/cookies","AI Employees")+" "+cookies.map(c=>link(cookiePath(c),c[1])).join(' ')+
 ' '+link('/how-it-works','How it works')+' '+link('/industries','Industries')+' '+link('/pricing','Pricing')+' '+link('/about','About')+' '+link('/questions','Questions')+' '+link('/book-demo','Book a demo')+' '+link('/contact','Contact')+' '+link('/blog','Blog')+' '+link('/privacy','Privacy Policy')+' '+link('/terms','Terms of Service')+'</nav>';
const articlePath=article=>'/blog/'+article.slug;
const paths=['/',...cookies.map(cookiePath),...Object.keys(pages),'/blog',...articles.map(articlePath),...Object.keys(websitePolicies)];
const jsonLd=data=>'<script type="application/ld+json">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>';
const ref=id=>({'@id':id});
const officialProfiles=[
 ['YouTube','https://www.youtube.com/@cyrunecreative'],
 ['GitHub','https://github.com/cyrunecreative'],
 ['Crunchbase','https://www.crunchbase.com/organization/cyrune-creative'],
 ['Instagram','https://www.instagram.com/cyrunecreative/']
];
const organization={
 '@type':'Organization','@id':origin+'/#organization',name:brand,alternateName:'CYRUNE Creative',
 url:origin+'/',logo:origin+'/favicon.svg',description:answers[0][1],
 email:'info@cyrunecreative.com',telephone:'+919908221370',
 sameAs:officialProfiles.map(([,url])=>url),
 founder:['John Kothapalli','Prudvini Naidu'].map(name=>({'@type':'Person',name}))
};
const publisher=ref(organization['@id']);
const website={
 '@type':'WebSite','@id':origin+'/#website',name:brand,alternateName:'CYRUNE Creative',
 url:origin+'/',publisher,inLanguage:'en'
};
const pageTypes={
 '/about':'AboutPage','/contact':'ContactPage','/cookies':'CollectionPage',
 '/blog':'CollectionPage','/questions':'FAQPage'
};
function pageGraph(path,title,description,art){
 const url=origin+path;
 const agent=cookies.find(c=>cookiePath(c)===path);
 const article=articles.find(a=>articlePath(a)===path);
 const page={
  '@type':pageTypes[path]||'WebPage','@id':url+'#page',url,name:title,description,
  inLanguage:'en',isPartOf:ref(website['@id']),publisher,image:origin+art.path
 };
 const graph=[organization,website,page];
 if(path!=='/'){
  const trail=[['/','Home']];
  if(agent)trail.push(['/cookies','AI Employees']);
  if(article)trail.push(['/blog','Blog']);
  trail.push([path,agent?.[1]||article?.title||websitePolicies[path]?.title||pages[path]?.[2]||'Blog']);
  page.breadcrumb=ref(url+'#breadcrumb');
  graph.push({'@type':'BreadcrumbList',...page.breadcrumb,
   itemListElement:trail.map(([route,name],i)=>({'@type':'ListItem',position:i+1,name,item:origin+route}))});
 }
 if(agent){
  page.mainEntity=ref(url+'#service');
  graph.push({'@type':'Service',...page.mainEntity,name:agent[1],serviceType:agent[2],
   description:agent[4],url,image:page.image,provider:publisher});
 }else if(article){
  page.mainEntity=ref(url+'#article');
  graph.push({'@type':'BlogPosting',...page.mainEntity,headline:article.title,description,
   mainEntityOfPage:ref(page['@id']),articleSection:article.category,inLanguage:'en',
   ...(article.published?{datePublished:article.published}:{}),
   url,image:page.image,author:publisher,publisher,about:article.team?cookies.map(c=>ref(origin+cookiePath(c)+'#service')):ref(origin+'/cookies/'+article.agent.toLowerCase()+'#service')});
 }else if(path==='/questions'){
  page.mainEntity=answers.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}));
 }else if(path==='/cookies'||path==='/blog'){
  const items=path==='/cookies'?cookies.map(c=>[cookiePath(c),c[1]]):articles.map(a=>[articlePath(a),a.title]);
  page.mainEntity={'@type':'ItemList',itemListElement:items.map(([p,name],i)=>({
   '@type':'ListItem',position:i+1,name,url:origin+p
  }))};
 }else if(['/', '/about', '/contact'].includes(path)){
  page.about=publisher;
 }else if(['/industries','/pricing','/how-it-works','/book-demo'].includes(path)){
  page.about=cookies.map(c=>ref(origin+cookiePath(c)+'#service'));
 }
 return {'@context':'https://schema.org','@graph':graph};
}

// Keep the machine-readable guide and public pages on the same source of facts.
function textGuide(){
 const entry=(path,name,detail)=>'- ['+name+']('+origin+path+') — '+detail;
 const page=p=>entry(p,pages[p][2],pages[p][1]);
 return ['# CYRUNE','', '> '+answers[0][1], '',
  '## Company and services',entry('/','CYRUNE',answers[1][1]),'Founders: '+organization.founder.map(f=>f.name).join(' and '),...['/about','/cookies','/how-it-works','/industries','/pricing','/questions'].map(page),
  '', '## The five Cookies', ...cookies.map(c=>entry(cookiePath(c),c[1]+' — '+c[2],c[4])),
  '', '## How to get in touch','Email: '+organization.email,page('/book-demo'),page('/contact'),
  '', '## Official profiles',...officialProfiles.map(([name,url])=>'- ['+name+']('+url+')'),
  '', '## Guides',entry('/blog','CYRUNE Blog',blogDescription),...articles.map(a=>entry(articlePath(a),a.title,a.description)),
  '', '## Policies',...Object.entries(websitePolicies).map(([p,policy])=>entry(p,policy.title,policy.description)), ''
 ].join('\n');
}
const wideArt={path:cookieArt+'/social-cookies.jpg',alt:'The five CYRUNE Cookies',width:1200,height:630};
const artFor=name=>{
 const agent=agents.find(item=>item.name===name);
 return agent?{path:agent.image,alt:agent.name+' from CYRUNE',width:1024,height:1024}:wideArt;
};
const portrait=(art)=>'<img src="'+escape(art.path)+'" alt="'+escape(art.alt)+'" width="'+art.width+'" height="'+art.height+'" decoding="async" style="max-width:240px;height:auto">';
const head=(title,description,path,noindex=false,structured=null,art=wideArt,type='website')=>
 '<title>'+escape(title)+'</title><meta name="description" content="'+escape(description)+'">'+
 '<link rel="canonical" href="'+origin+escape(path)+'">'+
 '<meta name="robots" content="'+(noindex?'noindex,follow':'index,follow,max-image-preview:large')+'">'+
 '<meta property="og:type" content="'+type+'"><meta property="og:site_name" content="CYRUNE">'+
 '<meta property="og:title" content="'+escape(title)+'"><meta property="og:description" content="'+escape(description)+'">'+
 '<meta property="og:url" content="'+origin+escape(path)+'">'+
 '<meta property="og:image" content="'+origin+escape(art.path)+'"><meta property="og:image:alt" content="'+escape(art.alt)+'">'+
 '<meta property="og:image:width" content="'+art.width+'"><meta property="og:image:height" content="'+art.height+'">'+
 '<meta name="twitter:card" content="'+(art===wideArt?'summary_large_image':'summary')+'"><meta name="twitter:title" content="'+escape(title)+'">'+
 '<meta name="twitter:image" content="'+origin+escape(art.path)+'">'+
 '<meta name="twitter:image:alt" content="'+escape(art.alt)+'">'+
 '<meta name="twitter:description" content="'+escape(description)+'">'+(structured?jsonLd(structured):'');
// Attach route-specific metadata and a readable fallback to the built app shell.
function appHtml(readIndex,metadata,fallback){
 let html=readIndex().replace(/<title>[\s\S]*?<\/title>/i,'').replace(/<meta\s+name="description"[^>]*>/i,'');
 html=html.replace('</head>',()=>metadata+'</head>');
 if(!fallback)return html;
 return html.replace(/<div id="root">[\s\S]*?(?=\s*<script\b|\s*<\/body>)/,()=>'<div id="root">'+fallback+'</div>');
}
function landing(path,c,page,readIndex,noindex){
 const title=c?c[1]+' — '+c[2]+' | CYRUNE':page[0];
 const desc=c?c[4]:page[1];
 const heading=c?c[1]+' — '+c[2]:page[2];
 const sections=c?[['What does '+c[1]+' do?',c[4]],examples[cookies.indexOf(c)]]:page[3];

 const action='/#'+(c?c[0]:path==='/cookies'?'nila':path.slice(1));
 const art=artFor(c?.[1]);
 const structured=noindex?null:pageGraph(path,title,desc,art);
 const fallback='<div class="seo-page">'+
 '<header>'+link('/','CYRUNE')+' '+link('/book-demo','Book a demo',true)+'</header><main><p class="seo-kicker">CYRUNE / '+(c?'The Cookies':'Explore')+'</p>'+
 '<h1>'+escape(heading)+'</h1><p>'+escape(c?c[3]:desc)+'</p>'+(c?portrait(art):'')+
 sections.map(([h,p])=>'<section><h2>'+escape(h)+'</h2><p>'+escape(p)+'</p></section>').join('')+
 (path==='/cookies'?'<p>'+cookies.map(c=>link(cookiePath(c),c[1]+' — '+c[2])).join(' · ')+'</p>':'')+
 (path==='/about'?'<p>'+link(companyGuidePath,companyGuideTitle)+'</p>':'')+
 (path==='/questions'?'<p>'+link('/blog/what-is-an-ai-employee','See how the five Cookies handle one enquiry')+'</p>':'')+
 (c?'<p>'+link('/cookies','Compare all five AI employees')+'</p>':'')+
 '<p>'+link(action,path==='/book-demo'?'Open booking experience':'Explore in the interactive experience',true)+'</p></main>'+
 '<footer>'+navigation()+'</footer></div>';
 return appHtml(readIndex,head(title,desc,path,noindex,structured,art),fallback);
}
export function seoResponse(req,readIndex){
 const url=new URL(req.url,'https://cyrunecreative.com');
 const path=url.pathname.length>1?url.pathname.replace(/\/+$/,''):url.pathname;
 const host=String(req.headers.host||'').toLowerCase().replace(/:443$/,'');
 const canonicalHost=host==='cyrunecreative.com';
 const result=(status,body,contentType='text/html; charset=utf-8',extra={})=>({status,body,headers:{'Content-Type':contentType,...extra}});
 if(host==='www.cyrunecreative.com')return result(301,'','text/plain; charset=utf-8',{Location:origin+url.pathname+url.search});
 if(path==='/robots.txt')return result(200,canonicalHost?publicRobots:'User-agent: *\nDisallow: /\n','text/plain; charset=utf-8');
 if(path==='/llms.txt')return result(200,textGuide(),'text/plain; charset=utf-8',canonicalHost?{}:{'X-Robots-Tag':'noindex'});
 if(path==='/sitemap.xml'){
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>';
  return result(200,xml,'application/xml; charset=utf-8',canonicalHost?{}:{'X-Robots-Tag':'noindex'});
 }
 if(canonicalHost&&path!==url.pathname&&paths.includes(path))return result(301,'','text/plain; charset=utf-8',{Location:origin+path+url.search});
 const c=cookies.find(c=>cookiePath(c)===path);
 const legacy=cookies.find(c=>'/'+c[0]===path);
 if(legacy){
  const local=/^(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(host);
  return result(301,'','text/plain; charset=utf-8',{Location:(local?'':origin)+cookiePath(legacy)+url.search});
 }
 const noindex=!canonicalHost || ['/owner','/cyrune','/home'].includes(path);
 if(c||pages[path]){
  const body=landing(path,c,pages[path],readIndex,noindex);
  return result(200,body,'text/html; charset=utf-8',{'Cache-Control':'no-cache',...(noindex?{'X-Robots-Tag':'noindex'}:{})});
 }
 if(path==='/blogs')return result(301,'','text/plain; charset=utf-8',{Location:'/blog'});
 const article=articles.find(post=>articlePath(post)===path);
 const blog=path==='/blog';
 const policy=websitePolicies[path];
 if(!(article||blog||['/','/privacy','/terms','/owner','/cyrune','/home'].includes(path)))return null;
 let title='CYRUNE | AI Employees for Business Operations';
 let desc='Meet CYRUNE’s five AI employees, called Cookies, for enquiries, scheduling, follow-ups, customer care and daily operations.';
 if(path==='/owner'){title='Owner Dashboard | CYRUNE';desc='Private CYRUNE owner dashboard.'}
 if(policy){title=policy.title+' | CYRUNE';desc=policy.description;}
 if(article){title=article.title+' | CYRUNE';desc=article.description;}
 if(blog){title='Blog | CYRUNE';desc=blogDescription;}
 const canonical=['/cyrune','/home'].includes(path)?'/':path;
 const art=artFor(article?.agent);
 const structured=noindex?null:pageGraph(canonical,title,desc,art);
 let fallback;
 if(path==='/'){
  fallback='<main class="seo-page"><h1>CYRUNE AI employees for business</h1><p>'+escape(answers[0][1])+'</p>'+
   '<section><h2>What does each Cookie do?</h2><ul>'+
   cookies.map(c=>'<li>'+link(cookiePath(c),c[1]+' — '+c[2])+' '+escape(c[3])+'</li>').join('')+
   '</ul></section><p>'+link('/how-it-works','Follow an enquiry through the five AI employees')+'</p>'+
   '<p>'+link(companyGuidePath,companyGuideTitle)+'</p>'+navigation()+'</main>';
 }
 if(article||blog||policy){
  const content=article||policy;
  const sections=content
    ? content.sections.map(([h,p])=>'<section><h2>'+escape(h)+'</h2><p>'+escape(p)+'</p></section>').join('')
    : articles.map(post=>'<article><h2>'+link(articlePath(post),post.title)+'</h2><p>'+escape(post.description)+'</p></article>').join('');
  const related=article?'<p>'+(article.team?link('/cookies','Meet all five AI employees'):link('/cookies/'+article.agent.toLowerCase(),'Meet '+article.agent))+' '+link('/how-it-works','Explore the walkthrough')+'</p>':'';
  fallback='<main><h1>'+escape(content?.title||'CYRUNE Blog')+'</h1><p>'+escape(desc)+'</p>'+
    (article?portrait(art):'')+sections+related+'</main><footer>'+navigation()+'</footer>';
 }
 const html=appHtml(readIndex,head(title,desc,canonical,noindex,structured,art,article?'article':'website'),fallback);
 return result(200,html,'text/html; charset=utf-8',noindex?{'X-Robots-Tag':'noindex','Cache-Control':'no-cache'}:{'Cache-Control':'no-cache'});
}
