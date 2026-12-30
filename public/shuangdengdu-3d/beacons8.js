// Fourth course in the archipelago: a light, a disappearing shoal and a spectral junk.
const amber8=0xffbc53,ice8=0x6cfff6,brick8=0x914532,slate8=0x244459
const tower8=group(surface,5,0,-22),shoal8=group(surface,-10,0,-40),junk8=group(surface)
coast.push([5,-22,5.25])
function disc8(g,x,y,z,r,col,lit=false){let o=obj(g,hoop,col,x,y,z,r,r,r,lit);o.rotation.x=PI/2;return o}
function cap8(g,x,y,z,w,col){
 for(let i=0;i<3;i++)obj(g,cone,i===1?col:slate8,x,y+.25*i,z,w-i*.25,.84,w-i*.25)
}
for(let j=0;j<14;j++){
 let a=j*2.399
 obj(tower8,stone,j%2?0x213c4a:0x40596a,cos(a)*2.65,.28,sin(a)*2.65,1.34,1.5+rand(),1.43)
}
for(let i=0;i<5;i++){
 let r=2.9-i*.305,y=1.2+i*2.72
 obj(tower8,cyl,i%2?0xab4630:0xf3dbab,0,y,0,r,2.8,r)
 obj(tower8,cyl,slate8,0,y+1.33,0,r+.24,.29,r+.24)
 for(let j=0;j<8;j++){
  let a=j*PI/4
  box(tower8,slate8,r*.96*sin(a),y,r*.96*cos(a),.52,1.22,.17).rotation.y=a
  box(tower8,0xffad42,r*sin(a),y,r*cos(a),.21,.87,.1,true).rotation.y=a
 }
}
obj(tower8,cyl,slate8,0,13.86,0,2.78,.38,2.78)
for(let j=0;j<16;j++){
 let a=j*PI/8
 beam(tower8,wood,.061,V(2.58*sin(a),14,2.58*cos(a)),V(2.58*sin(a),15,2.58*cos(a)))
 if(!(j%2))beam(tower8,brick8,.135,V(1.71*sin(a),14,1.71*cos(a)),V(1.71*sin(a),17.5,1.71*cos(a)))
}
disc8(tower8,0,15,0,2.58,gold);cap8(tower8,0,17.6,0,2.98,brick8)
beam(tower8,gold,.08,V(0,18,0),V(0,20.5,0))
obj(tower8,ball,amber8,0,19.41,0,.34)
for(let j=0;j<9;j++)box(tower8,wood,-1,1.72-j*.13,2.5+j*.39,2.33,.27,.51)

for(let i=0;i<5;i++){
 const radius=2.915-i*.305
 for(let j=0;j<6;j++)disc8(tower8,0,.09+i*2.72+j*.424,0,radius,0x77584a)
 for(let j=0;j<12;j++){
  let a=(j+.5*(i%2))*PI/6
  box(tower8,0xb38b59,radius*sin(a),i*2.72+.86,radius*cos(a),.055,1.86,.042).rotation.y=a
 }
}
for(let s of [-1,1])beam(tower8,gold,.067,V(-1+s*.83,1.48,3.85),V(-1+s*.83,2.47,3.85))
box(tower8,wood,-1,1.48,3.31,2.1,.26,1.72)
batch(tower8)
const lamp8=group(tower8,0,15.87,0)
orb(lamp8,0xffffac,0,0,0,.86,1.29,.86,true);glow(lamp8,0xffd07f,0,0,0,11)
obj(lamp8,new T.CylinderGeometry(4,.5,36,24,1,true),new T.MeshBasicMaterial({color:0xffe8a0,transparent:true,opacity:.112,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),0,0,18).rotation.x=PI/2
const stoneLights=[]
obj(shoal8,cyl,0x375156,0,-1.06,0,7.55,2,7.55)
for(let j=-6;j<=6;j++){
 const w=Math.sqrt(46-j*j)*2
 box(shoal8,j%2?0x69908a:0x537577,0,-.08,j,w,.18,.958)
}
for(let i=0;i<22;i++){
 let a=i*.2856
 obj(shoal8,stone,i%2?0x435e62:slate8,7.46*sin(a),-.86,7.46*cos(a),1.28,1.01,1.42)
}
for(let s of [-1,1]){
 let c=s<0?0xff743b:ice8
 for(let j=0;j<3;j++){
  let x=s*(2.9+j*1.52)
  obj(shoal8,cyl,slate8,x,1.46,-4.7+j*.72,.43,3.6-j*.58,.43)
  obj(shoal8,cyl,gold,x,2.98-.29*j,-4.7+j*.72,.52,.13,.52)
  lamp(shoal8,x,3.49-.29*j,-4.7+j*.72,.32,c)
 }
 obj(shoal8,cyl,0x163540,3.85*s,.08,-1.5,1.41,.15,1.41)
 disc8(shoal8,3.85*s,.2,-1.5,1.29,c,true)
 disc8(shoal8,3.85*s,.2,-1.5,.88,gold,true)
 stoneLights.push(glow(shoal8,c,3.85*s,.45,-1.5,3.4))
}
for(let j=0;j<2;j++)beam(shoal8,brick8,.28,V((j?1:-1)*1.68,0,-4.83),V((j?1:-1)*1.68,4.5,-4.83))
box(shoal8,slate8,0,4.42,-4.83,5.2,.41,.7)
obj(shoal8,cone,0xb76b35,0,3.2,-4.83,1.02,1.74,1.02)
disc8(shoal8,0,2.43,-4.83,.92,gold);
for(let s of [-1,1]){
 for(let j=0;j<17;j++){
  const a=j*.19635
  box(shoal8,0xc0955f,6.32*s*sin(a),.041,6.32*cos(a),1.13,.035,.067).rotation.y=a*s
  if(j%2===1)orb(shoal8,gold,6.32*s*sin(a),.072,6.32*cos(a),.089)
 }
 for(let j=0;j<9;j++)beam(shoal8,0xe4bc81,.033,V(s*(j*.18),3.85-.35*sin(j*.35),-4.57),V(s*((j+1)*.18),3.85-.35*sin((j+1)*.35),-4.57))
}
for(let j=0;j<4;j++)disc8(shoal8,0,.06,0,1.02+.11*j,0xe5ac57)
batch(shoal8)
const spectral=new T.MeshStandardMaterial({color:0x2b6879,emissive:0x0a323e,transparent:true,opacity:.83})
const muslin=new T.MeshBasicMaterial({color:0x76f7eb,transparent:true,opacity:.46,side:T.DoubleSide,depthWrite:false})
for(let j=-12;j<=12;j++){
 let w=2.28-j*j*.0115
 box(junk8,spectral,j*.52,.48+j*j*.006,0,.51,1.94,w*2)
 for(let s of [-1,1]){
  box(junk8,0x4ee6dc,j*.52,1.22+j*j*.006,w*s,.54,.066,.11,true)
  if(j%3===0)lamp(junk8,j*.52,1.82+j*j*.006,w*s,.187,ice8)
 }
}
for(let k of [-1,1]){
 let x=k*2.74,h=k<0?10:8
 beam(junk8,slate8,.13,V(x,1,0),V(x,h+1,0))
 for(let j=0;j<9;j++){
  let y=2.9+j*(h-3)/9,w=4.72-j*.237
  beam(junk8,0x4d868e,.043,V(x-w/2,y,0),V(x+w/2,y,0))
  for(let i=0;i<8;i++)if((j*5+i*3+k+16)%17!==0){
   let u=(i-3.5)/8
   box(junk8,muslin,x+w*u,y+.32,.5*(1-4*u*u),w*.124,(h-3)/9,.038).rotation.y=u*.56
  }
 }
}
batch(junk8)
const pulse8=group(junk8,0,4.85,1.94)
const lens8=orb(pulse8,new T.MeshBasicMaterial({color:ice8}),0,0,0,.68,1,.68)
const aura8=glow(pulse8,ice8,0,0,0,5)
const veil8=group(junk8)
for(let j=0;j<22;j++)glow(veil8,0x5df5fb,12*rand()-6,.32+rand(),rand()*4-2,5+rand()*3,.14)
const shrine8=group(below,-51,-29,-65)
const pads8=[],lore8=[],locks8=[],arches8=[]
const letters8=['月','浪','星']
function stamp8(g,x,z,kind,c){
 if(kind===0){disc8(g,x,.16,z,.47,c,true);disc8(g,x+.14,.16,z,.364,c,true)}
 if(kind===1)for(let j=0;j<2;j++)for(let k=0;k<4;k++)beam(g,c,.052,V(x-.58+.29*k,.16,z+j*.29-.2+.13*(k%2)),V(x-.29+.29*k,.16,z+j*.29-.2+.13*((k+1)%2)))
 if(kind===2)for(let j=0;j<5;j++)beam(g,c,.055,V(x+.54*sin(j*1.257),.16,z+.54*cos(j*1.257)),V(x+.54*sin((j+2)*1.257),.16,z+.54*cos((j+2)*1.257)))
}
box(shrine8,0x193f51,0,-.57,0,22,1,14)
for(let i=-10;i<=10;i++)for(let j=-6;j<=6;j++)box(shrine8,(i+j)%2?0x245969:0x285365,i,-.12,j,.96,.2,.96)
for(let s of [-1,1]){
 const c=s<0?0xff8c40:ice8
 for(let j=0;j<4;j++){
  let x=s*(3.4+j*2.15)
  obj(shrine8,cyl,0x1a4255,x,1.57,-6.37,.48,3.5,.48);obj(shrine8,cyl,gold,x,3.21,-6.37,.56,.21,.56)
  lamp(shrine8,x,3.77,-6.37,.34,c)
 }
 for(let j=0;j<3;j++){
  let x=s*(3.45+2.6*j)
  obj(shrine8,cyl,0x0d2637,x,.026,-3.4,.98,.12,.98)
  stamp8(shrine8,x,-3.4,j,c)
  pads8.push(disc8(shrine8,x,.15,-3.4,.96,c,true))
 }
 for(let j=0;j<2;j++){
  let x=s*(j?8.45:3.45),z=j?-.65:1.9
  box(shrine8,slate8,x,.62,z,4.2,1.31,.75)
  box(shrine8,gold,x,1.29,z,4.22,.09,.78)
 }
 obj(shrine8,cyl,slate8,s*9,.36,3.9,.64,.84,.64)
 lore8.push(obj(shrine8,new T.OctahedronGeometry(.46),c,s*9,1.38,3.9,1,1.5,1,true))
 glow(shrine8,c,s*9,1.38,3.9,2.34)
 for(let z of [-4.75,4.75])box(shrine8,slate8,s*1.78,.92,z,.61,1.88,6.08)
 const gate=group(shrine8,s*1.78,0,0);locks8.push(gate)
 for(let j=-2;j<=2;j++)box(gate,gold,0,1.35,j*.69,.2,2.7,.18)
 box(gate,slate8,0,2.62,0,.48,.26,3.69)
 disc8(shrine8,s*.72,.08,.18,.62,c,true)
}

for(let s of [-1,1]){
 for(let j=0;j<4;j++){
  let x=s*(3.4+j*2.15)
  for(let y of [.3,.49,2.72,2.91])disc8(shrine8,x,y,-6.37,.5,gold)
  for(let k=0;k<5;k++)box(shrine8,0xc69754,x,.86+.32*k,-5.9,.14,.14,.07).rotation.z=PI/4
 }
 for(let j=0;j<21;j++)box(shrine8,0xa58356,s*(.5+j*.485),.035,5.98,.31,.035,.31).rotation.y=.785
 for(let j=0;j<52;j++){
  let x=s*(2.45+rand()*8),z=-7-rand()*4
  obj(shrine8,stone,j%2?0x0b4448:0x266571,x,-.4,z,.64,rand()*2,.86)
  if(j%3===0)orb(shrine8,s<0?amber8:ice8,x,rand()*2,z,.059,.077,.059,true)
 }
}
locks8.forEach(g=>shrine8.remove(g));batch(shrine8);locks8.forEach(g=>shrine8.add(g))
const keeper8=group(shrine8,0,.03,-2.27)
obj(keeper8,cone,0x164362,0,.81,0,.58,1.63,.58)
orb(keeper8,0xf4ac76,0,1.66,0,.384,.45,.37)
orb(keeper8,0xe9e0d2,0,1.45,.21,.31,.31,.25)
obj(keeper8,cone,0x76452a,0,2.15,0,.69,.49,.69)
for(let s of [-1,1]){
 orb(keeper8,wood,.145*s,1.73,.332,.041)
 beam(keeper8,0x3b7682,.125,V(.19*s,1.24,0),V(.55*s,.99,.37))
}
lamp(keeper8,.57,.91,.37,.21);glow(keeper8,gold,.57,.91,.37,2.23)

disc8(keeper8,0,1.93,0,.673,gold)
disc8(keeper8,0,.85,0,.315,0xc7914c)
for(let s of [-1,1]){
 orb(keeper8,0xf3b584,s*.54,.98,.37,.126)
 orb(keeper8,wood,s*.21,.14,.11,.184,.15,.29)
 orb(keeper8,0xeee3cb,s*.148,1.817,.341,.105,.024,.024).rotation.z=s*.18
 const rim=obj(keeper8,hoop,gold,s*.145,1.74,.357,.123,.123,.123)
 beam(keeper8,0xe6ca7e,.037,V(s*.22,1.28,.075),V(0,.94,.27))
}
orb(keeper8,0xc67d58,0,1.624,.411,.077)
for(let j=-3;j<=3;j++)orb(keeper8,0xffebc7,j*.061,1.396,.405,.053,.212-.023*abs(j),.046)
const keeperMouth8=orb(keeper8,0x572f29,0,1.524,.462,.087,.018,.025)
const bubble8=orb(shrine8,new T.MeshBasicMaterial({color:0x5be8fa,transparent:true,opacity:.19,depthWrite:false}),0,1.42,-2.27,1.26,1.96,1.26)
const outfits8=cast.crew.map((r,i)=>{
 let g=group(r.head)
 for(let s of [-1,1]){
  const o=obj(g,hoop,gold,s*.223,-.026,.497,.205,.207,.207)
  o.rotation.y=s*.29
  orb(g,new T.MeshBasicMaterial({color:0x4cfaff,transparent:true,opacity:.13}),s*.216,-.028,.486,.196,.196,.085)
 }
 box(g,wood,0,-.026,.51,.063,.046,.05)
 const pack=group(r.chest,0,0,-.412)
 for(let s of [-1,1])obj(pack,cyl,i?teal:brick8,.102*s,0,0,.096,.56,.096)
 orb(pack,gold,0,.287,0,.081)
 
 for(let s of [-1,1]){
  for(let y of [-.19,.19])disc8(pack,s*.102,y,0,.101,gold)
  const hose=new T.CatmullRomCurve3([V(s*.103,.236,0),V(s*.38,.32,.12),V(s*.39,.15,.44),V(s*.186,.18,.674)])
  pack.add(new T.Mesh(new T.TubeGeometry(hose,18,.033,6,false),new T.MeshStandardMaterial({color:0x303c4c})))
 }
 g.visible=pack.visible=false
 return [g,pack]
})
