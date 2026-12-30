// Shared coordinates for navigation, collision and scenery
const coast=[],bay=group(surface),grotto=group(surface,-38,0,-36),deep=group(below,34,-32,-55)
function crag(x,z,r,h,temple=false){
 coast.push([x,z,r+1.6])
 for(let j=0;j<9;j++){
  let a=j*2*PI/9,u=x+.49*r*sin(a),v=z+.49*r*cos(a),y=h*(.36+.22*sin(j*33)+.32*rand())
  obj(bay,stone,j%2?0x364958:0x426268,u,-.4,v,r*.57,y,r*.57)
  obj(bay,stone,0x297361,u,y*.71,v,r*.54,y*.25,r*.52)
  for(let k=0;k<3;k++)obj(bay,cone,k%2?0x165350:0x357750,u+.52*k,y+.45+k*.51,v,1.11-.2*k,2,1.11-.2*k)
 }
 obj(bay,stone,0x365862,x,-.7,z,r*.84,h,r*.81)
 if(temple)pagoda(bay,x,h*.81,z,.96,4)
}
for(let args of [[15,-15,5.4,8,true],[-18,-7,5,9,true],[-52,-34,8,16],[-24,-34,8,14],[49,-16,8,10,true],[8,-63,8,16,true],[-35,27,7,8,true],[34,32,6,11],[-61,8,5,7],[65,-58,7,11],[-18,-72,6,14],[4,42,5,6]])crag(...args)
batch(bay)
for(let j=-5;j<=5;j++){
 for(let s of [-1,1]){
  let z=j*2
  coast.push([-38+s*9,z-36,5.25])
  obj(grotto,stone,j%2?0x244554:0x385364,s*9,1,z,3.85,10+rand()*4,3)
  obj(grotto,stone,0x274455,s*5,10,z,5,3,3)
  for(let k=0;k<3;k++){
   let h=rand()*2.4
   obj(grotto,cone,k%2?0x6efffc:0x1dbbc9,s*(4.8+rand()),h*.5,z+rand(),.48,h+1,.48,true).rotation.z=s*.36
  }
  if(j%2===0)glow(grotto,0x29fafa,s*4.7,1.4,z,5)
 }
 obj(grotto,stone,0x2b4659,0,11,j*2,5,2.5,3)
 obj(grotto,cone,0x42888c,sin(j*2)*4,8.6,j*2,.65,2.7,.65).rotation.x=PI
}
batch(grotto)
const gem=obj(surface,new T.OctahedronGeometry(1),0x6cffff,-38,2,-36,.82,1.67,.82,true)
glow(gem,0x42ffff,0,0,0,5)
const flotilla=group(surface)
for(let j=-1;j<=1;j++){
 let g=group(flotilla,j*5,0,abs(j)*5)
 obj(g,stone,wood,0,.12,0,1.96,.93,4.14)
 box(g,gold,0,.7,0,3.19,.16,5.44)
 box(g,teal,0,1.36,1,2.9,1.2,2.35)
 for(let i=-3;i<=3;i++)box(g,0xffc75f,i*.4,1.4,2.22,.23,.64,.08,true)
 box(g,0x274456,0,2.1,1,3.6,.21,3.04)
 beam(g,wood,.095,V(0,0,-1),V(0,7,-1))
 for(let i=0;i<7;i++)box(g,j?ivory:0xe74823,0,2.19+i*.68,-1,4.36-i*.32,.64,.14).rotation.y=.36
 for(let s of [-1,1])lamp(g,s*1.46,2.38,2,.36)
}
batch(flotilla)
const mount=whale.clone(),moored=craft.clone()
S.add(mount);surface.add(moored);moored.visible=false
for(let side of [-1,1]){
 for(let i=0;i<38;i++){
  let z=i*.19-3.64,a=.75+.22*sin(i*1.23),r=Math.sqrt(1-z*z/28.62)
  orb(mount,0x76ece6,side*2.35*r*cos(a),1.72*r*sin(a),z,.054,.049,.086,true)
 }
 for(let j=0;j<3;j++){
  let z=-1.65+j*.39
  beam(mount,0x103a51,.057,V(side*2.28,.06,z),V(side*2.22,-.53,z+.2))
 }
}
const prize=orb(deep,0xffde86,0,4,0,.94,.94,.94,true)
glow(prize,0xffbd57,0,0,0,7)
obj(deep,cyl,0x1d6272,0,-2,0,155,3,155)
for(let j=0;j<120;j++){
 let a=j*2.4,d=6+rand()*34,x=sin(a)*d,z=cos(a)*d;if(z< 4&&abs(x)<16)continue
 obj(deep,stone,0x185266,x,0,z,2,rand()*4,2)
 for(let k=-2;k<=2;k++){
  let b=V(x+k*.66,3+sin(j)*1.3+rand()*2,z)
  beam(deep,j%2?0xb83b6c:0x138c93,.12,V(x,0,z),b)
  orb(deep,j%2?0xff906e:0x52fff5,b.x,b.y,b.z,.15,.23,.15,true)
 }
}
for(let j=0;j<9;j++){
 let a=j*.71
 obj(deep,cyl,0x316078,sin(a)*19,2,cos(a)*19,.68,9,.68)
 obj(deep,cyl,gold,sin(a)*19,6.5,cos(a)*19,.94,.28,.94)
}
batch(deep)
const stars=group()
for(let j=0;j<240;j++)orb(stars,ivory,145*sin(j),10+rand()*120,145*cos(j),.14,.14,.14,true)
batch(stars);stars.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.fog=false}})
const moon=orb(stars,ivory,-42,17,-120,6,6,6,true)
glow(stars,ivory,-42,17,-120,28)
cast.crew.forEach((r,i)=>{
 const collar=group(r.chest,0,.06,.28)
 for(let s of [-1,1]){
  box(collar,i?0x106d78:0xa52820,s*.19,0,0,.35,.17,.09).rotation.z=s*.45
  beam(collar,gold,.016,V(0,-.15,.07),V(.33*s,.05,.075))
 }
 obj(collar,hoop,gold,0,-.16,.12,.12)
 orb(collar,i?0x35ffff:0xffad39,0,-.16,.13,.085,.085,.05,true)
})
const helm=group(craft,-.84,1.06,.52)
obj(helm,hoop,wood,0,0,0,.49)
for(let j=0;j<4;j++)box(helm,gold,0,0,0,1.15,.039,.038).rotation.z=j*PI/4
const patches=group(sail)
for(let j=0;j<3;j++)box(patches,wood,sin(j*4),1.4+j*.68,.21,.61,.16,.06).rotation.z=.46

