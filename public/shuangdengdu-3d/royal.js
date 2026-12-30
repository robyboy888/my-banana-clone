const seals=[['潮汐钟',22,-57],['观星仪',26,-66],['归海碑',47,-57]],citadel=group(below,34,-32,-74)
const malachite=0x246476,lapis=0x17364a,brass=0xc79246
for(let i=0;i<7;i++)box(citadel,malachite,0,.5+i*.23,6-i*1.25,18-i*.74,.66,2)
for(let s of [-1,1]){
 pagoda(citadel,12*s,1,-4,1.19,4)
 for(let j=0;j<3;j++){
  let h=5+sin(j*4)*2
  obj(citadel,cyl,malachite,s*9,h/2,j*3,h*.17,h,h*.17)
  obj(citadel,cyl,brass,s*9,h,j*3,h*.19,.27,h*.19)
 }
 for(let j=0;j<3;j++){
  let x=s*(5.5+j*2.2)
  obj(citadel,cyl,lapis,x,6,0,.75,12,.75)
  for(let y of [2,3,10,11])obj(citadel,cyl,brass,x,y,0,.86,.25,.86)
  lamp(citadel,x,8,1,.48,0x46ffff)
 }
}
for(let i=0;i<3;i++){
 box(citadel,i%2?brass:lapis,0,11+i*.62,0,22+i*1.7,.66,3.6+i)
 for(let j=-11;j<=11;j++)box(citadel,malachite,j,13+i*.55+.009*j*j,0,1,.6,7-i*2)
}
batch(citadel)
const royalLight=new T.PointLight(0x73faff,5,26)
citadel.add(royalLight);royalLight.position.set(0,7,6)
for(let s of [-1,1]){
 for(let k=0;k<6;k++)orb(citadel,0xffdc81,s*(2+k*1.2),11.7,2.51,.2,.2,.2,true)
 for(let k=0;k<8;k++)orb(citadel,0x45ffee,s*4.3,3.1,k*1.92,.18,.22,.18,true)
}
const gate=group(citadel),core=obj(citadel,new T.IcosahedronGeometry(1),0xffd775,0,5,-5,1.22,1.22,1.22,true)
glow(core,0xffc345,0,0,0,6)
for(let i=-5;i<=5;i++)box(gate,brass,i,5,0,.26,11,.48)
for(let y of [1,9])box(gate,brass,0,y,0,11,.53,.51)
obj(gate,hoop,gold,0,5,.45,3)
batch(gate)
for(let [i,a] of seals.entries()){
 const [,x,z]=a,g=group(below,x,-32,z)
 for(let j=0;j<3;j++)obj(g,cyl,j===1?brass:lapis,0,.52+j*.42,0,4-j*.39,.53,4-j*.39)
 for(let k=0;k<8;k++){
  let m=k*PI/4
  obj(g,cyl,malachite,3.6*cos(m),2,3.6*sin(m),.3,3.1,.3)
  orb(g,0x37efea,3.6*cos(m),3.65,3.6*sin(m),.26,.26,.26,true)
 }
 const idol=group(g,0,5,0)
 if(i===0){
  obj(idol,cone,brass,0,0,0,1.97,3.44,1.97)
  for(let k=0;k<3;k++)obj(idol,cyl,gold,0,-1.5+k*.78,0,2-k*.4,.14,2-k*.4)
 }else if(i===1){
  for(let k=0;k<4;k++)obj(idol,hoop,gold,0,0,0,2.36).rotation.set(k*.81,k*.47,0)
  orb(idol,0x47e8ff,0,0,0,.68,.68,.68,true)
 }else{
  box(idol,lapis,0,0,0,2.51,5.4,1.26)
  for(let s of [-1,1])for(let j=0;j<5;j++)box(idol,gold,s*.48,j-2,.65,.83,.14,.12,true).rotation.z=s*.56
 }
 a.idol=idol;a.flare=glow(g,0x42ffef,0,6,0,9)
 a.pulse=obj(g,hoop,0x8cffff,0,4,0,3,3,3,true);a.pulse.rotation.x=PI/2
}
function quest(){
 if(!(charted&8))return ['深海灯珠',34,-55]
 if(plans&4)return ['返回海面',pos.x,pos.z]
 if(echoes===7)return !passGate?['王城南门',34,-74]:['潮灯核心',34,-79]
 return seals.find((a,i)=>!(echoes&(1<<i)))
}
const nearSeal=()=>seals.findIndex((a,i)=>!(echoes&(1<<i))&&D(a[1],a[2])<5.6)
function ancient(dt){
 if(!riding||!(charted&8)||pos.y> -23||echoes===7){song=0;return}
 let i=nearSeal()
 song=i>=0&&down('KeyE')&&(solo||down('Slash'))?song+dt:0
 if(song>=1.35){echoes|=1<<i;song=0;save();note(440+i*132);say(echoes===7?'三声合鸣 · 南门正在升起':seals[i][0]+'已苏醒！')}
}
function relicDraw(dt){
 gate.position.y=lerp(gate.position.y,echoes===7?11:0,min(1,dt*2.5))
 core.visible=!(plans&4);core.rotation.y=t
 seals.forEach((a,i)=>{
  a.idol.rotation.y=sin(t*.52)*.56;a.flare.material.opacity=echoes&(1<<i)?.55:.24
  a.pulse.scale.setScalar(3.3+.28*sin(t*3)+(i===nearSeal()?song*2:0))
 })
 if(song)cast.crew.forEach((r,i)=>{r.root.rotation.x=-.25;r.root.position.y+=.18*sin(song*PI/1.35)})
}
let passGate=false
