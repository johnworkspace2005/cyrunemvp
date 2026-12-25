import * as T from 'three';
import {cookie} from '../../src/components/ui/cookie-studio.ts';

export const names=['Nila','Ori','Milo','Luma','Tavi'];

// Export the same articulated parts and poses used for the website renders.
export function makeCookie(index){
  const model=cookie(index);
  const root=new T.Group();
  root.name=names[index];
  root.position.y=.146;
  root.scale.setScalar(.103);
  root.add(model.root);
  let part=0;
  model.root.traverse(node=>{node.name=names[index]+'_'+(node.name||'part')+'_'+part++});
  function pose(fraction,still=false){
    if(still){model.pose(.28,0);return}
    const phase=Math.PI*(1-Math.cos(2*Math.PI*fraction));
    model.pose(phase/2.4,-.42*Math.sin(.45*Math.sin(phase+index)));
  }
  pose(0,true);
  return {root,pose};
}
export function idleClip(rig){
  const tracks=[],times=Array.from({length:65},(_,i)=>i*.06);
  const channels=[];
  rig.root.traverse(node=>{
    if(node.name)for(const key of ['quaternion','position','scale'])channels.push({node,key,values:[]});
  });
  times.forEach((_,i)=>{
    rig.pose(i/64);
    channels.forEach(c=>c.values.push(...c.node[c.key].toArray()));
  });
  for(const {node,key,values} of channels){
    const n=values.length/times.length;
    if(!values.some((v,i)=>Math.abs(v-values[i%n])>1e-6))continue;
    const Track=key==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
    tracks.push(new Track(node.name+'.'+key,times,values));
  }
  rig.pose(0,true);
  return new T.AnimationClip('Idle',times.at(-1),tracks);
}
