import worker from '../../server/worker.mjs';
export function onRequest(context){
  return worker.fetch(context.request,context.env,context);
}
