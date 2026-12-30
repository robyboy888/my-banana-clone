const focus5=V()
function camera(k){
 const c=cos(heading),s=sin(heading)
 let reach=riding?14:over?13:11.7,side=riding?9:over?2:4.45
 let y=pos.y+(riding?6.6:over?8:5.7)
 if(!sub&&!land){
  for(let n=1;n<=12;n++){
   let f=n/12
   if(blocked(pos.x+(-s*reach+c*side)*f,pos.z+(c*reach+s*side)*f)){
    y+=cave?1:5;reach*=max(.45,f);side*=.46;break
   }
  }
 }
 const dest=V(pos.x-s*reach+c*side,y,pos.z+c*reach+s*side)
 let look=V(pos.x+s*3+c*(over?2.6:1),pos.y+(riding?2.3:1.52),pos.z-c*3+s*(over?2.6:1))
 if(sub&&pos.z< -50){
  dest.set(pos.x-s*11+c*4.7,pos.y+7.3,pos.z+c*11+s*4.7)
  look.set(pos.x+s*6+1.6*c,pos.y+2.45,pos.z-c*6+1.6*s)
 }
 if(land){dest.set(15,8.7,8);look.set(15,1.6,-4)}
 if(port){dest.set(port[1]+1.75,8.3,port[2]+8.5);look.set(port[1],1.48,port[2])}
 if(cave&&!land){dest.set(-38-s*3.3,6.4,pos.z+c*8.4);look.set(pos.x+s*1.2,2.1,pos.z-c*2)}
 faceCam(dest,look,c,s);camera7(dest,look);cam.position.lerp(dest,k);focus5.lerp(look,k);cam.lookAt(focus5)
 sky.position.copy(cam.position);stars.position.copy(cam.position)
}
function draw(dt){if(as10())return draw10(dt);if(mode8.endsWith('9'))return draw9(dt)
 if(mode8)return adventureDraw8(dt);props8();world9();prize10.visible=!!(tideLog.market&4)
 sub=riding&&pos.y< -2
 const u=waterMat.uniforms
 u.lampOn.value=(parts&4)&&!riding?1:0;u.t.value=t;u.night.value=nightfall;u.boat.value.set(pos.x,pos.z);u.wake.value=land?0:min(1,abs(speed)*.18);u.bow.value.set(sin(heading),cos(heading))
 sky.material.uniforms.night.value=nightfall;sky.material.uniforms.storm.value=u.storm.value
 sky.visible=surface.visible=sea.visible=!sub;sea.position.set(pos.x,0,pos.z);below.visible=sub
 stars.visible=!sub&&nightfall>.58&&rainfall<.25
 sun.position.set(42*sin(cycle),10+26*cos(cycle),-29)
 sun.intensity=sub?2.5:2.18-1.5*nightfall-.48*rainfall
 skyLight.color.setHex(sub?0x65e3ff:0xffefdc);skyLight.intensity=sub?1.93:1.69-nightfall*.66
 S.background=new T.Color(0x06344c);S.fog.color.setHex(sub?0x07445b:nightfall>.6?0x373963:rainfall>.5?0x60778b:0xffddbb)
 S.fog.density=sub?.027:.009+rainfall*.014
 stormCloud.visible=rainfall>.1&&!sub&&!cave
 rain.position.copy(pos);rain.material.opacity=rainfall*.83
 for(let j=1;j<drops.length;j+=3)drops[j]=((j*19.2-t*21)%34+34)%34-13
 rainGeo.attributes.position.needsUpdate=true
 clouds.position.x=sin(t*.066)*23;gem.visible=!(charted&2);gem.rotation.y=t;gem.position.y=2+.4*sin(t*2)
 prize.visible=!(charted&8)
 mount.position.set(34,.15+.3*sin(t),-39)
 if(riding)mount.position.copy(pos)
 mount.rotation.y=riding?-heading:sin(t*.58)*.18
 mount.rotation.x=riding?.06*sin(t*2):.04*cos(t)
 mount.children[0].rotation.x=.31*sin(t*2)
 moored.visible=riding&&D(anchor.x,anchor.z)>10;moored.position.copy(anchor);moored.position.y=wave(anchor.x,anchor.z,t)
 ship.position.copy(pos);ship.rotation.order='YXZ';ship.rotation.set(riding?0:pitch,-heading,riding?0:roll)
 craft.visible=!riding;wing.visible=false;rig.visible=!port;helm.rotation.z=-turn
 patches.visible=hull<100;sail.rotation.y=trim-.5;billow(t,1-abs(trim-ideal))
 cast.crew.forEach((r,i)=>{
  if(!land){
   pose[i]({x:i?.79:-.79,z:riding?.25:1.09,height:riding?1.56:.31,ground:1,turn:(i?-.21:.21)+turn*.24,action:!!(song||repair||over||riding||abs(turn)>.2),walk:riding?.23:0,phase:t*4+i},t)
   r.root.rotation.x=riding?.26+.08*sin(t*3):0
  }
 })
 if(sub){
  rays.position.set(pos.x,-10,pos.z+90)
  fish.forEach((o,j)=>o.position.set(pos.x+12*sin(t*.54+j*.2),pos.y+5*sin(j*.2+t*.68),pos.z-6+7*cos(j)))
  for(let j=0;j<600;j++){bubbles[j*3]=pos.x+sin(j*36)*15;bubbles[j*3+1]=pos.y-12+(j*.82+t*1.7)%23;bubbles[j*3+2]=pos.z+cos(j*17)*18}
  bg.attributes.position.needsUpdate=true
 }
 tideDraw(dt);perform(dt);relicDraw(dt);beacon.visible=false;atmosphere(dt);actFive();act7();voiceTick(dt);ground7();camera(1-Math.exp(-dt*7));renderOcean()
}
arch.visible=palace.visible=reef.visible=whale.visible=beacon.visible=sonar.visible=spark.visible=false
vortex.forEach(g=>g.visible=false)
target=route9
if(webQuery.has('port9'))pos.set(12,0,-32)
try{
 const data=JSON.parse(localStorage.getItem(book)||(!demo10&&localStorage.getItem(prior10))||'null')
 if(demo10&&!data){pos.set(-6,0,-12);speed=4;log9.won=true;log9.choice=1;log9.door=true;log9.rings=7;log9.handle=log9.map=log9.seen=true}
 if(data&&Number.isFinite(data.x)){
  if(data.tideLog)Object.assign(tideLog,data.tideLog);if(data.log9)Object.assign(log9,data.log9);if(data.tale8)Object.assign(tale8,data.tale8);if(data.bond)Object.assign(bond,data.bond);pos.set(data.x,0,data.z);({heading,t,hull,planks,charted,lastTrade,lights,charm,target,plans,parts,echoes,letter=0}=data)
 }
}catch{}
$('story').href='ocean.html?'+(solo?'solo':'duo')+'&resume'
aim8();togetherUI();labels();say(demo10?'潮下万家 · 已救援体验档　W 航行时按 Z 跳海':'潮下万家 · Z 跳海　G 旧港救援　N 第十三声钟',6)
update(0);camera(1);draw(.01)
let last=performance.now()
function frame(now){let dt=clamp((now-last)/1000,0,.075);last=now;if(movie)projector(now);else if(!paused){update(dt);draw(dt)}requestAnimationFrame(frame)}
requestAnimationFrame(frame)
