const titan9=group(surface),wings9=[],traces9=[],shackles9=[],signals9=[],spray9=[]
const hide9=new T.MeshStandardMaterial({color:0x145478,roughness:.32,side:T.DoubleSide})
for(const side of [-1,1]){
 const w=group(titan9),geom=new T.BufferGeometry(),verts=[],faces=[]
 for(let j=0;j<=12;j++)for(let k=0;k<=16;k++){
  let u=k/16,v=j/12
  verts.push(side*(1+u*12),1.3*sin(u*PI)-1.2*u-.8*(2*v-1)**2,1.7*u+(v-.5)*9*(1-u*.95))
  let n=j*17+k
  if(j*k)faces.push(n-18,n-17,n,n-18,n,n-1)
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(faces);geom.computeVertexNormals()
 let mesh=new T.Mesh(geom,hide9);w.add(mesh);wings9.push(w)
 for(let j=0;j<46;j++){
  let u=rand()*.94,v=.15+rand()*.8
  orb(w,j%4?0x75babc:foam9,side*(1+u*12),1.3*sin(u*PI)-1.2*u-.8*(2*v-1)**2+.09,1.7*u+(v-.5)*9*(1-u*.95),.095,.058,.174,true)
 }
 for(let j=0;j<2;j++)line9(w,Array.from({length:17},(_,k)=>{
  let u=k/16,v=.97-j*.13;return V(side*(1+u*12),1.3*sin(u*PI)-1.2*u-.8*(2*v-1)**2+.05,1.7*u+(v-.5)*9*(1-u*.95))
 }),j?0x3087a4:0x6ff6dd,j?.063:.111)
 line9(titan9,[V(side*1.52,.14,2.1),V(side*2.36,.03,4.54),V(side*2.2,.55,5.22),V(side*1.72,.8,5.73)],0x216786,.32)
 orb(titan9,0x052536,side*1.89,.39,2.93,.58,.51,.52)
 orb(titan9,foam9,side*1.94,.49,3.28,.32,.3,.31,true)
 orb(titan9,ink9,side*1.94,.51,3.51,.157,.215,.13)
 glow(titan9,foam9,side*1.94,.6,3.55,1.9,.34)
}
orb(titan9,hide9,0,0,0,2.91,1.48,4.78)
orb(titan9,0x8fdccf,0,-.61,.44,2.58,1.09,4.19)
line9(titan9,[V(0,0,-3),V(.52,.3,-7),V(-1.3,.6,-12),V(-.23,1,-17)],0x245065,.164)
for(let i=-1;i<=1;i++){
 const g=group(titan9,i*1.21,1.26,-.58)
 box(g,wood,0,0,0,1.17,.2,2.9)
 for(let s of [-1,1]){
  obj(g,cyl,wood,.49*s,.43,1,.105,1.3,.105);lamp(g,.49*s,1.1,1,.179)
 }
 for(let j=0;j<11;j++)obj(g,hoop,brass9,0,.1-j*.18,j*.43,.22,.22,.34).rotation.set(PI*.62,j%2*.93,0)
 shackles9.push(g)
 const f=group(surface,i*5,0,0)
 disc8(f,0,0,0,2.09,0xff442a,true);disc8(f,0,0,0,1.9,0xff9342,true)
 for(let k of [-1,1]){let o=box(f,new T.MeshBasicMaterial({color:0xff4225,transparent:true,opacity:.53,depthWrite:false}),2.29*k,.27,0,.11,.44,7);glow(f,0xff3a15,k*2.21,.51,0,1.9)}
 traces9.push(f)
 let flag=group(surface)
 obj(flag,cyl,wood,0,1,0,.11,2,.11);lamp(flag,0,2,0,.44,foam9);glow(flag,foam9,0,2,0,3)
 disc8(flag,0,.2,0,1.2,foam9,true);signals9.push(flag)
}
for(let j=0;j<62;j++)spray9.push(orb(surface,0xccffff,0,0,0,.091,.18,.088,true))
let wake9=group(surface),trail9=group(surface)
for(let i=0;i<7;i++){
 let g=group(trail9,-4,0,-8-i*3.8)
 obj(g,cyl,wood,0,.4,0,.17,2.8,.17);lamp(g,0,2,0,.31);glow(g,gold,0,2,0,3)
}
for(let i=0;i<8;i++)coral9(wake9,12+5*sin(i*.785),-.88,-39+4*cos(i*.785),i%2?foam9:0xff794c)
batch(wake9)
const spool9=group(craft,.83,.96,.51)
obj(spool9,cyl,brass9,0,0,0,.214,.47,.214).rotation.z=PI/2
for(let s of [-1,1])obj(spool9,cyl,ink9,s*.23,0,0,.32,.08,.32).rotation.z=PI/2
const rope9=obj(surface,cyl,gold,0,0,0,.044,1,.044,true)
function world9(){
 let fight=mode8==='duel9',final=['farewell9','choose9','home9'].includes(mode8),won=log9.won
 spool9.visible=fight;spool9.rotation.x=12*battle9.pull
 rope9.visible=fight&&battle9.pull>0
 if(rope9.visible){
  let a=V(12.83+battle9.x,1.37,-31),b=V(7+battle9.goal*5,2,-35)
  rope9.position.lerpVectors(a,b,.5);rope9.scale.y=a.distanceTo(b)
  rope9.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
 }
 const flash=fight&&battle9.hit>0
 if(target===route9&&!won&&!fight)junk8.visible=true
 if(won&&target===route9)junk8.visible=false
 trail9.visible=log9.choice===2;wake9.visible=log9.choice===1
 titan9.visible=won||fight||final||mode8==='rise9'
 let jump=mode8==='rise9'?sin(clamp(age8/8,0,1)*PI):0
 titan9.position.set(won&&!final?22+9*sin(t*.12):12,won&&!final?-1.3+.99*sin(t):.66+sin(t*1.9)*.48+6*jump,won&&!final?-47+7*cos(t*.12):-45)
 titan9.rotation.y=won&&!final?PI*.5+t*.12:0
 titan9.rotation.x=jump*-.14
 wings9.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.38*sin(t*2)+jump*.33-(flash?.5:0)))
 shackles9.forEach((g,i)=>g.visible=!won&&i>=battle9.round)
 traces9.forEach((g,i)=>{g.visible=fight&&battle9.cycle<3.32&&i===battle9.danger;g.position.set(7+i*5,1.36,-31);g.scale.setScalar(1+.12*sin(t*13))})
 signals9.forEach((g,i)=>{g.visible=fight&&i===battle9.goal;g.position.set(7+i*5,.73,-35)})
 spray9.forEach((o,j)=>{
  o.visible=!!flash||jump>.14
  if(o.visible){
   let v=flash?1-battle9.hit:(t+j*.07)%1
   o.position.set((flash?7+5*battle9.danger:12)+cos(j*7)*v*(flash?4:13),.25+sin(v*PI)*(2+j%6), (flash?-31:-44)+sin(j*7)*v*4)
  }
 })
}
