// Interior and dive sites use local coordinates relative to the mooring.
function set9(bg,fog){
 const s=new T.Scene()
 s.background=new T.Color(bg);s.fog=new T.FogExp2(bg,fog)
 s.add(new T.HemisphereLight(0xd2f7ff,0x377182,1.75))
 let l=new T.DirectionalLight(0xffe4ba,1.7);l.position.set(-6,14,6);s.add(l)
 return s
}
const hall9=set9(0x061e2b,.024),reef9=set9(0x074560,.032)
const deck9=group(hall9),bed9=group(reef9),ink9=0x123747,brass9=0xd39a56,foam9=0x7effee
const walls9=[],buoys9=[],sites9=[V(-7,-4,-3),V(7,-8,-6),V(1,-12,5)]
function light9(g,x,y,z,c,r){
 const l=new T.PointLight(c,3,r);g.add(l);l.position.set(x,y,z)
 return l
}
function line9(g,points,col,r){
 g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),22,r,6,false),new T.MeshStandardMaterial({color:col})))
}
function wall9(x,z,w,h,d){
 box(deck9,0x532d26,x,h/2,z,w,h,d)
 walls9.push([x,z,w*.5+.35,d*.5+.35])
}
for(let j=-10;j<=10;j++){
 for(let k=-2;k<=2;k++){
  const x=k*4.42,z=j*.52
  box(deck9,[0x955739,0x734332,0x81442b][(k+j+30)%3],x,-.19,z,4.39,.36,.5)
  for(let s of [-1,1])orb(deck9,brass9,x+2.08*s,.006,z,.035)
 }
}
for(let s of [-1,1]){
 const x=s*3.5,z=s*1.65
 wall9(x,z,.35,2.2,7.55)
 box(deck9,brass9,x,2.22,z,.41,.09,7.56)
 for(let k=0;k<5;k++)box(deck9,0x321f21,x,1.14,z+1.64*(k-2),.51,2.29,.17)
 for(let j=0;j<9;j++)box(deck9,0x553128,s*11,j*.32,-.08,.37,.3,11.2)
 for(let j=0;j<8;j++)box(deck9,0x4a2721,0,.18+j*.4,-5.52,22,.38,.41)
 for(let k=0;k<6;k++){
  let u=s*(.93+k*1.82)
  box(deck9,0x351d1e,u,1.65,-5.22,.21,3.6,.42)
  beam(deck9,wood,.135,V(u,2,-5.11),V(u,3.38,-3.87))
  if(k%2){
   orb(deck9,0x4edbd8,u-.83,1.96,-5.22,.62,.62,.11,true)
   obj(deck9,hoop,brass9,u-.83,1.96,-5.09,.63,.63,.63)
   for(let b of [-1,1])box(deck9,ink9,u-.83+.19*b,2,-5.04,.055,1.18,.07)
   glow(deck9,foam9,u-.83,2,-4.98,2.6,.38)
  }
  box(deck9,0x522e25,u,.29,5.4,.18,.93,.18)
 }
 for(let k=0;k<3;k++){
  let a=k*3.4-3.4
  line9(deck9,[V(11*s,3,a-1.7),V(10.2*s,2.25,a),V(11*s,3,a+1.7)],brass9,.04)
  lamp(deck9,10.32*s,2.03,a,.24);glow(deck9,0xff7d38,s*10.3,2,a,2)
 }
 light9(hall9,s*7,3,-1,s<0?0xff8e34:0x32f4ed,10)
}
box(deck9,wood,0,.6,5.4,22,.095,.14)
for(let [x,z] of [[-9,2],[-7,2],[-5,-3],[0,1],[1.25,1.36],[-1,-3],[6.19,-1],[9,-3],[10,-3]]){
 wall9(x,z,1.32,1.34,1.32)
 for(let y of [.14,1.2])box(deck9,brass9,x,y,z,1.41,.13,1.4)
 for(let s of [-1,1])beam(deck9,0xc28443,.065,V(x-.62,.69+s*.51,z+.71),V(x+.62,.69-s*.51,z+.71))
}
box(deck9,wood,-7,.48,-2.4,2.9,.94,1.47)
box(deck9,ivory,-7,1,-2.4,2.5,.046,1.31)
for(let j=0;j<9;j++)orb(deck9,red,-8+j*.25,1.04,-2.4+.31*sin(j),.064,.019,.061)
obj(deck9,hoop,brass9,0,1.11,-1.7,.68,.68,.68)
for(let j=0;j<8;j++)beam(deck9,brass9,.068,V(0,1.11,-1.7),V(.91*sin(j*.785),1.11+.91*cos(j*.785),-1.7))
box(deck9,0x103e48,7.55,.025,2.3,6.6,.045,5.4)
for(let j=0;j<14;j++)box(deck9,0x217686,7.55,.058,.05+j*.35,6.5,.02,.043)
const cabinMarks9=[[-7,-1],[0,-1.3],[5.9,2.5],[9,2.5]].map(([x,z],i)=>{
 let g=group(hall9,x,.13,z),c=i===2?0xff6530:foam9
 disc8(g,0,0,0,1,c,true);glow(g,c,0,.32,0,2.4)
 obj(g,new T.OctahedronGeometry(.21),c,0,1.89,0,1,1.6,1,true)
 return g
})
batch(deck9)

const water9=box(hall9,new T.MeshStandardMaterial({color:0x27cbd3,transparent:true,opacity:.42,roughness:.11,depthWrite:false}),7.6,.12,2.26,6.49,.16,5.36)
const glints9=Array.from({length:29},(_,i)=>box(hall9,foam9,5+rand()*5,.15,rand()*4.64,.09+rand()*.62,.018,.02,true))
const chart9=group(deck9,-7,1.16,-2.4)
for(let s of [-1,1]){
 obj(chart9,cyl,ivory,s*1.21,0,0,.105,1.51,.105).rotation.x=PI/2
 for(let i=0;i<3;i++)orb(chart9,brass9,s*1.21,0,i*.65-.65,.116)
}
for(let j=0;j<6;j++){
 let g=group(deck9,-10.1+j*3.72,2.74,-5.01)
 line9(g,[V(),V(.94,-.49,.14),V(2.24,-.65,.32),V(3.71,0,0)],brass9,.025)
 for(let i=1;i<5;i++){
  let q=.2*i
  box(g,i%2?0xbd4732:0xe9c07a,3.71*q,-.18-.55*sin(PI*q),.34,.38,.56,.054).rotation.z=.27*sin(4*q)
 }
}
const motes9=Array.from({length:52},()=>orb(hall9,0xffd681,rand()*21-10,1,rand()*10-5,.023,.023,.023,true))
for(let k=0;k<2;k++)for(let i=0;i<9;i++){
 const x=k?10.58:-10.58
 box(deck9,wood,x,1.3,i-4,.43,2.52,.095)
 box(deck9,brass9,x,1.94,i-4,.46,.12,.119)
}
const flippers9=cast.crew.map((r,i)=>{
 let kit=[]
 for(let limb of r.limbs){
  let fin=group(limb.foot,0,-.086,.19)
  box(fin,i?0x138ea3:0xf45f30,0,0,.23,.355,.069,.52)
  for(let s of [-1,1])box(fin,brass9,s*.144,.03,.23,.029,.048,.49)
  kit.push(fin)
 }
 const g=group(r.head,0,.24,.42)
 orb(g,brass9,0,0,0,.124);orb(g,foam9,0,0,.09,.077,.077,.041,true)
 glow(g,foam9,0,0,.13,.46);kit.push(g)
 kit.forEach(a=>a.visible=false);return kit
})
box(bed9,0x1b616d,0,-15,0,88,1,85)
function coral9(g,x,y,z,c){
 for(let i=-2;i<=2;i++){
  let h=.71+rand()*1.15
  line9(g,[V(x,y,z),V(x+i*.28,y+h*.54,z+.23*sin(i)),V(x+i*.37,y+h,z+.34*sin(i))],c,.077)
  orb(g,c,x+i*.37,y+h,z+.34*sin(i),.112,.153,.112,true)
 }
}
for(let j=0;j<88;j++){
 let a=j*2.4,r=12+rand()*13,x=r*sin(a),z=r*cos(a)
 obj(bed9,stone,j%2?0x156373:0x15465b,x,-14,z,2,1+rand()*(z<0?9:2),2)
}
for(let j=0;j<14;j++){
 let x=j*1.7-11
 coral9(bed9,x,-14.6,j%2?-7:7,j%3?0xff775e:0xffbd50)
 obj(bed9,cyl,ink9,x,-11,-12,.48,6,.48);disc8(bed9,x,-8,-12,.53,brass9)
}
for(let j=0;j<9;j++){
 let g=obj(bed9,new T.CylinderGeometry(.21,2.35,21,12,1,true),new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.065,color:0x91fffd,blending:T.AdditiveBlending}),j*4-16,-6,-9+j%3*4)
 g.rotation.z=-.38
}
const garden9=group(reef9)
for(let j=0;j<12;j++)coral9(garden9,8*cos(j*.524),-14.5,5*sin(j*.524),j%2?0x80ffdd:0xff848f)
batch(garden9);batch(bed9)
for(let p of sites9){
 const g=group(reef9,p.x,p.y,p.z)
 obj(g,hoop,gold,0,0,0,.88,.88,.88,true)
 obj(g,hoop,gold,0,0,0,.68,.68,.68,true)
 glow(g,0xffce52,0,0,0,3.43)
 buoys9.push(g)
 for(let y=p.y-1;y>-14;y-=.54)obj(bed9,hoop,brass9,p.x,y,p.z,.19,.34,.2).rotation.y=y*3
}
const air9=[V(-5,-7,4),V(5,-10,-2)]
for(let p of air9){
 orb(bed9,new T.MeshBasicMaterial({color:0x5bfaff,transparent:true,opacity:.33}),p.x,p.y,p.z,1.06)
 glow(bed9,foam9,p.x,p.y,p.z,3)
}
const fry9=Array.from({length:22},(_,i)=>{
 let g=group(reef9)
 orb(g,i%3?0x76f7ff:gold,0,0,0,.31,.121,.094,true)
 obj(g,cone,0x7af4ff,-.31,0,0,.126,.29,.09).rotation.z=-PI/2
 return g
})
const breath9=Array.from({length:40},()=>orb(reef9,0x8de3ee,0,0,0,.036,.036,.036,true))
const relic9=group(reef9)
for(let i=0;i<3;i++)obj(relic9,hoop,brass9,0,0,0,.55,.55,.55).rotation.y=PI*i/3
orb(relic9,0xafffff,0,0,0,.29,.29,.29,true);glow(relic9,foam9,0,0,0,3.4)
const shards9=Array.from({length:38},(_,i)=>box(reef9,0x66b7bc,rand()*22-11,-14.42,rand()*16-8,rand()+.6,.018,.066,true))
const pools9=crew8.map(()=>light9(reef9,0,0,0,0x72ffff,7))
