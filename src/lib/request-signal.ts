// Keep the timeout active while reading the response body on older mobile browsers.
export function requestSignal(ms:number,parent?:AbortSignal):AbortSignal {
  if(parent?.aborted)return parent;
  if(typeof AbortSignal.timeout==='function' && (!parent || typeof AbortSignal.any==='function')){
    const deadline=AbortSignal.timeout(ms);
    return parent ? AbortSignal.any([parent,deadline]) : deadline;
  }
  const controller=new AbortController();
  const cancel=()=>{
    clearTimeout(timer);
    parent?.removeEventListener('abort',cancel);
    controller.abort();
  };
  const timer=window.setTimeout(cancel,ms);
  parent?.addEventListener('abort',cancel,{once:true});
  return controller.signal;
}
