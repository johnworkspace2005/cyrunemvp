import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
const branded = location.pathname === '/cyrune';
const extra=['/privacy','/terms','/owner'].includes(location.pathname);
const Hero = extra ? lazy(()=>import('./components/office/office')) : branded ? lazy(() => import('@/components/ui/cyrune-hero')) : lazy(() => import('@/components/ui/demo'));
if (branded) document.title = 'CYRUNE  -  Your business. In brilliant company.';
createRoot(document.getElementById('root')!).render(<StrictMode><Suspense fallback={null}><Hero /></Suspense></StrictMode>);
