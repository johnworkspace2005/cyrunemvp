/* Tunnel Gallery — five drop-in elements. No imports, remote assets or document styles. */
(() => {
  'use strict';
  if (customElements.get('cy-tunnel-gallery')) return;
  const {sin, cos, PI, hypot, min, max, floor, abs} = Math;
  const tau = 2 * PI;
  const clamp = (v, lo=0, hi=1) => min(hi, max(lo, v));
  const mod = (n, count) => ((n % count) + count) % count;
  const smooth = x => clamp(x)**2 * (3 - 2*clamp(x));
  const mix = (a,b,k) => a + (b-a)*k;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const numeric = (el,key,base) => {
    const raw = el.getAttribute(key);
    return raw && Number.isFinite(+raw) ? +raw : base;
  };
  function define(name, ctor) {
    if (!customElements.get(name)) customElements.define(name,ctor);
  }
  function template(markup) {
    const tmp = document.createElement('template');
    tmp.innerHTML = markup;
    return tmp.content;
  }
  function mount(el, source) {
    const root=el.attachShadow({mode:'open'});
    root.append(source.cloneNode(true));
    return root;
  }
  const tones = {
    blue:'#5aafff', violet:'#aa73ff', green:'#5beba1', amber:'#ef9c43', white:'#e9f2ff'
  };
  const palette = el => tones[el.getAttribute('theme')] || tones.blue;

  // Canvas lights are original mathematical studies. All coordinates use a 512-unit plate.
  const studies = ['silk','orbit','aurora','drift','rings','spectrum','bloom','pulse'];
  function light(c,x,y,rad,color,opacity) {
    const g=c.createRadialGradient(x,y,0,x,y,rad);
    g.addColorStop(0,color);g.addColorStop(.25,color+'74');g.addColorStop(1,color+'00');
    c.globalAlpha=opacity;c.fillStyle=g;
    c.fillRect(x-rad,y-rad,2*rad,2*rad);
  }
  function stroke(c,points,color,opacity,w) {
    c.beginPath();
    c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.lineWidth=w;c.globalAlpha=opacity;c.strokeStyle=color;c.stroke();
  }
  function ribbon(c,t,kind) {
    const aqua=kind==='aurora', royal=kind==='spectrum';
    const cols=aqua?['#128eaf','#10ffd3','#91ffec']:royal?
      ['#3635ff','#9229fa','#ff83df']:['#182ece','#114ffc','#65caff'];
    c.save();
    c.translate(256,256);
    c.rotate(aqua ? -1.03 : royal ? .55 : -.34);
    light(c,5,12,225,cols[0],.23);
    for(let p=0;p<3;p++){
      const top=t*.58+p*2;
      for(let i=0;i<32;i++){
        const a=i/31,edge=abs(2*a-1)**6, q=a*2-1;
        const points=[];
        for(let j=0;j<=52;j++){
          const u=j/52, y=(u-.5)*770;
          const x=sin(6.9*u+top)*77+sin(12*u+t*.66)*54 +
            q*(16+58*sin(5*u+top*.86))+12*sin(u*16+q*.83+t);
          points.push(x,y);
        }
        const k=(.24+.76*sin(PI*a+.9*p)**2);
        stroke(c,points,cols[0],.03*k,10);
        stroke(c,points,cols[i===0||i===31?2:1],(.16+.35*edge)*k,2);
      }
    }
    light(c,0,0,78,cols[1],.24);
    c.restore();
  }
  function orbit(c,t){
    c.save();c.translate(256,256);c.rotate(.14*t-.65);
    const colors=c.createLinearGradient(-185,-100,170,132);
    ['#6becff','#1230f9','#7056ff','#14d5fa','#81ff29','#b5ff34'].forEach((col,i)=>colors.addColorStop(i/5,col));
    for(let i=0;i<58;i++){
      const v=i/57, points=[];
      for(let j=0;j<=96;j++){
        const u=tau*j/96, r=132+26*sin(u*2-t*.65)+48*cos(u+t*.33)*(v-.5);
        const twist=91*sin(2*u+t*.31)*(v-.5);
        points.push(r*cos(u)+twist+18*sin(2*u+t*.6),r*sin(u)+twist*cos(u));
      }
      const rim=abs(2*v-1)**9;
      stroke(c,points,colors,.018+.03*rim,12);
      stroke(c,points,colors,.07+.34*rim,2);
    }
    light(c,172*cos(t*.51),148*sin(t*.51),70,'#4affbb',.38);
    c.restore();
  }
  function bloom(c,t) {
    c.save();c.translate(256,267);c.rotate(-.13+.11*cos(t*.5));
    for(const side of [-1,1]){
      for(let v=0;v<85;v++){
        const q=v/84,points=[];
        for(let j=0;j<=100;j++){
          const u=tau*j/100;
          const r=(.38+q*.62)*(1+.17*sin(u*3+.4*t+q))*165;
          const x=side*r*(1-cos(2*u))*.53*(.89+.11*cos(t*1.5+q));
          const y=(r*sin(2*u)*.92+sin(u)*36*q)*cos(u)+56*sin(u);
          points.push(x,y);
        }
        stroke(c,points,q>.86?'#5ee8ff':q>.38?'#5736fb':'#f12dbe',.064+q**14*.24,1.35);
      }
    }
    for(let i=0;i<685;i++){
      const r=22+(i*83%214),theta=i*2.4+.06*t, size=1+(i%11)*.147;
      c.fillStyle=i%2?'#678aff':'#ff86bc';c.globalAlpha=.12+.48*sin(t+i)**2;
      c.fillRect(r*cos(theta),r*sin(theta)*.9,size,size);
    }
    light(c,0,0,129,'#ff26bf',.58);light(c,0,0,39,'#fff3ff',.93);
    c.restore();
  }
  function drawStudy(canvas,kind,t) {
    const c=canvas.getContext('2d',{alpha:false});
    const k=canvas.width/512;
    c.setTransform(k,0,0,k,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;
    c.fillStyle='#01030a';c.fillRect(0,0,512,512);
    c.globalCompositeOperation='lighter';
    if(kind==='orbit')orbit(c,t);
    else if(kind==='bloom')bloom(c,t);
    else if(kind==='pulse'){
      for(let j=0;j<12;j++)for(let i=0;i<12;i++){
        const v=sin(i*.88+t)*cos(j*.91-t*.49)+.18*sin(i+j+t);
        c.globalAlpha=.04+.87*max(0,v)**1.27;c.fillStyle=v>.76?'#77d5ff':'#3a70e9';
        c.fillRect(17+i*40,17+j*40,32,32);
      }
    }else if(kind==='rings'){
      for(let j=0;j<19;j++){
        const r=mod(j*16+t*16,304);
        c.beginPath();c.arc(256,256,r,0,tau);c.lineWidth=1.4;
        c.globalAlpha=.79*(1-r/305);c.strokeStyle='#50c6ff';c.stroke();
      }
      light(c,256,256,150,'#146bc8',.31);
    }else if(kind==='drift'){
      for(let i=0;i<150;i++){
        const a=i*2.4;
        const r=mod(i*33+t*17,230);
        const x=256+cos(a)*r, y=256+sin(a)*r;
        stroke(c,[x,y,x+cos(a)*(.03*r+1),y+sin(a)*(.03*r+1)],'#46baff',.37,1.26);
      }
      light(c,256,254,192,'#0065ee',.46);
      light(c,256,254,42,'#41ceff',1);
      stroke(c,[0,254,512,254],'#249cee',.4,1.7);
      stroke(c,[256,0,256,512],'#00b8ff',.75,2);
      stroke(c,[256,0,256,512],'#0085ed',.13,14);
    }else ribbon(c,t,kind);
    c.globalCompositeOperation='source-over';
    const edge=c.createRadialGradient(256,256,148,256,256,328);
    edge.addColorStop(0,'#0000');edge.addColorStop(1,'#000a');c.globalAlpha=1;
    c.fillStyle=edge;c.fillRect(0,0,512,512);
  }

  // One visibility-aware clock per mounted component. Time never accrues off-screen.
  class Playback extends HTMLElement {
    constructor(){
      super(); this.time=0;this.frame=0;this.onScreen=false;
      this.observer=new IntersectionObserver(([e])=>{this.onScreen=e.isIntersecting;this.refresh()});
      this.sizeObserver=new ResizeObserver(()=>this.refresh());
    }
    get paused(){return this.hasAttribute('paused')}
    set paused(flag){this.toggleAttribute('paused',!!flag)}
    get running(){return !this.paused && !motion.matches}
    play(){this.paused=false}
    pause(){this.paused=true}
    connectedCallback(){
      this.observer.observe(this);this.sizeObserver.observe(this);
      motion.addEventListener('change',this.refresh);
      document.addEventListener('visibilitychange',this.refresh);
      this.refresh();
    }
    disconnectedCallback(){
      this.observer.disconnect();this.sizeObserver.disconnect();
      motion.removeEventListener('change',this.refresh);
      document.removeEventListener('visibilitychange',this.refresh);
      this.onScreen=false;cancelAnimationFrame(this.frame);this.frame=0;
    }
    attributeChangedCallback(){if(this.isConnected)this.refresh()}
    refresh=()=>{
      cancelAnimationFrame(this.frame);this.frame=0;
      if(!this.isConnected || document.hidden)return;
      this.resize?.();this.last=performance.now();this.paint(0);this.schedule();
    };
    schedule(){
      if(this.frame || !this.onScreen || document.hidden || !this.isConnected)return;
      if(this.running||this.changing)this.frame=requestAnimationFrame(this.tick);
    }
    tick=now=>{
      this.frame=0;
      const dt=clamp((now-this.last)*.001,0,.09);
      this.last=now;
      if(this.running)this.time+=dt;
      this.paint(dt);this.schedule();
    };
  }
  const mediaTemplate=template(`<style>
    :host{display:block;aspect-ratio:1/1;position:relative;overflow:hidden;background:#01030a}
    :host([hidden]){display:none}canvas{position:absolute;inset:0;width:100%;height:100%}
  </style><canvas part="art"></canvas>`);
  class LightArt extends Playback{
    static observedAttributes=['mode','paused','speed'];
    constructor(){
      super();this.canvas=mount(this,mediaTemplate).querySelector('canvas');
      this.canvas.width=this.canvas.height=512;
    }
    paint(dt){
      if(!dt || this.time-(this.painted||0)>1/24){
        this.painted=this.time;
        drawStudy(this.canvas,this.getAttribute('mode')||'silk',this.time*numeric(this,'speed',1));
      }
    }
  }
  define('cy-light-art',LightArt);

  // Projection uses metres. X points right, Y up and Z along the passage.
  const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
  const sub=(a,b)=>add(a,b,-1);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const k=1/(hypot(...a)||1);return [a[0]*k,a[1]*k,a[2]*k]};
  const blend=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
  const Y=[0,1,0], W=3.3, H=2.55, step=.55, spacing=2.52, offset=5.65;
  function rail(z,bend){
    const theta=z*tau/66+.33, amp=bend*7.4;
    const p=[amp*cos(theta),0,z];
    const r=norm([1,0,amp*tau/66*sin(theta)]);
    return {p,r,f:cross(r,Y)};
  }
  function pose(track,yaw,pitch,roll){
    const h=add(track.r,track.f,-Math.tan(yaw));
    let right=norm(h),forward=norm(add(cross(right,Y),Y,Math.tan(pitch)));
    const up=cross(forward,right);
    right=norm(add(right,up,Math.tan(roll)));
    return {p:track.p,r:right,u:cross(forward,right),f:forward};
  }
  function aim(camera,frame,k,lens,w,h,guided=false){
    const normal=cross(frame.r,frame.u);
    const portrait=w<h*.95;
    const size=portrait?min(w*.78,h*.39):min(w*.38,h*.63);
    const distance=guided?lens*frame.w/size:lens*max(frame.w/(w*.79),frame.h/(h*.71));
    // Track the moving sight line so a distant piece stays in view during the approach.
    const p=blend(camera.p,add(frame.p,normal,-distance),1-(1-k)**1.5);
    const f=norm(blend(camera.f,norm(sub(frame.p,p)),1-(1-k)**2.4));
    const u=norm(cross(f,blend(camera.r,frame.r,k)));
    const r=cross(u,f);
    // Leave room for the host's description alongside the focused artwork.
    const shift=guided?distance*k*k/lens:0;
    return {p:add(p,portrait?u:r,shift*(portrait?-h*.19:w*.2)),f,u,r};
  }
  function view(cam,position){
    const a=sub(position,cam.p);
    return [dot(a,cam.r),dot(a,cam.u),dot(a,cam.f)];
  }
  function project([x,y,z],lens,w,h){
    return [w*.5+x*lens/z,h*.5-y*lens/z];
  }
  // Plane homography from the same 3D basis as the grid. Each corner keeps its own depth.
  function plane(frame,cam,lens,w,h,mirror=false){
    const {p,r,u}=frame;
    const start=add(add(p,r,-frame.w*.5),u,frame.h*.5);
    const reflect=v=>mirror?[v[0],-2*H-v[1],v[2]]:v;
    const a=view(cam,reflect(start)), b=view(cam,reflect(add(start,r,frame.w)));
    const c=view(cam,reflect(add(start,u,-frame.h))), d=add(b,sub(c,a));
    if(min(a[2],b[2],c[2],d[2])<.19)return null;
    const corners=[a,b,d,c].map(v=>project(v,lens,w,h));
    if(corners.every(v=>v[0]<0)||corners.every(v=>v[0]>w)||corners.every(v=>v[1]<0)||corners.every(v=>v[1]>h))return null;
    const col=(v,scale)=>[(v[0]*lens+v[2]*w*.5)*scale,(-v[1]*lens+v[2]*h*.5)*scale,0,v[2]*scale];
    const matrix=[...col(sub(b,a),1/(512*a[2])),...col(sub(c,a),1/(512*a[2])),0,0,1,0,...col(a,1/a[2])];
    return {css:'matrix3d('+matrix.join(',')+')',depth:(a[2]+d[2])*.5,corners};
  }
  function panel(index,bend,guided=false){
    const ceiling=!guided&&mod(index,10)===4, floorPlate=!guided&&mod(index,10)===9;
    const z=offset+index*spacing+(floorPlate ? .68 : 0);
    const {p,r,f}=rail(z,bend);
    if(ceiling||floorPlate){
      const side=ceiling?1:-1;
      return {p:add(p,Y,side*(H-.055)),r,u:f.map(n=>-n*side),w:3.2,h:3.2,index,surface:ceiling?'ceiling':'floor'};
    }
    const i=mod(index,10);
    const side=guided?(i%2?1:-1):[-1,1,-1,1,0,-1,1,-1,1,0][i];
    const center=add(add(p,r,side*(W-.36)),Y,.53*cos(index*2.72+.17));
    // A small toe-in keeps the floating works visible on an outside bend.
    const along=norm(add(f,r,-side*.055));
    return {p:center,r:along.map(n=>-side*n),u:Y,w:2.85,h:2.8,index,surface:side<0?'left':'right'};
  }
  const perimeter=[];
  for(let j=0;j<12;j++)perimeter.push([-W+j*step,-H]);
  for(let j=0;j<10;j++)perimeter.push([W,-H+j*H/5]);
  for(let j=0;j<12;j++)perimeter.push([W-j*step,H]);
  for(let j=0;j<10;j++)perimeter.push([-W,H-j*H/5]);
  const seams=[0,12,22,34];
  function wire(ctx,cam,s,bend,w,h,lens,tint,intensity,stride=1){
    ctx.clearRect(0,0,w,h);
    ctx.lineCap='round';ctx.lineJoin='round';
    const near=.16;
    function line(a,b){
      let ax=a[0],ay=a[1],az=a[2],bx=b[0],by=b[1],bz=b[2];
      if(az<near&&bz<near)return;
      if(az<near){const k=(near-az)/(bz-az);ax=mix(ax,bx,k);ay=mix(ay,by,k);az=near}
      if(bz<near){const k=(near-bz)/(az-bz);bx=mix(bx,ax,k);by=mix(by,ay,k);bz=near}
      ctx.moveTo(w*.5+ax*lens/az,h*.5-ay*lens/az);
      ctx.lineTo(w*.5+bx*lens/bz,h*.5-by*lens/bz);
    }
    const from=floor((s-8)/step),to=from+87;
    const strips=[];
    for(let i=Math.floor(from/stride)*stride;i<=to;i+=stride){
      const z=i*step,track=rail(z,bend);
      const a=view(cam,track.p);
      const r=[dot(cam.r,track.r),dot(cam.u,track.r),dot(cam.f,track.r)];
      const vertices=perimeter.map(([x,y])=>[a[0]+r[0]*x+cam.r[1]*y,a[1]+r[1]*x+cam.u[1]*y,a[2]+r[2]*x+cam.f[1]*y]);
      strips.push(vertices);
    }
    ctx.strokeStyle=tint;
    for(let i=strips.length-2;i>=0;i--){
      const a=strips[i],b=strips[i+1];
      const dist=abs((Math.floor(from/stride)+i)*stride*step-s);
      const fade=clamp((36-dist)/22)*(.52+.48*smooth(dist/7));
      const alpha=clamp(intensity*fade);
      if(!alpha)continue;
      ctx.beginPath();
      for(let j=0;j<a.length;j+=stride){
        line(a[j],a[(j+stride)%a.length]);line(a[j],b[j]);
      }
      ctx.lineWidth=.78;ctx.globalAlpha=alpha*.34;ctx.stroke();
      ctx.beginPath();
      for(const j of seams)line(a[j],b[j]);
      ctx.globalAlpha=alpha*.64;ctx.lineWidth=1.04;ctx.stroke();
      ctx.globalAlpha=alpha*.064;ctx.lineWidth=4;ctx.stroke();
    }
    ctx.globalAlpha=1;
  }

  const frameContent=template(`<style>
    :host{position:relative;display:block;aspect-ratio:1.13;background:#01030a;
      --rim:var(--cy-rim,#5aafff);isolation:isolate}
    :host([hidden]){display:none}
    :host([reflect]){-webkit-box-reflect:below var(--cy-reflection-gap,10px)
      linear-gradient(to top,rgba(0,0,0,.34),transparent 75%)}
    ::slotted(*){display:block;width:100%;height:100%;object-fit:var(--cy-fit,cover)}
    .edge{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--rim) 51%,transparent),
      inset 0 0 0 5px #02061088, inset 0 0 0 6px color-mix(in srgb,var(--rim) 21%,transparent),
      inset 0 0 19px #000b,0 0 22px color-mix(in srgb,var(--rim) 12%,transparent)}
    :host(:hover) .edge,:host([lit]) .edge{box-shadow:inset 0 0 0 2px var(--rim),inset 0 0 34px #081c3044,
      0 0 29px color-mix(in srgb,var(--rim) 37%,transparent)}
    @media(prefers-reduced-motion:no-preference){.edge{transition:box-shadow .28s}}
  </style><slot></slot><div part="edge" class="edge"></div>`);
  define('cy-tunnel-frame',class extends HTMLElement {
    constructor(){super();mount(this,frameContent)}
  });
  const hudContent=template(`<style>
    :host{display:block;position:relative;pointer-events:none;min-height:64px;--tint:var(--cy-grid,#5aafff);
      font:550 var(--cy-hud-size,11px)/1.4 ui-monospace,Consolas,monospace;letter-spacing:.1em;
      text-transform:uppercase;color:var(--cy-hud-color,#b4c6db);text-shadow:0 1px 4px #000;container-type:inline-size}
    :host([hidden]){display:none}
    .name,.readout,.hint{position:absolute;inset:auto;white-space:nowrap}
    .name{left:var(--pad,18px);top:var(--pad,18px);letter-spacing:.22em}
    .readout{left:var(--pad,18px);bottom:var(--pad,18px)}
    .hint{right:var(--pad,18px);bottom:var(--pad,18px);opacity:.78;font-size:.9em}
    strong{color:color-mix(in srgb,var(--tint),white 24%);font-size:1.3em}
    @container (width<630px){.hint{display:none}}
  </style><div class="name" part="label"><slot name="label">Tunnel Gallery</slot></div>
  <div class="readout" part="count"><strong></strong> / <span></span></div>
  <div class="hint" part="hint"><slot></slot></div>`);
  define('cy-tunnel-hud',class extends HTMLElement {
    static observedAttributes=['current','total','theme'];
    constructor(){super();mount(this,hudContent)}
    connectedCallback(){this.attributeChangedCallback()}
    attributeChangedCallback(){
      const n=max(1,floor(numeric(this,'total',1)));
      this.shadowRoot.querySelector('strong').textContent=String(clamp(floor(numeric(this,'current',1)),1,n)).padStart(2,'0');
      this.shadowRoot.querySelector('span').textContent=String(n).padStart(2,'0');
      this.shadowRoot.querySelector('.readout').style.setProperty('--tint','var(--cy-grid,'+palette(this)+')');
    }
  });

  const galleryContent=template(`<style>
    :host{display:block;position:relative;isolation:isolate;overflow:hidden;aspect-ratio:1.4;
      width:100%;min-width:0;background:#000}
    :host([hidden]),[hidden]{display:none!important}
    .stage,.grid,.works,.echoes,.veil,cy-tunnel-hud{position:absolute;inset:0;width:100%;height:100%}
    .stage{touch-action:pan-y pinch-zoom;cursor:grab;user-select:none;-webkit-user-select:none;
      background:radial-gradient(ellipse at 50% 48%,#03050a 0%,#000 74%);overflow:hidden}
    .stage:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .works,.echoes{pointer-events:none;isolation:isolate}
    .veil{pointer-events:none;background:radial-gradient(ellipse at center,transparent 24%,#0004 63%,#000c 100%)}
    .stage[data-open] .veil{opacity:.28}
    .stage[data-open]{cursor:zoom-out}
    .stage[data-drag],.stage[data-drag] button{cursor:grabbing}
    button{appearance:none;border:0;padding:0;margin:0;color:inherit;background:none;cursor:pointer}
    .picture,.echo{position:absolute;top:0;left:0;transform-origin:0 0;width:512px;height:512px;
      display:block;backface-visibility:hidden}
    .picture{cursor:zoom-in;pointer-events:auto;--cy-rim:var(--accent)}
    .picture:focus-visible,.control:focus-visible{outline:3px solid var(--accent);outline-offset:-3px}
    .stage[data-open] .picture{cursor:zoom-out}
    cy-tunnel-frame{width:100%;height:100%}
    .echo{object-fit:var(--cy-fit,cover)}
    img.echo{mask-image:linear-gradient(to top,#000d,transparent 100%)}
    .stage{--accent:var(--tone,#5aafff)}
    cy-tunnel-hud{--cy-grid:var(--tone)}
    .control{position:absolute;top:3px;right:4px;width:44px;height:44px;display:grid;place-items:center;
      color:var(--cy-hud-color,#b4c6db);opacity:.8}
    .control:hover{opacity:1;color:var(--accent)}
    .control svg{width:16px;height:16px;fill:currentColor}
    .caption{position:absolute;left:50%;bottom:6%;width:70%;transform:translateX(-50%);text-align:center;
      overflow:hidden;white-space:nowrap;text-overflow:ellipsis;pointer-events:none;
      font:12px/1.4 ui-monospace,monospace;color:var(--cy-hud-color,#b4c6db)}
    :host([bare]) cy-tunnel-hud,:host([bare]) .caption{display:none}
    :host([guided]) .control{display:none}
    :host([guided]) cy-tunnel-frame{overflow:hidden;background:radial-gradient(ellipse at 50% 44%,#cdf22b35,transparent 66%),var(--ink,#08090b)}
    :host([guided]) .picture img{transform:scale(1.36)}
    :host(.cyrune-gallery) .picture{will-change:transform,opacity}
    :host(.cyrune-gallery) cy-tunnel-frame{
      overflow:visible;background:transparent;isolation:isolate;
    }
    :host(.cyrune-gallery) cy-tunnel-frame::part(edge){display:none}
    :host(.cyrune-gallery) .picture::before{
      content:"";position:absolute;inset:1%;border-radius:50%;transform:rotate(-16deg);
      background:radial-gradient(ellipse at 23% 31%,#ffffffae,transparent 30%),
        linear-gradient(170deg,#87bfff,#cbe8ff 64%,#f3fcff);
      border:1px solid #fff;box-shadow:inset -12px -14px 45px #ffffff9c,0 22px 60px #2159f517;
    }
    :host(.cyrune-gallery) .picture::after{
      content:"";position:absolute;inset:86% 23% 5%;border-radius:100%;
      background:radial-gradient(ellipse,#10234b42,transparent 68%);z-index:-1;
    }
    :host(.cyrune-gallery) .picture img{transform:scale(1.34) translateY(-2%);filter:hue-rotate(140deg)}
    :host(.cyrune-gallery) img.echo{filter:hue-rotate(140deg)}
    :host(.cyrune-gallery) .picture cy-tunnel-frame::before{
      content:"";position:absolute;inset:30% -12%;transform:rotate(-18deg);
      border-radius:50%;border:1.4px solid #2159f54a;
    }
    :host(.cyrune-gallery) .picture cy-tunnel-frame::after{
      content:"";position:absolute;inset:0;border-radius:50%;
      background:radial-gradient(circle at 50% 1.6%,white .55%,#2159f5 .7% 1.4%,transparent 1.6%);
    }
    @media(prefers-reduced-motion:no-preference){
      :host(.cyrune-gallery) cy-tunnel-frame[lit] img{animation:glacier-hover 4.2s ease-in-out infinite}
      :host(.cyrune-gallery) cy-tunnel-frame[lit]::after{animation:glacier-spin 12s linear infinite}
      :host(.cyrune-gallery) cy-tunnel-frame[lit]::before{animation:glacier-tilt 6s ease-in-out infinite}
    }
    @keyframes glacier-hover{50%{transform:translateY(-2.8%) rotate(1.6deg) scale(1.34) translateY(-2%)}}
    @keyframes glacier-spin{to{transform:rotate(1turn)}}
    @keyframes glacier-tilt{50%{transform:rotate(-9deg) scaleY(.8)}}

    :host(cy-tunnel-grid) .stage{cursor:inherit;touch-action:auto;pointer-events:none}
  </style>
  <div class="stage" part="stage">
    <canvas class="grid" part="grid" aria-hidden="true"></canvas>
    <div class="echoes" aria-hidden="true"></div>
    <div class="works"></div><div class="veil" part="vignette"></div>
    <cy-tunnel-hud part="hud"><span slot="label"></span><span class="hint"></span></cy-tunnel-hud>
    <div class="caption" part="caption" aria-live="polite"></div>
    <button type="button" class="control" part="control"><svg viewBox="0 0 16 16" aria-hidden="true"><path/></svg></button>
  </div><slot hidden></slot>`);
  const names=studies.map(s=>s[0].toUpperCase()+s.slice(1));
  const icons={Pause:'M4 2h2.5v12H4z M9.5 2H12v12H9.5z', Play:'M4 2L14 8L4 14Z',
    Close:'M2 3.4L3.4 2 8 6.6 12.6 2 14 3.4 9.4 8 14 12.6 12.6 14 8 9.4 3.4 14 2 12.6 6.6 8Z'};
  const titleFor=(img,i)=>img ? img.alt||'Artwork '+(i+1) : names[i];
  class TunnelGrid extends Playback {
    static observedAttributes=['theme','paused','speed','bend','label','position','style','class'];
    constructor(){
      super();
      const root=mount(this,galleryContent);
      this.stage=root.querySelector('.stage');
      this.canvas=root.querySelector('.grid');
      this.ctx=this.canvas.getContext('2d');
      this.pos=0;this.yaw=0;this.pitch=0;this.targetX=0;this.targetY=0;
      if(this.localName==='cy-tunnel-grid'){
        this.stage.setAttribute('aria-hidden','true');
        this.stage.querySelectorAll('.control,cy-tunnel-hud,.works,.echoes,.caption').forEach(e=>e.remove());
        root.querySelector('slot').hidden=false;
      }
    }
    attributeChangedCallback(name,old,value){
      if(name==='position')this.pos=numeric(this,'position',0);
      super.attributeChangedCallback();
    }
    get position(){return this.pos}
    set position(n){if(Number.isFinite(n)){this.pos=n;this.refresh()}}
    resize(){
      const w=this.w=this.clientWidth, h=this.h=this.clientHeight;
      const guided=this.hasAttribute("guided");
      const scale=min(window.devicePixelRatio||1,guided?1.35:2,(guided?1100:2560)/max(1,w,h));
      const cw=Math.round(w*scale),ch=Math.round(h*scale);
      if(this.canvas.width!==cw||this.canvas.height!==ch){
        this.canvas.width=cw;this.canvas.height=ch;
        this.ctx.setTransform(scale,0,0,scale,0,0);
      }
      const tint=getComputedStyle(this).getPropertyValue('--cy-grid').trim()||palette(this);
      this.tint=tint;this.stage.style.setProperty('--tone',tint);
      this.bend=clamp(numeric(this,'bend',1),0,1.25);
      this.speed=clamp(numeric(this,'speed',1.28),-8,8);
      this.updateControls?.();
    }
    paint(dt){
      const {w,h,bend}=this;
      if(!w||!h)return;
      if(this.running && this.selected==null && !this.drag)this.pos+=this.speed*dt;
      const k=motion.matches?1:1-Math.exp(-dt*12);
      this.yaw=mix(this.yaw,this.targetX,k);this.pitch=mix(this.pitch,this.targetY,k);
      this.changing=abs(this.yaw-this.targetX)+abs(this.pitch-this.targetY)>.0005;
      const s=this.pos,lens=min(w*.76,h*.9);
      const roll=.052*cos(s*.16+.13)*bend;
      const track=rail(s+4.7,bend);
      track.p=rail(s,bend).p;
      let camera=pose(track,this.yaw,this.pitch-.014,roll);
      if(this.selected!=null){
        const target=this.closing?0:1;
        if(!this.guided){
          this.amount=motion.matches?target:clamp(this.amount+(this.closing?-1:1)*dt/.82);
          if(this.amount!==target)this.changing=true;
        }
        camera=aim(camera,panel(this.selected,bend,this.guided),smooth(this.amount),lens,w,h,this.guided);
        if(this.closing&&!this.amount)this.finishClose();
      }
      const fade=smooth(this.amount||0);
      wire(this.ctx,camera,s,bend,w,h,lens,this.tint,.58-.36*fade,this.guided?2:1);
      this.showWorks?.(camera,lens,fade);
    }
  }
  define('cy-tunnel-grid',TunnelGrid);

  class TunnelGallery extends TunnelGrid {
    // Scroll hosts supply a fractional item index and a normalized focus amount.
    seekItem(index,focus){
      if(!this.hasAttribute('guided')||!Number.isFinite(index)||!Number.isFinite(focus))return;
      this.guided=true;
      this.pos=index*spacing;
      this.selected=focus>0?clamp(Math.round(index),0,this.count-1):null;
      this.amount=clamp(focus);
      // ResizeObserver handles dimensions. Seeking must not force layout.
      this.paint(0);
    }
    get running(){
      const still=this.images.length>0 && (this.amount===1||this.speed===0);
      return super.running&&!still;
    }
    constructor(){
      super();
      const root=this.shadowRoot;
      this.works=root.querySelector('.works');this.echoes=root.querySelector('.echoes');
      this.control=root.querySelector('.control');this.hud=root.querySelector('cy-tunnel-hud');
      this.caption=root.querySelector('.caption');
      this.stage.setAttribute('role','region');this.stage.tabIndex=0;
      this.stage.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Enter Space Escape Home');
      this.images=[];this.pool=new Map();this.selected=null;this.amount=0;
      this.control.addEventListener('click',()=>this.selected!=null?this.close():this.paused=!this.paused);
      this.stage.addEventListener('keydown',e=>this.key(e));
      this.stage.addEventListener('pointerdown',e=>this.down(e));
      this.stage.addEventListener('pointermove',e=>this.move(e));
      for(const type of ['pointerup','pointercancel','lostpointercapture']){
        this.stage.addEventListener(type,e=>this.up(e));
      }
      this.inputs=new MutationObserver(()=>this.readItems());
    }
    connectedCallback(){
      this.guided=this.hasAttribute('guided');
      this.readItems(false);
      this.inputs.observe(this,{childList:true,attributes:true,attributeFilter:['src','alt','srcset','sizes'],subtree:true});
      // Scroll supplies the camera. Let the initial size observation paint once
      // instead of rendering on connection, intersection, resize and first seek.
      if(this.guided){
        this.sizeObserver.observe(this);
        return;
      }
      super.connectedCallback();
    }
    disconnectedCallback(){
      this.inputs.disconnect();this.drag=null;this.stage.removeAttribute('data-drag');
      super.disconnectedCallback();
    }
    readItems(refresh=true){
      const list=Array.from(this.children).filter(el=>el instanceof HTMLImageElement);
      if(this.selected!==null&&!this.guided)this.finishClose();
      this.images=list;
      this.count=list.length||studies.length;
      this.pool.clear();this.works.replaceChildren();this.echoes.replaceChildren();
      this.current=-1;this.hud.setAttribute('total',this.count);
      if(refresh)this.refresh();
    }
    get currentIndex(){return mod(this.selected??this.nearest(),this.count)}
    nearest(){return Math.round(this.pos/spacing)}
    detail(index){
      const i=mod(index,this.count);
      return {index:i,title:titleFor(this.images[i],i),image:this.images[i]||null};
    }
    emit(name,index){
      this.dispatchEvent(new CustomEvent(name,{detail:this.detail(index),bubbles:true,composed:true}));
    }
    updateControls(){
      const open=this.selected!=null;
      const action=open?'Close':this.paused?'Play':'Pause';
      this.control.hidden=!open&&motion.matches;
      this.control.setAttribute('aria-label',open?'Close artwork':action+' gallery');
      this.control.querySelector('path').setAttribute('d',icons[action]);
      const name=this.getAttribute('label')||'Tunnel Gallery';
      this.stage.setAttribute('aria-label',name+'. Arrow keys to browse, Enter to focus, Escape to exit.');
      this.hud.querySelector('[slot]').textContent=name;
      this.hud.querySelector('.hint').textContent=open?'Click to return · Esc to exit':'Drag to look · Click a panel to focus · Esc to exit';
      this.stage.toggleAttribute('data-open',open);
      this.caption.textContent=open?this.detail(this.selected).title:'';
    }
    down(e){
      if(e.button!==0||!e.isPrimary||this.control.contains(e.target))return;
      this.stage.focus({preventScroll:true});
      this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:this.yaw,pitch:this.pitch,
        work:e.target.closest('.picture'),moved:false};
      this.stage.setPointerCapture(e.pointerId);
    }
    move(e){
      const a=this.drag;
      if(!a||a.id!==e.pointerId)return;
      const dx=e.clientX-a.x,dy=e.clientY-a.y;
      if(!a.moved&&hypot(dx,dy)<5)return;
      a.moved=true;
      if(this.selected!=null)return;
      this.stage.setAttribute('data-drag','');
      this.targetX=clamp(a.yaw-dx*2/this.w,-1.14,1.14);
      this.targetY=clamp(a.pitch+dy*1.45/this.h,-.76,.76);
      this.changing=true;this.schedule();
    }
    up(e){
      const a=this.drag;
      if(!a||a.id!==e.pointerId)return;
      this.drag=null;this.stage.removeAttribute('data-drag');
      if(!a.moved&&e.type==='pointerup'){
        if(this.selected!=null)this.close();
        else if(a.work)this.select(+a.work.dataset.index);
      }
      this.targetX=0;this.targetY=0;this.changing=true;this.schedule();
    }
    key(e){
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      if(e.key==='Escape')this.close();
      else if(e.target!==this.stage)return;
      else if(e.key===' ')this.paused=!this.paused;
      else if(e.key==='Enter')this.selected==null?this.select(this.nearest()):this.close();
      else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        const next=(this.selected??this.nearest())+(e.key==='ArrowLeft'?-1:1);
        this.returnPosition=null;
        this.pos=next*spacing;
        if(this.selected!=null)this.select(next);
        this.refresh();
      }else if(e.key==='Home'){
        this.returnPosition=null;
        this.pos=0;this.targetX=this.targetY=0;
        if(this.selected!=null)this.finishClose();
        this.refresh();
      }else return;
      e.preventDefault();
    }
    focusItem(index){
      if(!Number.isInteger(index)||index<0||index>=this.count)throw new RangeError('Artwork index out of range');
      const next=this.nearest()+mod(index-this.nearest(),this.count);
      // Jump to distant works without moving the visitor's place in a long collection.
      if(next-this.nearest()>6){
        this.returnPosition??=this.pos;
        this.pos=next*spacing;this.amount=1;
      }
      this.select(next);
    }
    select(index){
      this.selected=index;this.closing=false;this.changing=true;this.updateControls();
      this.emit('art-focus',index);this.refresh();
    }
    close(){
      if(this.selected==null||this.closing)return;
      this.closing=true;this.changing=true;
      if(this.returnPosition!=null){
        this.pos=this.returnPosition;this.returnPosition=null;this.amount=0;
      }
      if(this.shadowRoot.activeElement===this.control)this.stage.focus({preventScroll:true});
      this.refresh();
    }
    finishClose(){
      const index=this.selected;
      if(this.returnPosition!=null){this.pos=this.returnPosition;this.returnPosition=null}
      this.selected=null;this.amount=0;this.closing=false;
      this.updateControls();this.emit('art-close',index);
    }
    makeWork(index){
      const {index:i,title,image}=this.detail(index);
      const button=document.createElement('button');
      button.type='button';button.tabIndex=-1;button.className='picture';button.dataset.index=index;
      button.setAttribute('aria-label','Focus '+title);
      button.addEventListener('click',e=>{
        if(!e.detail)this.selected==null?this.select(index):this.close();
      });
      const frame=document.createElement('cy-tunnel-frame');
      const media=document.createElement(image?'img':'canvas'),echo=document.createElement(image?'img':'canvas');
      if(image){
        for(const el of [media,echo]){
          el.alt='';el.draggable=false;
          if(image.sizes)el.sizes=image.sizes;
          if(image.srcset)el.srcset=image.srcset;
          if(image.getAttribute('src'))el.src=image.src;
        }
      }else{
        echo.width=echo.height=80;
      }
      echo.className='echo';
      frame.append(media);button.append(frame);
      this.works.append(button);this.echoes.append(echo);
      const item={button,frame,media,echo,kind:image?null:studies[i],last:-Infinity};
      this.pool.set(index,item);
      return item;
    }
    showWorks(camera,lens,fade){
      const {pos:s,w,h,bend,selected}=this;
      const start=floor((s-offset)/spacing)-1;
      const active=new Set();
      for(let i=start;i<start+15;i++){
        if(!this.guided||(i>=0&&i<this.count))active.add(i);
      }
      if(selected!=null)active.add(selected);
      for(const [i,item] of this.pool){
        if(active.has(i))continue;
        item.button.remove();item.echo.remove();this.pool.delete(i);
      }
      for(const i of active){
        const f=panel(i,bend,this.guided),chosen=i===selected;
        const d=offset+i*spacing-s;
        const opacity=chosen?1:smooth((31-d)/13)*smooth((d-.1)/2.35)*(1-smooth(fade*2.3));
        const front=dot(cross(f.r,f.u),sub(f.p,camera.p))>.1;
        const place=opacity>.005&&front&&plane(f,camera,lens,w,h);
        let item=this.pool.get(i);
        if(!place){
          if(item)item.button.hidden=item.echo.hidden=true;
          continue;
        }
        item??=this.makeWork(i);
        const {button,frame,media,kind,echo}=item;
        button.hidden=false;
        button.style.transform=place.css;
        button.style.opacity=opacity;
        button.style.zIndex=chosen?'1001':String(1000-Math.round(place.depth*10));
        button.style.pointerEvents=selected==null||chosen?'auto':'none';
        frame.toggleAttribute('lit',chosen);
        const reflection=(f.surface==='left'||f.surface==='right')&&fade<.75&&plane(f,camera,lens,w,h,true);
        echo.hidden=!reflection;
        if(reflection){
          echo.style.transform=reflection.css;
          echo.style.opacity=opacity*.78*(1-fade);
        }
        // Resolve detail only where it can be seen. The floor uses a soft, low-resolution copy.
        const resolution=chosen?512:d<10?288:144;
        if(kind && (media.width!==resolution||this.time-item.last>=(chosen?1/24:d<10?1/18:d<14?1/7:Infinity))){
          if(media.width!==resolution)media.width=media.height=resolution;
          drawStudy(media,kind,this.time+i*.71);
          if(f.surface==='left'||f.surface==='right'){
            const c=echo.getContext('2d');
            c.globalCompositeOperation='copy';
            c.drawImage(media,0,0,80,80);
            c.globalCompositeOperation='destination-in';
            const fade=c.createLinearGradient(0,0,0,80);
            fade.addColorStop(0,'transparent');fade.addColorStop(1,'#000d');
            c.fillStyle=fade;c.fillRect(0,0,80,80);
          }
          item.last=this.time;
        }
      }
      if(this.current!==this.currentIndex){
        this.current=this.currentIndex;this.hud.setAttribute('current',this.current+1);
        this.emit('art-change',this.current);
      }
    }
  }
  define('cy-tunnel-gallery',TunnelGallery);
})();



