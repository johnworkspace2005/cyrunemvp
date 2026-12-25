import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { agents } from '@/data/agents';
import { articles, blogDescription } from '@/data/editorial';
import { OrbitLogo } from '../ui/wordmark';
import './editorial.css';

const href=(slug:string)=>'/blog/'+slug;
const path=location.pathname.replace(/\/$/,'');
const article=articles.find(post=>href(post.slug)===path);
type Post=typeof articles[number];

function Navigation(){
  return <header className="editorial-nav">
    <a className="editorial-brand" href="/#home"><OrbitLogo/> CYRUNE</a>
    <a href="/blog" aria-current={path==='/blog'?'page':undefined}>Blog</a>
    <a className="editorial-cta" href="/#book-demo">Book a demo <ArrowUpRight size={16}/></a>
  </header>;
}

function Artwork({post}:{post:Post}){
  return <div className="post-art" data-theme={post.theme} aria-hidden="true">
    <div className="post-orbit"><i/><i/></div>
    <img src={agents.find(agent=>agent.name===post.agent)?.image} alt="" width="1024" height="1024" decoding="async"/>
  </div>;
}

function PostCard({post,featured=false}:{post:Post;featured?:boolean}){
  return <a className={'post-card'+(featured?' post-featured':'')} href={href(post.slug)}>
    <Artwork post={post}/>
    <div className="post-copy">
      <p className="post-meta">{post.category} <span>·</span> {post.minutes} min read</p>
      <h2>{post.title}</h2><p>{post.description}</p>
      <span className="post-more">Read article <ArrowRight size={17}/></span>
    </div>
  </a>;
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
    <a className="editorial-back" href="/blog"><ArrowLeft size={16}/> All articles</a>
    <article>
      <div className="story-head"><div>
        <p className="post-meta">{post.category} · {post.minutes} min read</p>
        <h1>{post.title}</h1><p>{post.description}</p>
      </div><Artwork post={post}/></div>
      <div className="editorial-prose">{post.sections.map(([title,text])=><section key={title}><h2>{title}</h2><p>{text}</p></section>)}
        <p><a href={'/cookies/'+post.agent.toLowerCase()}>Meet {post.agent}, the Cookie featured in this guide</a></p>
        <a className="editorial-cta" href="/#how-it-works">Explore the walkthrough <ArrowUpRight size={17}/></a>
      </div>
    </article>
  </main>;
}

export default function Editorial(){
  const title=article?.title??(path==='/blog'?'Blog':'Page not found');
  document.title=title+' | CYRUNE';
  return <div className="editorial">
    <Navigation/>
    {article?<Story post={article}/>:path==='/blog'?<Blog/>:
      <main id="editorial-main" className="editorial-heading"><h1>Article not found.</h1><a href="/blog">Browse the blog</a></main>}
    <footer className="editorial-footer">
      <a className="editorial-brand" href="/#home"><OrbitLogo/> CYRUNE</a>
      <a href="/blog">Blog</a><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a>
      <a href="mailto:info@cyrunecreative.com">Contact</a>
    </footer>
  </div>;
}
