// Runtime sequence, using the same skeletons, towns and ocean as gameplay.
const soundtrack=new Audio("return.mp3");soundtrack.preload="auto"
let movie=null,cinemaPause=false
const stage6=group(surface),paperLights=[],pools=[]
stage6.visible=false
for(let i=0;i<68;i++){
 const x=15+sin(i*2.4)*(6+rand()*32),z=6+rand()*44
 let g=group(stage6,x,0,z)
 obj(g,cone,0x853412,0,.12,0,.32,.22,.32).rotation.z=PI
 obj(g,cyl,i%3?0xffab3f:0xff6535,0,.46,0,.183,.52,.183,true)
 glow(g,0xff9518,0,.42,0,1.72,.69)
 paperLights.push(g)
}
for(const home of homes){
 let p=new T.PointLight(0xffab59,3.7,9)
 p.position.copy(home.position);p.position.add(V(-1.9,3.2,2.95));stage6.add(p)
}
const lantern6=group(stage6,15,1,0)
beam(lantern6,wood,.044,V(0,0,0),V(0,2.76,0))
beam(lantern6,gold,.033,V(-.04,2.68,0),V(.72,2.68,0))
lamp(lantern6,.54,2.18,0,.33);glow(lantern6,0xff861f,.54,2.18,0,2.9)
for(const r of cast.crew){
 for(const l of r.limbs){
  for(let j=0;j<2;j++)obj(l.elbow,cyl,gold,0,-.12+j*.046,0,.145,.013,.147)
  for(let j=0;j<3;j++)orb(l.brow,0xffe1bf,l.s*(.032+j*.013),.038,.002,.012,.007,.008)
 }
}
const cutIds=['00','10','31','41','21','22','01','02','11','12']
const at6=[1,5.7,11,16,21.15,26,30.65,35.65,40.6,46]
const end6=54
const smooth6=(s,a,b)=>{const v=clamp((s-a)/(b-a),0,1);return v*v*(3-2*v)}
const mix6=(a,b,u)=>V(...a).lerp(V(...b),u)
function freezeFilm(on){
 cinemaPause=on;if(on)soundtrack.pause();else soundtrack.play().catch(()=>{});$('hold6').textContent=on?'继续':'暂停'
 if(on)tunes.pause();else{movie.stamp=performance.now()}
}
function premiere(real=false){
 if(movie||paused||yard)return
 stop7();$('actions7').hidden=true;parasol7.visible=gulls7.visible=false;afterglow.value=0;hush();keys.clear();started=true;voiceFail=false;tunes.pause();soundtrack.currentTime=0;soundtrack.muted=quiet;soundtrack.play().catch(err=>{if(err.name!=='AbortError')voiceFail=true})
 movie={real,stamp:performance.now(),s:0,cue:-1,oldT:t,oldP:pos.clone(),roots:people.map(n=>[n.root.position.clone(),n.root.rotation.y]),visible:[ship,flotilla,moored,stars,skiff,festival,mount].map(o=>o.visible),oldHeading:heading}
 cinemaPause=false;stage6.visible=true;ship.visible=flotilla.visible=moored.visible=mount.visible=false
 $('hud').hidden=true;$('film6').hidden=false;$('intro6').hidden=true;$('hold6').textContent='暂停'
 speaking=null;talkLeft=msg=0;$('line').textContent=''
 cast.crew.forEach(r=>town.add(r.root))
 cam.fov=43;cam.updateProjectionMatrix()
}
function curtain(){
 let m=movie;if(!m)return;people.forEach(n=>n.hands.forEach(a=>a.rotation.z=0))
 soundtrack.pause();hush();festival.position.y=0;festival.scale.y=1;stage6.visible=false;cinemaPause=false
 $('hud').hidden=false;$('film6').hidden=true
 people.forEach((n,i)=>{n.root.position.copy(m.roots[i][0]);n.root.rotation.y=m.roots[i][1];n.mouth.scale.y=.018})
 ;[ship,flotilla,moored,stars,skiff,festival,mount].forEach((o,i)=>o.visible=m.visible[i])
 t=m.oldT;pos.copy(m.oldP);heading=m.oldHeading;returnTime=-1
 cam.fov=48;cam.updateProjectionMatrix()
 movie=null;keys.clear();weather(0);waterMat.uniforms.storm.value=rainfall
 cast.crew.forEach(r=>(port?port.g:land?town:ship).add(r.root))
 update(0);draw(.01);camera(1);music()
 cast.crew.forEach(r=>{r.neck.rotation.z=0;r.limbs.forEach(l=>{if(l.armRest)l.arm.position.copy(l.armRest)})});if(m.real)say('灯火归舟 · 获得平安结，杉木已补给',3.8)
}
function gesture6(s){
 const step=smooth6(s,6.2,9.8),hug=smooth6(s,39.7,42.1)-smooth6(s,45.5,47.4)
 const hold=smooth6(s,5.4,6.7)-smooth6(s,39.25,40.4)+smooth6(s,47.4,49)
 const apart=.89-.36*smooth6(s,5.5,6.85)-.25*hug
 const z=1.03+step*2
 cast.crew.forEach((r,i)=>{
  let sign=i?1:-1
  pose[i]({x:sign*apart,z:z+sign*.11*hug,height:.08,turn:0,walk:s>6.3&&s<9.8?.83:0,phase:s*8+i,action:false},t)
  r.root.rotation.set(0,-sign*(.17+hug*1.37+.36*(smooth6(s,34,36)-smooth6(s,39,40))),0)
  r.neck.rotation.z=-.78*hug;r.head.rotation.z=sign*(.075+.15*hug);r.head.rotation.x=.04*sin(s*2)+hug*.12
  r.head.rotation.y=-sign*.16*sin(s*1.3)+.62*hug
  r.chest.rotation.z=sign*.035*sin(2*s+i)
  for(let l of r.limbs){l.eye.scale.y*=1-.9*hug;l.ear.rotation.z+=l.s*.15*hug;l.tip.rotation.x+=.15*sin(3*s+i)}
  r.root.updateWorldMatrix(true,true)
  for(let l of r.limbs){
   const inside=l.s===-sign
   let hand=l.hand.getWorldPosition(V())
   if(inside)hand.lerp(town.localToWorld(V(sign*.043,.68+.04*sin(s*3),z+.18)),hold)
   if(!l.armRest)l.armRest=l.arm.position.clone()
   l.arm.position.copy(l.armRest);l.arm.position.z+=.11*hug
   const reach=town.localToWorld(V(-sign*.177,.77+.068*sign,z+l.s*sign*.315))
   hand.lerp(reach,hug)
   if(hug>0||inside&&hold>0){
    cast.ik(l.arm,l.elbow,l.hand,hand,V(.12*sign,-.7,l.s*sign*.42))
    for(let d of l.digits)d.tip.rotation.x=.68*(hug+hold)
   }
  }
  r.deform()
 })
}
function shot6(s){
 let u,a,b,f=40
 if(s<5.5){
  u=s/5.5;a=mix6([6,2,32],[9,3.7,24],u);b=skiff.position.clone().add(V(0,1.64,0));f=46
 }else if(s<10.9){
  u=(s-5.5)/5.4;a=mix6([13.9,2.88,2.31],[16.7,2.65,3.32],u);b=V(15,2.08,-3+2*smooth6(s,6.2,9.8));f=35
 }else if(s<21){
  let i=s<15.95?1:2;u=(s-(i===1?10.9:15.95))/5.05
  let o=homes[i].position
  a=o.clone().add(V((i===1?1:-1)*(1.62-u),1.98,4.16-.42*u));b=o.clone().add(V(0,1.4,.02));f=37
 }else if(s<25.9){
  u=(s-21)/4.9;a=mix6([18,3.65,3.9],[18.55,3.15,4.76],u);b=people[0].root.getWorldPosition(V()).add(V(0,1.29,0));f=35
 }else if(s<30.5){
  u=(s-25.9)/4.6;a=mix6([10,4.1,-3.4],[11.3,3.26,-1.2],u);b=skiff.position.clone().add(V(0,1.45,0));f=37
 }else if(s<39.94){
  u=(s-30.5)/9.44;a=mix6([16.12,2.62,3.2],[14,2.51,2.43],u);b=V(15,2.1,-1);f=35
 }else if(s<46){
  u=(s-39.94)/6.06;a=V(15+3.6*sin((u-.5)*.92+.31),2.6,-1+3.6*cos((u-.5)*.92+.31));b=V(15,2.1,-1);f=42
 }else{
  u=smooth6(s,46,53.8);a=mix6([16,3,4.3],[29,15,23],u);b=V(15,2,-1+u*3);f=41+u*7
 }
 cam.fov=f;cam.updateProjectionMatrix();cam.position.copy(a);cam.lookAt(b)
 sky.position.copy(cam.position);stars.position.copy(cam.position)
}
function filmDraw(s,dt){
 if(s>=end6){curtain();return}
 const dark=smooth6(s,0,4)
 t=105+s*.42;cycle=t*PI/120;rainfall=0;nightfall=.66+.34*dark
 pos.set(15,0,6);heading=0;sub=false
 surface.visible=sea.visible=sky.visible=stars.visible=skiff.visible=true
 stormCloud.visible=below.visible=beacon.visible=false
 festival.visible=s>24
 festival.position.y=-1.1*(1-smooth6(s,24,25.4))
 festival.scale.y=smooth6(s,24,24.9)
 const u=waterMat.uniforms;u.t.value=t;u.storm.value=0;u.night.value=nightfall;u.wake.value=0
 sky.material.uniforms.night.value=nightfall;sky.material.uniforms.storm.value=0;sea.position.set(15,0,7)
 S.fog.density=.012;skyLight.intensity=1.3;sun.intensity=1.54
 atmosphere(dt);S.fog.color.setHex(0x233558)
 const q=smooth6(s,0,32)
 skiff.position.set(17+6*(1-q),wave(17,6,t)*.52+.2,5.94+(1-q)*19)
 skiff.rotation.set(.044*sin(t),.25+q*.36,.035*cos(t));welcome.rotation.z=.67+.45*sin(s*4)
 paperLights.forEach((g,i)=>{g.position.y=wave(g.position.x,g.position.z,t)+.19;g.visible=i<s*3.1;g.rotation.z=sin(s*2+i)*.14})
 lantern6.position.set(12.85,1.1,-1.22)
 people.forEach((n,i)=>{
  const run=i===0?smooth6(s,20,25):0
  n.root.visible=true;n.root.position.set(i?0:2.45,.09,i?0:run*3.9)
  n.root.rotation.y=.12*sin(s+i);n.mark.visible=false;n.body.position.y=.61+.017*sin(s*3)
  n.hands.forEach((a,j)=>{a.rotation.x=i?-.65+.21*sin(s*3+j):-1.16*run;a.rotation.z=i?0:j?-.42*run:.42*run;n.legs[j].rotation.x=i?0:.53*sin(9*s+j*PI)*sin(run*PI)})
  n.face.rotation.x=.064*sin(s*2);n.mouth.scale.y=.017
 })
 gesture6(s);ground7()
 const index=at6.reduce((b,x,i)=>s>=x?i:b,-1)
 if(index!==movie.cue){
  movie.cue=index
  if(index>=0)people.forEach(n=>n.mouth.scale.y=.018)
 }
 let caption=''
 if(index>=0&&s-at6[index]<cues[cutIds[index]][1]){
  let id=cutIds[index];caption=speakerNames[id[0]]+'　'+cues[id][0]
 }
 $('sub6').textContent=caption
 $('credit6').style.opacity=String(smooth6(s,49.4,51.2))
 $('credit6').textContent='灯 火 归 舟'
 $('shade6').style.opacity=String(1-smooth6(s,0,1.2)+smooth6(s,52.5,54))
 if(index>=0)animateVoice(cutIds[index],s-at6[index]);shot6(s);renderOcean()
}
function projector(now){
 if(cinemaPause)return
 let dt=max(0,(now-movie.stamp)/1000);movie.stamp=now;movie.s=soundtrack.ended?end6:voiceFail?movie.s+dt:soundtrack.currentTime
 filmDraw(movie.s,dt)
}

