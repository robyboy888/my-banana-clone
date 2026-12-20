const webTalk=()=>0;let crewNine;
function heroNine(i,parent,ship=false){
 crewNine??=paperCast(typeof S!=="undefined"?S:parent);const pose=crewNine.smallActor(i),r=crewNine.crew[i],sigil=new T.Group()
 parent.add(r.root)
 r.chest.add(sigil);sigil.position.set(0,-.106,-.426)
 const enamel=new T.MeshStandardMaterial({color:i?0x138a92:0xb43825,roughness:.32,metalness:.19})
 const brass=new T.MeshStandardMaterial({color:0xffbf63,roughness:.3,metalness:.57})
 const flame=new T.MeshBasicMaterial({color:i?0x80ffef:0xffbc58})
 function piece(geo,m,x,y,z,w,h,d){let b=new T.Mesh(geo,m);b.position.set(x,y,z);b.scale.set(w,h,d);sigil.add(b);return b}
 let disc=new T.SphereGeometry(1,14,10)
 piece(disc,enamel,0,0,-.051,.214,.22,.065)
 piece(new T.TorusGeometry(.201,.019,8,32),brass,0,0,-.11,1,1,1)
 for(let j=0;j<5;j++){let a=j*1.25664;piece(disc,flame,.091*sin(a),.091*cos(a),-.121,.037,.045,.018)}
 piece(disc,brass,0,0,-.133,.042,.042,.023)
 for(let k=-1;k<2;k++)piece(disc,k?brass:enamel,k*.027,-.287,-.07,.018,.089,.016)
 const fill=new T.PointLight(i?0x95ecff:0xffba77,.76,3.6);r.root.add(fill);fill.position.set(i?.7:-.7,1.2,.9)
 const shade=new T.Mesh(new T.CircleGeometry(.5,32),new T.MeshBasicMaterial({color:0x201328,transparent:true,opacity:.24,depthWrite:false}));shade.rotation.x=-PI/2;shade.visible=false;parent.add(shade)
 r.root.scale.setScalar(ship?.79:1)
 return (p,t)=>{
 let voice=webTalk(i),talk=voice>0
 pose({x:p.x||0,z:p.z||0,ground:true,height:p.height||0,turn:p.turn||0,walk:+!!p.walking,phase:p.phase||0,action:!!p.action},t)
 let s=i?1:-1
 r.head.rotation.x+=.06*voice+.04*sin(t*2+i);r.head.rotation.z+=s*.049*sin(t*2.3)
 r.head.rotation.y+=s*(ship?.24:.09)*sin(t*.91+i)
 r.mouth.scale.y=.038+.065*voice;r.jaw.rotation.x=.045+.26*voice
 for(let a of r.limbs){a.brow.position.y+=voice*.033;a.tip.rotation.x+=.083*sin(t*4+i);if(ship){a.ear.rotation.x-=.46+.092*sin(t*5+i);a.arm.rotation.x-=.83+.1*sin(t*4+a.s);a.knee.rotation.x+=.66}}
 shade.position.set(p.x,.047+(p.height||0),p.z);sigil.rotation.z=.12*sin(t*4+i);fill.intensity=.73+.21*sin(4*t+i)
 r.deform()
 }
}
function rabbit(i){crewNine??=paperCast(scene);return heroNine(i,scene)}



