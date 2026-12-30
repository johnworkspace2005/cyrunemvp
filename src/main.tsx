import { Component, StrictMode, lazy, Suspense, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './components/site/brand.css';
import { SiteChat } from './components/site/site-chat';
import { CookiePalette } from './components/site/cookie-palette';
const editorial=/^\/blog(?:\/.*)?$/.test(location.pathname);
const route=location.pathname.replace(/\/+$/,'');
const branded=route==='/cyrune';
const routeQuery=new URLSearchParams(location.search);
if(route==='/contact'&&routeQuery.get('type')==='callback'){
  location.replace('/book-demo'+location.search+(location.hash||'#request'));
}
const publicPage=/^\/(?:cookies(?:\/(?:nila|ori|milo|luma|tavi))?|about|industries|pricing|questions|how-it-works|book-demo|contact)$/.test(route);
const office=['/owner','/privacy','/terms'].includes(route);
const journey=!publicPage&&!editorial&&!office&&!branded;
const Hero = publicPage ? lazy(()=>import('./components/site/public-page'))
  : editorial ? lazy(()=>import('./components/editorial/editorial'))
  : office ? lazy(()=>import('./components/office/office'))
  : branded ? lazy(()=>import('@/components/ui/cyrune-hero'))
  : lazy(()=>import('@/components/ui/demo'));
if(branded)document.title='CYRUNE  -  Your business. In brilliant company.';

// A failed lazy import should leave a way back in, even on intermittent mobile data.
class LoadBoundary extends Component<{children:ReactNode}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  render(){
    if(!this.state.failed)return this.props.children;
    return <main className="site-loading" role="alert">
      <h1>CYRUNE</h1>
      <p>We couldn’t load this page.</p>
      <button onClick={()=>location.reload()}>Try again</button>
    </main>;
  }
}
createRoot(document.getElementById('root')!).render(
  <StrictMode><LoadBoundary>
    <CookiePalette/>
    <Suspense fallback={<div className="site-loading" role="status">CYRUNE</div>}><div id="site-top"/><Hero/>{!journey&&<SiteChat/>}</Suspense>
  </LoadBoundary></StrictMode>
);
