const parasol7=group(ship),keepsake=group(craft),gulls7=group(surface)
const afterglow={value:0}
sky.material.uniforms.afterglow=waterMat.uniforms.afterglow=afterglow
const sails7=[]
for(let j=0;j<20;j++){
 let a=j*PI/10,b=a+PI/10
 const pt=(u,r)=>V(r*sin(u),.71-.31*r-.082*r*r,r*cos(u))
 const g=new T.BufferGeometry(),ar=[]
 for(let i=0;i<4;i++){
  let r=i*.43
  for(let v of [pt(a,r),pt(b,r),pt(a,r+.43),pt(a,r+.43),pt(b,r),pt(b,r+.43)])ar.push(...v.toArray())
 }
 g.setAttribute('position',new T.Float32BufferAttribute(ar,3));g.computeVertexNormals()
 parasol7.add(new T.Mesh(g,new T.MeshStandardMaterial({color:j%2?0xce381c:0xe45228,side:T.DoubleSide,emissive:0x581604,roughness:.54})))
 beam(parasol7,gold,.018,pt(a,0),pt(a,1.72))
 beam(parasol7,gold,.026,pt(a,1.72),pt(b,1.72))
 const p=pt(a,1.68)
 if(j%2===0)orb(parasol7,ivory,p.x,p.y-.057,p.z,.026,.083,.026)
}
beam(parasol7,wood,.035,V(0,-1.46,0),V(0,.83,0));orb(parasol7,gold,0,.79,0,.077)
batch(parasol7);parasol7.visible=false
for(const s of [-1,1]){
 beam(keepsake,wood,.031,V(1.61*s,.6,-1.06),V(1.61*s,2.27,-1.06))
 beam(keepsake,gold,.03,V(1.6*s,2.26,-1.06),V(1.94*s,2.26,-1.06))
 let c=s<0?0xff7422:0x2de6d2
 lamp(keepsake,s*1.89,1.92,-1.06,.25,c);glow(keepsake,c,1.89*s,1.92,-1.06,1.91)
 const g=group(cast.crew[s<0?0:1].chest,0,-.03,-.34)
 for(let k of [-1,1]){
  const curl=obj(g,hoop,gold,.065*k,0,0,.083,.053,.076)
  curl.rotation.z=k*.72
  beam(g,c,.016,V(0,0,0),V(k*.055,-.19,0))
  orb(g,gold,k*.055,-.19,0,.027)
 }
 orb(g,c,0,0,0,.047)
}
keepsake.visible=false
for(let j=0;j<9;j++){
 const g=group(gulls7)
 orb(g,0xfff0cf,0,0,0,.093,.084,.31)
 for(let s of [-1,1]){
  const wing7=group(g);sails7.push(wing7)
  orb(wing7,ivory,.34*s,.06,0,.43,.048,.17)
  orb(wing7,0x26334b,.77*s,.012,.07,.24,.033,.082).rotation.y=-s*.34
 }
}
function scenery7(){
 const p=pair,d=p?.kind==='dusk'
 parasol7.visible=p?.kind==='rain'
 keepsake.visible=bond.ending
 flotilla.visible=!d&&(!p||D(flotilla.position.x,flotilla.position.z)>17)
 if(p&&land)ship.visible=!(p.x< -3&&!port)
 else ship.visible=true
 afterglow.value=d?1:0
 helm.visible=!pair
 if(d){
  const q=clamp(p.age/(p.story?25:11),0,1)
  ship.rotation.set(pitch*.22,p.az,roll*.2)
  rig.visible=jib.visible=false
  lightPath.set(sin(p.az+.12),.157-.13*q,cos(p.az+.12)).normalize()
  sky.material.uniforms.storm.value=waterMat.uniforms.storm.value=0
  sky.material.uniforms.night.value=waterMat.uniforms.night.value=.16+.46*q
  S.fog.color.setHex(0xe5906c);S.fog.density=.014
  sun.color.setHex(0xffb25e);sun.intensity=2.83;sun.position.copy(lightPath).multiplyScalar(45)
  skyLight.color.setHex(0xffdcbd)
 }
 gulls7.visible=!sub&&!cave&&rainfall<.48&&!movie
 const a=d?p.az:PI-heading
 gulls7.position.set(pos.x+24*sin(a),5.3,pos.z+24*cos(a));gulls7.rotation.y=a
 gulls7.children.forEach((g,j)=>{
  g.position.set(23*sin(t*.096+j*.112),sin(t*.55+j)*.57+abs(j-4)*.41,abs(j-4)*1.72)
  g.rotation.y=PI*.5*cos(t*.096+j*.112)
  for(let i of [0,1])sails7[2*j+i].rotation.z=(i?1:-1)*(.13+.37*sin(t*4.45+j))
 })
}
function arm7(r,l,goal,k){
 let from=l.hand.getWorldPosition(V())
 cast.ik(l.arm,l.elbow,l.hand,from.lerp(r.root.parent.localToWorld(goal),k),V(l.s*.3,-1,.14))
 for(let digit of l.digits)digit.tip.rotation.x=.72*k
}
function act7(){
 scenery7()
 const p=pair
 if(!p||over||arrival||depart)return
 const kind=p.kind,a=p.age,hug=kind==='hug',carry=kind==='carry',care=kind==='care',rain=kind==='rain',dusk=kind==='dusk'
 const k=smooth6(a,0,.79)*(1-(hug?smooth6(a,3.76,4.6):care?smooth6(a,4.4,5.2):0))
 let angle=p.angle,dx=cos(angle),dz=-sin(angle),base=land?.114:.344
 const place=(x,y,z)=>V(p.x+x*dx-z*dz,base+y,p.z+x*dz+z*dx)
 const shift=carry?.03:hug?.28:care?.455:rain?.46:dusk?.469:.53
 const runner=carry?(p.lead?-1:1):0
 if(rain){
  parasol7.position.set(p.lead?.04:-.04,2.58,.86)
  parasol7.rotation.z=(p.lead?1:-1)*(.048+.016*sin(t*3.1))
  parasol7.scale.setScalar(max(.01,k))
 }
 cast.crew.forEach((r,i)=>{
  let s=i?1:-1,active=i===p.lead,rider=carry&&!active
  const at=place(s*shift,rider?.51:0,carry?(rider?-.23:.19):hug?s*.13:0)
  const start=p.start[i]
  if(land&&guiding())pose[i]({x:at.x,z:at.z,height:base-.034,turn:angle,walk:rider?0:p.moving,phase:t*8+i*.25},t)
  r.root.position.set(lerp(start.x,at.x,k),at.y-(rider?.51*(1-k):0),lerp(start.z,at.z,k))
  const inward=hug?1.52:care?(active?1.06:.38):rain?.14:dusk?.12:.04
  r.root.rotation.set(carry?(rider?.21:.38)*k:0,angle-s*inward*k,0)
  r.neck.rotation.z=hug?-.77*k:carry?s*.43*k:0
  r.head.rotation.z=s*k*(hug?.21:carry?-.15:.132)
  r.head.rotation.x+=k*(rider?.15:care&&!active?.22-.15*smooth6(a,1.8,3):dusk?-.18:0)
  r.head.rotation.y+=k*(hug?.62:dusk?-s*.53*sin(.63*a):care?-s*.34:-s*.09)
  r.chest.rotation.z+=s*.048*sin(a*3)*k
  for(let l of r.limbs){
   if(!l.armRest)l.armRest=l.arm.position.clone()
   l.arm.position.copy(l.armRest);l.arm.position.z+=.11*k*(hug||rider?1:0)
   l.eye.scale.y*=1-(hug?.91*k:care&&!active?.66*k*(1-smooth6(a,2,3.5)):rider?.44*k:0)
   l.tip.rotation.x+=k*(.11*sin(t*3+i)+(rain?.26:0))
   if(rider){l.hip.rotation.x=-1.28*k;l.hip.rotation.z=l.s*.79*k;l.knee.rotation.x=1.08*k}
   if(dusk){l.hip.rotation.x=-.56;l.knee.rotation.x=.4}
  }
  r.root.updateWorldMatrix(true,true)
  for(let l of r.limbs){
   const inner=l.s===-s
   if(hug)arm7(r,l,place(-s*.176,.7+.064*s,s*l.s*.33),k)
   else if(carry)arm7(r,l,rider?place(.306*l.s,1.18,.16):place(.29*l.s,.48,-.005),k)
   else if(care&&active&&inner)arm7(r,l,place(-s*.215,.77+.072*cos(7*a),.18),k)
   else if(rain&&active&&inner)arm7(r,l,place(.04*s,1.12,-.14),k)
   else if(!care&&inner)arm7(r,l,place(.039*s,.54+.036*sin(t*3),.195),k)
  }
  r.deform()
 })
}
function camera7(dest,look){
 const p=pair
 if(!p||over||arrival||depart)return
 const parent=land?(port?port.g:town):ship
 if(p.kind==='dusk'){
  const finish=smooth6(p.age,20,24)
  dest.copy(parent.localToWorld(V(.6*sin(p.age*.28),1.84+.22*sin(p.age*.37)+finish*.69,-3.67-2.32*finish)))
  look.copy(parent.localToWorld(V(0,1.79,3.6)));return
 }
 if(p.kind==='rain'&&abs(speed)>1.3&&!portrait)return
 const moving=land&&guiding()&&p.moving
 let x=p.kind==='carry'?2.72:1.12
 dest.copy(parent.localToWorld(V(p.x+(moving?1:x),moving?5.15:land?2.71:rain?2.4:2.04,p.z+(moving?6:rain?5.55:4.41))))
 look.copy(parent.localToWorld(V(p.x,land?1.04:1.35,p.z)))
}
