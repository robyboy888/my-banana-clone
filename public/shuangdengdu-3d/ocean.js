const acts=[
 ['扬帆出海','向右靠岸 E 逛潮生集，或直穿金环','赤兔：海风把长安的请柬吹到这儿了。',[[0,0,-15],[7,0,-30]]],
 ['风暴之眼','避开漩涡 · 按住空格压舱过浪','青兔：别松舵，我来管帆！',[[-7,0,-46],[3,0,-61]]],
 ['沉没灯塔','按空格潜水，在塔旁按 F 发出声呐','赤兔：水底还有盏灯，听见了吗？',[[1,-10,-76]]],
 ['鲸落秘境','追上蓝鲸，靠近金环按 F 回应鲸歌','青兔：它认出了我们的小灯。',[[-7,-14,-92],[4,-8,-106]]],
 ['珊瑚迷宫','穿越珊瑚拱门，收集三枚浮空石','赤兔：看，石头在往上飘！',[[-6,-12,-118],[6,-6,-128],[-1,-10,-141]]],
 ['云上浮城','按空格展开云翼，沿灯环爬升','青兔：原来海的尽头，在云上。',[[0,6,-149],[7,15,-159],[-4,23,-168]]],
 ['海天一灯','停在金环中，合力点亮浮城','赤兔：这一盏，留给还在海上的人。',[[0,27,-174]]]
]
let solo=!webQuery.has('duo'),paused=false,finished=false,act=0,idx=0,t=0,msg=0,flash=0,ping=0,energy=0,launch=false,trim=.5,ideal=.5,speed=0,turn=0,autoY=0,hit=0,started=false
const pos=V(0,0,5),keys=new Set(),map=$('map').getContext('2d'),slot='twins.ocean.v1'
const down=k=>keys.has(k),axis=(a,b)=>+down(a)-down(b)
function goal(){return acts[act][3][idx]}
function save(){webSave(10,solo,finished);try{localStorage.setItem(slot,JSON.stringify({act,idx,lights,charm,finished}))}catch{}}
let waitingLine=''
function say(txt,d=3.1){
 const id=dialogueId(txt)
 if(id){
  if(!started)waitingLine=txt
  else{waitingLine='';dubLine(txt,'story');d=Math.max(d,cues[id][1])}
 }else if(txt.includes('：')){hush();waitingLine=''}
 msg=d;$('line').innerHTML='<span>'+txt+'</span>'}
function labels(){
 $('act').textContent=acts[act][0];$('chapter').textContent='双灯渡　/　拾　·　海上浮城　　0'+(act+1)+' / 07'
 $('steps').innerHTML=acts.map((_,i)=>'<i class="'+(i<=act?'lit':'')+'"></i>').join('')
 $('task').textContent=acts[act][1]+'　'+(idx+1)+' / '+acts[act][3].length
 $('keys').innerHTML='<span style="color:#ffb391">赤兔</span>　W 前进　S 后退　A D 横移　'+(act<2?'Shift 加速':act===2?'空格潜水 · F 声呐':act===3?'F 鲸歌':act===5?'空格展翼':act===6?'按住 F':'追随金环')+'<br><span style="color:#85fff1">青兔</span>　'+(solo?(act<2?'自动调帆':'自动调节高度')+'　·　单人同行':act<2?'← → 调帆，让白线停在绿区':'↑ 上浮　↓ 下沉'+(act===6?'　按住 / 点灯':''))
}
function jumpTo(n,k=0){
 clearTide();act=n;idx=k;let prev=k?acts[n][3][k-1]:n?acts[n-1][3].at(-1):[0,0,5]
 pos.set(...prev);speed=turn=energy=ping=hit=0;autoY=pos.y;launch=(act!==2&&act!==5)||k>0
 labels();say(acts[act][2]);save();camera(1)
}
function advance(){
 note(523+idx*110);flash=1.1;spark.position.copy(pos);spark.position.y+=1
 if(idx+1<acts[act][3].length){idx++;labels();save();say(['顺风！','又一盏灯亮了。','穿环成功！'][idx%3],1.35);return}
 if(act===6){finished=true;save();menu(true);return}
 if(act===1){leap=5;origin.copy(pos);origin.y=0;roll=pitch=0} act++;idx=0;launch=act!==2&&act!==5;energy=0;labels();save();say(leap?'青兔：看前面！是那头鲸！':acts[act][2])
}
function menu(on){voicePause(on);
 paused=on;keys.clear();$('veil').hidden=!on
 $('title').textContent=finished?'海天一灯 · 通关':acts[act][0]
 $('copy').textContent=finished?'浮城的灯亮了。海面上，千万点灯火正沿着你们走过的航线回家。\n第十章七幕完成，已记录在十章总览。':'E 登岛或点灯，左下码头 E 回船。空格压舱，落水后按住 F 救援，双人同时按 /。\n赤兔用 WASD 驾船，Shift 加速。右上角雷达的金点是目标，上方为北。\n青兔用左右键对准风向，潜水和升空后用上下键调节高度。单人时自动协助。\n空格潜水或展翼，F 发声呐、回应蓝鲸。最后双人按住 F 和 / 一起点灯。R 返回最近航标。'
 $('go').textContent=finished?'重新出航':'继续航行'
 $('switch').textContent=solo?'同屏双人':'单人同行'
 $('switch').hidden=$('reset').hidden=finished;music()
}
$('go').onclick=()=>{if(finished){finished=false;jumpTo(0)}menu(false)}
$('help').onclick=()=>menu(true)
$('switch').onclick=()=>{solo=!solo;labels();save();menu(false)}
$('reset').onclick=()=>{jumpTo(act);menu(false)}
$('audio').onclick=()=>{quiet=!quiet;if(spoken)spoken.audio.muted=quiet;$('audio').textContent=quiet?'声音 · 关':'声音 · 开';music()}
onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Slash'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 if(e.code==='Enter'&&paused){$('go').click();return}
 if(finished)return
 if(e.code==='KeyP'||e.code==='Escape'){menu(!paused);return}
 if(paused)return
 keys.add(e.code);started=true;music()
 if(waitingLine)say(waitingLine)
 if(e.code==='KeyR')jumpTo(act,idx)
 if(e.code==='KeyE')interact()
 if(e.code==='Space'&&(act===2||act===5)){leap=0;launch=true;note(392);say(act===2?'潜航开始 · 向沉塔靠拢':'云翼展开 · 乘风而上',1.7)}
 if(e.code==='KeyF'&&act>=2&&act<5){ping=1;note(698)}
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();if(started&&!finished)menu(true)}
const whirl=[[1,-39],[-2,-51],[7,-56]]
function update(dt){
 t+=dt;msg-=dt;hit-=dt;flash=max(0,flash-dt);ping=max(0,ping-dt*.64)
 if(msg<0)$('line').textContent=''
 if(land){island(dt);return}
 if(swell(dt))return
 let [x,y,z]=goal(),dx=x-pos.x,dz=z-pos.z,dy=y-pos.y,dist=Math.hypot(dx,dz)
 ideal=.5+.36*sin(t*.79+pos.z*.08)
 if(solo)trim=lerp(trim,ideal,1-Math.exp(-dt*4))
 else trim=clamp(trim+axis('ArrowRight','ArrowLeft')*dt*.66,0,1)
 let power=clamp(1-abs(trim-ideal)*2,.14,1),drive=axis('KeyW','KeyS'),steer=axis('KeyD','KeyA')
 let top=act<2?2.56+power*3.24:act<5?4.4:5.6
 if(down('ShiftLeft')||down('ShiftRight'))top*=1.6
 if(brace)top*=.5
 let brake=dist<3.5&&!down('ShiftLeft')?.57:1
 speed=lerp(speed,drive*top*brake,1-Math.exp(-dt*(drive?3:6)))
 turn=lerp(turn,steer*6.7*brake,1-Math.exp(-dt*7))
 pos.z=clamp(pos.z-speed*dt,-195,12);pos.x=clamp(pos.x+turn*dt,-12,12)
 if(act<2&&pos.x>6.4&&pos.z<2&&pos.z>-10)pos.x=6.4
 if(act===1){
  pos.x+=sin(t*2.3)*dt*1.58
  for(let [u,v] of whirl)if(Math.hypot(pos.x-u,pos.z-v)<2.95&&hit<=0){if(!brace){fall();if(over)return}speed=-4;pos.x+=pos.x<u?-2.6:2.6;hit=1.3;note(124);say('卷进漩涡了！从两侧绕过。',1.3)}
 }
 if(launch&&act>=2){
  pos.y=clamp(pos.y+(solo?clamp((y-pos.y)*1.6,-6.5,6.5):axis('ArrowUp','ArrowDown')*6.6)*dt,-17,34)
  if(act<5)pos.y=min(-1.35,pos.y)
 }
 if(act<2||act===2&&!launch)pos.y=wave(pos.x,pos.z,t)
 let near=!over&&dist<3.05&&(act<2||abs(dy)<2.25)&&launch
 let call=act===2||act===3
 if(near&&act===6){
  energy=clamp(energy+dt*(down('KeyF')&&(solo||down('Slash'))?.51:-.22),0,1)
  if(energy>=1)advance()
 }else if(near&&(!call||ping>0))advance()
 else if(near&&call&&msg<=0)say('按 F 回应光环',.7)
 else if(!launch&&msg<=0)say(act===2?'松开空格，再按一次潜水':'按空格展开云翼',1)
 else if(!near)energy=0
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(Math.atan2(dx,-dz)*4/PI)+8)%8]
 $('bearing').textContent=near?(act===6?'合灯 '+Math.round(energy*100)+'%':'目标就在身边'):arrow+'　'+Math.ceil(dist)+' 米'+(act>=2&&abs(dy)>2?'　'+(dy>0?'升':'降')+Math.ceil(abs(dy))+' 米':'')
 $('trim').textContent=act<2?'风帆　'+Math.round(power*100)+'%':act===6?'灯火共鸣':'目标高度　'+y+' 米'
 $('pin').style.left=100*(act<2?trim:act===6?energy:(pos.y+18)/54)+'%'
 $('sweet').style.left=100*(act<2?ideal-.12:act===6?.76:(y+18)/54-.045)+'%'
 $('sweet').style.width=act<2||act===6?'24%':'9%'
 $('speed').textContent=(pos.y< -1?'水深 '+Math.round(-pos.y):'海拔 '+Math.round(max(0,pos.y)))+' m　·　'+Math.hypot(speed,turn).toFixed(1)+' m/s'
 map.clearRect(0,0,272,272);map.strokeStyle='#fff5'
 for(let r of [56,113]){map.beginPath();map.arc(136,136,r,0,PI*2);map.stroke()}
 map.fillStyle='#ffedbd';map.font='bold 20px sans-serif';map.fillText('N',128,23)
 function dot(x,z,r,c){let scale=min(4,108/max(1,Math.hypot(x,z)));map.fillStyle=c;map.beginPath();map.arc(136+x*scale,136+z*scale,r,0,PI*2);map.fill()}
 if(act===0){
 dot(6-pos.x,-2-pos.z,9,'#5aff95')
 if(dock())$('bearing').textContent='E 登岛 · 潮生集'
}
if(act===1&&!brace&&sin(pos.x*.52+pos.z*.36-t*1.86)>.25)$('bearing').textContent='浪峰！按住空格'
if(act===1)whirl.forEach(([u,v])=>dot(u-pos.x,v-pos.z,10,'#ff7754'))
 dot(dx,dz,11+sin(t*5)*2,'#ffca53');dot(0,0,7,'#9ffff4')
}
function camera(k){
 const wet=act>=2&&(act!==2||launch)&&pos.y<-.8
 if(land||over||leap){specialCamera(k);sky.position.copy(cam.position);return}
 const offset=wet?8.4:act>=5?10.8:10.1
 cam.position.lerp(V(pos.x+(wet?1.65:act>4?3.2:5.4)-turn*.14,pos.y+(act===1?8.2:wet?2.72:act>4?4.1:5.42),pos.z+offset),k)
 cam.lookAt(pos.x+turn*.22+(wet?0:1.22),pos.y+(act===1?.48:wet?.61:act>4?2.52:1.72),pos.z-(act===1?1:3.42))
 sky.position.copy(cam.position)
}
function draw(dt){
 const wet=act>=2&&(act!==2||launch)&&pos.y<-.8,storm=act===1?1:0,night=act>=5?.9:0
 const u=waterMat.uniforms
 for(let key of ['night'])sky.material.uniforms[key].value=u[key].value=lerp(u[key].value,key==='storm'?storm:night,dt*1.7)
 sky.material.uniforms.storm.value=u.storm.value;u.boat.value.set(pos.x,pos.z);u.t.value=t;u.wake.value=min(1,abs(speed)*.2)
 sea.position.z=pos.z;sea.visible=sky.visible=surface.visible=!wet;below.visible=wet;stormCloud.visible=!!storm
 S.background=new T.Color(0x064560);S.fog.color.setHex(wet?0x075174:storm?0x536279:night?0xc37179:0xffe0bb);S.fog.density=wet?.034:.008
 sun.intensity=wet?1.04:storm?1+max(0,sin(t*3.3))**55*4:2.15
 skyLight.color.setHex(wet?0x83fbff:0xfff5e1)
 ship.position.copy(pos);if(act===1)ship.position.y+=.32;ship.rotation.z=-turn*.029+.042*sin(t*1.7);ship.rotation.x=wet?-.18:.045*cos(t*2);ship.rotation.y=-turn*.043
 craft.visible=!wet;ship.rotation.z+=roll;ship.rotation.x+=pitch;wing.visible=act>=5&&pos.y>1;rig.visible=!wing.visible
 sail.rotation.y=(trim-.5)*1.18;billow(t,1-abs(trim-ideal))
 pose.forEach((fn,i)=>{
  let s=i?1:-1
  fn({x:s*(wet?1.08:.8),z:wet?0:1.06,height:wet?.25*sin(t*3+i):.29,ground:1,turn:-s*.21+(wet?.3*sin(t*2):.04*sin(t)),action:!!(i?solo||down('ArrowUp')||down('Slash'):down('KeyF')||down('KeyW')),walk:wet?.8:0,phase:t*5+i},t)
  cast.crew[i].root.rotation.x=wet?.34:0;cast.crew[i].deform()
 })
 whale.position.set(-3+sin(t*.58)*5,-11+sin(t)*1.34,-98+cos(t*.58)*6)
 whale.rotation.y=t*.58-PI/2;tail.rotation.x=sin(t*2)*.31
 fish.forEach((o,j)=>o.position.set(10*sin(t*.5+j*.2),-10+4*sin(j*.12+t*.68),pos.z-7+4*cos(j)))
 for(let j=0;j<600;j++){bubbles[j*3]=pos.x+sin(j*36)*15;bubbles[j*3+1]=-20+(j*.82+t*1.7)%23;bubbles[j*3+2]=pos.z+cos(j*17)*18}
 bg.attributes.position.needsUpdate=true
 vortex.forEach((g,i)=>{g.position.set(whirl[i][0],.42,whirl[i][1]);g.rotation.y=t*3+i})
 rain.position.copy(pos);for(let j=1;j<drops.length;j+=3)drops[j]=((j*19.2-t*21)%34+34)%34-13
 rainGeo.attributes.position.needsUpdate=true
 beacon.position.set(...goal());beacon.position.y+=1.14;beacon.rotation.y=Math.atan2(pos.x-goal()[0],pos.z-goal()[2]);rune.rotation.z=t;halo.scale.setScalar(2.58+.12*sin(t*3))
 sonar.visible=ping>0;sonar.position.copy(pos);sonar.scale.setScalar(12*(1-ping));sonar.material.opacity=ping
 spark.visible=flash>0
 spark.children.forEach((o,i)=>o.position.set((1.1-flash)*4*cos(i*2.4),sin(i*7)*(1.1-flash)*3+1,4*(1.1-flash)*sin(i*2.4)))
 palace.position.y=23+.45*sin(t*.54);clouds.position.x=4*sin(t*.11)
 tideDraw(dt);voiceTick(dt);camera(1-Math.exp(-dt*6));R.render(S,cam)
}
let cp={}
try{cp=JSON.parse(localStorage.getItem(slot))||{}}catch{}
if(webQuery.has('resume')){lights=cp.lights||0;charm=!!cp.charm}
if(webQuery.has('resume')&&!cp.finished&&acts[cp.act]?.[3]?.[cp.idx])jumpTo(cp.act,cp.idx);else jumpTo(0)
update(0);draw(.01)
let last=performance.now()
function frame(now){let dt=clamp((now-last)/1000,0,.075);last=now;if(!paused){update(dt);draw(dt)}requestAnimationFrame(frame)}
requestAnimationFrame(frame)

