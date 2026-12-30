const tideLog={bells:0,met:false,lit:false,city:false,ride:false,market:0}
const dive10=[V(),V()],centre10=V(),ray10=V(),look10=V(),drift10=V()
const mouth10=V(-6,-15,-25),gate10=V(-6,-17,-51),keeper10=V(-6,-24.8,-60)
let auto10=true,return10=false,ride10=false,call10=false,join10=false,airtime10=0,clock10=0,film10='',filmSec10=0,cin10=0,exitTime10=0,greeting10=false,hold10=0
let subtitle10='',utter10=[],talkTime10=0,ann10='',annTime10=0,voiceNPC10=null
const as10=()=>mode8==='sea10'
const sealed10=p=>p.z< -25&&p.z> -49&&Math.hypot(p.x+6,p.y+15)<7
const dock10=()=>V(pos.x,-.87,pos.z)
function notice10(s){ann10=s;annTime10=2.6}
function cue10(...ids){utter10.push(...ids);speech10(0)}
function speech10(dt){
 talkTime10-=dt
 if(talkTime10>0)return
 if(spoken?.channel==='sea'&&!spoken.audio.ended&&!spoken.audio.paused&&talkTime10>-.85)return
 subtitle10=''
 if(!utter10.length)return
 let id=utter10.shift()
 pronounce(id);spoken.channel='sea'
 let c=cues[id];subtitle10=(['赤兔','青兔','灯师阿棠','老周','鱼娘'][+id[0]])+'　'+c[0];talkTime10=c[1]+.23
}
function waterEntry10(){
 if(riding||land||port||over)return
 const v=speed;stage8('sea10')
 started=true;music();focus8=0;auto10=true;ride10=call10=join10=return10=false
 airtime10=clock10=annTime10=hold10=exitTime10=filmSec10=talkTime10=0
 utter10=[];subtitle10=film10='';greeting10=false
 drift10.set(sin(heading)*v,0,-cos(heading)*v)
 ray10.copy(titan9.position)
 look10.copy(focus5)
 dive10.forEach((p,i)=>{
  p.copy(pos);p.air=100;p.yaw=PI-heading;p.run=0;p.track=[];p.vel=V()
  p.start=V((i?1:-1)*.79,.31,1.09).applyAxisAngle(V(0,1,0),-heading).add(pos)
  p.copy(p.start)
 })
 centre10.copy(pos)
 waterMat.transparent=true;waterMat.depthWrite=false;waterMat.needsUpdate=true
 cue10('0u0','1u0')
}
function stop10(){
 rain.visible=true;abyss10.visible=false;waterMat.transparent=false;waterMat.depthWrite=true;waterMat.needsUpdate=true
 waterMat.uniforms.cross10.value=1
 search10.forEach(g=>g.visible=false)
 exit9();sub=false;ride10=call10=return10=false
 titan9.scale.setScalar(1);titan9.rotation.set(0,0,0)
 world9();leave8()
}
function nearest10(p){return min(...dive10.map(a=>a.distanceTo(p)))}
function contact10(){
 if(airtime10<1.3||return10)return
 if(ride10){unseat10();return}
 if(dive10.every(p=>p.distanceTo(dock10())<5.5)){exitTime10=.81;return}
 let n=-1,best=4.45
 towns10.slice(0,3).forEach((a,i)=>{
  let q=a.root.position.clone().add(city10.position)
  const distance=solo?dive10[focus8].distanceTo(q):nearest10(q)
  if(distance<best){n=i;best=distance}
 })
 if(n!==-1){
  if(utter10.length||talkTime10>0)return notice10('请等对方说完')
  voiceNPC10=towns10[n]
  if(n===0){
   if(!tideLog.met){tideLog.met=true;cue10('2u0')}
   cue10(tideLog.lit?(tideLog.market&4?'2u4':'2u5'):tideLog.bells===3?'2u2':'2u1')
   if(tideLog.bells===3&&!tideLog.lit)cue10('0u4')
  }else{
   if(n===1){
    if(!tideLog.lit)cue10('3u0')
    else if(tideLog.market&4)cue10('3u2')
    else{if(!tideLog.market)cue10('3u3');cue10('3u1');tideLog.market=2}
   }else if(tideLog.market===2){
    cue10('4u1','4u2');tideLog.market=6;planks=min(8,planks+1);bell8(1)
   }else cue10(tideLog.market&4?'4u3':'4u0')
  }
  save();return
 }
 notice10('靠近居民按 E · 返回帆船按 R')
}
function unseat10(){
 if(ride10)dive10.forEach((p,i)=>{p.copy(ray10);p.x+=i?1.53:-1.53;p.y=min(-.71,p.y+1.44)})
 join10=ride10=call10=false
}
function hail10(){
 if(!log9.won)return notice10('先在旧港解救巨鳐 · 可游泳抵达古城')
 if(ride10||call10){unseat10();return}
 if(centre10.z< -54)return notice10('古城内请步行或游泳 · 游回城门再召唤')
 if(dive10[0].distanceTo(dive10[1])>8)return notice10('两人相距较远，先靠近同伴')
 call10=true;join10=false;bell8(1);cue10("0u2")
}
function key10(e){
 let k=e.code
 if(!mode8&&k==='KeyZ'){
  e.stopImmediatePropagation();e.preventDefault()
  if(!e.repeat)waterEntry10()
  return true
 }
 if(!as10())return false
 e.preventDefault();e.stopImmediatePropagation()
 if(e.repeat)return true
 if(k==='KeyP'){pauseTale8();return true}
 if(pause8)return true
 if(k==='Escape'||k==='KeyR'){
  if(airtime10>=1.3){unseat10();return10=!return10;keys.clear();filmSec10=0;annTime10=0}
  return true
 }
 if(k==='Enter'){hush();talkTime10=filmSec10=0;utter10=[];subtitle10='';return true}
 if(return10||airtime10<1.25)return true
 keys.add(k)
 if(k==='KeyE')contact10()
 if(k==='KeyC')hail10()
 if(k==='Tab'&&solo)focus8=1-focus8
 if(k==='KeyH'&&solo){auto10=!auto10;notice10(auto10?'同伴自动跟随':'同伴原地等候')}
 return true
}
function sensible10(v,prev){
 v.x=clamp(v.x,-81,81);v.z=clamp(v.z,-90,60)
 v.y=clamp(v.y,abs(v.x+6)<19&&v.z< -50&&v.z> -80?-24.8:-30.6,-.68)
 if(v.z< -25&&v.z> -49){
  let d=Math.hypot(v.x+6,v.y+15)
  if(d>6.86&&d<12.2)return false
 }
 for(let [x,z,r,h] of hazards10)if(v.y< -25+h&&abs(v.x-x)<r&&abs(v.z-z)<r)return false
 if(v.y> -3&&coast.some(([x,z,r])=>Math.hypot(v.x-x,v.z-z)<r-.2))return false
 return true
}
function swim10(p,delta){
 for(let k of ['x','z','y']){
  const q=p.clone();q[k]+=delta[k]
  if(sensible10(q,p))p.copy(q)
 }
}
function controls10(i){
 const other=i&&!solo
 return V(other?axis('ArrowRight','ArrowLeft'):axis('KeyD','KeyA'),other?axis('Period','Slash'):axis('Space','KeyF'),other?axis('ArrowDown','ArrowUp'):axis('KeyS','KeyW')).normalize()
}
function logPath10(p){
 const last=p.track.at(-1)
 if(!last||p.distanceTo(last)>.53)p.track.push(p.clone())
}
function advance10(p,i,dt){
 let v=controls10(i)
 const shadow=solo&&focus8!==i
 if(shadow){
  v.setScalar(0)
  if(auto10&&!(tideLog.met&&tideLog.bells===3&&!tideLog.lit&&p.distanceTo(plinth10[i])<2.24)){
   const leader=dive10[1-i],d=leader.distanceTo(p)
   if(d>2.3){
    const target=leader.track.slice(-60).find(q=>q.distanceTo(p)<1.22)
    v.copy(leader).sub(p).normalize()
    if(target&&d>3.45){let a=leader.track.indexOf(target);v.copy(leader.track[min(a+3,leader.track.length-1)]).sub(p).normalize()}
   }
  }
 }
 const old=p.clone()
 if(v.x||v.z)p.yaw=Math.atan2(v.x,v.z)
 p.run=v.length()
 if(sealed10(p)&&v.lengthSq()>.01)v.z-=.027
 p.vel.lerp(v.multiplyScalar(shadow?8.9:7.4),1-Math.exp(-dt*12))
 swim10(p,p.vel.clone().multiplyScalar(dt))
 if(p.distanceTo(dive10[1-i])>15&&p.distanceTo(dive10[1-i])>old.distanceTo(dive10[1-i])){p.copy(old);notice10('离得太远了 · 等等同伴')}
 logPath10(p)
 const supply=p.y> -1.65||springs10.some(a=>p.distanceTo(a)<2.65)||p.z< -52&&abs(p.x+6)<18
 p.air=clamp(p.air+dt*(supply?34:-(log9.choice===1?.59:.91)-p.run*.15),0,100)
 if(p.air<=0){unseat10();return10=true;notice10('应急气囊已启动 · 沿原路返回');p.air=35}
}
function rewind10(dt){
 let arrived=true
 for(let p of dive10){
  let distance=dt*12
  while(distance>.001){
   let goal=p.track.at(-1)||dock10(),d=p.distanceTo(goal)
   if(d>distance){p.lerp(goal,distance/d);arrived=false;break}
   p.copy(goal);distance-=d
   if(!p.track.length)break
   p.track.pop()
  }
  p.run=1;p.air=min(100,p.air+dt*3)
 }
 if(arrived)exitTime10=.81
}
function glide10(dt){
 if(!ride10){
  cin10=PI
  const target=centre10.clone();target.y-=1.68
  ray10.lerp(target,min(1,dt*max(1.7,15/max(1,target.distanceTo(ray10)))))
  if(ray10.distanceTo(target)<.53){
   ride10=true;join10=true;tideLog.ride=true;save();cue10('1u2')
  }
  return
 }
 const v=controls10(0)
 if(!solo)v.add(controls10(1)).normalize()
 if(v.x||v.z)cin10=Math.atan2(v.x,v.z)
 swim10(ray10,v.multiplyScalar(dt*12.6))
 ray10.y=min(-2.48,ray10.y)
 if(ray10.z< -54){ray10.z=-54;unseat10();notice10('巨鳐停在城门外，向前游进灯市');return}
 dive10.forEach((p,i)=>{
  p.copy(ray10);p.x+=(i?1:-1)*.91*cos(cin10);p.z-=(i?1:-1)*.91*sin(cin10)
  p.y+=sealed10(ray10)?.57:.84;p.yaw=cin10;p.air=min(100,p.air+dt*4);p.run=0;logPath10(p)
 })
}
function story10(dt){
 const a=dive10[0],b=dive10[1]
 if(a.distanceTo(b)<2.65&&abs(a.air-b.air)>1){let n=Math.sign(a.air-b.air)*5*dt;a.air-=n;b.air+=n}
 if(!greeting10&&sealed10(centre10)){
  greeting10=true;cue10('1u1',...(tideLog.bells===3?[]:['0u1']))
 }
 shell10.forEach((p,i)=>{
  if(!(tideLog.bells&1<<i)&&dive10[i].distanceTo(p)<2.37){
   tideLog.bells|=1<<i;bell8(i);save();notice10(tideLog.bells===3?'两盏贝灯已亮 · 前往潮安城':'点亮了'+tint8(i)+'色贝灯')
  }
 })
 if(!tideLog.city&&centre10.z< -50&&abs(centre10.x+6)<15&&centre10.y< -9){
  tideLog.city=true;film10='city';filmSec10=4.6;cue10('0u3','1u3');save()
 }
 if(tideLog.met&&tideLog.bells===3&&!tideLog.lit){
  const together=dive10.every((p,i)=>p.distanceTo(plinth10[i])<2.46)
  hold10=clamp(hold10+(together?dt:-dt*2),0,2)
  if(hold10===2){
   voiceNPC10=towns10[0];tideLog.lit=true;film10='light';filmSec10=6;cue10('1u4','2u3','0u5','1u5');bell8(1);save()
  }
 }
}
function tick10(dt){
 t+=dt;clock10+=dt;airtime10+=dt;annTime10-=dt;filmSec10-=dt
 speech10(dt)
 if(clock10>4){save();clock10=0}
 let next=pos.clone().addScaledVector(drift10,dt)
 if(!blocked(next.x,next.z)&&abs(next.x)<80&&next.z> -87&&next.z<58)pos.copy(next)
 drift10.multiplyScalar(Math.exp(-dt*1.5))
 pos.y=wave(pos.x,pos.z,t)
 if(exitTime10>0){
  exitTime10-=dt
  if(exitTime10<=0){stop10();return}
  dive10.forEach((p,i)=>p.lerp(V((i?1:-1)*.79,.31,1.09).applyAxisAngle(V(0,1,0),-heading).add(pos),min(1,dt*6)))
 }else if(airtime10<1.3){
  const a=airtime10/1.3
  dive10.forEach((p,i)=>{
   let s=i?1:-1
   p.copy(p.start).lerp(V(s*3.1,-1.15,-.92).applyAxisAngle(V(0,1,0),-heading).add(pos),a)
   p.y+=2.34*4*a*(1-a)
  })
 }else if(return10)rewind10(dt)
 else{
  if(!ride10)dive10.forEach((p,i)=>advance10(p,i,dt))
  centre10.lerpVectors(...dive10,.5)
  if(call10)glide10(dt)
  story10(dt)
 }
 centre10.lerpVectors(...dive10,.5)
}

