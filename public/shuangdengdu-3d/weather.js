const wetness={value:0},cloudPhase={value:0},flashSky={value:0}
Object.assign(sky.material.uniforms,{cloudPhase,flashSky,sunDir:{value:lightPath}})
const drizzle=new Float32Array(660*6),lines=new T.BufferGeometry()
lines.setAttribute('position',new T.BufferAttribute(drizzle,3))
const streaks=new T.LineSegments(lines,new T.LineBasicMaterial({color:0xd3ecff,transparent:true,opacity:.36,depthWrite:false}))
streaks.frustumCulled=false;S.add(streaks)
const squall=group(surface)
for(let j=0;j<24;j++){
 const x=rand()*220-110,z=rand()*180-100
 for(let i=0;i<6;i++)orb(squall,0x38465c,x+rand()*15,17+rand()*4,z,10+rand()*7,3+rand()*2,8+rand()*4)
}
batch(squall)
const bolt=group(surface)
let prev=V(0,34,0)
for(let j=0;j<13;j++){
 const p=V(6*rand()-3,32-2.5*j,rand()*2)
 const o=beam(bolt,0xefffff,.094,prev,p);o.material=new T.MeshBasicMaterial({color:0xedfbff})
 if(j===5||j===8)beam(bolt,ivory,.064,p,p.clone().add(V(6,-7,1)))
 prev=p
}
const stormHue=new T.Color(),sunset=new T.Color(0xff9c62)
function atmosphere(dt){
 const dusk=1-abs(nightfall*2-1),front=rainfall,phase=t%16
 const burst=front>.58?Math.exp(-Math.pow((phase-1.22)*6,2))*.59:0
 flashSky.value=burst;cloudPhase.value=t
 lightPath.set(-.45*cos(cycle),.08+.36*max(0,cos(cycle)),sin(cycle)*.58-1).normalize()
 rain.visible=false;streaks.visible=!sub&&!cave&&front>.045
 squall.position.set(24*sin(t*.048),50*(1-front),0)
 squall.visible=front>.25
 bolt.visible=burst>.07&&!cave
 bolt.position.set(pos.x+sin(heading+.2)*62,0,pos.z-cos(heading+.2)*62)
 if(streaks.visible){
  streaks.position.copy(pos);streaks.material.opacity=front*.46
  for(let i=0;i<660;i++){
   const k=i*6,y=21-((i*11.731+t*19)%30)
   drizzle[k]=sin(i*139.31)*18+.21*y;drizzle[k+1]=y;drizzle[k+2]=cos(i*3.87)*17
   drizzle[k+3]=drizzle[k]+.085;drizzle[k+4]=y+.36+front*.29;drizzle[k+5]=drizzle[k+2]-.062
  }
  lines.attributes.position.needsUpdate=true
 }
 wetness.value=lerp(wetness.value,sub?1:front,1-Math.exp(-dt*1.6))
 if(sub){rays.visible=false;return}
 sun.position.copy(lightPath).multiplyScalar(50)
 sun.color.setHex(0xfff0d2).lerp(sunset,dusk*.67).lerp(new T.Color(0x90baff),nightfall)
 sun.intensity+=burst*2.7
 skyLight.intensity+=burst*.8
 beachLight.intensity=2.2-front-nightfall*.95
 S.fog.color.setHex(0xffdebc).lerp(stormHue.setHex(0x37416e),nightfall).lerp(stormHue.setHex(0x5b758a),front)
}
