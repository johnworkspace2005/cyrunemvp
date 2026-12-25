import { articles, blogDescription } from '../src/data/editorial.js';
import { agents, cookieArt } from '../src/data/agents-data.js';
import { websitePolicies } from '../src/data/website-policies.js';

const origin='https://cyrunecreative.com';
const brand='CYRUNE';
const cookies=[
 ['nila','Nila','AI Enquiry Agent','Answers new enquiries and finds out what customers need.','When someone contacts your business, Nila starts the conversation, asks about their needs and helps your team understand the enquiry.'],
 ['ori','Ori','AI Scheduling Agent','Offers appointment times and sends reminders.','Ori checks availability, offers free slots and helps customers book appointments. Your team can review requests in the CYRUNE owner inbox.'],
 ['milo','Milo','AI Follow-up Agent','Checks in with leads who have gone quiet.','Milo helps keep conversations moving by following up on quiet leads so opportunities are less likely to be forgotten.'],
 ['luma','Luma','AI Customer Care Agent','Answers routine questions and brings complaints to the owner.','Luma handles everyday customer questions and brings sensitive concerns to your team so you can review the draft or take over.'],
 ['tavi','Tavi','AI Operations Agent','Monitors the Cookies, flags blockers and prepares daily reports.','Tavi watches the team’s work, highlights anything stuck and sends a daily report so you can see what needs attention.']
];
const answers=[
 ['What is CYRUNE?','CYRUNE helps local businesses handle daily customer operations with AI agents called Cookies. The team covers enquiries, scheduling, follow-ups, customer care and operations monitoring.'],
 ['What does each Cookie do?','Nila answers enquiries, Ori helps book appointments, Milo follows up with quiet leads, Luma handles routine customer questions and escalates complaints, and Tavi flags blockers and prepares daily reports.'],
 ['How quickly do Cookies reply?','Cookies aim to reply in about a minute. Important messages can wait for your approval.'],
 ['How does appointment scheduling work?','Ori checks availability, offers free appointment slots and sends reminders. The CYRUNE team helps connect your calendar and set your business hours.'],
 ['Do I need technical experience?','The CYRUNE team helps set up your calendar, opening hours, rules and tone.'],
 ['Can I start with one Cookie?','Yes. Start with one or two, then add or pause Cookies as your needs change.'],
 ['What happens if a customer complains?','Luma brings the conversation to you so you can review the draft, edit it or take over.'],
 ['How is CYRUNE priced?','Your monthly quote depends on the Cookies you choose and the number of messages you receive. Request a demo to discuss your needs.'],
 ['How do I book a CYRUNE demo?','Use the booking form to choose an available time for a 30-minute demo, or request a callback. You can also email info@cyrunecreative.com.']
];
const pages={
 '/how-it-works':['How CYRUNE Works','Explore how CYRUNE’s AI Cookies handle enquiries, scheduling, follow-ups and customer care.','How CYRUNE works',[
  ['Meet the team','Nila handles enquiries, Ori helps schedule appointments, Milo follows up, Luma supports customers and Tavi monitors operations.'],
  ['Set your rules','The CYRUNE team helps connect your calendar and set your opening hours, business rules and preferred tone.'],
  ['Review what matters','Use the owner inbox to review requests and manage decisions. Customer concerns can be brought to your team.']]],
 '/industries':['AI Agents for Local Businesses | CYRUNE','See how CYRUNE Cookies support clinics, salons, coaching institutes, real estate, travel, showrooms and home services.','AI agents for local businesses',[
  ['Clinics and salons','Nila gathers appointment enquiries while Ori helps offer available times and reminders.'],
  ['Coaching and real estate','Nila collects class or property details, Ori helps schedule visits and Milo follows up with interested leads.'],
  ['Travel, showrooms and home services','Collect details for quotes or visits and bring urgent customer concerns to the owner.']]],
 '/pricing':['CYRUNE Pricing and Quotes','Choose the CYRUNE Cookies your business needs and request a quote based on your team and message volume.','Choose your Cookie team',[
  ['How quotes work','Your monthly quote depends on the Cookies you choose and the number of messages you receive.'],
  ['Start small','Start with one or two Cookies and discuss your calendar, replies and business rules during a demo.']]],
 '/about':['About CYRUNE','Meet CYRUNE, founded by John Kothapalli and Prudvini Naidu to help local businesses manage daily customer operations.','About CYRUNE',[
  ['Our purpose','We started CYRUNE so local business owners could put down their phones after closing time.'],
  ['Our founders','John Kothapalli is the founder and Prudvini Naidu is the co-founder. The team helps set up Cookies around your hours, calendar and communication style.']]],
 '/questions':['CYRUNE Frequently Asked Questions','Find answers about Cookie setup, reply times, customer concerns and choosing an AI agent team.','Frequently asked questions',answers],
 '/book-demo':['Book a CYRUNE Demo','Request a 30-minute CYRUNE demo to see how AI Cookies handle customer enquiries and appointments.','Book a CYRUNE demo',[
  ['What to expect','Bring a question your customers often ask. In 30 minutes, we’ll show how the team replies and how you can approve it.'],
  ['Choose a time','Open the booking form in the interactive experience to select an available time or request a callback.']]],
 '/contact':['Contact CYRUNE','Contact CYRUNE about AI agents, demos and business enquiries.','Contact CYRUNE',[
  ['Email us','Write to info@cyrunecreative.com or use the enquiry form in the interactive experience.'],
  ['Request a callback','Use the callback option to share your details with the CYRUNE team.']]]
};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cookiePath=c=>'/cookies/'+c[0];
const link=(p,t)=>'<a href="'+escape(p)+'">'+escape(t)+'</a>';
const navigation=()=>'<nav aria-label="Explore CYRUNE">'+cookies.map(c=>link(cookiePath(c),c[1])).join(' ')+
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
const css='<style>body{margin:0;background:#faf8f3;color:#161817;font:17px/1.6 system-ui,sans-serif}a{color:inherit;text-underline-offset:.2em}.seo-page{max-width:920px;margin:auto;padding:clamp(24px,6vw,80px) 24px}.seo-page header,.seo-page footer{display:flex;gap:16px;flex-wrap:wrap;align-items:center}.seo-brand{font-size:24px;font-weight:750;text-decoration:none}.seo-page h1{font-family:Georgia,serif;font-size:clamp(40px,8vw,84px);line-height:1.08;letter-spacing:-.04em;margin:1em 0 .35em}.seo-page h2{font-size:24px;line-height:1.25;margin:1.6em 0 .3em}.seo-page p{max-width:68ch}.seo-page nav,.seo-links nav{display:flex;gap:10px 18px;flex-wrap:wrap}.seo-page footer,.seo-links{border-top:1px solid #d9d8d0;margin-top:48px;padding:24px}.seo-links{background:#faf8f3;color:#161817;font:15px/1.5 system-ui,sans-serif;margin:0}.seo-links nav{max-width:1100px;margin:auto}.seo-cta{display:inline-block;background:#cdf22b;color:#151810;padding:12px 22px;border-radius:100px;font-weight:650;text-decoration:none}.seo-kicker{font-size:13px;letter-spacing:.13em;text-transform:uppercase;margin-top:48px}</style>';
function landing(path,c,page){
 const title=c?c[1]+' — '+c[2]+' | CYRUNE':page[0];
 const desc=c?c[3]+' Meet the CYRUNE Cookie team.':page[1];
 const heading=c?c[1]+' — '+c[2]:page[2];
 const sections=c?[['What does '+c[1]+' do?',c[4]],['Meet the full team','Explore the five CYRUNE Cookies and see how they work together.']]:page[3];
 const structured=c?{'@context':'https://schema.org','@type':'Service',name:c[2],description:c[3],provider:organization,url:origin+path}:path==='/questions'?{'@context':'https://schema.org','@type':'FAQPage',mainEntity:answers.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}:null;
 const action='/#'+(c?c[0]:path.slice(1));
 const art=artFor(c?.[1]);
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
 head(title,desc,path,false,structured,art)+'<link rel="icon" href="/favicon.svg">'+css+'</head><body><div class="seo-page">'+
 '<header>'+link('/','CYRUNE')+' <a class="seo-cta" href="/book-demo">Book a demo</a></header><main><p class="seo-kicker">CYRUNE / '+(c?'The Cookies':'Explore')+'</p>'+
 '<h1>'+escape(heading)+'</h1><p>'+escape(c?c[3]:page[1])+'</p>'+(c?portrait(art):'')+
 sections.map(([h,p])=>'<section><h2>'+escape(h)+'</h2><p>'+escape(p)+'</p></section>').join('')+
 '<p><a class="seo-cta" href="'+escape(action)+'">'+(path==='/book-demo'?'Open booking experience':'Explore in the interactive experience')+'</a></p></main>'+
 '<footer>'+navigation()+'</footer></div></body></html>';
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
  let body=landing(path,c,pages[path]);
  if(noindex)body=body.replace('content="index,follow"','content="noindex,follow"');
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
 let html=readIndex().replace(/<title>[\s\S]*?<\/title>/i,'').replace(/<meta\s+name="description"[^>]*>/i,'');
 html=html.replace('</head>',head(title,desc,canonical,noindex,structured,art,article?'article':'website')+'</head>');
 if(path==='/'){
  const fallback='<main class="seo-page"><h1>CYRUNE AI agents for business</h1><p>'+escape(desc)+'</p>'+navigation()+'</main>';
  html=html.replace(/<div id="root">[\s\S]*?<\/div>/,'<div id="root">'+fallback+'</div>');
 }
 if(article||blog||policy){
  const content=article||policy;
  const sections=content
    ? content.sections.map(([h,p])=>'<section><h2>'+escape(h)+'</h2><p>'+escape(p)+'</p></section>').join('')
    : articles.map(post=>'<article><h2>'+link(articlePath(post),post.title)+'</h2><p>'+escape(post.description)+'</p></article>').join('');
  // Replace the complete loading root, including its nested markup.
  const related=article?'<p>'+link('/cookies/'+article.agent.toLowerCase(),'Meet '+article.agent)+'</p>':'';
  const fallback='<main><h1>'+escape(content?.title||'CYRUNE Blog')+'</h1><p>'+escape(desc)+'</p>'+
    (article?portrait(art):'')+sections+related+'</main>';
  html=html.replace(/<div id="root">[\s\S]*?(?=\s*<script\b|\s*<\/body>)/,'<div id="root">'+fallback+'</div>');
 }
 return result(200,html,'text/html; charset=utf-8',noindex?{'X-Robots-Tag':'noindex','Cache-Control':'no-cache'}:{'Cache-Control':'no-cache'});
}

