window.paperCast=function(scene){const crew=[],R=null;
function cpuSkin(root,rig,skin){const T=THREE;
 const inverse=new T.Matrix4(),mats=rig.bones.map(()=>new T.Matrix4())
 const parts=skin.map(o=>{
  o.visible=false
  const g=o.geometry.clone(),visual=new T.Mesh(g,o.material)
  visual.frustumCulled=false;root.add(visual)
  const a=o.geometry.attributes
  return [g.attributes.position,g.attributes.normal,a.position.array,a.normal.array,a.skinIndex.array,a.skinWeight.array]
 })
 return ()=>{
  root.updateMatrixWorld(true);inverse.copy(root.matrixWorld).invert()
  for(let i=0;i<mats.length;i++)mats[i].multiplyMatrices(inverse,rig.bones[i].matrixWorld).multiply(rig.boneInverses[i])
  for(let [p,n,src,nor,ix,weight] of parts){
   let dst=p.array,norm=n.array
   for(let k=0,j=0;k<src.length;k+=3,j+=4){
    let a=mats[ix[j]].elements,b=mats[ix[j+1]].elements,f=weight[j],v=1-f
    for(let r=0;r<3;r++){
     let x=a[r]*f+b[r]*v,y=a[4+r]*f+b[4+r]*v,z=a[8+r]*f+b[8+r]*v
     dst[k+r]=x*src[k]+y*src[k+1]+z*src[k+2]+a[12+r]*f+b[12+r]*v
     norm[k+r]=x*nor[k]+y*nor[k+1]+z*nor[k+2]
    }
   }
   p.needsUpdate=n.needsUpdate=true
  }
 }
}

function atelier(T,sin,cos,abs,min,max,PI,tex,make,group,rnd,O,B,D,ball,ivory,gold,jade,wood,ring,vase,tube,crew,surface,roofs){
// Continuous lofts with elliptical sections and a procedural nap.
function loft(parent,m,sections,x=0,y=0,z=0){
 let v=[],uv=[],ix=[],n=32,curve=new T.CatmullRomCurve3(sections.map(a=>new T.Vector3(...a))),l=32
 for(let j=0;j<=l;j++){let a=curve.getPoint(j/l)
 for(let i=0;i<=n;i++){let t=i*2*PI/n;v.push(a.x*sin(t),a.y,a.z*cos(t));uv.push(i/n,j/l);let k=j*(n+1)+i;if(i<n&&j<l)ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}}
 let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return make(geo,m,x,y,z,1,1,1,parent)}
const nap=tex(512,512,c=>{c.fillStyle='#eee6dd';c.fillRect(0,0,512,512);for(let j=0;j<60000;j++){c.fillStyle=j%2?'#ffffff85':'#9564564a';c.fillRect(rnd()*512,rnd()*512,1,3+rnd()*6)}})
const weave=tex(512,512,c=>{
 c.fillStyle='#f6eee4';c.fillRect(0,0,512,512)
 for(let y=0;y<512;y+=4)for(let x=0;x<512;x+=8){
 c.fillStyle='#99565749';c.fillRect(x+y%8,y,4,2)
 c.fillStyle='#ffffff';c.fillRect(x+y%8,y+2,4,1)}
})
function plush(c){
 let hair=c===0xffefd7,map=hair?nap:weave
 return new T.MeshStandardMaterial({color:hair?0xfff6e6:c,map,bumpMap:map,bumpScale:hair?.018:.032,roughness:hair?.94:.76})
}
function downy(head,mesh){
 const a=mesh.geometry.attributes.position,v=[]
 for(let j=0;j<9300;j++){
 let u=8+j*17.374%21,k=Math.floor(u)*33,ang=j*2.39996,frac=u%1
 let sample=(axis,offset=0)=>mix(a[axis](k+offset),a[axis](k+33+offset),frac)
 let y=sample('getY')-1.31,x=sample('getX',8)*sin(ang),z=sample('getZ')*cos(ang)
 if(z>.12&&y<.27)continue
 let f=1.016+.011*sin(j*47)
 v.push(x*.99,y,z*.99,x*f,y*f-.009,z*f)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 head.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0xfff4d9,transparent:true,opacity:.19,depthWrite:false})))
}
const fur=plush(0xffefd7)
const sat=x=>min(1,max(0,x)),mix=(x,y,k)=>x+(y-x)*k
function puppet(id){
 const root=group(),bones=[],rest=[],skin=[],cloth=plush(id?0x009796:0xd6321d),limbs=[],faceParts=[]
 function joint(name,parent,x,y,z){
 let a=new T.Bone;a.name=name;parent.add(a);let v=new T.Vector3(x,y,z);a.position.copy(v);if(parent!==root)a.position.sub(rest[parent.idx]);a.idx=bones.length;bones.push(a);rest.push(v);return a}
 const pelvis=joint('hips',root,0,.41,0),spine=joint('spine',pelvis,0,.58,0),chest=joint('chest',spine,0,.8,0),neck=joint('neck',chest,0,.98,0),head=joint('head',neck,0,1.31,0),jaw=joint('jaw',head,0,1.15,.39),tail=joint('tail',pelvis,0,.46,-.35)
 function bind(o,chain){
 let g=o.geometry.clone();o.updateMatrix();g.applyMatrix4(o.matrix);root.remove(o)
 let ids=[],w=[],p=g.attributes.position
 for(let j=0;j<p.count;j++){
 let y=p.getY(j),k=0
 while(k<chain.length-2&&y>rest[chain[k+1].idx].y)k++
 let l=chain[k].idx,r=chain[k+1].idx,t=sat((y-rest[l].y)/(rest[r].y-rest[l].y));t=t*t*(3-2*t)
 ids.push(l,r,0,0);w.push(1-t,t,0,0)}
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4))
 let m=new T.SkinnedMesh(g,o.material);m.frustumCulled=false;root.add(m);skin.push(m);return m}
 bind(loft(root,cloth,[[.03,.29,.03],[.41,.34,.34],[.45,.48,.39],[.39,.72,.34],[.34,.89,.28],[.04,.97,.04]]),[pelvis,spine,chest,neck])
 let skull=bind(loft(root,fur,[[.01,-.42,.01],[.33,-.368,.315],[.574,-.19,.478],[.591,.06,.513],[.496,.335,.436],[.27,.482,.25],[.01,.532,.01]],0,1.31),[neck,head])
 downy(head,skull)
 O(fur,0,0,-.07,.165,.165,.17,tail)
 for(let j=0;j<3;j++)O(j===1?gold:cloth,0,.056+j*.043,0,.423,.059,.37,chest)
 for(let j=0;j<3;j++)O(gold,.066*j-.08,.18-.102*j,.365,.031,.034,.025,spine)
 O(gold,0,.088,.38,.077,.077,.042,chest)
 let belt=ring(gold,0,-.016,0,.424,pelvis);belt.rotation.x=PI/2;belt.scale.y*=.83
 let mouth=O(0x571428,0,-.066,.069,.105,.048,.024,jaw)
 let geo=mouth.geometry=ball.clone(),base=geo.attributes.position
 geo.morphAttributes.position=['smile','gasp','frown'].map((n,k)=>{let a=base.clone();a.name=n;for(let j=0;j<a.count;j++){let x=a.getX(j),y=a.getY(j);a.setXY(j,x*[1.19,.69,.88][k],y*[.55,1.64,.39][k]+x*x*[1.12,0,-.86][k])}return a});mouth.updateMorphTargets()
 O(0xa54a48,0,-.144,.51,.045,.031,.027,head)
 for(let i=0;i<2;i++){
 let s=i?1:-1,side=i?'R':'L',bone=(n,...v)=>joint(side+'.'+n,...v)
 let ear=bone('ear',head,s*.205,1.63,0),tip=bone('earEnd',ear,s*.205,2.11,0)
 bind(loft(root,fur,[[.056,0,.046],[.145,.27,.123],[.145,.64,.114],[.082,.815,.06],[.003,.87,.003]],s*.205,1.63),[head,ear,tip])
 bind(O(0xff9685,s*.205,2.065,.089,.086,.31,.044,root),[ear,tip])
 if(i===id){for(let j=0;j<5;j++)O(cloth,.083*sin(1.257*j),.19+.081*cos(1.257*j),.118,.066,.069,.044,ear);O(gold,0,.19,.161,.043,.053,.043,ear)}
 let arm=bone('shoulder',chest,s*.355,.81,0),elbow=bone('elbow',arm,s*.416,.61,0),hand=bone('wrist',elbow,s*.415,.406,.025)
 bind(loft(root,cloth,[[.08,.39,.08],[.133,.48,.136],[.123,.655,.123],[.123,.782,.13],[.036,.88,.046]],s*.395,0),[hand,elbow,arm])
 let cuff=ring(gold,0,.064,0,.125,hand);cuff.rotation.x=PI/2
 O(fur,0,-.044,.014,.112,.126,.129,hand); 
 let hip=bone('hip',pelvis,s*.19,.416,0),knee=bone('knee',hip,s*.19,.26,.018),foot=bone('ankle',knee,s*.19,.134,0)
 bind(O(fur,s*.19,.28,0,.142,.218,.14,root),[foot,knee,hip])
 O(fur,0,.018,.082,.169,.14,.233,foot);O(0x643220,0,-.07,.082,.173,.063,.234,foot)
 let eye=bone('eye',head,s*.222,1.251,.476)
 O(0x321926,0,0,0,.097,.123,.058,eye);O(0xfff9de,-.026,.041,.053,.032,.034,.014,eye,true);O(0xffe6ca,.034,-.033,.054,.012,.013,.007,eye,true)
 let brow=O(0xc98f74,s*.221,.114,.446,.051,.01,.012,head)
 O(0xff9c93,s*.356,-.155,.385,.093,.043,.026,head);O(fur,s*.046,-.175,.462,.058,.036,.023,head)
 let digits=[]
 for(let k=0;k<5;k++){
 let thumb=k===0,base=bone('digit'+k,hand,s*(thumb?.356:.449),.407-(thumb?.016:.039+k*.027),thumb?.114:.094)
 let tip=bone('tip'+k,base,s*(thumb?.346:.439),rest[base.idx].y,rest[base.idx].z+.073)
 O(fur,0,0,.034,.028,.022,.053,base);O(fur,0,0,.029,.024,.022,.048,tip);digits.push({base,tip,thumb})
 }
 limbs.push({digits,s,ear,tip,arm,elbow,hand,hip,knee,foot,eye,brow})
 }
 root.updateMatrixWorld(true);let rig=new T.Skeleton(bones);skin.forEach(o=>o.bind(rig));root.traverse(o=>{if(o.isMesh)o.castShadow=true})
 let mood=[0,0,0,0,0],previous=0
 function animate(p,t,dt){
 let tune=1-Math.exp(-dt*12),goal=p.emotion||[0,0,0,0,0]
 mood=mood.map((v,i)=>mix(v,goal[i],tune))
 let [smile,fear,effort,ouch,sleep]=mood,run=p.run||0,hop=sat(p.h),stride=sin(p.phase)*run
 root.position.set(p.x,.025+p.h,p.z);root.rotation.y+=Math.atan2(sin(p.yaw-root.rotation.y),cos(p.yaw-root.rotation.y))*tune
 pelvis.position.y=.41+.059*abs(stride)-.118*p.land-.07*ouch+.012*sin(t*4)
 spine.rotation.x=.2*run+.23*p.land-.12*fear;chest.rotation.y=.18*stride;neck.rotation.x=-.17*run-.13
 head.rotation.x=-.13+.08*sin(t*3)-.11*fear+.33*sleep;head.rotation.y=mix(head.rotation.y,p.look*.35,tune*.62);head.rotation.z=(id?-1:1)*(.063*smile+.027*sin(t*2+id))-.14*ouch;tail.rotation.x=.42*sin(t*9)
 jaw.rotation.x=.21*fear+.09*smile;mouth.morphTargetInfluences[0]=smile;mouth.morphTargetInfluences[1]=fear;mouth.morphTargetInfluences[2]=max(ouch,effort)
 for(let {s,ear,tip,arm,elbow,hand,hip,knee,foot,eye,brow} of limbs){
 let a=s*stride;hip.rotation.x=-.87*a-.72*hop;knee.rotation.x=.96*max(0,-a)+.73*hop+.35*p.land;foot.rotation.x=-.36*knee.rotation.x
 arm.rotation.x=.91*a-.93*p.use-.56*fear;arm.rotation.z=s*(.16+hop*1.1+.42*smile+.72*p.use);elbow.rotation.x=-.35*run-.84*p.use-.33*effort;hand.rotation.z=s*.27*p.use
 ear.rotation.z=-s*(.19+.057*sin(t*4+id+s*.39)+.09*fear+.72*sleep+.47*ouch);ear.rotation.x=-.54*run+.2*fear+.18*p.land;tip.rotation.z=mix(tip.rotation.z,-s*(.064*sin(t*4+id-.82)+.13*smile),tune*.6);tip.rotation.x=-.2+.18*sin(9*t+s)*run-.41*sleep
 let blink=max(0,1-abs(((t+.33*id+.8)%3.22)-1.61)*15)
 eye.scale.y=max(.065,(1-blink)*(1+.22*fear-.14*smile-.32*effort-.96*max(sleep,ouch)));eye.rotation.y=.36*p.look
 brow.rotation.z=s*(.39*effort-.46*fear-.32*ouch);brow.position.y=.127+.055*fear-.035*effort;brow.position.z=.48-.017*fear
 }
 }
 const result={root,rig,skin,mouth,animate,limbs,head,jaw,chest,neck,pelvis}
 result.deform=cpuSkin(root,rig,skin);outfit(result,id);crew.push(result);return result
}

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function ik(a,b,c,target,pole){
 a.updateWorldMatrix(true,true)
 let p=a.getWorldPosition(V()),d=target.clone().sub(p),l=b.position.length(),m=c.position.length(),r=min(l+m-.0001,max(abs(l-m)+.001,d.length()))
 d.normalize();let u=(l*l+r*r-m*m)/(2*r),w=pole.clone().addScaledVector(d,-pole.dot(d)).normalize()
 let elbow=p.clone().addScaledVector(d,u).addScaledVector(w,Math.sqrt(max(0,l*l-u*u)))
 function orient(bone,child,end){
 let dest=bone.parent.worldToLocal(end.clone()).sub(bone.position).normalize()
 bone.quaternion.setFromUnitVectors(child.position.clone().normalize(),dest);bone.updateWorldMatrix(false,true)}
 orient(a,b,elbow);orient(b,c,target)
}
// Verlet scarf, fixed neck line, edge, shear and bend constraints.
function pennant(chest,color){
 let pts=[],prev=[],links=[],idx=[],uv=[],n=12
 for(let i=0;i<=n;i++)for(let j=0;j<4;j++){
 let k=pts.length,p=V((j-1.5)*.084,.08-i*.046,-.35-i*.078);pts.push(p);prev.push(p.clone());uv.push(j/3,i/n)
 let link=(l,v)=>links.push([l,k,p.distanceTo(pts[l]),v])
 if(j)link(k-1,1);if(i)link(k-4,1)
 if(i&&j){link(k-5,.64);idx.push(k-5,k-4,k,k-5,k,k-1)}
 if(i&&j<3)link(k-3,.64);if(i>1)link(k-8,.35)
 }
 let g=new T.BufferGeometry(),arr=new T.Float32BufferAttribute(new Float32Array(pts.length*3),3)
 g.setAttribute('position',arr);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 let mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,map:nap}));chest.add(mesh);mesh.position.set(-.187,0,.03);mesh.frustumCulled=false
 let acc=0
 return(dt,t,wind)=>{
 acc+=dt;while(acc>=1/90){acc-=1/90
 for(let k=4;k<pts.length;k++){let p=pts[k],v=p.clone().sub(prev[k]).multiplyScalar(.963);prev[k].copy(p)
 p.add(v).addScaledVector(V(-3+4*sin(10*t+k*.09),-9+wind*(1.1+.5*cos(10*t+k*.1)),-3-wind*2),1/8100)}
 for(let it=0;it<5;it++)for(let [a,b,l,v] of links){let delta=pts[b].clone().sub(pts[a]);delta.multiplyScalar((1-l/max(.0001,delta.length()))*v*(a<4?1:.5));if(a>=4)pts[a].add(delta);pts[b].sub(delta);pts[b].z=min(-.36,pts[b].z)}
 }
 pts.forEach((p,k)=>arr.setXYZ(k,p.x,p.y,p.z));arr.needsUpdate=true;g.computeVertexNormals()
 }}
function tufts(head){
 let buf=new T.BufferGeometry(),count=1200,a=new T.Float32BufferAttribute(new Float32Array(count*12),3),roots=[]
 for(let j=0;j<count;j++){let t=rnd()*6.283,y=rnd()*.57-.25,r=.543-.99*y*y
 let v=V(sin(t)*r,y,.875*cos(t)*r);if(v.z>.28)v.z*=-1
 roots.push([v,v.clone().normalize().multiplyScalar(.018+rnd()*.027),j%16])}
 buf.setAttribute('position',a);let m=new T.LineSegments(buf,new T.LineBasicMaterial({color:ivory,opacity:.30,transparent:true,depthWrite:false}));head.add(m);m.frustumCulled=false
 let locks=Array.from({length:16},()=>({x:0,v:0}))
 return(dt,t,w)=>{
 for(let i=0;i<locks.length;i++){let l=locks[i]
 for(let left=dt;left>0;left-=.01){let h=min(left,.01);l.v+=h*(w*1.02+2*sin(t*12+i)-145*l.x-13*l.v);l.x+=l.v*h}}
 roots.forEach(([p,d,k],j)=>{let f=locks[k].x,n=4*j;a.setXYZ(n,p.x,p.y,p.z);for(let b of [1,2,3]){let s=b===3?1:.55;a.setXYZ(n+b,p.x+s*d.x,p.y+s*d.y-.024*s*s,p.z+s*d.z-f*s*s)}});a.needsUpdate=true}
}
function parasol(id){
 let g=group(),cap=group(g);cap.position.y=2.91
 let mat=new T.MeshStandardMaterial({color:id?0x08b5b9:0xf44a26,side:T.DoubleSide,roughness:.43,emissive:id?0x013436:0x68150a})
 let top=vase(cap,mat,[[1.62,-.32],[1.24,-.12],[.67,.11],[0,.24]])
 for(let j=0;j<20;j++){let t=j*PI/10,x=sin(t),z=cos(t)
 tube(cap,gold,.012,[0,.184,0],[.72*x,.055,.72*z],[1.64*x,-.34,1.64*z])
 O(ivory,1.41*x,-.213,1.41*z,.047,.048,.047,cap);if(j%5===0)D(gold,1.58*x,-.46,1.58*z,.018,.31,.018,cap)}
 let hoopEdge=ring(gold,0,-.315,0,1.62,cap);hoopEdge.rotation.x=PI/2;hoopEdge.scale.z=.42
 for(let j=0;j<10;j++){let a=j*.62832
 for(let k=0;k<5;k++){let b=k*1.257,rr=1.16+.10*cos(b),t=a+.085*sin(b);O(id?0xffedbc:0xffcc8b,sin(t)*rr,.30-.339*rr,cos(t)*rr,.062,.026,.064,cap)}}
 ;D(gold,0,.245,0,.073,.21,.073,cap);D(wood,0,1.86,0,.033,2.57,.033,g);D(gold,0,.853,0,.052,.54,.052,g)
 return {g,cap}
}
// SAPI viseme IDs: aperture, width, protrusion, teeth, tongue.
const shapes=[[.05,.8,0,0,0],[.91,1,0,.18,.2],[1.42,1.13,0,.3,.24],[1.15,.86,.5,0,.2],[.7,1.16,0,.48,.08],[.52,.89,.4,.28,0],[.38,1.28,0,.63,.05],[.54,.56,1,0,0],[.65,.77,.8,0,.12],[1.13,.91,.42,0,.21],[.91,.78,.48,.1,.2],[.78,1.13,0,.43,.27],[.67,.9,0,.16,0],[.48,.79,.4,.21,.28],[.62,.95,0,.28,.64],[.29,1.17,0,.81,.1],[.42,.89,.48,.64,.13],[.4,.85,.3,.51,.34],[.24,1.08,0,.86,0],[.39,1,0,.5,.47],[.68,1,0,.23,.15],[.026,.95,.11,0,0]]
function costume(i){
 let r=puppet(i),scarf=pennant(r.chest,i?0x4ae2dc:0xff4424),hair=tufts(r.head),umbrella=parasol(i),q=shapes[0].slice()
 let teeth=O(ivory,0,0,0,.064,.014,.012,r.jaw),tongue=O(0xff756d,0,0,0,.045,.014,.011,r.jaw)
 let speaking=0,attention=0
 function pose(p,t,dt,voice,wind){
 speaking=mix(speaking,voice?1:0,1-Math.exp(-dt*11))
 attention=mix(attention,p.listen?1:0,1-Math.exp(-dt*5))
 let run=abs(p.v)>1&&p.floor>=0?1:0,open=p.open,air=p.floor<0
 r.animate({x:p.x,z:p.z,h:air?1:0,phase:p.phase,run,yaw:p.turn,look:p.look,land:p.land,use:p.hold?1:0,emotion:p.mood},t,dt)
 r.head.rotation.x+=speaking*(.048*sin(t*10.7)+.025*sin(t*16.3))+attention*.055*sin(t*4.1)
 r.head.rotation.z+=(i?1:-1)*attention*.081
 for(let l of r.limbs)l.ear.rotation.x+=.075*speaking*sin(t*8+l.s)-.12*attention
 r.root.position.y=p.y+.034;r.root.updateMatrixWorld(true)
 let k=voice?.id??0,n=voice?.next??0,b=voice?.blend??0
 q=q.map((v,j)=>mix(v,mix(shapes[k][j],shapes[n][j],b),1-Math.exp(-dt*48)))
 if(voice||q[0]>.09){
 let [h,w,u,e,l]=q;r.mouth.scale.set(.107*w,.057*h,.026);r.mouth.position.z=.085+u*.034;r.mouth.position.y=-.062-.012*h;r.jaw.rotation.x=.118*h
 r.mouth.morphTargetInfluences.fill(0)
 teeth.position.set(0,r.mouth.position.y+.025*h,r.mouth.position.z+.025);teeth.scale.set(.067*w,.019*e,.009)
 tongue.position.set(0,r.mouth.position.y-.024*h,r.mouth.position.z+.025);tongue.scale.set(.052*w,.034*l,.01)
 teeth.visible=e>.06;tongue.visible=l>.04
 }else{r.mouth.scale.set(.105,.048,.024);r.mouth.position.set(0,-.066,.069);teeth.visible=tongue.visible=false}
 let g=umbrella.g;g.visible=open>.02;g.position.copy(r.root.position);g.quaternion.copy(r.root.quaternion);g.translateX(.56);g.translateZ(.31);umbrella.cap.scale.set(open,1,open)
 let grip=g.localToWorld(V(0,.866,0))
 for(let a of r.limbs){
 let {s,arm,elbow,hand,hip,knee,foot,digits}=a
 if(s===1&&g.visible){
 let aim=grip.clone().add(V(-.013,.049,-.108).applyQuaternion(r.root.quaternion))
 ik(arm,elbow,hand,aim,V(1,-1,-.4).applyQuaternion(r.root.quaternion))
 hand.quaternion.copy(elbow.getWorldQuaternion(new T.Quaternion()).invert()).multiply(r.root.quaternion)}
 for(let {base,tip,thumb} of digits){let curl=s===1?open:.17;base.rotation.y=s*(thumb?1:-1)*(.05+curl*.61);tip.rotation.y=s*(thumb?1:-1)*(.16+curl*.98)}
 if(!air){
 let stride=sin(p.phase)*s*run,target=r.root.localToWorld(V(s*.19,0,.152*stride))
 target.y=surface(p.floor,target.x)+.147+.095*max(0,stride)
 ik(hip,knee,foot,target,V(0,0,1).applyQuaternion(r.root.quaternion))
 foot.quaternion.copy(knee.getWorldQuaternion(new T.Quaternion()).invert()).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),Math.atan(roofs()[p.floor].s))).multiply(r.root.quaternion)
 }}
 scarf(dt,t,wind);hair(dt,t,wind)
 }
 return {r,umbrella,pose}
}



function outfit(r,i){
 const {head,chest,limbs}=r
 const gem=new T.MeshPhysicalMaterial({color:i?0x46daba:0xf45e39,clearcoat:.88,roughness:.21,metalness:.12})
 const silk=new T.MeshStandardMaterial({color:i?0x065565:0x98142c,roughness:.58,map:weave,bumpMap:weave,bumpScale:.024})
 const iris=new T.MeshPhysicalMaterial({color:i?0x24555b:0x733728,roughness:.17,clearcoat:1})
 for(let {s,eye,ear,elbow} of limbs){
 O(iris,0,-.009,.034,.083,.098,.031,eye)
 O(0x211222,0,.007,.051,.065,.084,.022,eye)
 O(0xfff6da,-.028,.041,.076,.029,.032,.009,eye,true)
 O(0xffde9e,.026,-.044,.071,.012,.009,.006,eye,true)
 for(let k=0;k<3;k++){
 let u=k-1
 O(0xcb705b,s*(.315+k*.027),-.146+.012*(k%2),.425-.018*k,.009,.008,.006,head)
 let h=O(ivory,s*(.378+.034*k),-.177-.021*k,.369-.023*k,.061,.017,.014,head)
 h.rotation.z=s*(.31-u*.26);h.rotation.y=s*.64
 }
 for(let j=0;j<2;j++)O(j?gold:silk,0,-.12+j*.046,0,.143,.024,.153,elbow)
 if((s>0)===!!i){
 let clip=ring(gold,0,.186,.174,.064,ear)
 O(gem,0,.186,.18,.048,.048,.025,ear)
 }
 }
 const charm=group(chest);charm.position.set(.234,-.045,.321)
 ring(gold,0,0,.014,.064,charm)
 O(gem,0,0,.02,.053,.053,.025,charm)
 for(let k=-2;k<=2;k++)O(k%2?gold:silk,k*.012,-.112+.006*Math.abs(k),.016,.008,.058,.008,charm)
 r.charm=charm
 for(let k=-9;k<=9;k++){
 let a=k*.123
 O(k%3?gold:ivory,.408*sin(a),.066+.011*cos(k*2),.372*cos(a),.012,.016,.011,chest)
 }

 let jacket=i?0x137979:0xa72a27,trim=i?0x92ecda:0xffbe79
 let pack=O(jacket,0,-.15,-.368,.26,.214,.122,chest)
 ring(gold,0,-.151,-.473,.141,chest)
 for(let j=0;j<5;j++){
 let a=j*1.257
 O(ivory,.055*sin(a),-.15+.055*cos(a),-.49,.036,.039,.02,chest)
 O(trim,-.179+.049*sin(a),.03+.049*cos(a),.35,.037,.042,.022,chest)
 }
 O(gold,-.179,.03,.378,.031,.031,.02,chest)
 for(let s of [-1,1]){
 for(let j=0;j<3;j++)O(0xd58a75,s*(.308+j*.031),-.145+.024*(j%2),.43-j*.022,.012,.012,.013,head)
 let ear=limbs[+(s>0)].ear
 for(let k=0;k<4;k++)O(trim,s*.094,.13+k*.045,.084,.009,.015,.013,ear)
 }
 for(let j=0;j<32;j++){
 let a=j*PI/16
 O(trim,.42*sin(a),.049+.012*sin(8*a),.366*cos(a),.02,.012,.016,chest)
 }
}
function smallActor(i){
 let r=puppet(i),scarf=pennant(r.chest,i?0x5bceca:0xff7b46),hair=tufts(r.head),last=0
 return (p,t)=>{
 let dt=Math.max(.001,Math.min(.07,t-last));last=t
 let run=p.walk??+!!p.walking,h=p.height??p.h??0,use=p.action?1:Math.sin((p.grip||0)*PI)
 r.animate({x:p.x,z:p.z,h:0,phase:p.phase||0,run,yaw:p.turn??p.face??0,look:(i?-1:1)*.25,land:p.land||0,use,emotion:[.33,0,use*.42,0,0]},t,dt)
 let talk=webTalk(i),hear=webTalk(1-i)
  r.jaw.rotation.x=.052+talk*.34
  r.mouth.scale.set(.103+.016*talk,.038+.066*talk,.026)
  r.head.rotation.x+=.046*talk+.037*hear*sin(t*4)
  r.head.rotation.y+=(i?-1:1)*.15*hear
  r.charm.rotation.z=.15*sin(t*3)+run*.18*sin(t*9)
  for(let a of r.limbs){a.brow.position.y+=talk*.023;a.tip.rotation.x+=talk*.035}
  let watching=(typeof webVoice==="undefined"?-1:webVoice%2)===1-i?1:0
  r.head.rotation.z+=(i?1:-1)*(.044*watching+.026*sin(t*1.8+i))
  r.head.rotation.x+=.025*sin(2.3*t+i)+watching*.043*sin(t*5)
  r.chest.rotation.z=.018*sin(t*2.4+i)
  for(let a of r.limbs){a.ear.rotation.z+=a.s*(.074*watching+.028*sin(t*2.7+a.s+i));a.tip.rotation.x+=.071*sin(t*3.2+i+a.s)}
  r.root.position.y=h+.034
 if(!p.ground&&p.ground!==0&&h>.12)for(let limb of r.limbs){limb.hip.rotation.x-=.34;limb.knee.rotation.x+=.6}
 scarf(dt,t,run*3);hair(dt,t,run*2)
 }
}

return {sat,mix,puppet,V,ik,loft,plush,costume,smallActor}}
const T=THREE,{sin,cos,abs,min,max,PI}=Math,$=s=>document.querySelector(s),C=new T.PerspectiveCamera(32,16/9,.1,100)
const ivory=0xffefd4,gold=0xe7a849,colors=[0xd42326,0x008a96],wood=0x722e1b,dark=0x361721,jade=0x116569,box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,20,14),cyl=new T.CylinderGeometry(1,1,1,48),hoop=new T.TorusGeometry(1,.075,8,48),mats={}
function tex(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t}
let seed=42,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const glowTex=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.3,'#ffffff80');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
const grain=tex(1024,128,c=>{c.fillStyle='#904126';c.fillRect(0,0,1024,128);for(let i=0;i<1400;i++){c.strokeStyle=i%2?'#ffb05626':'#240a1a37';let y=rnd()*128,x=rnd()*1300-300;c.beginPath();for(let k=0;k<300;k+=6)c.lineTo(x+k,y+sin((x+k)/69+y*.05)*2+rnd());c.stroke()}})
function group(g=scene){let a=new T.Group;g.add(a);return a}
function make(geo,c,x,y,z,w,h,d,g=scene,lit=false){let k=c+'_'+lit,m=c.isMaterial?c:mats[k]??=lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c===wood?0xffffff:c,map:c===wood?grain:null,metalness:c===gold?.46:.04,roughness:c===jade?.18:.48});let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o}
const B=(...a)=>make(box,...a),O=(...a)=>make(ball,...a),D=(...a)=>make(cyl,...a),ring=(c,x,y,z,r,g)=>make(hoop,c,x,y,z,r,r,r,g),flat=(c,y,r,g)=>ring(c,0,y,0,r,g).rotation.x=PI/2
const {sat,mix,puppet,V,ik,loft,plush,costume,smallActor}=atelier(T,sin,cos,abs,min,max,PI,tex,make,group,rnd,O,B,D,ball,ivory,gold,jade,wood,ring,vase,tube,crew,()=>0,()=>[{s:0}])

function glow(g,color,x,y,z,w){let s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.66}));g.add(s);s.position.set(x,y,z);s.scale.setScalar(w);return s}
function tube(g,c,r,...pts){return make(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),36,r,12),c,0,0,0,1,1,1,g)}
function vase(g,c,pts){return make(new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),64),c,0,0,0,1,1,1,g)}
return {crew,smallActor,ik}}

