const smooth9=v=>v*v*(3-2*v)
function place9(g,wet,aboard){
 cast.crew.forEach((r,i)=>{
  let p=crew8[i],root=r.root
  if(root.parent!==g)g.add(root)
  root.visible=true;root.scale.setScalar(aboard?.81:.94)
  outfits8[i].forEach(o=>o.visible=wet);flippers9[i].forEach(o=>o.visible=wet)
  pose[i]({x:aboard?(i?.79:-.79):p.x,z:aboard?1.09:p.z,height:aboard?.31:wet?p.y+.12*sin(t*3+i):.085,ground:1,turn:aboard?PI:p.yaw,walk:wet?.35+.5*p.run:aboard?.18:p.run,phase:t*(wet?5:8)},t)
  if(aboard&&mode8==='duel9'){
   const pull=battle9.pull
   r.limbs.forEach(l=>{l.arm.rotation.x=-1.04+(i?sin(16*pull+l.s)*.57:.2*l.s*battle9.x)})
   helm.rotation.z=-battle9.x*.32
  }
  root.rotation.order='YXZ';root.rotation.z=0;root.rotation.x=wet?.22+p.run*.58:aboard?.13:0
  r.deform()
  let s=shadows7[i];if(s.parent!==g)g.add(s);s.visible=!wet;s.position.set(root.position.x,aboard?.28:.084,root.position.z);s.material.opacity=.56
 })
}
function draw9(dt){
 const m=mode8,deck=m==='cabin9'||m==='flood9',wet=m==='dive9',b=battle9
 const size=max(1,1.62/cam.aspect)
 label9()
 function shot(x,y,z,a,h,c){cam.position.set(x,y,z);cam.lookAt(a,h,c)}
 if(deck||wet){
  const g=deck?hall9:reef9
  place9(g,wet,false)
  const [a,d]=crew8,x=(a.x+d.x)/2,z=(a.z+d.z)/2,y=(a.y+d.y)/2
  if(deck){
   water9.position.y=.14+.043*sin(t*3)+(m==='flood9'?min(.53,age8*.09):0)
   glints9.forEach((o,i)=>{o.position.y=water9.position.y+.1;o.scale.x=.29+.24*sin(t*1.6+i);o.rotation.y=.1*sin(i+t)})
   motes9.forEach((o,i)=>{o.position.y=1.62+1.54*sin(i+t*.53)})
   cabinMarks9.forEach((o,i)=>{o.visible=i===0?!log9.map:i===1?log9.map&&!log9.handle:log9.handle;o.children[2].position.y=1.85+.27*sin(t*3)})
   if(m==='flood9')shot(8+1.4*cos(t*.45),3.32,8.6-.19*age8,7.42,1.28,2.4)
   else shot(x*.16,18.7*size,10.9*size,x*.16,.48,0)
  }else{
   relic9.visible=pearl9();relic9.rotation.y=t
   shards9.forEach((o,i)=>{o.rotation.y=.64*sin(t+i);o.scale.x=1.3+sin(t*1.4+i)})
   garden9.visible=log9.choice===1
   buoys9.forEach((o,i)=>{o.visible=trip9&&!(log9.rings&1<<i);o.rotation.y=t*.92})
   fry9.forEach((o,i)=>{o.visible=i<9||log9.choice===1;o.position.set(13*sin(t*.33+i*.21),-7+3*sin(t*.61+i),-6+4*cos(t*.43+i*.38));o.rotation.y=cos(t*.33+i*.21)>0?0:PI})
   breath9.forEach((o,i)=>{let p=crew8[i%2],u=(t*.45+i*.147)%1;o.position.set(p.x+.25*sin(t+i),p.y+1.76+u*3.1,p.z+.25*cos(t*3+i));o.scale.setScalar(.028+u*.058)})
   pools9.forEach((l,i)=>l.position.copy(crew8[i]).add(V(0,1,0)))
   let range=max(12,a.distanceTo(d)*1.22+6)*size
   shot(x,y+range*.6,z+range*.84,x,y+.45,z)
  }
  if(!pause8)voiceTick(dt)
  R.render(g,cam);return
 }
 props8();world9()
 sub=false;surface.visible=sky.visible=sea.visible=true;below.visible=false
 helm.visible=m!=="home9";ship.visible=m!=='board9'&&m!=="rise9";craft.visible=true;rig.visible=false;junk8.visible=m==='board9'
 let u=waterMat.uniforms
 nightfall=m==='board9'?.88:m==='duel9'||m==='rise9'?.55:.11
 stars.visible=nightfall>.6;stormCloud.visible=false;rain.material.opacity=0
 sky.material.uniforms.night.value=u.night.value=nightfall
 u.storm.value=sky.material.uniforms.storm.value=m==='duel9'?.12:0
 u.t.value=t;u.wake.value=0;sun.intensity=2.31-nightfall
 sea.position.set(12,0,-32);S.fog.density=.012;S.fog.color.setHex(nightfall>.45?0x336079:0xffe3b9)
 ship.position.set(12+(m==='duel9'?b.x:0),.33+.14*sin(t*2),-31)
 ship.position.y=wave(ship.position.x,-31,t)+.41;ship.rotation.set(.045*sin(t),0,.064*cos(t*2)+(m==='duel9'?b.hit*.34*sin(b.hit*13):0))
 place9(ship,false,true)
 if(m==='board9'){
  const a=smooth9(min(1,age8/8))
  shot(1+14*a,11-8*a,-23-9*a,12,5.5-a*3,-41)
 }else if(m==='duel9'){
  shot(12,18*size,-18+10*(size-1),12,1,-37)
 }else if(m==='rise9'){
  const a=min(1,age8/12)
  shot(2+18*a,12+4*a,-21,12,4+2*sin(a*PI),-44)
 }else if(m==='home9'&&line9id?.startsWith('1')){
  shot(12+sin(t),3,-36.5,12,1.57,-30)
 }else{
  shot(20-6*sin(age8*.19),12+age8*.16,-20,12,1.44,-39)
 }
 sky.position.copy(cam.position);stars.position.copy(cam.position)
 if(!pause8)voiceTick(dt)
 renderOcean()
}
function sail9(dt){
 if(log9.choice===2&&abs(pos.x+4)<4.5&&pos.z< -5&&pos.z> -35&&!land&&!riding)hull=min(100,hull+6*dt)
}
function exit9(){
 flippers9.flat().forEach(g=>g.visible=false)
 cast.crew.forEach(r=>{r.root.rotation.order='XYZ';r.root.rotation.x=0})
 helm.visible=ship.visible=rig.visible=true
}
function handle9(e){
 const c=e.code
 if(!mode8&&['KeyG','KeyZ'].includes(c)){
  e.preventDefault();e.stopImmediatePropagation()
  if(e.repeat||port||land||over||riding)return true
  if(c==='KeyG'){stop7();target=route9;save();say('旧港船影 · 循金点按 E 登船')}
  else{trip9=oldPort9()&&log9.door;start9('dive9')}
  return true
 }
 if(!mode8.endsWith('9'))return false
 e.preventDefault();e.stopImmediatePropagation()
 if(e.repeat)return true
 if(c==='KeyP')pauseTale8()
 else if(c==='Escape')leave8()
 else if(!pause8){keys.add(c);key9(c)}
 return true
}
$('exit8').onclick=()=>{
 if(as10()){if(!pause8&&airtime10>=1.3){unseat10();return10=!return10;keys.clear()}return}
 if(films9[mode8]||mode8==='home9')cut9()
 else if(scenes8[mode8])stageEnd8()
 else leave8()
}


