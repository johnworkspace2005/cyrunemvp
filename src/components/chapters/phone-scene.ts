import { DirectionalLight, HemisphereLight, Mesh, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// The Blender camera frames 92 × 166 mm. Keep that frame at every viewport size.
export async function mountPhone(host:HTMLElement, screen:HTMLElement, signal:AbortSignal){
  const canvas=host.querySelector('canvas')!;
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!context || signal.aborted)return;
  const {scene:phone}=await new GLTFLoader().loadAsync('/assets/cookie-phone.glb');
  if(signal.aborted)return;
  const scene=new Scene();
  const camera=new OrthographicCamera(-.046,.046,.083,-.083,.01,1);
  camera.position.z=.4;
  const key=new DirectionalLight(0xfff7ef,3.5);
  const edge=new DirectionalLight(0xcedcff,4);
  key.position.set(-2,3,2);
  edge.position.set(3,1,-1);
  scene.add(phone,key,edge,new HemisphereLight(0xf4f7ff,0x938dcc,1.8));
  const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setSize(368,664,false);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let x=0,y=0,tx=0,ty=0,frame=0;
  function draw(){
    frame=0;
    if(context!.isContextLost())return;
    x+=(tx-x)*.22;
    y+=(ty-y)*.22;
    phone.rotation.set(-.07+y*.16,-.26+x*.34,0,'YXZ');
    renderer.render(scene,camera);
    // Project the live HTML onto the glass using the same orthographic transform.
    // The panel is 67 × 146 mm, 4.74 mm forward of the case origin. DOM Y runs down.
    const e=phone.matrixWorld.elements;
    const dx=e[8]*4.74/67*100,dy=-e[9]*4.74/146*100;
    screen.style.transform='translate('+dx+'%,'+dy+'%) matrix('+[e[0],-e[1],-e[4],e[5],0,0].join(',')+')';
    if(Math.abs(tx-x)+Math.abs(ty-y)>.002)frame=requestAnimationFrame(draw);
  }
  function aim(a:number,b:number){
    tx=a;ty=b;
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function reset(){
    if(reduce.matches)x=y=0;
    aim(0,0);
  }
  function dispose(){
    cancelAnimationFrame(frame);
    delete host.dataset.rendered;
    screen.style.removeProperty('transform');
    phone.traverse(node=>{
      if(!(node instanceof Mesh))return;
      node.geometry.dispose();
      for(const mat of [node.material].flat())mat.dispose();
    });
    renderer.dispose();
  }
  signal.addEventListener('abort',dispose,{once:true});
  host.addEventListener('pointermove',event=>{
    if(reduce.matches || event.pointerType==='touch')return;
    const bounds=host.getBoundingClientRect();
    aim((event.clientX-bounds.left)/bounds.width*2-1,(event.clientY-bounds.top)/bounds.height*2-1);
  },{signal});
  host.addEventListener('pointerleave',reset,{signal});
  host.addEventListener('pointercancel',reset,{signal});
  reduce.addEventListener('change',reset,{signal});
  canvas.addEventListener('webglcontextlost',()=>{
    cancelAnimationFrame(frame);
    frame=0;
    delete host.dataset.rendered;
    screen.style.removeProperty('transform');
  },{signal});
  canvas.addEventListener('webglcontextrestored',()=>{
    draw();
    host.dataset.rendered='true';
  },{signal});
  draw();
  host.dataset.rendered='true';
}
