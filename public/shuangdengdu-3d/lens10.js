let blueMix10=0
const inkSea10=new T.Color(0x06425b),airSky10=new T.Color(0xefd7ae)
function local10(){
 towns10.forEach((n,i)=>{
  let a=t*.46+i*2.52,w=i>=3
  n.root.position.set(i===0?-.74:i===1?-5.84:i===2?5.84:(i%2?1:-1)*(2+1.2*sin(a*.55)),.08,i===0?3.73:i<3?.48:1+6*sin(a))
  n.root.rotation.y=i===0?sin(a)*.16:i<3?(i===1?1:-1)*1.44:cos(a)>0?.21:PI-.21
  n.body.position.y=.61+.044*sin(t*3+i)
  n.face.rotation.y=sin(a)*.21
  n.legs.forEach((l,j)=>l.rotation.x=w?.46*sin(t*4.2+i+j*PI):0)
  n.hands.forEach((l,j)=>l.rotation.x=w?-.41*sin(t*4.2+i+j*PI):-.51+.29*sin(t+j))
  n.mouth.scale.y=.018
  n.mark.visible=i===(tideLog.lit?(tideLog.market===2?2:tideLog.market&4?-1:1):0)
 })
 festival10.visible=tideLog.lit
 portal10.visible=centre10.z> -50||centre10.z< -63&&filmSec10<=0
 pedestals10.forEach((g,i)=>g.position.y=tideLog.bells&1<<i?-5:0)
 ribs10.forEach(o=>o.visible=o.position.z<centre10.z+2.1||centre10.y> -5||abs(centre10.x+6)>11)
 marks10.forEach(({g,icon},j)=>{
  const pad=j%2===1,i=Math.floor(j/2)
  g.visible=!pad&&!(tideLog.bells&1<<i)||pad&&tideLog.met&&tideLog.bells===3&&!tideLog.lit
  icon.visible=pad||!(tideLog.bells&1<<i)
  icon.position.y=.19*sin(2*t+j);icon.rotation.y=t
 })
 streaks10.forEach((o,i)=>{
  const p=i<24?dive10[i%2]:springs10[i%3],a=(t*.43+i*.179)%1
  o.position.set(p.x+.39*sin(i+t),p.y+(i<24?1.6:0)+a*3.7,p.z+.36*cos(i*8+t))
  o.scale.setScalar(.016+.074*a)
 })
}
function team10(){
 dive10.forEach((p,i)=>{
  const r=cast.crew[i],root=r.root
  if(root.parent!==S)S.add(root)
  const ground=p.y< -24.46&&abs(p.x+6)<18&&p.z< -52
  const swim=p.y<-.45&&!ride10&&!exitTime10
  root.visible=true;root.scale.setScalar(.84)
  outfits8[i].forEach(o=>o.visible=p.y<0)
  flippers9[i].forEach(o=>o.visible=swim)
  search10[i].visible=swim&&p.y< -3&&!ground
  shadows7[i].visible=false
  
  let beat=t*(3.4+p.run*.96)+i*1.36
  pose[i]({x:p.x,z:p.z,height:p.y,ground:1,turn:p.yaw,phase:beat,walk:ride10?0:ground?p.run:.35+.5*p.run},t)
  if(airtime10>1.3&&!ride10){
   const gap=dive10[1].clone().sub(dive10[0])
   if(voiceNPC10&&spoken?.channel==='sea'&&+spoken.id[0]>=2&&!p.run){
    let q=voiceNPC10.root.position.clone().add(city10.position)
    if(p.distanceTo(q)<3.25){
     root.position.x=q.x+(voiceNPC10===towns10[0]?(i?1.34:-1.34):Math.sign(-q.x-6)*(i?2.52:1.65))
     root.position.z=q.z+(i?.88:1.55)
     root.rotation.y=Math.atan2(q.x-root.position.x,q.z-root.position.z)
    }
   }else if(abs(gap.y)<1.2&&abs(gap.x)<1.55&&abs(gap.z)<3.6)root.position.x+=(i?1:-1)*(1.55-abs(gap.x))*.5
  }
  root.rotation.order='YXZ';root.rotation.x=ride10?.16:ground?0:swim?.22+.79*p.run-.05*p.vel.y:0
  root.rotation.z=ride10?.07*sin(t*2):.068*sin(beat)
  for(let l of r.limbs){
   if(swim&&!ground){
    l.arm.rotation.x=-.82+.63*sin(beat+l.s*1.57)
    l.arm.rotation.z=l.s*(.74+.38*cos(beat))
    l.knee.rotation.x=.31+.24*sin(beat*2+l.s)
   }else if(ride10)l.arm.rotation.z=l.s*1.27
  }
  r.deform()
 })
}
function aim10(){
 if(return10)return '沿原路返航 · R 取消'
 if(exitTime10>0)return '正在登船'
 if(ride10&&tideLog.bells===3)return '骑乘中 · C 下背　向北穿洞，抵达城门自动下背' 
 if(call10&&!ride10)return '巨鳐正在靠近'
 if(tideLog.lit)return tideLog.market&4?'鱼灯已送达 · R 回船看贝壳':tideLog.market===2?'把鱼灯送到右边鱼摊 · 按 E':'灯市已开 · 左边找老周 E 接鱼灯'
 let p=centre10,a=mouth10,name='海洞入口'
 if(sealed10(p)||p.z< -49&&p.y< -7){
  if(tideLog.bells!==3){
   let i=tideLog.bells&1?1:0
   if(solo&&!(tideLog.bells&1<<focus8))i=focus8
   a=shell10[i];p=dive10[i];name=tint8(i)+(ride10?'灯 · C 下背':'兔触碰同色贝灯')
  }else if(p.z> -49){a=gate10;name='穿过石拱'}
  else if(!tideLog.met){a=keeper10;name='靠近灯师按 E'}
  else{
   let i=solo?focus8:0
   a=plinth10[i];p=dive10[i];name='同站两灯座 '+Math.floor(hold10*50)+'%'+(solo?' · H 留守，Tab 换兔':'')
  }
 }
 let arrow=(abs(a.x-p.x)<1?'':a.x>p.x?'→':'←')+(abs(a.z-p.z)<1?'':a.z>p.z?'↓':'↑')
 return name+'　'+arrow+' '+Math.round(Math.hypot(a.x-p.x,a.z-p.z))+'m · 深 '+Math.round(-a.y)+'m'
}
function panel10(){
 $('name8').textContent=aim10()
 $('task8').textContent=solo?'WASD · F 下潜 / 空格上浮　Tab 换兔　H '+(auto10?'跟随中':'留守中')+'　C 骑乘　R 回船':'赤 WASD · F / 空格　青 方向键 · 斜杠下潜 / 句号上浮　C 骑乘　R 回船'
 dive10.forEach((p,i)=>$(i?'blue8':'red8').textContent=(solo&&i===focus8?'◆ ':'')+tint8(i)+'兔 '+max(0,-p.y).toFixed(1)+'m　氧 '+Math.ceil(p.air)+'%')
 $('msg8').textContent=subtitle10||(annTime10>0?ann10:dive10.some(p=>p.air<22)?'氧气不足 · 靠近气泡泉或按 R 返航':filmSec10>0?film10==='light'?'千灯入海　·　潮安夜市':'潮安城　·　长夜有灯':log9.won?'C 召唤巨鳐　·　按住 B 回望帆船　·　E 交谈':'游泳可进城　·　解救巨鳐后可召唤　·　B 回望帆船')
 $('exit8').textContent=return10?'取消返航':'返航'
 $('mute8').textContent=quiet?'开声音':'静音'
}
function draw10(dt){
 if(pause8)dt=0
 const a=centre10,m=sealed10(a),size=max(1,1.56/cam.aspect)
 props8();world9()
 sky.visible=surface.visible=sea.visible=true;below.visible=false;abyss10.visible=true
 ship.visible=rig.visible=craft.visible=true;ship.position.copy(pos);ship.rotation.set(.04*sin(t),-heading,.06*sin(t*1.4))
 ship.updateMatrixWorld(true)
 if(call10){
  titan9.visible=true;titan9.position.copy(ray10)
  titan9.rotation.y=ride10?cin10:Math.atan2(a.x-ray10.x,a.z-ray10.z)
  titan9.scale.setScalar(m?.4:.58);titan9.rotation.x=0
 }
 const u=waterMat.uniforms
 u.t.value=t;u.boat.value.set(pos.x,pos.z);u.wake.value=drift10.length()*.07
 sea.position.set(a.x,0,a.z)
 const spread=dive10[0].distanceTo(dive10[1])
 let dist=max(ride10?12:8.1,spread*1.02+3)*size
 let end=V(a.x,a.y+3.45+.18*(dist-8),a.z+dist),point=V(a.x,a.y+1,a.z-1.8)
 if(airtime10<1.65)end.set(a.x+4.2*cos(heading),a.y+4.5,a.z+9)
 if(filmSec10>0&&!return10&&!dive10.some(p=>p.run)){
  if(film10==='city'){end.set(-11+filmSec10*2,-10.8,-48);point.set(-6,-19.6,-67)}
  else{end.set(-6+sin(filmSec10*.61)*3.2,-12.6-.5*filmSec10,-53);point.set(-6,-21,-67)}
 }
 if(a.z< -56&&a.y< -19&&filmSec10<=0){end.y=a.y+4.7;end.z=a.z+6.5;point.y=a.y+1.38}
 if(filmSec10>0&&film10==='light'){end.set(-4+sin(filmSec10)*2,-14,-56);point.set(-6,-22,-67)}
 if(voiceNPC10&&spoken?.channel==='sea'&&+spoken.id[0]>=2&&filmSec10<=0&&a.z< -55&&!return10&&dive10.every(p=>!p.run)){
  const q=voiceNPC10.root.position.clone().add(city10.position)
  end.copy(q).add(V(voiceNPC10===towns10[0]?1.75:2.92*sin(voiceNPC10.root.rotation.y),2.1,voiceNPC10===towns10[0]?3.71:-1.32))
  point.copy(q).add(V(voiceNPC10===towns10[0]?0:.62*sin(voiceNPC10.root.rotation.y),1.34,.15))
 }
 if(down('KeyB')){
  end.set(a.x+1.2,min(-2,a.y-1.7),a.z-3)
  point.copy(pos)
 }
 const smooth=1-Math.exp(-dt*4.2)
 cam.position.lerp(end,smooth);look10.lerp(point,smooth);cam.lookAt(look10)
 sky.position.copy(cam.position);stars.position.copy(cam.position)
 blueMix10=smooth6(-cam.position.y,-1.4,2.2)
 sub=cam.position.y<-.12
 u.cross10.value=1-.77*smooth6(-a.y,.1,2.3)
 S.fog.color.copy(airSky10).lerp(inkSea10,blueMix10)
 S.fog.density=.009+.019*blueMix10
 skyLight.color.setHex(sub?0x90faff:0xffefdc);skyLight.intensity=sub?1.92:1.55
 if(sub)stormCloud.visible=false
 rain.visible=!sub
 local10();gifts10();team10()
 fish.forEach((o,j)=>o.position.set(a.x+8*sin(t*.5+j*.22),a.y+2.7*sin(j+t*.68),a.z-5+5*cos(j)))
 if(!pause8)voiceTick(dt)
 panel10();renderOcean()
}



