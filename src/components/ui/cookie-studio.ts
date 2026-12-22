import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function cookie(id:number) {
  const root=new T.Group(), head=new T.Group();
  root.add(head);
  const shell=new T.MeshStandardMaterial({color:0xf8f7ef,metalness:.32,roughness:.25});
  const metal=new T.MeshStandardMaterial({color:0x54565a,metalness:.87,roughness:.23});
  const ink=new T.MeshStandardMaterial({color:0x121317,metalness:.43,roughness:.35});
  const glass=new T.MeshStandardMaterial({color:0x040508,metalness:.32,roughness:.16,envMapIntensity:.23});
  const lime=new T.MeshBasicMaterial({color:0xcdf22b});
  function part(parent:T.Group,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number) {
    const obj=new T.Mesh(g,m);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  const box=(p:T.Group,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=.06)=>
    part(p,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z);
  const ball=(p:T.Group,m:T.Material,x:number,y:number,z:number,r:number)=>
    part(p,new T.SphereGeometry(r,24,16),m,x,y,z);
  const ring=(p:T.Group,m:T.Material,x:number,y:number,z:number,r:number,t:number)=>
    part(p,new T.TorusGeometry(r,t,10,56),m,x,y,z);
  const arms:T.Group[]=[],eyes:T.Mesh[]=[],wings:T.Mesh[]=[];
  const halo=new T.Group();
  root.add(halo);
  if(id===1){
    ball(head,shell,0,0,0,.68);
    ball(head,glass,0,0,.22,.59);
    ring(head,metal,0,0,.41,.56,.046);
    ring(head,lime,0,0,.76,.26,.038);
    ball(head,lime,0,0,.8,.115);
    ring(halo,metal,0,0,0,.88,.038);
    ring(halo,shell,0,0,0,.94,.018);
    for(const s of [-1,1])ball(halo,lime,s*.88,0,0,.067);
    box(root,metal,0,-.77,0,.53,.27,.53,.13);
    ring(root,lime,0,-.94,0,.17,.033).rotation.x=Math.PI/2;
  }else{
    head.position.y=.37;
    const dark=id===3;
    box(head,dark?ink:shell,0,0,0,1.36,.9,.85,.26);
    box(head,metal,0,0,.24,1.32,.85,.52,.21);
    box(head,glass,0,0,.32,1.24,.77,.48,.2);
    box(root,metal,0,-.12,0,.38,.35,.4);
    box(root,dark?ink:shell,0,-.43,0,dark?1.15:.88,.59,.65,.19);
    box(root,glass,0,-.43,.31,.53,.22,.09);
    ball(root,lime,0,-.43,.36,.065);
    ring(root,lime,0,-.127,0,.25,.023).rotation.x=Math.PI/2;
    if(id===2)ring(head,metal,0,.66,0,.28,.024).rotation.x=Math.PI/2;
    for(const s of [-1,1]){
      ball(head,metal,s*.66,0,0,.163).scale.set(.75,1.32,1.25);
      if(id===0||id===4){
        const x=s*.44;
        box(head,ink,x,.65,0,.12,.57,.12).rotation.z=-s*.27;
        box(head,lime,x,.68,.061,.044,.37,.018).rotation.z=-s*.27;
      }
      if(id===2){
        for(const y of [0,.55]){
          const wing=ball(head,shell,s*.92,y,-.22,.19);
          wing.scale.set(2.15,.74,.76);
          wings.push(wing);
        }
      }
      if(id===3){
        for(const k of [-1,1]) eyes.push(box(head,lime,s*.23+k*.058,.02,.57,.17,.052,.026).rotateZ(-k*.62));
      }else{
        eyes.push(box(head,lime,s*.23,0,.566,id===4?.26:.092,id===4?.06:.225,.032).rotateZ(id===4?s*.3:0));
        if(id===2)eyes.push(box(head,lime,s*.23,0,.566,.225,.088,.032));
      }
      const arm=new T.Group();
      arms.push(arm);root.add(arm);
      arm.position.set(s*(dark?.68:.54),-.27,0);
      ball(arm,metal,0,0,0,.145);
      box(arm,dark?metal:shell,0,-.19,0,.31,.35,.37,.11);
      ball(arm,ink,0,-.17,.17,.076);
      for(const f of [-1,0,1]) box(arm,ink,f*.092,-.42,.03,.08,.2,.155);
      box(root,metal,s*.245,-.75,0,.27,.2,.29);
      box(root,dark?ink:shell,s*.245,-.91,.055,.43,.28,.59,.09);
      box(root,ink,s*.245,-1.03,.055,.44,.1,.6);
      box(root,lime,s*.245,-.95,.35,.21,.032,.014);
    }
  }
  return {root,pose(t:number,yaw:number){
    const beat=t*2.4+id;
    root.rotation.set(.1+.05*Math.sin(beat),yaw+.18*Math.sin(beat*.5),.06*Math.cos(beat));
    head.rotation.z=.09*Math.sin(beat*1.5);
    head.rotation.y=.14*Math.cos(beat);
    halo.rotation.set(.45*Math.sin(t*2.4),.32,t*1.2);
    eyes.forEach(e=>e.scale.y=1-.93*Math.pow(Math.max(0,Math.sin(beat+1.8)),90));
    wings.forEach((w,i)=>w.rotation.z=(i<2?-1:1)*(.64*(i%2)+.17*Math.sin(t*12)));
    arms.forEach((a,i)=>{
      const wave=id===0&&i===1 ? 1.85+.33*Math.sin(t*6) : .35+.2*Math.cos(beat+i);
      a.rotation.z=(i?1:-1)*(id===4?1.1+.4*Math.sin(beat):wave);
    });
  }};
}

// One WebGL context renders all five models. Individual canvases let the tower occlude the back row.
export function cookieStudio(canvases:HTMLCanvasElement[]){
  const side=256;
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setSize(side*5,side,false);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-7,7,1.4,-1.4,.1,20);
  camera.position.z=6;
  const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
  const env=pmrem.fromScene(room,.04);
  room.dispose();pmrem.dispose();
  scene.environment=env.texture;
  scene.environmentIntensity=.75;
  const key=new T.DirectionalLight(0xffffff,2.2);
  key.position.set(-3,6,4);scene.add(key);
  const models=canvases.map((canvas,i)=>{
    const model=cookie(i);
    model.root.position.x=(i-2)*2.8;
    scene.add(model.root);
    return {...model,ctx:canvas.getContext('2d')!};
  });
  return {
    draw(time:number,angles:number[]){
      models.forEach((m,i)=>m.pose(time,-.42*Math.sin(angles[i])));
      renderer.render(scene,camera);
      models.forEach(({ctx},i)=>{
        ctx.clearRect(0,0,side,side);
        ctx.drawImage(renderer.domElement,i*side,0,side,side,0,0,side,side);
      });
    },
    dispose(){
      scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}});
      env.dispose();renderer.dispose();
    }
  };
}


