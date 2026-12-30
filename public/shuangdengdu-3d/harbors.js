const ports=[['松风岛',-35,38,1],['霞织岛',49,-4,2]]
let port=null,plans=0,parts=0,echoes=0,work=0,song=0,yard=false,arrival=0,depart=0
const plansText=['铁木龙骨','霞光三角帆','王城潮灯'],costs=[2,2,3]
for(const p of ports){
 const [name,x,z,bit]=p,g=group(surface,x,1,z),loom=bit===2
 p.g=g
 stops.splice(stops.length-1,0,[name,x,z+7,0])
 box(g,0x583b30,0,-.56,0,14,1,9)
 for(let i=0;i<23;i++)box(g,i%3?0xad633c:0x914634,0,0,-4.28+i*.39,14,.12,.37)
 for(let side of [-1,1]){
  for(let k=0;k<6;k++){
   obj(g,stone,0x305b5d,side*(6+sin(k)),.1,k*1.72-4,1.7,1.45,1.34)
   if(k%2)for(let j=0;j<3;j++)obj(g,cone,0x1f6453,side*6,1.6+j*.73,k*1.72-4,1.6-j*.36,2.4,1.6-j*.36)
  }
  for(let k=0;k<3;k++){
   let u=side*(2+k*1.6)
   obj(g,cyl,wood,u,0,4.22,.14,1.64,.14)
   obj(g,cyl,gold,u,.78,4.22,.16,.16,.16)
   beam(g,wood,.115,V(u,0,-2.8),V(u,4.4,-2.8))
   lamp(g,u,3.02,-2.35,.36)
  }
  for(let i=0;i<30;i++)box(g,loom?0x5e315e:0x12505b,i*.375-5.46,4.64+(.0004*(i-15)**2),-3.41+side*.98,.39,.21,2.34).rotation.x=side*.4
  if(loom){
   for(let k=0;k<6;k++){
    let u=side*(1.82+k*.52)
    box(g,[0xf05d48,0xefb03e,0x18a39a][k%3],u,2,-3,.51,3.52-.18*k,.05)
    box(g,gold,u,.45+k*.09,-2.95,.5,.08,.04)
   }
  }else{
   for(let k=0;k<10;k++)obj(g,cyl,k%2?wood:0xbd7347,side*(2.6+k%3*.57),.31+Math.floor(k/3)*.52,-2.9,.296,2.12,.296).rotation.x=PI/2
   obj(g,hoop,gold,side*3.48,2.64,-2.55,.74)
   for(let k=0;k<4;k++)box(g,wood,side*3.48,2.64,-2.55,1.82,.09,.08).rotation.z=k*PI/4
  }
 }
 box(g,gold,0,5.13,-3.4,11.62,.2,.17)
 box(g,wood,0,.58,-2.6,3.22,1.16,1.36)
 box(g,ivory,0,1.2,-2.4,1.82,.08,.93)
 for(let s of [-1,1])obj(g,cyl,gold,s*.87,1.27,-2.4,.08,1.09,.08).rotation.x=PI/2
 for(let i=0;i<3;i++)box(g,gold,0,.076,3.33+i*.35,2.46,.025,.1)
 batch(g)
 p.sign=obj(g,new T.OctahedronGeometry(.41),gold,0,2,-2,.97,1.54,.97,true)
 glow(p.sign,0xffc963,0,0,0,2.65)
}
const atPort=()=>ports.find(p=>D(p[1],p[2]+7)<4.5)
function board(p){
 port=p;land=true;speed=turn=0;arrival=1
 walkers.forEach((w,i)=>{w.set(i?.72:-.72,0,2.94);w.run=0;w.yaw=PI})
 say(p[0]+' · 到柜台前按 E 取图纸')
}
function onFoot(){
 if(arrival||depart)return
 if(walkers[0].z>2&&abs(walkers[0].x)<2.4){depart=1;return}
 if(!walkers.some(w=>w.z<-.37&&abs(w.x)<2)){say('靠近金色卷轴按 E');return}
 if(plans&port[3]){openYard(true);return}
 plans|=port[3];planks=min(8,planks+2);work=1
 say('取得'+plansText[port[3]-1]+'图纸 · B 开船坞');note(783);save()
}
function village(dt){
 arrival=max(0,arrival-dt*1.4)
 if(depart){depart=max(0,depart-dt*1.4);if(!depart){port=null;land=false;labels();say('顺风，一路平安。');return}}
 if(!arrival&&!depart&&!guiding()){
  walkers.forEach((w,i)=>{
   let follow=i&&solo
   let a=follow?clamp(walkers[0].x+.94-w.x,-1,1):i?axis('ArrowRight','ArrowLeft'):axis('KeyD','KeyA')
   let b=follow?clamp(walkers[0].z+.34-w.z,-1,1):i?axis('ArrowDown','ArrowUp'):axis('KeyS','KeyW')
   w.x=clamp(w.x+a*dt*4,-5,5);w.z=clamp(w.z+b*dt*4,-1.36,3.88)
   w.run=Math.hypot(a,b);if(w.run)w.yaw=Math.atan2(a,b)
  })
 }
 $('act').textContent=port[0];$('task').textContent=plans&port[3]?'图纸已入库 · B 建造升级':'前往柜台按 E 取图纸与木料'
 $('keys').innerHTML='赤兔 WASD　青兔 '+(solo?'跟随':'方向键')+'<br>B 船坞　回金线 E 离岛'
 $('bearing').textContent=walkers[0].z>2&&abs(walkers[0].x)<2.4?'E 回船':'杉木 '+planks
}
function openYard(on){
 voicePause(on);yard=on;keys.clear();paused=on;$('veil').hidden=!on;music()
 if(!on)return
 $('title').textContent='双灯船坞'
 $('copy').textContent='杉木 '+planks+' / 8　·　按数字键建造，B 或 Esc 关闭\n\n'+plansText.map((n,i)=>{
  let bit=1<<i
  let status=parts&bit?'已装配':!(plans&bit)?['松风岛取图','霞织岛取图','王城寻核心'][i]:planks<costs[i]?'缺杉木':'可建造'
  return (i+1)+'　'+n+'　'+costs[i]+' 木　'+status+'\n　　'+['撞礁损伤减半','航速提升 25%','船首照明，削弱横摇'][i]
 }).join('\n')
 $('go').textContent='返回码头';$('switch').hidden=$('reset').hidden=true
}
function build(i){
 const b=1<<i
 if(!yard||!(plans&b)||parts&b||planks<costs[i])return
 planks-=costs[i];parts|=b;save();openYard(false);work=1.6;note(660);say(plansText[i]+' · 装配完成！')
}
const keel=group(craft),jib=group(craft),lantern=group(craft)
for(let s of [-1,1]){
 for(let j=-2;j<2;j++)beam(keel,0xf0a745,.13,V(s*(2-.126*j*j),.29,j),V(s*(2-.126*(j+1)**2),.29,j+1))
 for(let j=-1;j<=1;j++)box(keel,0x243f53,s*(1.97-.13*j*j),.37,j,.16,.52,.38)
}
beam(jib,wood,.082,V(0,.23,-1.91),V(0,1,-4.38))
const triangle=new T.BufferGeometry()
triangle.setAttribute('position',new T.Float32BufferAttribute([0,4.96,-1.17,0,1.11,-4.29,0,1.21,-1.41],3));triangle.computeVertexNormals()
jib.add(new T.Mesh(triangle,new T.MeshStandardMaterial({color:0xffaf52,side:T.DoubleSide})))
beam(jib,ivory,.035,V(0,4.96,-1.17),V(0,1.11,-4.29))
for(let s of [-1,1]){lamp(lantern,s*1.21,1.01,-1.94,.31,0x22fdfa);glow(lantern,0x2fffe1,s*1.21,1.01,-1.94,2.3)}
const castLight=new T.PointLight(0x57ffed,3.6,12);lantern.add(castLight);castLight.position.set(0,2,-2)
const tools4=cast.crew.map((r,i)=>{
 let g=group(r.limbs[0].hand,0,0,.08)
 beam(g,wood,.047,V(),V(0,.61,0));box(g,0x334763,0,.56,0,.43,.22,.26)
 return g
})
const echoesLight=cast.crew.map((r,i)=>{
 const g=group(r.limbs[1].hand,0,-.19,.15)
 lamp(g,0,0,0,.16,i?0x41ffff:0xff8736)
 glow(g,i?0x47eeee:0xff9435,0,0,0,1.54)
 return g
})
function perform(dt){
 keel.visible=!!(parts&1);jib.visible=!port&&!!(parts&2);lantern.visible=!!(parts&4)
 for(let p of ports){p.sign.visible=!(plans&p[3]);p.sign.rotation.y=t*2;p.sign.position.y=2.2+sin(t*3)*.13}
 cast.crew.forEach((r,i)=>{
  let tool=tools4[i];tool.visible=work>0||repair>0
  tool.rotation.x=.42+.82*sin(t*12+i)
  if(port){
   const w=walkers[i],u=arrival||depart&&1-depart||0
   if(r.root.parent!==port.g)port.g.add(r.root)
   let from=ship.localToWorld(V(i?.79:-.79,.31,1.09)).sub(port.g.position)
   pose[i]({x:lerp(w.x,from.x,u),z:lerp(w.z,from.z,u),height:lerp(.08,from.y,u)+sin(PI*u)*1.36,turn:w.yaw,walk:w.run,phase:t*10,action:work>0||u>0},t)
   r.root.rotation.x=u*.28;r.deform()
  }
  echoesLight[i].visible=song>0
  if(tool.visible){
   const beat=sin(t*12+i)
   r.root.rotation.x=.19+.14*beat;r.limbs[0].arm.rotation.x=-1.26+.66*beat
   r.head.rotation.x=.19+.09*beat
  }
  if(song>0){
   r.limbs[1].arm.rotation.x=-2.35+.22*sin(song*4);r.head.rotation.x=-.19
   r.jaw.rotation.x=.25+.09*sin(t*15);r.mouth.scale.y=.089
   for(const a of r.limbs)a.ear.rotation.z=a.s*.38
  }
  if(land||tool.visible||song)r.deform()
 })
}
