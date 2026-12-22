import { defineConfig, loadEnv, type PreviewServer, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, pathToFileURL, URL } from 'node:url';
import { resolve } from 'node:path';

async function attach(vite:ViteDevServer|PreviewServer) {
  const config=loadEnv(vite.config.mode,process.cwd(),'');
  // Keep the development API local even with production deployment variables.
  const entry=pathToFileURL(resolve('server/node.mjs')).href;
  const {openBackend}=await import(entry);
  const backend=openBackend({...config,PUBLIC_ORIGIN:'',TRUST_PROXY:'0'});
  vite.middlewares.use((req,res,next)=>{
    if(req.url?.startsWith('/api/'))return backend.handle(req,res);
    next();
  });
  vite.httpServer?.once('close',backend.close);
}
export default defineConfig({
  plugins:[react(),tailwindcss(),{name:'cyrune-api',configureServer:attach,configurePreviewServer:attach}],
  resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}}
});
