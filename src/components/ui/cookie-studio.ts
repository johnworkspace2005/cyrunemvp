import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function cookie(id:number) {
  const root=new T.Group(), head=new T.Group();
  head.name='Head';
  root.add(head);
  const shell=new T.MeshStandardMaterial({color:0xf8f7ef,metalness:.27,roughness:.27});
  const metal=new T.MeshStandardMaterial({color:0x636974,metalness:.83,roughness:.26});
  const ink=new T.MeshStandardMaterial({color:0x121317,metalness:.43,roughness:.35});
  const glass=new T.MeshStandardMaterial({color:0x090d17,metalness:.29,roughness:.15,envMapIntensity:.30});
  const lime=new T.MeshBasicMaterial({color:id===4?0xffdf32:0xcdf22b});
  function part(parent:T.Group,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number) {
    const obj=new T.Mesh(g,m);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  const box=(p:T.Group,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=.06)=>
    part(p,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z);
  const ball=(p:T.Group,m:T.Material,x:number,y:number,z:number,r:number)=>
    part(p,new T.SphereGeometry(r,40,28),m,x,y,z);
  const ring=(p:T.Group,m:T.Material,x:number,y:number,z:number,r:number,t:number)=>
    part(p,new T.TorusGeometry(r,t,10,56),m,x,y,z);
  const arms:T.Group[]=[],eyes:T.Mesh[]=[],wings:T.Mesh[]=[];
  // Each robot gets a physical detail tied to its role.
  const color=new T.MeshStandardMaterial({
    color:[0x2f78cf,0x248d89,0xc97741,0x9177c8,0xffc20c][id],metalness:.48,roughness:.28,
  });
  const light=new T.MeshBasicMaterial({
    color:[0x91daff,0x98fbe7,0xffc38b,0xd9bdff,0xffee84][id],
  });
  const white=new T.MeshBasicMaterial({color:0xf4fff9});
  const badgeY=-.43;

  const ears:T.Group[]=[];
  const aerial=new T.Group();
  const dark=id===3;
  const ori=id===1;
  head.position.y=ori?.417:.37;
  if(ori){
    // One rounded teal helmet, with a short spring-mounted receiver.
    box(head,color,0,0,0,1.42,1.02,.91,.44);
    box(head,shell,0,0,.205,1.31,.918,.64,.312);
    box(head,ink,0,0,.273,1.23,.84,.56,.278);
    box(head,glass,0,0,.345,1.164,.782,.46,.228);
    aerial.name='Receiver';
    head.add(aerial);
    aerial.position.set(-.19,.45,0);
    ball(aerial,metal,0,.032,0,.09).scale.y=.68;
    box(aerial,metal,0,.134,0,.048,.224,.048);
    ball(aerial,color,0,.278,0,.099);
    ball(aerial,light,0,.278,.055,.066);
    const smile=new T.CatmullRomCurve3([
      new T.Vector3(-.10,-.104,.59),new T.Vector3(0,-.149,.59),new T.Vector3(.10,-.104,.59),
    ]);
    part(head,new T.TubeGeometry(smile,16,.018,10,false),light,0,0,0);
  }else{
    box(head,dark?ink:shell,0,0,0,1.36,.9,.85,.26);
    box(head,metal,0,0,.24,1.32,.85,.52,.21);
    box(head,glass,0,0,.32,1.24,.77,.48,.2);
  }
  box(root,metal,0,-.12,0,.38,.35,.4);
  box(root,dark?ink:ori?color:shell,0,-.43,0,dark?1.15:.88,.59,.65,.19);
  if(id===0){
    box(root,glass,0,-.43,.31,.53,.22,.09);
    ball(root,lime,0,-.43,.36,.065);
  }
  ring(root,lime,0,-.127,0,.25,.023).rotation.x=Math.PI/2;
  if(id===2)ring(head,metal,0,.66,0,.28,.024).rotation.x=Math.PI/2;
  for(const s of [-1,1]){
    ball(head,metal,s*.66,0,0,.163).scale.set(.75,1.32,1.25);
    ball(head,color,s*.667,0,.045,.177).scale.set(.82,1.28,1.2);
    box(head,light,s*.718,0,.205,.037,.135,.018,.015);
    box(root,color,s*.245,-.925,.34,.26,.095,.043,.028);
    if(id===0){
      const x=s*.44;
      box(head,ink,x,.65,0,.12,.57,.12).rotation.z=-s*.27;
      box(head,lime,x,.68,.061,.044,.37,.018).rotation.z=-s*.27;
    }
    if(id===4){
      // Hinged ear panels replace the two straight aerials. Each layer
      // has a bevel so its silhouette stays readable in the small orbit.
      const ear=new T.Group();
      ear.name=s<0?'EarLeft':'EarRight';
      ear.position.set(.43*s,.336,.032);
      head.add(ear); ears.push(ear);
      const panel=(m:T.Material,size:number,y:number,z:number,depth:number)=>{
        const outline=new T.Shape();
        outline.moveTo(-.191,0);
        outline.lineTo(-.025,.443);
        outline.quadraticCurveTo(0,.486,.025,.443);
        outline.lineTo(.191,0);
        outline.closePath();
        const geo=new T.ExtrudeGeometry(outline,{depth,bevelThickness:.026,bevelSize:.03,bevelSegments:5});
        part(ear,geo,m,0,y,z).scale.set(size,size,1);
      };
      panel(color,1,0,-.11,.21);
      panel(shell,.81,.012,.096,.023);
      panel(ink,.59,.053,.122,.019);
      panel(light,.26,.113,.143,.014);
      ball(ear,metal,0,0,0,.143);
    }
    if(id===2){
      for(const y of [0,.55]){
        const wing=ball(head,shell,s*.92,y,-.22,.19);
        wing.scale.set(2.15,.74,.76);
        wings.push(wing);
      }
    }
    if(ori){
      eyes.push(box(head,lime,s*.215,.045,.584,.116,.188,.04,.056));
      box(head,light,s*.343,-.081,.58,.09,.023,.012,.01);
    }else if(id===3){
      for(const k of [-1,1]) eyes.push(box(head,lime,s*.23+k*.058,.02,.57,.17,.052,.026).rotateZ(-k*.62));
    }else{
      eyes.push(box(head,lime,s*.23,0,.566,id===4?.26:.092,id===4?.06:.225,.032).rotateZ(id===4?s*.3:0));
      if(id===2)eyes.push(box(head,lime,s*.23,0,.566,.225,.088,.032));
    }
    const arm=new T.Group();
    arm.name=s<0?'ArmLeft':'ArmRight';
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
  if(ori){
    // A checked calendar badge keeps the scheduling cue off the face.
    box(root,shell,0,badgeY,.35,.426,.327,.075,.064);
    for(const s of [-1,1])box(root,metal,s*.114,badgeY+.15,.39,.046,.101,.044,.018);
    box(root,color,-.039,badgeY-.032,.397,.108,.041,.023,.018).rotation.z=-.77;
    box(root,color,.043,badgeY-.006,.397,.184,.041,.023,.018).rotation.z=.79;
    for(const arm of arms)box(arm,color,0,-.302,0,.303,.066,.35,.032);
  }else if(id===0){
    // Nila's headset wraps around the lower corner of the display.
    const boom=new T.CatmullRomCurve3([
      new T.Vector3(-.74,-.06,.12),new T.Vector3(-.73,-.29,.46),
      new T.Vector3(-.57,-.37,.64),new T.Vector3(-.30,-.31,.66),
    ]);
    part(head,new T.TubeGeometry(boom,18,.033,8,false),color,0,0,0);
    box(head,light,-.27,-.304,.66,.14,.068,.078,.029);
    box(head,light,0,-.18,.566,.12,.028,.019,.012);
  }else if(id===2){
    // Milo carries a three-line follow-up badge and colored wing panels.
    wings.forEach((wing,i)=>{wing.material=i%2===0?color:shell});
    ring(head,color,0,.674,0,.292,.029).rotation.x=Math.PI/2;
    box(root,color,0,badgeY,.425,.40,.254,.070,.057);
    for(const y of [-.056,0,.056])box(root,light,-.023,badgeY+y,.47,y===.056?.21:.145,.018,.013,.008);
    box(head,light,0,-.20,.57,.18,.024,.015,.010);
  }else if(id===3){
    // Luma gets a warm signal on the visor and a care badge.
    for(const s of [-1,1])box(head,light,s*.36,-.118,.57,.12,.04,.022,.019);
    const smile=new T.CatmullRomCurve3([
      new T.Vector3(-.094,-.178,.57),new T.Vector3(0,-.215,.578),new T.Vector3(.094,-.178,.57),
    ]);
    part(head,new T.TubeGeometry(smile,12,.016,8,false),light,0,0,0);
    box(root,color,0,badgeY,.39,.36,.253,.078,.066);
    box(root,white,0,badgeY,.435,.178,.038,.018,.017);
    box(root,white,0,badgeY,.435,.038,.166,.018,.017);
  }else{
    // Tavi's chest and forearms use status-panel details.
    box(root,color,0,badgeY,.431,.48,.238,.072,.062);
    for(let i=0;i<3;i++){
      const height=.045+i*.039;
      box(root,i===2?lime:light,(i-1)*.092,badgeY-.07+height/2,.474,.050,height,.014,.011);
    }
    for(const arm of arms){
      box(arm,color,0,-.19,.181,.238,.213,.061,.054);
      box(arm,light,0,-.22,.221,.145,.032,.015,.012);
    }
    box(head,light,0,-.155,.572,.23,.023,.02,.010);
  }
  return {root,pose(t:number,yaw:number){
    const beat=t*2.4+id;
    root.rotation.set(.1+.05*Math.sin(beat),yaw+.18*Math.sin(beat*.5),.06*Math.cos(beat));
    head.rotation.z=.09*Math.sin(beat*1.5);
    head.rotation.y=.14*Math.cos(beat);
    aerial.rotation.z=.23+.09*Math.sin(beat*1.5-.25);
    ears.forEach((ear,i)=>{
      const side=i?1:-1;
      const tilt=Math.sin(beat*1.5-.34);
      ear.rotation.z=-side*(.37+.074*Math.sin(beat+i*.5))-.088*tilt;
      ear.rotation.x=.092*Math.sin(beat*2-.15+i*.25);
    });
    eyes.forEach(e=>e.scale.y=1-.93*Math.pow(Math.max(0,Math.sin(beat+1.8)),90));
    wings.forEach((w,i)=>w.rotation.z=(i<2?-1:1)*(.64*(i%2)+.17*Math.sin(t*12)));
    arms.forEach((a,i)=>{
      const wave=id===0&&i===1 ? 1.85+.33*Math.sin(t*6) : .35+.2*Math.cos(beat+i);
      a.rotation.z=(i?1:-1)*(id===4?1.1+.4*Math.sin(beat):ori&&i===0?.82+.35*Math.sin(beat):wave);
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
  scene.environmentIntensity=.83;
  const key=new T.DirectionalLight(0xffffff,2.2);
  key.position.set(-3,6,4);scene.add(key);
  const rim=new T.DirectionalLight(0xdceaff,.75);
  rim.position.set(3,3,-4);scene.add(rim);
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
