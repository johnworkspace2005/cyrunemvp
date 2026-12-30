import { Component, StrictMode, lazy, Suspense, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
const branded = location.pathname === '/cyrune';
const editorial=/^\/blog(?:\/.*)?$/.test(location.pathname);
const route=location.pathname.replace(/\/+$/,'');
const publicPage=/^\/(?:cookies(?:\/(?:nila|ori|milo|luma|tavi))?|about|industries|pricing|questions|how-it-works|book-demo|contact)$/.test(route);
const Hero = publicPage ? lazy(()=>import('./components/site/public-page'))
  : editorial ? lazy(()=>import('./components/editorial/editorial'))
  : ['/owner','/privacy','/terms'].includes(route) ? lazy(()=>import('./components/office/office'))
  : branded ? lazy(() => import('@/components/ui/cyrune-hero')) : lazy(() => import('./components/home/home'));
if (branded) document.title = 'CYRUNE  -  Your business. In brilliant company.';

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
    <Suspense fallback={<div className="site-loading" role="status">CYRUNE</div>}><Hero /></Suspense>
  </LoadBoundary></StrictMode>
);
