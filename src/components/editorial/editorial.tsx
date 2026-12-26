import { PageLink } from '../site/page-link';
import { SiteNav } from '../site/site-nav';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { agents } from '@/data/agents';
import { articles, blogDescription } from '@/data/editorial';
import { OrbitLogo } from '../ui/wordmark';
import './editorial.css';

const href=(slug:string)=>'/blog/'+slug;
const path=location.pathname.replace(/\/$/,'');
const article=articles.find(post=>href(post.slug)===path);
type Post=typeof articles[number];

function Artwork({post}:{post:Post}){
  return <div className="post-art" data-theme={post.theme} aria-hidden="true">
    <div className="post-orbit"><i/><i/></div>
    <img src={agents.find(agent=>agent.name===post.agent)?.image} alt="" width="1024" height="1024" decoding="async"/>
  </div>;
}

function PostCard({post,featured=false}:{post:Post;featured?:boolean}){
  return <PageLink className={'post-card'+(featured?' post-featured':'')} href={href(post.slug)}>
    <Artwork post={post}/>
    <div className="post-copy">
      <p className="post-meta">{post.category} <span>·</span> {post.minutes} min read</p>
      <h2>{post.title}</h2><p>{post.description}</p>
      <span className="post-more">Read article <ArrowRight size={17}/></span>
    </div>
  </PageLink>;
}

function Blog(){
  return <main id="editorial-main">
    <div className="editorial-heading"><h1>CYRUNE <em>Blog.</em></h1><p>{blogDescription}</p></div>
    <PostCard post={articles[0]} featured/>
    <section aria-label="More articles" className="post-grid">{articles.slice(1).map(post=><PostCard post={post} key={post.slug}/>)}</section>
  </main>;
}

function Story({post}:{post:Post}){
  return <main id="editorial-main">
    <PageLink className="editorial-back" href="/blog"><ArrowLeft size={16}/> All articles</PageLink>
    <article>
      <div className="story-head"><div>
        <p className="post-meta">{post.category} · {post.minutes} min read</p>
        <h1>{post.title}</h1><p>{post.description}</p>
      </div><Artwork post={post}/></div>
      <div className="editorial-prose">
        {post.published&&<p className="post-meta">By CYRUNE Creative · <time dateTime={post.published}>{new Date(post.published).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'})}</time></p>}
        {post.sections.map(([title,text])=><section key={title}><h2>{title}</h2><p>{text}</p></section>)}
        <p>{post.team?<PageLink href="/cookies">Meet all five AI employees</PageLink>:<PageLink href={'/cookies/'+post.agent.toLowerCase()}>Meet {post.agent}, the Cookie featured in this guide</PageLink>}</p>
        <PageLink className="editorial-cta" href="/how-it-works">Explore the walkthrough <ArrowUpRight size={17}/></PageLink>
      </div>
    </article>
  </main>;
}

export default function Editorial(){
  const title=article?.title??(path==='/blog'?'Blog':'Page not found');
  document.title=title+' | CYRUNE';
  return <><SiteNav/><div className="editorial site-article">
    {article?<Story post={article}/>:path==='/blog'?<Blog/>:
      <main id="editorial-main" className="editorial-heading"><h1>Article not found.</h1><PageLink href="/blog">Browse the blog</PageLink></main>}
    <footer className="editorial-footer">
      <PageLink className="editorial-brand" href="/#home"><OrbitLogo/> CYRUNE</PageLink>
      <PageLink href="/blog">Blog</PageLink><PageLink href="/privacy">Privacy Policy</PageLink><PageLink href="/terms">Terms of Service</PageLink>
      <PageLink href="/contact">Contact</PageLink>
    </footer>
  </div></>;
}
