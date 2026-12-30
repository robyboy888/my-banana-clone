// Shared actions live outside the narrative cutscene.
const names7={hand:'牵手',hug:'拥抱',care:'安慰',carry:'背负',rain:'撑伞',rescue:'救援',dusk:'看日落'}
const commands7={KeyJ:'hand',KeyK:'hug',KeyL:'care',KeyI:'carry',KeyU:'dusk',KeyY:'rain'}
const memories=['hand','hug','care','carry','rain','rescue']
const bond={marks:[],ending:false,auto:true,lead:0}
let celebrate=0,steps7=0
let pair=null,still=0,snooze=0,shaken=0,nextSun=0,rainDelay=0
const guiding=()=>!!(pair&&land&&['carry','hand'].includes(pair.kind))
const atRest=()=>!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyQ','KeyF','Slash'].some(down)
function togetherUI(){
 $('partner7').textContent='同行　'+bond.marks.length+' / 6'
 $('marks7').textContent=memories.map(k=>(bond.marks.includes(k)?'◆ ':'◇ ')+names7[k]).join('　')
 $('hint7').textContent=bond.ending?'已点亮《第二盏灯》 · 日落时可重温':bond.marks.length>=3?'在船上看完一次日落，听听同伴的心事。':'留下三种不同的回忆，再一起看日落。'
 $('who7').textContent=(bond.lead?'青兔':'赤兔')+'主动 · 切换'
 $('auto7').textContent='自主互动 · '+(bond.auto?'开':'关')
}
function keep7(k){
 if(!memories.includes(k)||bond.marks.includes(k))return
 bond.marks.push(k);togetherUI();save();note(495+bond.marks.length*55)
}
function stop7(){
 if(!pair)return
 if(spoken?.channel==='pair')hush()
 if(pair.kind==='dusk')nextSun=t+28
 pair=null;still=0;snooze=9;rainDelay=6
 $('scene7').hidden=true;$('hud').classList.remove('evening7')
 for(const r of cast.crew)for(const l of r.limbs)if(l.armRest)l.arm.position.copy(l.armRest)
 $('line').textContent='';msg=0
}
function gap7(){return walkers[0].distanceTo(walkers[1])}
function valid7(){return !(movie||paused||yard||over||riding||arrival||depart||repair||work>0||speaking||(spoken&&!["pair","rescue"].includes(spoken.channel)))}
function chooseSky(){
 // Find a sight line with enough clearance in front and behind the boat.
 let best=-Infinity,angle=0
 for(let j=0;j<32;j++){
  let a=j*PI/16,v=0
  for(let i=-5;i<=77;i+=2){
   if(blocked(pos.x+sin(a)*i,pos.z+cos(a)*i)){v+=i<0?-100:i;break}
   if(i===77)v+=80
  }
  v+=cos(a)*3;let bx=flotilla.position.x-pos.x,bz=flotilla.position.z-pos.z;if(bx*sin(a)+bz*cos(a)>0&&abs(bx*cos(a)-bz*sin(a))<15)v-=70
  if(v>best){best=v;angle=a}
 }
 return angle
}
function invite(k,auto=false,lead=bond.lead){
 if(!auto)$('actions7').hidden=true
 if(pair?.kind===k&&!auto){stop7();return}
 const hint=s=>{if(!auto)say(s,2.1)}
 if(!valid7())return hint('先完成当前的动作，再邀请同伴。')
 if(k==='dusk'&&(land||cave))return hint('回到开阔水面的甲板，再一起等日落。')
 if(k==='rain'&&(land||rainfall<.22||cave))return hint('海上下雨时可以替同伴撑伞。')
 if(land&&gap7()>2.85)return hint('再靠近一点，就够得着了。')
 if(!land&&k!=='rain'&&(abs(speed)>.85||abs(turn)>.3||!atRest()))return hint('松开方向，等船停稳。')
 if(pair)stop7()
 const x=land?(walkers[0].x+walkers[1].x)/2:0,z=land?(walkers[0].z+walkers[1].z)/2:1
 const start=land?walkers.map(w=>w.clone()):[V(-.79,0,1.09),V(.79,0,1.09)]
 pair={kind:k,age:0,auto,lead,x,z,start,angle:0,moving:0,story:bond.marks.length>=3,done:false}
 still=0
 if(k==='hug')celebrate=0
 if(k==='carry')steps7=0
 if(k==='dusk'){
  if(!auto){
   const delta=(60-t%240+240)%240
   if(t%240<60||t%240>70)t+=delta
  }
  speed=turn=0;weather(0);pair.az=chooseSky()
  $('hud').classList.add('evening7');$('scene7').hidden=false;msg=0;$('line').textContent=''
 }else{
  const line={hand:'手给我，咱们一起走。',hug:'让我抱一会儿。',care:'别怕，我在呢。',carry:'上来吧，换我背你。',rain:'往我这边靠，别淋着。'}
  const text=(lead?'青兔':'赤兔')+'：'+line[k]
  say(text,2.4);dubLine(text,'pair')
 }
}
function linkedWalk(dt){
 const p=pair
 const horiz=axis('KeyD','KeyA'),vert=axis('KeyS','KeyW')
 let a=horiz,b=vert
 if(!solo){
  let dx=axis('ArrowRight','ArrowLeft'),dz=axis('ArrowDown','ArrowUp')
  if(p.kind==='carry'){if(p.lead){a=dx;b=dz}}
  else {a+=dx;b+=dz}
 }
 let n=Math.hypot(a,b),v=(p.kind==='carry'?2.65:3.36)*dt/max(1,n)
 p.moving=+!!n
 if(n){
  p.x+=a*v;p.z+=b*v
  const delta=Math.atan2(a,b)-p.angle
  p.angle+=Math.atan2(sin(delta),cos(delta))*min(1,dt*11)
 }
 p.x=clamp(p.x,port?-4.35:-5.65,port?4.35:5.65);p.z=clamp(p.z,port?-.73:-1,port?3.28:3.83)
 const dx=.54*cos(p.angle),dz=-.54*sin(p.angle)
 walkers.forEach((w,i)=>{
  const sign=i?1:-1
  w.x=p.x+sign*dx;w.z=p.z+sign*dz;w.yaw=p.angle;w.run=p.moving
 })
}
function sunsetLines(p){
 const a=p.age
 let line=a<3?'两个人的黄昏':a<6?'赤兔　海面上，好像还有一个太阳。':a<9?'青兔　那我们一人看一个。':''
 if(p.story){
  line=a<2.6?'第二盏灯':a<6?'青兔　你还记得，第一次出海的时候吗？':a<10?'赤兔　记得。那时候，你的灯总照着我脚下。':a<14?'青兔　我怕你踩空。':a<18?'赤兔　可你有没有发现，你脚下也有光？':a<22?'青兔　……原来，你也一直替我照着路。':'两盏灯，从此挂在同一艘船上。'
  if(a>=6&&a<14){
   if(bond.marks.includes('rescue'))line=a<10?'赤兔　上次你掉进海里，我的手一直在抖。':'青兔　可你一直没松开那根绳。'
   else if(bond.marks.includes('rain'))line=a<10?'赤兔　你把伞全偏到我这边，自己耳朵都湿了。':'青兔　还好，你怀里的灯没灭。'
   else if(bond.marks.includes('carry'))line=a<10?'赤兔　还记得那段路吗？我们只留下一行脚印。':'青兔　嗯，背上的那盏灯一直亮着。'
  }
  if(a>=14&&a<18&&(bond.marks.includes('rescue')||bond.marks.includes('rain')||bond.marks.includes('carry')))line='赤兔　其实，我也一直在给你照着路。'
  if(a>=22&&!p.done){p.done=bond.ending=true;togetherUI();save();note(659)}
 }
 if(p.lastLine!==line){p.lastLine=line;dubLine(line,'pair')}
 $('poem7').textContent=line
 $('poem7').classList.toggle('title7',a<2.6)
}
function bonds(dt){
 still=atRest()&&abs(speed)<.5?still+dt:0;snooze=max(0,snooze-dt);rainDelay=max(0,rainDelay-dt)
 shaken=max(0,shaken-dt)
 if(!land){steps7=celebrate=0}
 else{
  celebrate=max(0,celebrate-dt)
  if(!pair&&!arrival&&!depart&&walkers[0].run>.15)steps7+=dt
 }
 if(pair&&(!valid7()||(!land&&cave&&pair.kind==='dusk'))){stop7();return}
 if(pair){
  let p=pair,k=p.kind
  if(!guiding()&&k!=='rain'&&!atRest()){stop7();return}
  p.age+=dt
  if(guiding()){linkedWalk(dt);if(p.moving&&p.kind==='carry')p.auto=false}
  if(k==='dusk')sunsetLines(p)
  else if(p.age>=(k==='rain'?3:1.55))keep7(k)
  if((k==='rain'&&rainfall<.15)||p.age>({hug:4.6,care:5.2,dusk:p.story?25.2:11,hand:p.auto?6:Infinity,carry:p.auto&&!p.moving?9:Infinity}[k]||Infinity))stop7()
  return
 }
 if(!bond.auto||!valid7()||!$('actions7').hidden||!$('intro6').hidden)return
 if(shaken>0&&still>1.5&&!snooze&&!land){shaken=0;invite('care',true,0);return}
 if(!land&&!cave&&rainfall>.62&&!rainDelay&&!down('Space')&&!shaken)return invite('rain',true,1)
 if(snooze>0||still<1.5)return
 if(shaken>0){shaken=0;invite('care',true,1);return}
 if(land&&gap7()<2.5&&celebrate>0&&still>2.9){
  celebrate=0;invite('hug',true,1);return
 }
 if(land&&steps7>12&&still>3.8&&gap7()<2.25&&!bond.marks.includes('carry')){
  steps7=0;invite('carry',true,1);return
 }
 if(land&&still>7&&gap7()<1.8&&!bond.marks.includes('hand')){invite('hand',true,1);return}
 if(!land&&still>5&&t>nextSun&&t%240>60&&t%240<70&&rainfall<.4&&!cave)invite('dusk',true,1)
}
function input7(code){
 if(pair&&!guiding()&&pair.kind!=='rain'&&['KeyW','KeyS','KeyA','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))stop7()
 if(code==='KeyX'){$('actions7').hidden=true;stop7();return true}
 if(code==='Digit1'||code==='Digit2'){bond.lead=code==='Digit2'?1:0;togetherUI();save();return true}
 if(commands7[code]){invite(commands7[code]);return true}
 if(['KeyE','KeyT','KeyR','KeyB','KeyQ','KeyC'].includes(code))stop7()
 return false
}
$('partner7').onclick=()=>{if(paused||movie)return;togetherUI();$('actions7').hidden=!$('actions7').hidden}
$('actions7').onclick=e=>{
 const code=e.target.dataset.do
 if(code){started=true;music();input7(code)}
}
$('who7').onclick=()=>input7(bond.lead?'Digit1':'Digit2')
$('auto7').onclick=()=>{bond.auto=!bond.auto;if(pair?.auto)stop7();togetherUI();save()}
$('leave7').onclick=stop7
$('close7').onclick=()=>$('actions7').hidden=true

