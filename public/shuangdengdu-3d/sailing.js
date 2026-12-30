const prior10='twins.freeSea.9'+(webQuery.has('port9')?(solo?'.portSolo':'.portDuo'):''),demo10=webQuery.has('trial10'),book=prior10.replace('.9','.10')+(demo10?(solo?'.trialSolo':'.trialDuo'):''),D=(x,z)=>Math.hypot(x-pos.x,z-pos.z)
let heading=0,hull=100,planks=2,repair=0,charted=0,lastTrade=-60,riding=false,anchor=V(),target=0,cycle=0,nightfall=0,rainfall=0,checkpoint=0,cave=false,sub=false,transit=0
const stops=[['潮生集',6,-2,1],['双峰水道',-38,-22,2],['红帆商队',0,0,4],['鲸歌湾',34,-39,8],['归港',0,5,0]]
function save(){
 if(movie)return
 let p=riding?anchor:pos
 try{localStorage.setItem(book,JSON.stringify({x:p.x,z:p.z,heading,t,hull,planks,charted,lastTrade,lights,charm,target,plans,parts,echoes,letter,bond,tale8,log9,tideLog}))}catch{}
}
function labels(){
 $('chapter').textContent='双灯渡　/　海上浮城　·　自由航海'
 $('steps').innerHTML=stops.slice(0,4).map(o=>'<i class="'+(charted&o[3]?'lit':'')+'"></i>').join('')
}
function home(){
 stop7();shaken=0
 passGate=false;port=null;arrival=depart=song=work=0;clearTide();riding=false;heading=speed=turn=repair=0;pos.set(0,0,5);target=0;save();say('已返港，物资与航记保留。')
}
function menu(on){
 $('actions7').hidden=true
 voicePause(on)
 yard=false;$('switch').hidden=$('reset').hidden=false;$('go').textContent='继续航行';paused=on;keys.clear();$('veil').hidden=!on;music();save()
 $('title').textContent='鲸背群岛'
 $('copy').textContent='W / S 进退，A / D 转舵，Shift 加速。H 海图，M 切换目的地，雷达上方是船头。E 靠岸、点灯、交易或骑鲸。\n停船按住 Q 修补。空格压舱，落水按 F，双人同时按 /。青兔用左右键调帆。\n骑鲸后 W 游动，单人空格潜水、F 上浮，双人青兔用 ↓ ↑ 控制深度。浮上海面按 E 回船。\nC 近景、俯瞰、跟船，T 与居民交谈，B 船坞。取灯珠后按航标找遗迹，按住 E 共鸣，双人同时按 /。G 追踪旧港、N 追踪灯塔、Z 跳海、C 召唤已救巨鳐，海中 R 返航。同行菜单可发起互动。岛上 J 牵手、I 背负，K 拥抱、L 安慰，Y 挡雨、U 看日落。X 结束，R 返港。'
 $('switch').textContent=solo?'切换双人':'切换单人';$('reset').textContent='返港'
}
$('go').onclick=()=>yard?openYard(false):menu(false)
$('reset').onclick=()=>{home();menu(false)}
$('switch').onclick=()=>{solo=!solo;$('story').href='ocean.html?'+(solo?'solo':'duo')+'&resume';menu(false)}
$('help').onclick=()=>menu(true)
$('audio').onclick=()=>{quiet=!quiet;syncMix();music();$('audio').textContent=quiet?'声音 · 关':'声音 · 开'}
function collect(bit,text){
 if(bit===1&&!(charted&1))celebrate=18;charted|=bit;labels();save();note(805);say(charted===15?text+' · 四段航记已集齐！':text)
}
function use(){if(anchor9()||check8())return;
 if(over)return
 if(port){onFoot();return}
 if(land){interact();if(lights===7&&!(charted&1))collect(1,'潮生灯会 · 获得平安结');save();return}
 if(riding){
  if(pos.y< -23&&charted&8)return
  if(pos.y<-.8){say('先浮上海面，再呼唤帆船。');return}
  riding=false;pos.copy(anchor);speed=turn=0;target=3;say('回到停船处。');return
 }
 if(atPort()){board(atPort());return}
 if(dock()){interact();planks=max(planks,2);save();return}
 if(D(-38,-36)<5&&!(charted&2)){collect(2,'潮晶入灯 · 双峰秘洞');return}
 if(D(...stops[2].slice(1,3))<13){
  if(t-lastTrade<40){say('下一批杉木还要等 '+Math.ceil(40-t+lastTrade)+' 秒');return}
  planks=min(8,planks+3);lastTrade=t;collect(4,'商队赠予杉木 · 现有 '+planks+' 份');return
 }
 if(D(34,-39)<9){
  passGate=false;anchor.copy(pos);riding=true;pos.set(34,0,-39);heading=speed=turn=roll=pitch=0;target=3
  say('鲸歌传自正前方的海床，去找那颗灯珠。');return
 }
 say('靠近雷达上的标志再按 E')
}
onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Slash'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 if(yard){
  if(['Escape','KeyB','KeyP'].includes(e.code))openYard(false)
  else if(/^Digit[123]$/.test(e.code))build(Number(e.code.slice(-1))-1)
  return
 }
 if(!paused&&input7(e.code))return
 if(land&&!paused&&e.code==='KeyB'&&!arrival&&!depart){openYard(true);return}
 if(e.code==='KeyP'||e.code==='Escape'){menu(!paused);return}
 if(paused)return
 keys.add(e.code);started=true;music()
 if(e.code==='KeyT')speak()
 if(e.code==='KeyC')portrait=(Number(portrait)+1)%3
 if(e.code==='KeyR'){hush();home()}
 if(e.code==='KeyE'){hush();use()}
 if(e.code==='KeyM'&&!land&&!riding){target=(target+1)%stops.length;say('航向 · '+stops[target][0],1)}
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();if(started)menu(true)}
addEventListener('pagehide',save)
function blocked(x,z){
 for(const [a,b,r,on] of [[-10,-40,8.2,tide8()<-.25],[12,-41,7.5,junk8.visible]]){
  if(on&&Math.hypot(x-a,z-b)<min(r,D(a,b)))return true
 }
 return ports.some(p=>abs(x-p[1])<8.5&&abs(z-p[2])<6)||(x>6.1&&x<24&&z>-11&&z<3.5)||coast.some(([u,v,r])=>Math.hypot(x-u,z-v)<r)
}
function weather(dt){
 // Four minutes per day, alternating rain fronts
 cycle=t*PI/120
 nightfall=clamp(.42-.93*cos(cycle),0,1)
 rainfall=clamp((.56*sin(t*.064-1.8)+.44*sin(t*.024-.7)-.17)*1.8,0,1)
 cave=abs(pos.x+38)<6&&abs(pos.z+36)<13
 const phase7=t%240
 rainfall*=1-smooth6(phase7,54,60)*(1-smooth6(phase7,97,114))
 if(pair?.kind==="dusk"){rainfall=0;nightfall=.28}
 const u=waterMat.uniforms
 u.storm.value=lerp(u.storm.value,cave||land||riding?0:rainfall,1-Math.exp(-dt*3))
 let a=t*.091
 stops[2][1]=flotilla.position.x=8+16*sin(a)
 stops[2][2]=flotilla.position.z=19+6*cos(a)
 flotilla.position.y=wave(flotilla.position.x,flotilla.position.z,t)
 flotilla.rotation.y=Math.atan2(-16*cos(a),6*sin(a))
}
function floatBoat(dt){
 let c=cos(heading),s=sin(heading),w=(x,z)=>wave(pos.x+c*x-s*z,pos.z+s*x+c*z,t)
 pos.y=w(0,0)
 roll=lerp(roll,clamp(Math.atan((w(1.5,0)-w(-1.5,0))/3),-.83,.83)*(brace?.34:1)*(pair?.kind==="rain"?.54:1)*(parts&4?.52:1),1-Math.exp(-dt*5))
 pitch=lerp(pitch,Math.atan((w(0,-2)-w(0,2))/4),1-Math.exp(-dt*5))
 if(!brace&&!cave&&!land&&rainfall>.65&&pos.y>1.7&&(abs(speed)>7||abs(roll)>.53&&abs(speed)>2))fall()
}
function update(dt){if(mode8)return tick8(dt);
 work=max(0,work-dt);t+=dt;msg-=dt;hit-=dt;safe=max(0,safe-dt)
 if(msg<=0)$('line').textContent=''
 sail9(dt);weather(dt);daily(dt);bonds(dt)
 if(t>checkpoint){save();checkpoint=t+3}
 if(port){village(dt);residentHUD();return}
 if(land){island(dt);$('task').textContent+=' · B 船坞';residentHUD();return}
 brace=!riding&&(down('Space')||down('KeyQ'));act=0
 if(over){
  floatBoat(dt)
  haul=clamp(haul+dt*(down('KeyF')&&(solo||down('Slash'))?.6:-.12),0,1)
  if(haul>=1){shaken=14;snooze=0;rainDelay=9;keep7("rescue");haul=over=0;safe=6;say('赤兔：抓稳了，我们一起过！');dubLine('赤兔：抓稳了，我们一起过！','rescue')}
  hud();return
 }
 ideal=.5+.35*sin(t*.5-heading)
 trim=solo?lerp(trim,ideal,dt*4):clamp(trim+axis('ArrowRight','ArrowLeft')*dt*.7,0,1)
 let rudder=axis('KeyD','KeyA')
 turn=lerp(turn,rudder*1.44,1-Math.exp(-dt*6));heading+=turn*dt
 let power=riding?8:(6+4*(1-abs(trim-ideal)))*(.42+.0058*hull)*(brace?.45:1)
 if(down('ShiftLeft')||down('ShiftRight'))power*=1.5
 if(pair?.kind==="rain")power*=.89
 if(!riding&&(parts&2))power*=1.25
 const mend=down('KeyQ')&&!riding
 speed=lerp(speed,mend?0:axis('KeyW','KeyS')*power,1-Math.exp(-dt*2.5))
 const oldZ=pos.z;let x=pos.x+sin(heading)*speed*dt,z=pos.z-cos(heading)*speed*dt
 if(abs(x)>80||z>58||z< -87){speed=0;if(msg<0)say('外海逆流 · 请转舵',1)}
 else if(riding&&pos.y< -19&&abs(x-34)<11&&abs(z+74)<1.2&&(gate.position.y<8||abs(x-34)>4.8)){speed=0;if(msg<0)say('从中间的门洞穿行',1)}
 else if(blocked(x,z)&&(!riding||pos.y> -10)){
  if(!riding&&abs(speed)>4&&hit<=0){shaken=14;snooze=0;hull=max(0,hull-(parts&1?12:24));hit=2;note(120);say('触礁！停船按住 Q 修补')}
  speed*=-.46
 }else{pos.x=x;pos.z=z}
 if(riding){
  const v=solo?axis('KeyF','Space'):axis('ArrowUp','ArrowDown')
  pos.y=clamp(pos.y+dt*v*7,-29,0)
  if(blocked(pos.x,pos.z))pos.y=min(-11,pos.y)
  if(pos.y>-19)passGate=false;ancient(dt)
  if(echoes===7&&pos.y< -23&&abs(pos.x-34)<4.8&&pos.z< -74&&oldZ>=-74&&gate.position.y>8)passGate=true
  if(passGate&&D(34,-79)<3.5&&pos.y< -23&&!(plans&4)){plans|=4;save();note(820);say('潮灯核心入手 · 到任一岛屿按 B 装配！')}
  if(D(34,-55)<5&&pos.y< -24&&!(charted&8))collect(8,'深海灯珠 · 鲸群的回礼')
 }else{
  floatBoat(dt)
  if(mend&&hull===100&&msg<0)say("船体完好",1)
  if(mend&&!planks&&msg<0)say('木料不足，前往潮生集或红帆商队。',1.5)
  if(mend&&hull<100&&abs(speed)<.7&&planks){
   repair+=dt
   if(repair>=1.6){planks--;hull=min(100,hull+40);repair=0;note(620);save();say('帆板补好了！')}
  }else repair=0
 }
 hud()
}
function hud(){
 let [name,x,z]=riding?quest():stops[target]
 if(target===route9&&!riding&&pos.z> -28&&pos.x<9){
  if(pos.z> -13){x=-2;z=-17}else{x=-2;z=-31}
 }
 const dx=x-pos.x,dz=z-pos.z,c=cos(heading),s=sin(heading),a=Math.atan2(dx*c+dz*s,dx*s-dz*c)
 let prompt=atPort()?'E 登陆'+atPort()[0]:dock()?'E 登岛补给':D(34,-39)<9?'E 骑鲸':D(stops[2][1],stops[2][2])<13?'E 与商队交谈':D(-38,-36)<5&&!(charted&2)?'E 取潮晶':''
 $('act').textContent=over?'落水救援':riding?name:cave?'回声海洞':name
 $('task').textContent=over?'按住 F 收绳'+(solo?'':' ＋ / 抓绳'):riding?plans&4?'浮上海面按 E 回船':!(charted&8)?'跟随金点，潜至 25 米':echoes===7?(passGate?"继续向前取得潮灯核心":"保持深潜，从正南穿门取得核心"):nearSeal()>=0&&pos.y< -23?'按住 E '+(solo?'':'+ / ')+'共鸣 '+Math.floor(song/1.35*100)+'%':'潜至 24 米，寻找金点处的遗构':prompt|| (target===1?'双峰之间，沿水道向北驶入':charted===15?'四段航记已集齐 · 自由探索':'H 海图 · M 导航 · C 近景')
 $('bearing').textContent=over?'救援 '+Math.floor(haul*100)+'%':repair?'修补 '+Math.floor(repair*62.5)+'%':(abs(a)<.1?'↑':a>0?'右转 '+Math.round(a*57.3)+'°':'左转 '+Math.round(-a*57.3)+'°')+'　'+Math.round(D(x,z))+' 米'
 $('keys').innerHTML=riding?'W S 游动　A D 转向　E 回船<br>'+(solo?'空格下潜　F 上浮':'青兔 ↓ 下潜　↑ 上浮'):'W S 进退　A D 转舵　Shift 加速　E 互动<br>空格压舱　Q 修船　H 海图　'+(solo?'自动调帆':'青兔 ← → 调帆')
 $('trim').textContent=(nightfall>.58?'夜航':'白昼')+' · '+(rainfall>.65?'暴雨':rainfall>.12?'阵雨':'晴朗')+'　'+(riding?'水深 '+Math.round(-pos.y)+' m':'船体 '+hull+'%')
 $('pin').style.left=trim*100+'%';$('sweet').style.left=(ideal-.12)*100+'%';$('sweet').style.width='24%'
 $('speed').textContent=riding?'王城共鸣 '+(echoes.toString(2).split('1').length-1)+' / 3':'杉木 '+planks+'　'+abs(speed).toFixed(1)+' m/s'+(charm?'　平安结':'')
 map.clearRect(0,0,272,272)
 if(!land&&!riding&&!over&&target===route8)$('task').textContent=(D(x,z)<=5.45?'E 调查':'循金点航行')+' · '+name+' · '+(low8()?'低潮':high8()?'高潮':'转潮')
 if(!land&&!riding&&!over&&target===route9)$('task').textContent=(oldPort9()?'E 登船':'循金点航行')+' · Z 潜水 · N 旧篇'
 function dot(u,v,r,color){
  let X=u-pos.x,Z=v-pos.z,k=min(2,105/max(1,D(u,v)))
  map.fillStyle=color;map.beginPath();map.arc(136+(X*c+Z*s)*k,136+(Z*c-X*s)*k,r,0,2*PI);map.fill()
 }
 coast.forEach(([u,v,r])=>dot(u,v,r*1.34,'#99cabc66'))
 stops.forEach(([u,X,Z],i)=>dot(X,Z,6,i?'#a7e5ff':'#54ff93'))
 dot(x,z,11,'#ffce54');dot(pos.x,pos.z,7,'white')
 map.fillStyle='white';map.font='bold 19px sans-serif';map.fillText('N',129-s*113,143-c*113)
}

