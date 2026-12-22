import { api } from './api.mjs';
import { storage } from './storage.mjs';
import { maintain } from './delivery.mjs';

export default {
  async fetch(request,env,ctx){
    if(!new URL(request.url).pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
    if(!env.DB)return Response.json({error:'Missing D1 binding'},{status:503});
    return api(request,{env,db:storage(env.DB),ip:request.headers.get('CF-Connecting-IP')||'unknown',
      schedule:p=>ctx.waitUntil(p)});
  },
  scheduled(_event,env,ctx){ctx.waitUntil(maintain(storage(env.DB),env))}
};
