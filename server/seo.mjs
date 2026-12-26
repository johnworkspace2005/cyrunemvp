import { cookies, answers, pages } from '../src/data/pages.js';
import { articles, blogDescription } from '../src/data/editorial.js';
import { agents, cookieArt } from '../src/data/agents-data.js';
import { websitePolicies } from '../src/data/website-policies.js';

const origin='https://cyrunecreative.com';
const brand='CYRUNE';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cookiePath=c=>'/cookies/'+c[0];
const link=(p,t,cta=false)=>'<a href="'+escape(p)+'" target="_blank" rel="noopener" title="Opens in a new tab"'+(cta?' class="seo-cta"':'')+'>'+escape(t)+'</a>';
const navigation=()=>'<nav aria-label="Explore CYRUNE">'+link("/","Home")+" "+link("/cookies","AI Agents")+" "+cookies.map(c=>link(cookiePath(c),c[1])).join(' ')+
 ' '+link('/how-it-works','How it works')+' '+link('/industries','Industries')+' '+link('/pricing','Pricing')+' '+link('/about','About')+' '+link('/questions','Questions')+' '+link('/book-demo','Book a demo')+' '+link('/contact','Contact')+' '+link('/blog','Blog')+' '+link('/privacy','Privacy Policy')+' '+link('/terms','Terms of Service')+'</nav>';
const articlePath=article=>'/blog/'+article.slug;
const paths=['/',...cookies.map(cookiePath),...Object.keys(pages),'/blog',...articles.map(articlePath),...Object.keys(websitePolicies)];
const jsonLd=data=>'<script type="application/ld+json">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>';
const organization={'@type':'Organization','@id':origin+'/#organization',name:brand,url:origin,email:'info@cyrunecreative.com'};
const wideArt={path:cookieArt+'/social-cookies.jpg',alt:'The five CYRUNE Cookies',width:1200,height:630};
const artFor=name=>{
 const agent=agents.find(item=>item.name===name);
 return agent?{path:agent.image,alt:agent.name+' from CYRUNE',width:1024,height:1024}:wideArt;
};
const portrait=(art)=>'<img src="'+escape(art.path)+'" alt="'+escape(art.alt)+'" width="'+art.width+'" height="'+art.height+'" decoding="async" style="max-width:240px;height:auto">';
const head=(title,description,path,noindex=false,structured=null,art=wideArt,type='website')=>
 '<title>'+escape(title)+'</title><meta name="description" content="'+escape(description)+'">'+
 '<link rel="canonical" href="'+origin+escape(path)+'">'+
 '<meta name="robots" content="'+(noindex?'noindex,follow':'index,follow')+'">'+
 '<meta property="og:type" content="'+type+'"><meta property="og:site_name" content="CYRUNE">'+
 '<meta property="og:title" content="'+escape(title)+'"><meta property="og:description" content="'+escape(description)+'">'+
 '<meta property="og:url" content="'+origin+escape(path)+'">'+
 '<meta property="og:image" content="'+origin+escape(art.path)+'"><meta property="og:image:alt" content="'+escape(art.alt)+'">'+
 '<meta property="og:image:width" content="'+art.width+'"><meta property="og:image:height" content="'+art.height+'">'+
 '<meta name="twitter:card" content="'+(art===wideArt?'summary_large_image':'summary')+'"><meta name="twitter:title" content="'+escape(title)+'">'+
 '<meta name="twitter:image" content="'+origin+escape(art.path)+'">'+
 '<meta name="twitter:description" content="'+escape(description)+'">'+(structured?jsonLd(structured):'');
// Attach route-specific metadata and a readable fallback to the built app shell.
function appHtml(readIndex,metadata,fallback){
 let html=readIndex().replace(/<title>[\s\S]*?<\/title>/i,'').replace(/<meta\s+name="description"[^>]*>/i,'');
 html=html.replace('</head>',metadata+'</head>');
 if(!fallback)return html;
 return html.replace(/<div id="root">[\s\S]*?(?=\s*<script\b|\s*<\/body>)/,()=>'<div id="root">'+fallback+'</div>');
}
function landing(path,c,page,readIndex,noindex){
 const title=c?c[1]+' — '+c[2]+' | CYRUNE':page[0];
 const desc=c?c[3]+' Meet the CYRUNE Cookie team.':page[1];
 const heading=c?c[1]+' — '+c[2]:page[2];
 const sections=c?[['What does '+c[1]+' do?',c[4]],['Meet the full team','Explore the five CYRUNE Cookies and see how they work together.']]:page[3];
 const structured=c?{'@context':'https://schema.org','@type':'Service',name:c[2],description:c[3],provider:organization,url:origin+path}:path==='/questions'?{'@context':'https://schema.org','@type':'FAQPage',mainEntity:answers.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}:null;
 const action='/#'+(c?c[0]:path==='/cookies'?'nila':path.slice(1));
 const art=artFor(c?.[1]);
 const fallback='<div class="seo-page">'+
 '<header>'+link('/','CYRUNE')+' '+link('/book-demo','Book a demo',true)+'</header><main><p class="seo-kicker">CYRUNE / '+(c?'The Cookies':'Explore')+'</p>'+
 '<h1>'+escape(heading)+'</h1><p>'+escape(c?c[3]:page[1])+'</p>'+(c?portrait(art):'')+
 sections.map(([h,p])=>'<section><h2>'+escape(h)+'</h2><p>'+escape(p)+'</p></section>').join('')+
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
 if(path==='/robots.txt')return result(200,canonicalHost?'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n','text/plain; charset=utf-8');
 if(path==='/llms.txt')return result(200,'# CYRUNE\n\n> CYRUNE provides AI agents called Cookies for business enquiries, scheduling, follow-ups, customer care and operations.\n\n## Product information\n'+paths.filter(p=>p!=='/').map(p=>'- ['+(cookies.find(c=>cookiePath(c)===p)?.[1] || pages[p]?.[0] || websitePolicies[p]?.title || articles.find(post=>articlePath(post)===p)?.title || p)+']('+origin+p+')').join('\n')+'\n','text/plain; charset=utf-8',canonicalHost?{}:{'X-Robots-Tag':'noindex'});
 if(path==='/sitemap.xml'){
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>';
  return result(200,xml,'application/xml; charset=utf-8',canonicalHost?{}:{'X-Robots-Tag':'noindex'});
 }
 const c=cookies.find(c=>cookiePath(c)===path);
 const legacy=cookies.find(c=>'/'+c[0]===path);
 if(legacy)return result(301,'','text/plain; charset=utf-8',{Location:origin+cookiePath(legacy)});
 const noindex=!canonicalHost || ['/owner','/cyrune','/home'].includes(path);
 if(c||pages[path]){
  const body=landing(path,c,pages[path],readIndex,noindex);
  return result(200,body,'text/html; charset=utf-8',noindex?{'X-Robots-Tag':'noindex'}:{});
 }
 if(path==='/blogs')return result(301,'','text/plain; charset=utf-8',{Location:'/blog'});
 const article=articles.find(post=>articlePath(post)===path);
 const blog=path==='/blog';
 const policy=websitePolicies[path];
 if(!(article||blog||['/','/privacy','/terms','/owner','/cyrune','/home'].includes(path)))return null;
 let title='CYRUNE | AI Agents for Business Operations';
 let desc='Meet CYRUNE’s five AI agents, called Cookies, for enquiries, scheduling, follow-ups, customer care and daily operations.';
 if(path==='/owner'){title='Owner Dashboard | CYRUNE';desc='Private CYRUNE owner dashboard.'}
 if(policy){title=policy.title+' | CYRUNE';desc=policy.description;}
 if(article){title=article.title+' | CYRUNE';desc=article.description;}
 if(blog){title='Blog | CYRUNE';desc=blogDescription;}
 const canonical=['/cyrune','/home'].includes(path)?'/':path;
 const art=artFor(article?.agent);
 const structured=article?{'@context':'https://schema.org','@type':'BlogPosting',headline:article.title,description:article.description,image:origin+art.path,mainEntityOfPage:origin+canonical,author:organization,publisher:organization}:path==='/'?{'@context':'https://schema.org','@graph':[organization,{'@type':'WebSite','@id':origin+'/#website',url:origin,name:brand,publisher:{'@id':origin+'/#organization'}}]}:null;
 let fallback;
 if(path==='/'){
  fallback='<main class="seo-page"><h1>CYRUNE AI agents for business</h1><p>'+escape(desc)+'</p>'+navigation()+'</main>';
 }
 if(article||blog||policy){
  const content=article||policy;
  const sections=content
    ? content.sections.map(([h,p])=>'<section><h2>'+escape(h)+'</h2><p>'+escape(p)+'</p></section>').join('')
    : articles.map(post=>'<article><h2>'+link(articlePath(post),post.title)+'</h2><p>'+escape(post.description)+'</p></article>').join('');
  const related=article?'<p>'+link('/cookies/'+article.agent.toLowerCase(),'Meet '+article.agent)+'</p>':'';
  fallback='<main><h1>'+escape(content?.title||'CYRUNE Blog')+'</h1><p>'+escape(desc)+'</p>'+
    (article?portrait(art):'')+sections+related+'</main>';
 }
 const html=appHtml(readIndex,head(title,desc,canonical,noindex,structured,art,article?'article':'website'),fallback);
 return result(200,html,'text/html; charset=utf-8',noindex?{'X-Robots-Tag':'noindex','Cache-Control':'no-cache'}:{'Cache-Control':'no-cache'});
}

