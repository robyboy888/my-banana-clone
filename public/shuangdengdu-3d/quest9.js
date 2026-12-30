const route9=stops.length-1
stops.splice(route9,0,['旧港船影',12,-32,0])
const log9={seen:false,map:false,handle:false,door:false,rings:0,won:false,choice:0,pearls:0}
const battle9={round:0,cycle:0,danger:1,goal:0,hp:3,x:0,hit:0,pull:0}
let trip9=false,feed9='',timer9=0,drops9=0,script9=[],line9id='',lead9time=0
const films9={board9:['0q0','1q0'],flood9:['0q2','1q2'],rise9:['0q3','1q3','0q4','1q4'],farewell9:['1q5','0q5']}
function area9(){return pos.x< -15?0:pos.x>16?2:1}
function pearl9(){return (!trip9||log9.won)&&!(log9.pearls&(1<<area9()))}
function oldPort9(){return D(12,-32)<5.6}
function anchor9(){
 if(!oldPort9()||target!==route9||port||riding||land||over)return false
 trip9=true
 start9(log9.choice?'cabin9':log9.won?'choose9':log9.rings===7?'rise9':log9.door?'dive9':log9.seen?'cabin9':'board9')
 return true
}
function report9(s){feed9=s;timer9=2.45}
function talk9(id){
 line9id=id;lead9time=cues[id][1]+.38;pronounce(id);spoken.channel='voyage'
}
function start9(m){
 stage8(m);timer9=drops9=lead9time=0;line9id=''
 script9=[...(films9[m]||[])]
 if(m==='home9')script9=log9.choice===1?['0q6','1q6']:['0q7','1q7']
 if(script9.length)talk9(script9.shift())
 if(m==='cabin9'||m==='dive9')crew8.forEach((p,i)=>{
  p.set((i?1:-1)*(m==="dive9"?1.64:.93),m==='dive9'?-.45:0,3.7);p.yaw=m==="dive9"?0:PI;p.air=100;p.run=0
 })
 if(m==='dive9'){
   relic9.position.set([-6,4,8][area9()],-6-3*area9(),[-3,-5,1][area9()])
   bed9.rotation.y=trip9?0:(area9()-1)*.37
 }
 if(m==='duel9')Object.assign(battle9,{round:0,cycle:0,danger:1,goal:0,hp:3,x:0,hit:0,pull:0})
 save()
}
function cut9(){
 const m=mode8
 if(m==='board9'){log9.seen=true;start9('cabin9')}
 else if(m==='flood9')start9('dive9')
 else if(m==='rise9')start9('duel9')
 else if(m==='farewell9')start9('choose9')
 else if(m==='home9'){leave8();say(log9.choice===1?'旧港珊瑚复苏 · 潜水氧耗降低':'引航灯已点亮 · 沿灯航行自动修船',6)}
}
function key9(c){
 if(films9[mode8]||mode8==='home9'){if(['Space','Enter'].includes(c))cut9();return}
 if(c==='Tab'&&solo)focus8=1-focus8
 if(c==='KeyR'&&mode8==='duel9')start9('duel9')
 if(c==='KeyE'&&mode8==='dive9'){
  if(crew8.every(p=>p.y> -1.6))leave8()
  else report9('两人都浮到 1.5 米以内再回船，或 Esc 暂离')
 }
 if(mode8==='choose9'&&['Digit1','Digit2'].includes(c)){
  log9.choice=Number(c.slice(-1));start9('home9')
 }
}
function swim9(i,dt,dive){
 const p=crew8[i],other=i&&!solo,active=!solo||focus8===i
 const x=active?(other?axis('ArrowRight','ArrowLeft'):axis('KeyD','KeyA')):0
 const z=active?(other?axis('ArrowDown','ArrowUp'):axis('KeyS','KeyW')):0
 const y=active&&dive?(other?axis('Period','Slash'):axis('Space','KeyF')):0
 p.run=Math.hypot(x,z,y)
 if(x||z)p.yaw=Math.atan2(x,z)
 let v=dt*(dive?5.6:4.45)/max(1,p.run)
 function clear(a,b){return !walls9.some(([u,w,h,d])=>abs(a-u)<h&&abs(b-w)<d)}
 if(dive||clear(p.x+x*v,p.z))p.x=clamp(p.x+v*x,dive?-12:-10.28,dive?12:10.28)
 if(dive||clear(p.x,p.z+z*v))p.z=clamp(p.z+v*z,dive?-9:-4.62,dive?9:4.62)
 if(!dive)return
 p.y=clamp(p.y+v*y,-13.25,-.36)
 let refill=p.y> -1.4||air9.some(a=>p.distanceTo(a)<1.84)
 p.air=clamp(p.air+dt*(refill?32:-(log9.choice===1?1.04:1.94)-p.run*.32),0,100)
 if(!p.air){p.y=-.36;p.air=55;report9(tint8(i)+'兔缺氧，救生浮囊已带回水面');note(190)}
}
function tick9(dt){
 age8+=dt;t+=dt;timer9-=dt;lead9time-=dt
 if(lead9time<=0&&line9id){
  line9id=''
  if(script9.length)talk9(script9.shift())
  else if(films9[mode8]||mode8==='home9'){cut9();return}
 }
 const m=mode8
 if(m==='cabin9'||m==='dive9')for(let i=0;i<2;i++)swim9(i,dt,m==='dive9')
 if(m==='cabin9'){
  const near=j=>crew8.some(p=>p.distanceTo(cabinMarks9[j].position)<1.28)
  if(!log9.map&&near(0)){log9.map=true;talk9('0q1');save()}
  if(log9.map&&!log9.handle&&near(1)&&!line9id){log9.handle=true;talk9('1q1');save()}
  if(log9.handle){
   let together=crew8.every((p,i)=>p.distanceTo(cabinMarks9[2+i].position)<1.32)
   charge8=clamp(charge8+(together?dt:-dt),0,1.5)
   if(charge8>=1.5&&!line9id){log9.door=true;if(log9.won)start9('dive9');else start9('flood9')}
  }
 }else if(m==='dive9'){
  const [a,b]=crew8
  if(a.distanceTo(b)<2.36&&abs(a.air-b.air)>2){
   let q=Math.sign(a.air-b.air)*dt*8;a.air-=q;b.air+=q
  }
  if(pearl9()&&crew8.some(p=>p.distanceTo(relic9.position)<1.6)){
   log9.pearls|=1<<area9();planks=min(8,planks+1);note(846);report9('拾得海珠 · 杉木补给 +1');save()
  }
  if(trip9&&!log9.won)sites9.forEach((p,i)=>{
   if(!(log9.rings&(1<<i))&&crew8.some(r=>r.distanceTo(p)<1.66)){
    log9.rings|=1<<i;note(430+i*98);report9('取回铜扣 · '+count9()+' / 3');save()
   }
  })
  if(trip9&&log9.rings===7&&!log9.won)start9('rise9')
 }else if(m==='duel9'){
  const b=battle9
  if(b.hp<=0)return
  let old=b.cycle
  b.cycle+=dt*(1+b.round*.16);b.hit=max(0,b.hit-dt)
  b.x=clamp(b.x+axis('KeyD','KeyA')*dt*6.8,-6,6)
  if(old<3.25&&b.cycle>=3.25){
   b.hit=1;note(105)
   if(abs(b.x-(b.danger-1)*5)<2.35){b.hp--;report9('浪击！船板受损')}
  }
  if(!b.hp)return
  const held=down(solo?'KeyF':'Slash')
  b.pull=clamp(b.pull+(held&&b.cycle>=3.35&&abs(b.x-(b.goal-1)*5)<1.72?dt:-dt*2),0,1.2)
  if(b.pull>=1.2){
   b.round++;bell8(1)
   if(b.round===3){log9.won=true;start9('farewell9');return}
   b.cycle=0;b.pull=0;b.danger=b.goal;b.goal=[0,2,1][b.round];timer9=0
  }else if(b.cycle>7.9){b.cycle=b.pull=0;b.danger=clamp(Math.round(b.x/5)+1,0,2);b.goal=(b.danger+1)%3;report9('错过绞盘，避开下一次浪击')}
 }
}
function count9(){return log9.rings.toString(2).split('1').length-1}
function hint9(p){
 let ids=sites9.map((a,i)=>i).filter(i=>!(log9.rings&1<<i))
 if(pearl9()){
  const a=relic9.position
  return '海珠 '+(abs(a.x-p.x)<.9?'':a.x>p.x?'→':'←')+(abs(a.z-p.z)<.9?'':a.z>p.z?'↓':'↑')+' 深 '+(-a.y)+'m'
 }
 if(!trip9||!ids.length)return '本区已寻获'
 let j=ids.sort((a,b)=>p.distanceTo(sites9[a])-p.distanceTo(sites9[b]))[0],a=sites9[j]
 return '铜扣 '+(abs(a.x-p.x)<.9?'':a.x>p.x?'→':'←')+(abs(a.z-p.z)<.9?'':a.z>p.z?'↓':'↑')+' 深 '+(-a.y)+'m'
}
function label9(){
 const m=mode8,b=battle9,deck=m==='cabin9',wet=m==='dive9'
 const walk=solo?'WASD · Tab 换兔，当前'+tint8(focus8)+'兔':'赤兔 WASD　青兔 方向键'
 let head=({board9:'一　无人登船',flood9:'二　沉入旧港',rise9:'三　海床有翼',farewell9:'四　最后一道锚链',home9:'潮声未尽'})[m]||'鲸背上的旧港'
 let task='空格跳过镜头',msg='',tags=['','']
 if(deck){
  head='归汐号　·　'+(!log9.map?'船长室':!log9.handle?'中甲板':'进水货舱');task=walk
  msg=!log9.map?'从左侧隔墙下方绕入，靠近航海图':!log9.handle?'回到中间，靠近铜舵取下摇柄':'绕过右墙上方，赤兔站橙环，青兔站青环　'+Math.floor(charge8/1.5*100)+'%'
 }else if(wet){
  head=trip9&&!log9.won?'旧港海床　·　铜扣 '+count9()+' / 3':['西礁','中港','东湾'][area9()]+' · 自由潜水'
  task=walk+'　下潜 / 上浮　F / 空格'+(solo?'':'　青兔 / 键下潜，句号键上浮')
  tags=crew8.map((p,i)=>tint8(i)+'兔　'+(-p.y).toFixed(1)+' m　氧 '+Math.ceil(p.air)+'%　'+hint9(p))
  msg=crew8.some(p=>p.air<24)?'氧气不足！上浮或靠近蓝色气泡':'靠近同伴共享空气　·　到水面按 E 返回'
 }else if(m==='duel9'){
  head='巨鳐破浪　·　解链 '+b.round+' / 3　船板 '+b.hp+' / 3'
  task='赤兔 A / D 掌舵　'+(solo?'按住 F':'青兔按住 /')+' 收链'
  msg=b.hp===0?'船板破裂 · 按 R 重试本场':b.cycle<3.35?'躲开红圈！　'+max(0,3.25-b.cycle).toFixed(1)+' 秒后浪击':'移到青灯下方，按住 '+(solo?'F':'/')+'　'+Math.round(b.pull/1.2*100)+'%　余 '+((7.9-b.cycle)/(1+b.round*.16)).toFixed(1)+' 秒'
 }else if(m==='choose9'){
  head='三枚铜扣，只够修复一处';task='决定将保存在这一份航记里'
  msg='按 1 复育珊瑚 · 潜水更久　　　　按 2 铺设航灯 · 沿途修船'
 }
 $('name8').textContent=head;$('task8').textContent=task
 $('red8').textContent=tags[0];$('blue8').textContent=tags[1]
 $('msg8').textContent=line9id?speakerNames[+line9id[0]]+'　'+cues[line9id][0]:timer9>0&&b.hp?feed9:msg
 $('mute8').textContent=quiet?'开声音':'静音';$('exit8').textContent=films9[m]||m==='home9'?'跳过':'暂离'
}

