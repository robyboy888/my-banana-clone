// Same ocean, in metres. The centreline of the basalt passage points north.
const abyss10=group(S),basalt10=group(abyss10),city10=group(abyss10,-6,-25,-65)
const pedestals10=[group(abyss10),group(abyss10)]
const shell10=[V(-10,-15,-34),V(-2,-15,-43)],plinth10=[V(-8.7,-24.75,-66),V(-3.3,-24.75,-66)]
const rock10=0x17465a,jade10=0x198c90,iron10=0x153042,silk10=0xbf4529
const ribs10=[],marks10=[],towns10=[],homes10=[],hazards10=[],shafts10=[]
const seed10=seed
const keel10=group(craft)
for(let j=-4;j<=4;j++){
 const w=1.81-.044*j*j
 for(let i=-3;i<=3;i++){
  let x=i*w/3
  box(keel10,(j+i)%2?0x693d2e:0x583121,x,-.41+.016*i*i-.11*cos(j*.28),j*.56,w*.34,.14,.55).rotation.z=.07*i
 }
}
for(let j=-2;j<=2;j++)box(keel10,0x86523a,0,-.573,j*.98,3.25-.21*j*j,.095,.096)
box(keel10,0x4c3027,0,-.606,0,.21,.17,4.9)
batch(keel10)
function mark10(p,c){
 let g=group(abyss10,p.x,p.y,p.z)
 disc8(g,0,0,0,1.32,c,true);disc8(g,0,.02,0,1.12,gold,true)
 for(let j=0;j<9;j++)orb(g,c,1.22*sin(j*.698),.09,1.22*cos(j*.698),.074,.074,.074,true)
 let icon=group(g)
 obj(icon,new T.OctahedronGeometry(.32),c,0,.87,0,1,1.7,1,true)
 glow(icon,c,0,.87,0,2.7)
 marks10.push({g,icon});return g
}
box(basalt10,0x124257,0,-33.5,-14,186,1,200)
for(let j=0;j<185;j++){
 let x=rand()*164-82,z=rand()*146-87
 if(abs(x+6)<20&&z< -18)continue
 let h=1+rand()*4
 obj(basalt10,stone,j%2?0x1e6170:rock10,x,-33,z,h*.74,h,h*.71)
 if(j%5===0)coral9(basalt10,x,-33+h*.78,z,j%3?0xfb7042:foam9)
}
for(let k=0;k<10;k++){
 const z=-27-2.24*k,g=group(abyss10,-6,-15,z)
 ribs10.push(g)
 for(let i=0;i<22;i++){
  let a=i*PI/11,r=10+.27*sin(3*a+k)
  let o=obj(g,stone,[0x1b5262,0x184453,0x16394d,0x1c6673][(i+k)%4],r*sin(a),r*cos(a),0,2.18+rand()*.42,2.12,1.94)
  o.rotation.z=-a
  if(i%2===0)orb(g,i%4?0x45d8d8:0x63c5ec,7.83*sin(a),7.83*cos(a),.38,.074,.11,.11,true)
  if(k%3===0&&i%2===1)obj(g,cone,0x136580,7.74*sin(a),7.74*cos(a),0,.26,1.15,.26).rotation.z=PI-a
 }
 for(let s of [-1,1]){
  let x=6.56*s
  coral9(g,x,-4.81,.2,s>0?0xf26964:0x5fe6e1)
  if(k%2===0)glow(g,0x21ffd3,x,-3.2,0,3)
 }
 if(k%3===0){
  let o=obj(g,hoop,brass9,0,0,0,7.95,7.95,7.95)
  o.scale.z=4
  for(let s of [-1,1])lamp(g,s*6.84,2.63,.52,.36,foam9)
 }
 batch(g)
}
const springs10=[V(-6,-15,-29),V(-6,-15,-46),V(-2.9,-22,-60)]
for(let p of springs10){
 const g=group(basalt10,p.x,p.y,p.z)
 for(let i=0;i<3;i++)disc8(g,0,-.92+i*.17,0,.85+i*.16,foam9,true)
 glow(g,0x7effdf,0,0,0,3.6)
}
for(let i=0;i<2;i++){
 let p=shell10[i],c=i?foam9:0xff8243
 mark10(p,c);mark10(plinth10[i],c)
 obj(pedestals10[i],cyl,rock10,p.x,-19,p.z,1.44,7.7,1.44)
 for(let j=0;j<8;j++)disc8(pedestals10[i],p.x,-15.4-j*.86,p.z,1.49,j%3?jade10:gold)
 for(let j=-3;j<=3;j++)orb(pedestals10[i],ivory,p.x+j*.245,-15.05+.55*cos(j*.44),p.z-.86,.152,.68,.173).rotation.z=-j*.22
}
for(let j=0;j<21;j++){
 let z=-19-j*1.68,y=-14.98-clamp((-z-48)*.61,0,8.7)
 for(let s of [-1,1])beam(basalt10,0x61e6cf,.045,V(-6+s*.38,y-.96,z+.38),V(-6,y-.96,z-.13))
}
batch(basalt10)
const portal10=group(city10),build10=group(city10),festival10=group(city10)
function eaves10(g,x,y,z,r){
 for(let k=0;k<4;k++){
  const corner=group(g,x,y,z);corner.rotation.y=PI/2*k
  for(let j=0;j<9;j++){
   const u=(j-4)/4
   let a=V(u*r,.45*u*u,r),b=V(u*r*.37,1.16,r*.37)
   beam(corner,j%2?0x154456:0x1c6471,r*.127,a,b)
   orb(corner,brass9,a.x,a.y,a.z,r*.062)
  }
  line9(corner,[V(-r,.48,r),V(0,-.09,r),V(r,.48,r)],gold,.073)
 }
 obj(g,cone,0x194356,x,y+1.27,z,r*.62,.91,r*.62);orb(g,gold,x,y+1.84,z,.17)
}
function house10(x,z,n,r){
 const g=group(build10,x,0,z)
 hazards10.push([x-6,z-65,r*.9,n*3+1.4])
 for(let j=0;j<n;j++){
  let y=j*3,w=r-j*.18
  box(g,iron10,0,y+.13,0,1.94*w,.33,1.94*w)
  box(g,0x76382b,0,y+1.39,0,1.58*w,2.45,1.58*w)
  for(let k=0;k<4;k++){
   let wall=group(g);wall.rotation.y=k*PI/2
   for(let s of [-1,1]){
    obj(wall,cyl,silk10,s*w*.83,y+1.52,w*.83,.117,2.82,.117)
    lamp(wall,s*w*.88,y+2,w*.97,.21)
   }
   for(let b=-2;b<=2;b++){
    let u=w*.29*b
    box(wall,0xffbf68,u,y+1.46,w*.81,w*.242,1.31,.065,true)
    box(wall,wood,u,y+1.46,w*.831,.042,1.32,.054)
   }
   for(let v of [1.28,1.91])box(wall,wood,0,y+v,w*.832,w*1.48,.061,.061)
  }
  eaves10(g,0,y+2.72,0,w*1.08)
 }
}
box(build10,rock10,0,-4,0,39,7.9,30)
for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++)box(build10,(i+j)%2?0x285862:0x305e68,i*2,.01,j*2,1.97,.08,1.97)
for(let s of [-1,1]){
 for(let j=0;j<4;j++)house10(s*(j===2?13:11),9-6.5*j,2+(j%2),2.64)
 house10(s*5.3,-10,3,2.22)
 for(let i=0;i<10;i++){
  const z=-5+i*1.8
  obj(build10,cyl,0x94482e,s*4.5,.62,z,.14,1.28,.14)
  if(i%2===0)lamp(build10,s*4.5,1.48,z,.28)
  if(i<9&&i!==3&&i!==6)beam(build10,gold,.064,V(s*4.5,1,z),V(s*4.5,1,z+1.8))
 }
 for(let i=0;i<3;i++){
  let g=group(build10,s*6.56,0,5.4-i*4.6)
  box(g,wood,0,.55,0,1.16,1.1,2.73)
  for(let j=0;j<8;j++){
   box(g,j%2?ivory:0xb83928,0,2.69,j*.38-1.33,2.64,.132,.377).rotation.z=s*.16
   orb(g,[0xf47633,0xffdd62,0x32c8b2][i],.12*sin(j*5),1.25,j*.31-1,.185)
  }
  for(let u of [-1,1])obj(g,cyl,wood,0,1.33,u*1.32,.069,2.74,.069)
 }
 obj(build10,cyl,silk10,s*5.29,4.5,11.4,.38,9,.38)
 for(let i=0;i<5;i++)disc8(build10,s*5.29,7.9-i*.24,11.4,.44,gold)
 for(let k=0;k<10;k++)coral9(build10,s*(15+rand()*2),0,k*2.6-12,k%2?foam9:0xff6b57)
}
box(portal10,wood,0,8.56,11.4,13,.66,.84)
for(let j=-7;j<=7;j++)box(portal10,0x1e6976,j*.95,9+.021*j*j,11.4,1,.27,2.4).rotation.z=j*.04
for(let k=0;k<4;k++){
 let z=7-k*4.4
 line9(build10,[V(-8,6.54,z),V(0,5.64,z),V(8,6.54,z)],brass9,.036)
 for(let j=-5;j<=5;j++){
  let x=j*1.42,y=5.04+.023*x*x
  lamp(festival10,x,y,z,.31,j%3?0xff5c28:gold)
  glow(festival10,0xff973a,x,y,z,2.75,.42)
 }
}
house10(0,-13,5,2.51)
for(let k=0;k<6;k++)disc8(festival10,0,15+k*.46,-13,2.26-k*.35,0xffbf53,true)
light9(festival10,0,4,-2,0xffab48,17);light9(city10,1,6,9,0x65fff3,18)
batch(build10);batch(festival10)
for(let i=0;i<10;i++){
 const n=resident(i===0?0:i%3)
 city10.add(n.root);towns10.push(n)
 n.root.position.set(i%2?5.4:-5.4,.08,4-i)
 const cap=orb(n.face,new T.MeshBasicMaterial({color:0x9dfbf7,transparent:true,opacity:.105,depthWrite:false}),0,.06,0,.62,.66,.62)
 disc8(n.face,0,-.39,0,.48,gold)
 n.mark.visible=i<3
}
const streaks10=Array.from({length:54},(_,i)=>orb(abyss10,0xa5fff7,0,0,0,.031,.057,.031,true))
const search10=cast.crew.map((r,i)=>{
 const g=group(r.head,0,.24,.57)
 obj(g,new T.CylinderGeometry(.069,.94,4.4,16,1,true),new T.MeshBasicMaterial({color:i?foam9:ivory,transparent:true,opacity:.091,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),0,0,2.22).rotation.x=PI/2
 for(let s of [-1,1]){
  let band=group(g,s*.391,-.17,-.49)
  orb(band,brass9,0,0,0,.097,.125,.112)
  orb(band,i?foam9:0xff7039,s*.061,0,0,.056,.064,.067,true)
 }
 g.visible=false;return g
})
seed=seed10
abyss10.visible=false

