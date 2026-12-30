const town=group(surface,15,1,-4),shops=[-4,0,4],lit=[],colors=[0xc53629,0x067876,0xea8128]
box(town,wood,0,-.44,0,14,.8,11)
for(let j=-10;j<=10;j++)box(town,j%2?0xa15333:0xc77343,0,0,j*.51,14,.11,.49)
for(let j=-6;j<=6;j+=2){
 obj(town,cyl,wood,j,-1,5.22,.19,3,.19)
 obj(town,cyl,gold,j,.44,5.22,.21,.12,.21)
 obj(town,stone,0x435569,j,-1.5,1,2,1.45,4.8)
}
pagoda(town,0,-.4,-8,1.25,4)
shops.forEach((x,i)=>{
 let g=group(town,x,0,-3.65)
 for(let s of [-1,1]){
  beam(g,wood,.093,V(1.74*s,0,1),V(1.74*s,3.5,1))
  lamp(g,1.52*s,2.21,1.26,.31)
  for(let k=0;k<18;k++)box(g,k%5?colors[i]:ivory,k*.217-1.84,3.24,s*.76,.222,.13,1.77).rotation.x=s*.39
 }
 box(g,gold,0,3.62,0,4,.13,.16)
 box(g,wood,0,.58,.86,3.4,1.15,.88)
 for(let j=0;j<3;j++){
  box(g,0xe8ab58,j-1,1.16,.88,.94,.13,.73)
  for(let k=0;k<9;k++)orb(g,[0xff9734,0x76ceaa,0xee5961][i],j-1+(k%3-1)*.26,1.34,.88+(Math.floor(k/3)-1)*.21,.129,.13,.11)
 }
 orb(g,0x424960,0,.96,-.21,.45,.87,.45);orb(g,0xffbc85,0,1.98,-.21,.39)
 obj(g,cone,0xc48939,0,2.39,-.21,.69,.41,.69)
 for(let s of [-1,1])orb(g,wood,s*.14,2,.15,.042)
 lit.push(glow(town,0xffc154,x,2,-2,5))
})
for(let s of [-1,1]){
 for(let k=0;k<3;k++){
  let x=6.64*s,z=-.6+k*1.79
  obj(town,cyl,wood,x,.41,z,.56,.82,.56)
  for(let y of [.17,.65])obj(town,cyl,gold,x,y,z,.57,.055,.57)
  if(!k){beam(town,wood,.063,V(x,0,z),V(x,3,z));lamp(town,x,2.58,z,.36)}
 }
}
for(let i=-10;i<=10;i++){
 let x=i*.64,y=4.14+.013*x*x
 beam(town,wood,.023,V(x,y,-2),V(x+.64,4.14+.013*(x+.64)**2,-2))
 if(i%2===0)lamp(town,x,y-.31,-2,.23)
}
for(let x of [-6.4,6.4])beam(town,wood,.07,V(x,0,-2),V(x,5,-2))
for(let j=0;j<3;j++)box(town,gold,-5,.071,2+j*.32,1.7,.02,.095)
batch(town)
const ribbon=[]
cast.crew.forEach((r,i)=>{
 let g=group(r.chest,0,0,-.28);ribbon.push(g)
 for(let s of [-1,1]){
  orb(g,i?teal:red,.13*s,0,0,.17,.095,.09).rotation.z=s*.4
  box(g,i?0x41ccbf:0xf35124,.11*s,-.24,0,.088,.52,.036).rotation.z=s*.22
  orb(g,gold,.17*s,-.48,0,.06)
 }
 const pin=group(r.head,i?-.38:.38,.32,.31)
 for(let j=0;j<5;j++)orb(pin,i?0x5bede1:0xff7957,.081*cos(j*1.257),.081*sin(j*1.257),0,.065,.062,.047)
 orb(pin,gold,0,0,.052,.056)
})
const jumper=whale.clone(),foam=group(surface),ringSea=obj(surface,hoop,ivory,0,0,0)
surface.add(jumper);jumper.scale.setScalar(1.53);ringSea.rotation.x=PI/2
const spray=new T.InstancedMesh(ball,new T.MeshBasicMaterial({color:0xd4ffff}),96),dummy=new T.Object3D()
foam.add(spray)
const rope=obj(S,cyl,gold,0,0,0),walkers=[V(),V()]
let land=false,lights=0,charm=false,over=0,haul=0,safe=0,roll=0,pitch=0,leap=0,origin=V(),brace=false
const dock=()=>act===0&&Math.hypot(pos.x-6,pos.z+2)<4.2
function clearTide(){
 land=false;over=haul=safe=roll=pitch=leap=0;brace=false
}
function interact(){
 if(!land&&dock()){
  land=true;speed=turn=0;walkers[0].set(-5,0,2);walkers[1].set(-4,0,3)
  say('潮生集 · 走近三家摊铺，点灯换平安结');return
 }
 if(!land)return
 let a=walkers[0]
 if(a.x<-3.3&&a.z>1){land=false;labels();say('开船啦！');return}
 walkers.forEach((p,j)=>shops.forEach((x,i)=>{
  if(Math.hypot(p.x-x,p.z+2)>2.25||lights&(1<<i))return
  lights|=1<<i;note(530+i*120);if(lights===7)charm=true
  say(charm?'三灯齐明 · 获得平安结，可抵一次落水':['橘灯照夜，顺风归家。','碧灯照水，平安渡海。','花灯照路，莫忘故乡。'][i]);save()
 }))
}
function island(dt){
 if(!guiding())walkers.forEach((p,i)=>{
  let a=walkers[0],ai=i&&solo
  let x=ai?clamp(a.x+1-p.x,-1,1):i?axis('ArrowRight','ArrowLeft'):axis('KeyD','KeyA')
  let z=ai?clamp(a.z+.6-p.z,-1,1):i?axis('ArrowDown','ArrowUp'):axis('KeyS','KeyW')
  p.x=clamp(p.x+x*dt*4.7,-6.3,6.3);p.z=clamp(p.z+z*dt*4.7,-1.65,4.44)
  p.run=Math.hypot(x,z);if(p.run)p.yaw=Math.atan2(x,z)
 })
 $('act').textContent='潮生集';$('task').textContent='点亮三盏灯　'+shops.map((_,i)=>lights&1<<i?'◆':'◇').join('　')
 $('keys').innerHTML='赤兔 WASD　青兔 '+(solo?'自动跟随':'方向键')+'<br>E 点灯　左下码头 E 回船'
 $('bearing').textContent=walkers[0].x<-3.3&&walkers[0].z>1?'E 回船':'靠近摊位按 E'
}
function fall(){
 if(safe||over)return
 safe=3
 if(charm){charm=false;save();say('平安结替青兔挡住了浪！');return}
 stop7();over=1;haul=0;speed=turn=0;note(115);say('青兔：拉我一把！')
}
function swell(dt){
 safe=max(0,safe-dt);leap=max(0,leap-dt)
 brace=act===1&&down('Space')
 const u=waterMat.uniforms.storm;u.value=lerp(u.value,+(act===1),1-Math.exp(-dt*1.65))
 if(act!==1)return false
 const w=(x,z)=>wave(pos.x+x,pos.z+z,t)
 roll=lerp(roll,clamp(Math.atan((w(1.5,0)-w(-1.5,0))/3),-.85,.85)*(brace?.37:1),1-Math.exp(-dt*6))
 pitch=lerp(pitch,Math.atan((w(0,-2)-w(0,2))/4),1-Math.exp(-dt*5))
 if(!brace&&w(0,0)>1.55&&(abs(speed)>6||abs(roll)>.49))fall()
 if(!over)return false
 pos.y=w(0,0);over+=dt;haul=clamp(haul+dt*(down('KeyF')&&(solo||down('Slash'))?.59:-.12),0,1)
 $('bearing').textContent='救援 '+Math.floor(haul*100)+'%'
 $('task').textContent='赤兔按住 F 收绳'+(solo?' · 青兔已抓绳':' · 青兔同时按住 / 抓绳')
 if(haul>=1){over=0;safe=5;labels();note(745);say('赤兔：抓稳了，我们一起过！')}
 return true
}
