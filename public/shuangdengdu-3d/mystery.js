const tale8={step:0,clues:[false,false],codes:[0,0],track:true}
const route8=stops.length-1
stops.splice(route8,0,['断灯塔',0,-16,0])
let mode8='',age8=0,focus8=0,pause8=false,charge8=0,played8=-1,signal8=0,wrong8=0,feedback8='',assist8=false
const crew8=[V(),V()],sequence8=[0,1,1,0],runes8=[[2,0,1],[1,2,0]]
const tide8=()=>Math.cos(t*PI/24)
const low8=()=>tide8()<-.27
const high8=()=>tide8()>.25
function aim8(){
 const q=tale8.step
 stops[route8]=q===0?['断灯塔',0,-16,0]:q===1?['双印洲',-10,-30,0]:q===2?['归汐号',12,-32,0]:q===3?['沉钟海眼',12,-32,0]:['守望灯塔',0,-16,0]
}
function lead8(){
 aim8();target=route8;tale8.track=true;save()
}
function stage8(m){
 stop7();hush();keys.clear();speed=turn=0
 age8=charge8=signal8=wrong8=focus8=0;played8=-1;pause8=false;mode8=m
 $('actions7').hidden=true;$('hud').hidden=true;$('tale8').hidden=false;$('hold8').textContent='暂停'
 if(m==='isle'||m==='vault'){
  crew8.forEach((p,i)=>{p.set((i?1:-1)*(m==='vault'?4:.87),0,m==='vault'?4.6:3.94);p.last=-1;p.yaw=PI;p.run=0})
 }
 save()
}
function leave8(){
 if(mode8.endsWith('9'))exit9()
 if(mode8)hush()
 if(!mode8)return
 mode8='';keys.clear();pause8=false;speed=turn=0
 $('tale8').hidden=true;$('hud').hidden=false
 cast.crew.forEach((r,i)=>{r.root.visible=true;ship.add(r.root);r.root.scale.setScalar(.81);outfits8[i].forEach(g=>g.visible=false)})
 ship.visible=true;cam.fov=48;cam.updateProjectionMatrix()
 music();still=0;snooze=5;save();weather(0);camera(1)
}
function check8(){
 if(port||land||riding||over||movie||target!==route8)return false
 const q=tale8.step,site=stops[route8]
 if(D(site[1],site[2])>5.45)return false
 if(q===4){dubLine('沈遥　往后每一夜，我都会守好这盏灯。','shore');say('沈遥：往后每一夜，我都会守好这盏灯。按 V 重走这段航程。',4);return true}
 if(q===0)stage8('intro')
 if(q===1)stage8(low8()&&t%48<26?'isle':'waitLow')
 if(q===2)stage8(high8()?'echo':'waitHigh')
 if(q===3)stage8('vault')
 return true
}
function stageEnd8(){
 const m=mode8
 if(m==='intro'){tale8.step=1;lead8();leave8();say('西北 · 退潮时登上双印洲。')}
 if(m==='clue'){tale8.step=2;lead8();leave8();say('两半铜铃合上了。往东寻找归汐号。')}
 if(m==='plunge'){tale8.step=3;lead8();stage8('vault')}
 if(m==='end'){tale8.step=4;lead8();leave8();say('第十三声钟 · 沈遥归塔，双灯长明。按 V 可重玩。',5)}
}
const scenes8={
 intro:['失踪的守望者','青兔　沈遥守了三十年灯，怎么突然不见了？','赤兔　钟敲了十三声……最后一声，从水下传来。','守塔簿　退潮见双印，涨潮唤归汐。若我未归，请替我回铃。'],
 clue:['合铃','赤兔　铃里藏着一小片旧船票。','青兔　归汐号，三十年前那场风暴里沉没的船。','赤兔　那道青光……有船在等我们！'],
 plunge:['无人掌舵','赤兔　甲板上连个脚印也没有。','青兔　船灯在照水下，沈遥的潜水绳还系在船尾！','守塔簿　分走两廊。你眼前的字，归对面的人。'],
 end:['第十三声钟','沈遥　风暴又来了。当年救了全城人的避难舱，闸门裂了。','沈遥　我一松手，海水就会倒灌进城。每夜多敲的那一声，是我在求救。','青兔　两边的闸都锁好了。您可以松手了。','赤兔　看，归汐号的灯灭了。它送您回来了。','沈遥　从今以后，第十三声，报平安。','守望者归来　·　灯塔重新点亮']}
function tint8(i){return i?'青':'赤'}
function bell8(i){
 const hz=i?659:392;note(hz)
 if(!quiet&&audioCtx){
  for(let h of [1,2.02,3.17]){
   const osc=audioCtx.createOscillator(),g=audioCtx.createGain(),now=audioCtx.currentTime
   osc.frequency.value=hz*h*.5;g.gain.setValueAtTime(.072/h,now);g.gain.exponentialRampToValueAtTime(.0001,now+1.86)
   osc.connect(g).connect(audioCtx.destination);osc.start();osc.stop(now+1.89)
  }
 }
}
function error8(text){feedback8=text;wrong8=1.65;note(165)}
function ring8(i){
 if(age8<4.7)return
 bell8(i)
 if(sequence8[signal8]!==i){signal8=0;error8('钟声不合 · 再听一次');age8=0;played8=-1;return}
 if(++signal8===4)stage8('plunge')
}
function tideWait8(){
 if(mode8==='waitLow'){t+=(66-t%48)%48;stage8('isle')}
 else if(mode8==='waitHigh'){t+=48-t%48;stage8('echo')}
}
function pauseTale8(){
 pause8=!pause8;voicePause(pause8);keys.clear();$('hold8').textContent=pause8?'继续':'暂停'
 if(pause8)tunes.pause();else music()
}
function onSceneKey8(e){
 if(e.ctrlKey||e.metaKey||movie||paused||reading||yard||!$('intro6').hidden)return
 if(key10(e)||handle9(e))return
 let c=e.code
 if(!mode8){
  if(!['KeyN','KeyV'].includes(c)||e.repeat)return
  if(c==='KeyV'&&tale8.step!==4)return
  e.preventDefault();e.stopImmediatePropagation()
  if(port||land||riding||over)return say('先回到帆船，再追踪守望者。')
  if(c==='KeyV'){tale8.step=0;tale8.codes=[0,0];tale8.clues=[false,false]}
  stop7();lead8();say('追踪 · '+stops[route8][0]+'　靠近金点按 E',2);return
 }
 e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return
 if(c==='KeyP'){pauseTale8();return}
 if(c==='Escape'){if(scenes8[mode8])stageEnd8();else leave8();return}
 if(pause8)return
 if(scenes8[mode8]){if(c==='Space'||c==='Enter')stageEnd8();return}
 keys.add(c)
 if(solo&&c==='Tab')focus8=1-focus8
 if(c==='KeyE')tideWait8()
 if(mode8==='echo'){
  if(c==='KeyF'||c==='Slash')ring8(+(c==='Slash'))
  if(c==='KeyR'){age8=signal8=0;played8=-1}
 }
}
addEventListener('keydown',onSceneKey8,true)
addEventListener('blur',e=>{if(e.target===window&&mode8){e.stopImmediatePropagation();if(!pause8)pauseTale8()}},true)
$('mute8').onclick=()=>{quiet=!quiet;syncMix();if(!pause8)music()}
$('hold8').onclick=pauseTale8
$('exit8').onclick=()=>scenes8[mode8]?stageEnd8():leave8()
function legal8(i,x,z){
 if(mode8==='isle')return Math.hypot(x,z)<6.29&&z> -3.72
 if(abs(x)>9.91||abs(z)>5.59)return false
 let u=(i?1:-1)*x
 if(u<2.32)return tale8.codes[i]===3&&u>.27&&abs(z)<1.14
 return !(u<5.92&&abs(z-1.9)<.77||u>5.98&&abs(z+.65)<.77)
}
function walk8(i,dt){
 const p=crew8[i],enabled=!solo||focus8===i
 const dx=!enabled?0:i&&!solo?axis('ArrowRight','ArrowLeft'):axis('KeyD','KeyA')
 const dz=!enabled?0:i&&!solo?axis('ArrowDown','ArrowUp'):axis('KeyS','KeyW')
 p.run=Math.hypot(dx,dz)
 if(p.run)p.yaw=Math.atan2(dx,dz)
 const v=dt*4.38/max(1,p.run)
 if(legal8(i,p.x+v*dx,p.z))p.x+=v*dx
 if(legal8(i,p.x,p.z+v*dz))p.z+=v*dz
}
function solve8(i){
 const p=crew8[i],s=i?1:-1
 if(!tale8.clues[i]&&Math.hypot(p.x-9*s,p.z-3.9)<1.47){tale8.clues[i]=true;bell8(i);save()}
 let pad=[0,1,2].findIndex(k=>Math.hypot(p.x-s*(3.45+k*2.6),p.z+3.4)<.94)
 if(pad!==-1&&p.last!==pad&&tale8.codes[i]<3){
  if(!tale8.clues[1-i])error8('请先让'+tint8(1-i)+'兔读取发光的碑文。')
  else if(runes8[i][tale8.codes[i]]===pad){tale8.codes[i]++;bell8(i);save()}
  else{tale8.codes[i]=0;error8(tint8(i)+'门重置 · 请看另一侧碑文');save()}
 }
 p.last=pad
}
function tick8(dt){
 if(pause8)return
 if(as10())return tick10(dt)
 if(mode8.endsWith("9"))return tick9(dt)
 // Keep the original camera timeline, stretching only shots with longer dialogue.
 let rate=1
 if(scenes8[mode8]){
  const id=dialogueId(scenes8[mode8][Math.floor(age8/3.65)]||'')
  if(id)rate=min(1,3.65/(cues[id][1]+.38))
 }
 age8+=dt*rate;t+=dt;wrong8=max(0,wrong8-dt)
 const m=mode8
 if(m==='waitLow'&&low8()&&t%48<26)return stage8('isle')
 if(m==='waitHigh'&&high8())return stage8('echo')
 if(scenes8[m]){
  const k=Math.floor(age8/3.65)
  if(k>=scenes8[m].length){stageEnd8();return}
  if(k!==played8){played8=k;dubLine(scenes8[m][k],"scene");if(!k||m==='end'&&k===5)bell8(k%2)}
 }else if(m==='echo'){
  let beat=Math.floor((age8-.48)/1.01)
  if(beat>=0&&beat<4&&beat!==played8){played8=beat;bell8(sequence8[beat])}
 }else if(m==='isle'||m==='vault'){
  for(let i=0;i<2;i++){walk8(i,dt);if(m==='vault')solve8(i)}
  if(m==='isle'&&t%48>=35){stage8('waitLow');return}
  const together=crew8.every((p,i)=>Math.hypot(p.x-(i?1:-1)*(m==='isle'?3.85:.72),p.z-(m==='isle'?-1.5:.18))<(m==='isle'?1.27:.89))
  const ready=m==='isle'||keys.has('KeyF')&&(solo||keys.has('Slash'))
  charge8=clamp(charge8+(together&&ready?dt:-dt*2),0,1.8)
  if(charge8>=1.8){bell8(1);if(m==='vault'){tale8.step=4;save()}stage8(m==='isle'?'clue':'end');return}
 }
}
function prompt8(){
 const m=mode8,walk=solo?'WASD 移动 · Tab 切换　当前 '+tint8(focus8)+'兔':'赤兔 WASD　青兔 方向键'
 let title='',task='',line='',a='',b=''
 if(scenes8[m]){
  title=scenes8[m][0];line=scenes8[m][Math.floor(age8/3.65)]||'';task='空格跳过镜头'
 }else if(m==='waitLow'||m==='waitHigh'){
  title=m==='waitLow'?'双印洲 · 等潮':'归汐号 · 望潮'
  task='按 E 快进到'+(m==='waitLow'?'低潮，踏上石洲':'涨潮，点亮幽灵船')
  line='潮钟每 48 秒一轮，随时可以暂离。'
 }else if(m==='isle'){
  title='双印洲　'+Math.ceil(35-t%48)+' 秒后涨潮';task=walk
  line='分别站上同色圆印，保持片刻　'+Math.floor(charge8/1.8*100)+'%'
 }else if(m==='echo'){
  title='雾船回铃';task='F 赤铃　/ 青铃　R 重听'
  line=age8<4.7?'记住四次灯色　'+sequence8.slice(0,played8+1).map(tint8).join('　'):'按刚才的顺序回铃　'+signal8+' / 4'
 }else{
  title='沉钟双廊';task=walk
  const hints=[0,1].map(i=>tint8(i)+'兔　'+(tale8.clues[i]?'给'+tint8(1-i)+'门　'+runes8[1-i].map(n=>letters8[n]).join(' → '):'触碰外侧晶碑')+'　｜　本门 '+tale8.codes[i]+'/3')
  a=hints[0];b=hints[1]
  line=tale8.codes.every(n=>n===3)?'到中央两圈，按住 F '+(solo?'':'和 / ')+'救援　'+Math.round(charge8/1.8*100)+'%':'读对侧提示，依次踩符印。绕开两道错开的石墙。'
 }
 $('mute8').textContent=quiet?'开声音':'静音'
 $('name8').textContent=title;$('task8').textContent=task;$('msg8').textContent=wrong8?feedback8:line
 $('red8').textContent=a;$('blue8').textContent=b;$('exit8').textContent=scenes8[m]?'跳过':'暂离'
}

