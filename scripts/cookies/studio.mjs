import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {makeCookie,idleClip,names} from './robots.mjs';

export function studio(){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-.1545,.1545,.1545,-.1545,.1,5);
  camera.position.set(0,.146,1.5);camera.lookAt(0,.146,0);
  const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(room,.04).texture;
  room.dispose();pmrem.dispose();
  scene.environmentIntensity=.83;
  const light=(c,intensity,x,y,z)=>{const l=new T.DirectionalLight(c,intensity);l.position.set(x,y,z);scene.add(l)};
  light(0xffffff,2.2,-3,6,4);light(0xdceaff,.75,3,3,-4);
  const rigs=names.map((_,i)=>makeCookie(i));
  function render(i,t,size){
    if(renderer.domElement.width!==size)renderer.setSize(size,size);
    const rig=rigs[i];
    rig.pose(t??0,t==null);
    scene.add(rig.root);
    renderer.render(scene,camera);
    scene.remove(rig.root);
    return renderer.domElement;
  }
  return {
    still:i=>render(i,null,1536).toDataURL(),
    async model(i){
      const rig=rigs[i],clip=idleClip(rig);
      const buf=await new GLTFExporter().parseAsync(rig.root,{binary:true,animations:[clip]});
      return new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob([buf]))});
    },
    // Lossless individual frames avoid a huge texture and a second lossy encode.
    frame:(i,j)=>render(i,j/64,1024).toDataURL()
  };
}
