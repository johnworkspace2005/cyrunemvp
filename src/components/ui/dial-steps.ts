// Keep scroll position as the single source of truth for the dial and the dock.
// Native wheel scrolling resumes at the ends. Swipes land on the adjacent section.
export function bindDialSteps(position:()=>number, stops:()=>number[], last:number){
  const exempt=(e:Event)=>e.target instanceof Element &&
    !!e.target.closest('[data-lenis-prevent],.chat-dock,[role="dialog"],input,textarea,select');
  function destination(direction:number,swiping=false){
    const distance=position();
    if(distance>last+.01 || document.body.hasAttribute('data-scroll-locked'))return;
    const anchors=stops();
    // A single phone swipe from the tower must stop at Nila, even on a fast fling.
    if(distance<.94)return swiping && direction>0 && distance>=0 ? anchors[0] : undefined;
    const index=Math.max(0, Math.min(anchors.length-1, Math.round(distance-1.5)));
    const target=anchors[index+direction];
    if(target!==undefined || !swiping)return target;
    // A fast touch fling out of the sticky section would carry on past the
    // next chapter and even override a subsequent tap on a dock link.
    if(direction<0)return 0;
    const next=document.getElementById('how-it-works');
    if(next)return window.scrollY+next.getBoundingClientRect().top;
  }
  function move(top:number){
    // CookieJourney already interpolates the rotation, including reduced motion.
    window.scrollTo({top,behavior:'instant'});
  }

  let lastWheel=-Infinity, direction=0, amount=0, stepped=false;
  function wheel(e:WheelEvent){
    if(!e.cancelable || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || exempt(e) ||
      Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
    const sign=Math.sign(e.deltaY);
    if(e.timeStamp-lastWheel>145 || direction!==sign){
      stepped=false;
      amount=0;
    }
    lastWheel=e.timeStamp;
    direction=sign;
    // Inertial trackpad events belong to the same gesture, even on the last stop.
    if(stepped){e.preventDefault();return}
    const top=destination(sign);
    if(top===undefined)return;
    e.preventDefault();
    amount+=Math.abs(e.deltaY)*(e.deltaMode===0?1:16);
    if(amount<6)return;
    stepped=true;
    move(top);
  }

  let finger:{x:number;y:number;stepped:boolean}|undefined;
  function start(e:TouchEvent){
    const t=e.touches[0];
    finger=e.touches.length===1 && !exempt(e) ? {x:t.clientX,y:t.clientY,stepped:false} : undefined;
  }
  function swipe(e:TouchEvent){
    if(!finger || e.touches.length!==1 || !e.cancelable || e.defaultPrevented)return;
    if(finger.stepped){e.preventDefault();return}
    const t=e.touches[0],dy=finger.y-t.clientY;
    const top=destination(Math.sign(dy),true);
    if(top===undefined || Math.abs(dy)<=Math.abs(finger.x-t.clientX)){
      finger=undefined;
      return;
    }
    e.preventDefault();
    if(Math.abs(dy)<22)return;
    finger.stepped=true;
    if(top>stops().at(-1)! && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      window.scrollTo({top,behavior:'smooth'});
    }else move(top);
  }
  // Include the fixed dock, but keep non-passive listeners off all other pages.
  let listening=false;
  function detach(){
    window.removeEventListener('wheel',wheel);
    window.removeEventListener('touchstart',start);
    window.removeEventListener('touchmove',swipe);
    listening=false;
    finger=undefined;
    lastWheel=-Infinity;
  }
  function sync(){
    const at=position();
    const active=(at>=.88 || (at>=0 && navigator.maxTouchPoints>0)) && at<=last+.01;
    if(active===listening)return;
    if(!active){detach();return}
    window.addEventListener('wheel',wheel,{passive:false});
    window.addEventListener('touchstart',start,{passive:true});
    window.addEventListener('touchmove',swipe,{passive:false});
    listening=true;
  }
  window.addEventListener('scroll',sync,{passive:true});
  return {sync,dispose(){
    window.removeEventListener('scroll',sync);
    detach();
  }};
}
