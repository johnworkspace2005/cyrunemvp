// Hostinger serves the HTML and assets. Only the same-origin API runs here.
import worker from './worker.mjs';

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.protocol !== 'https:' || url.origin !== env.PUBLIC_ORIGIN ||
        !url.pathname.startsWith('/api/')) {
      return new Response(null, {status: 404});
    }
    // No intake until the owner can sign in to the same environment.
    if (!env.DB || !env.OWNER_PASSWORD || env.OWNER_PASSWORD.length < 16) {
      return Response.json({error: 'Service unavailable'}, {
        status: 503, headers: {'Cache-Control': 'no-store'}
      });
    }
    return worker.fetch(request, env, ctx);
  },
  scheduled: worker.scheduled
};
