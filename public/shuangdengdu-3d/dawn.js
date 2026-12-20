let ac,osc,vol,solo=false,mode='menu',phase,t=0,age=0,elapsed=0,P,keys,cp=0,retries=0,hold=0,fallAt,tilt,omega,tries=0,release,chain,miss,linked,progress,side,drop,stamp,started,previous,record=false,events=[],active=-1,voiceAt=0,queue=[],camSnap=true
const sounds=speech.map((_,i)=>{let a=new Audio('dawn'+i+'.mp3');a.preload='auto';a.volume=.88;return a}),$id=n=>document.getElementById(n)
function hush(){queue=[];sounds.forEach(a=>a.pause());active=-1;$('#sub').hidden=true}
function say(n){if(active>=0){queue.push(n);return}
 active=n;voiceAt=t;events.push([t,n]);let a=sounds[n];a.currentTime=0;if(!record&&$('#sound').checked)a.play().catch(()=>{})
 $('#sub').textContent=(speech[n][1]?'青兔　':'赤兔　')+speech[n][0];$('#sub').style.color=speech[n][1]?'#96ffff':'#ffd89f';$('#sub').hidden=false}
function chord(freq){for(let j=0;j<4;j++)setTimeout(()=>note(freq*[1,1.25,1.5,2][j],.94),j*127)}
function change(n){phase=n;age=hold=0;camSnap=true}
function armTo(i,side,goal){
 let {arm,elbow,hand,digits}=actors[i].r.limbs[side]
 ik(arm,elbow,hand,goal,V(side?1:-1,-1,.52))
 for(let f of digits)f.tip.rotation.y=(side?-1:1)*(f.thumb?-1:1)*1.25
}
let x,z,vx,vz,roll,pitch,waterLevel,heat,brew,warning,travel,clink,drift
function restore(){
 hush();keys={};[x,z]=cp?stops[Math.min(cp,4)-1]:[0,2.4]
 vx=vz=roll=pitch=travel=brew=clink=0;waterLevel=1;heat=.34;drift=0;warning=false
 change(cp===5?'toast':cp===4?'brew':'carry')
}
function menu(){
 mode='menu';cp=0;restore();$('section').hidden=false;$('#end').hidden=$('#hud').hidden=true
 $('#note').innerHTML='「下次下雨，还一起走吧。」<br>共同抬起晨露，泡一壶等了整夜的茶。'
 $('#duo').textContent='双人同行　↵'
}
function start(s){
 audio();solo=s;elapsed=retries=cp=0;mode='play';restore();change('intro');say(0);say(1)
 $('section').hidden=$('#end').hidden=true;$('#hud').hidden=false
 $('#red').textContent=solo?'赤兔　WASD 移动　F 添火 / 举杯':'赤兔　A D 左右　F 添火 / 举杯'
 $('#blue').textContent=solo?'青兔　自动搭档':'青兔　↑ ↓ 前后　/ 降温或举杯'
}
function pause(){
 if(mode==='play'){mode='pause';keys={};sounds[active]?.pause();$('section').hidden=false;$('#duo').textContent='继续　↵';$('#note').textContent='茶还温着。按 Esc 继续，或选择单人重新开始。';$('#hud').hidden=true}
 else if(mode==='pause'){mode='play';$('section').hidden=true;$('#hud').hidden=false;if($('#sound').checked)sounds[active]?.play().catch(()=>{})}
}
$('#duo').onclick=()=>mode==='pause'?pause():start(false);$('#one').onclick=()=>start(true)
onblur=()=>{if(mode==='play')pause()}
onkeydown=e=>{
 let k=e.code;if(e.repeat)return
 if(k==='Escape')return pause()
 if(k==='Enter'&&mode!=='win'){e.preventDefault();if(mode==='pause')pause();else if(mode==='menu')start(location.hash==='#solo');return}
 if(mode!=='play')return
 if(k==='KeyR'){retries++;restore();return}
 if(k==='Space'&&phase==='intro'){hush();change('carry');return}
 keys[k]=true
}
onkeyup=e=>keys[e.code]=false
const red=()=>!!keys.KeyF,blue=()=>solo?phase==='toast'||heat>.71:!!(keys.Slash||keys.NumpadDivide)
function step(dt){
 if(mode==='pause')return
 t+=dt;age+=dt
 if(active>=0&&t-voiceAt>speech[active][2]+.12){active=-1;$('#sub').hidden=true;if(queue.length)say(queue.shift())}
 if(mode!=='play')return
 elapsed+=dt
 if(phase==='intro'){if(active<0)change('carry');return}
 if(phase==='spill'){if(age>1.65){retries++;restore()}return}
 if(phase==='carry'){
 let dx=+!!keys.KeyD-+!!keys.KeyA,dz=solo?+!!keys.KeyS-+!!keys.KeyW:+!!keys.ArrowDown-+!!keys.ArrowUp
 let ax=5*(dx*3.5-vx),az=5*(dz*3.5-vz)
 vx+=ax*dt;vz+=az*dt;roll+=dt*(ax*.016-roll)*7;pitch+=dt*(az*.016-pitch)*7
 x=clamp(x+vx*dt,-3.65,3.65);z=clamp(z+vz*dt,-12.28,3.1);travel+=Math.hypot(vx,vz)*dt
 let tilt=Math.hypot(roll,pitch)
 waterLevel=max(0,waterLevel-dt*max(0,tilt-.135)*5)
 if(waterLevel<.64&&!warning){say(2);warning=true}
 if(!waterLevel){change('spill');note(164);return}
 let [a,b]=stops[cp]
 hold=Math.hypot(x-a,z-b)<1.05&&Math.hypot(vx,vz)<.72?hold+dt:0
 if(hold>.6){cp++;note(440*1.2**cp);waterLevel=1;warning=false
 if(cp===1)say(3)
 if(cp===4){change('brew');say(4);x=0;z=-11.8;vx=vz=0}
 }
 }else if(phase==='brew'){
 drift=age<3?-.078:.146*sin((age-3)*1.17)-.016
 heat=sat(heat+dt*(drift+.43*(+red()-+blue())))
 let ok=heat>=.47&&heat<=.72
 brew=clamp(brew+dt*(ok?1:-.14),0,6)
 if(brew>=6){cp=5;change('toast');chord(392);say(5);say(6)}
 }else if(phase==='toast'){
 hold=red()&&blue()&&active<0?hold+dt:0
 if(hold>.54){change('cheers');say(7);chord(523)}
 }else if(phase==='cheers'){
 if(age>speech[7][2]+.4&&!clink){clink=1;say(8)}
 if(clink&&active<0){mode='win';change('end');chord(659);$('#hud').hidden=true;$('#end').hidden=false
 $('#stats').textContent='晨露三盏　·　用时 '+Math.ceil(elapsed)+' 秒　·　重试 '+retries+' 次'
 try{localStorage.setItem('dawn-finished','1')}catch{}}
 }
}
function guide(){
 let s='',bar=0
 if(phase==='intro')s='雨后的第一道光　·　空格跳过'
 if(phase==='carry'){
 let [a,b]=stops[cp],near=Math.hypot(x-a,z-b)<1.05
 s=near?'松开方向键，稳住茶盘':(solo?'WASD':'赤兔 A D　青兔 ↑ ↓')+'　'+(cp===3?'送到茶桌前':'去光圈接露水')+'　'+(abs(x-a)>.65?(a>x?'→':'←'):'')+(abs(z-b)>.65?(b>z?'↓':'↑'):'')
 bar=near?hold/.6:waterLevel
 }
 if(phase==='spill')s='晨露洒光啦　·　回到上一处，转弯别太急'
 if(phase==='brew'){
 s=(heat<.47?'偏凉　按 F 添火':heat>.72?(solo?'松开 F，青兔正在降温':'偏热　按 / 降温'):'火候正好　保持在金色区间')+'　'+brew.toFixed(1)+' / 6 秒'
 bar=heat
 }
 if(phase==='toast')s=active>=0?'茶香正好':solo?'按住 F，一起举杯':'同时按住 F 和 / 举杯'
 if(phase==='cheers')s='敬一起走过的雨夜'
 $('#count').textContent=cp<4?'晨露 '+cp+' / 3':cp===4?'候茶':'对饮'
 $('#msg').textContent=s;$('#meter').hidden=phase!=='brew'&&phase!=='carry'
 $('#meter').style.background=phase==='brew'?'linear-gradient(90deg,#386884 47%,#efae43 47% 72%,#b44636 72%)':'#091522ad'
 $('#bar').style.cssText=phase==='brew'?'width:2%;background:white;margin-left:'+bar*98+'%':'width:'+bar*100+'%;background:'+(waterLevel<.64?'salmon':'#86fff0')
}
menu()
let last=0
function draw(){
 let dt=clamp(t-last,.001,.07);last=t
 let m=mode==='menu',close=m||phase==='intro',carry=!close&&cp<4,toast=cp===5,win=mode==='win'
 if(mode==='play')guide()
 let X=m?1.54:close||!carry?0:x,Z=close?1.7:carry?z:-14.21
 let lift=phase==='cheers'?sat(age*2)*sat((3.4-age)*2):0
 tray.visible=carry;tray.position.set(x,.79+.024*sin(travel*4),z);tray.rotation.set(pitch,0,-roll)
 water.position.y=.116+.093*waterLevel;water.rotation.set(-pitch,0,roll);water.scale.x=water.scale.z=.27+.08*waterLevel
 pads.forEach(({g,drop},i)=>{g.visible=carry&&i===cp;drop.position.y=1.51+.13*sin(t*3);drop.visible=i<3})
 petals.forEach((o,j)=>{o.position.set(6*sin(j*37+t*.19),5-(j*.931+t*.57)%5,-16+20*((j*.618)%1));o.rotation.set(j+t,0,t*2+j)})
 mist.forEach((o,j)=>{let f=(j/14+t*.49)%1;o.position.set(.14*sin(t+j)+.24*f,.54+1.29*f,.12*cos(j));o.material.opacity=(1-f)*.29*(toast?1:heat)})
 pot.position.x=toast?-1.09*sat(phase==='toast'?age:1):0
 pot.position.z=toast?.58*sat(phase==='toast'?age:1):0
 motif.scale.setScalar(.121*(phase==='brew'?sat(age*1.6):1))
 pot.rotation.y=.11*sin(t);fire.position.set(0,.89,-12.81);fire.intensity=phase==='brew'?heat*3.1:0
 for(let i=0;i<2;i++){
 let s=i?1:-1,v={x:X+s*(carry?1.04:toast?.626:.84),y:0,z:Z,phase:travel*2.9,v:carry?Math.hypot(vx,vz):0,turn:carry?PI:-s*.29,land:0,open:0,floor:0,look:carry?0:-s*(toast?.48:.68),hold:false,mood:[toast?.86:.36,0,0,phase==='spill'?1:0,0]}
 if(camSnap)actors[i].r.root.rotation.y=v.turn;let face=null
 if(active>=0&&speech[active][1]===i){let [, ,len,w]=speech[active],a=w[Math.floor((t-voiceAt)/len*w.length)]||0;face={id:a<.05?21:a>.48?2:a>.27?1:6,next:a>.46?3:14,blend:.23}}
 v.listen=active>=0&&speech[active][1]!==i;actors[i].pose(v,t,dt,face,2);shadows[i].position.set(v.x,.036,v.z)
 if(carry)armTo(i,i, tray.localToWorld(V(s*.64,.025,0)))
 let cup=cups[i];cup.position.set(s*((toast?.46:.83)-.284*lift),.61+.42*lift,toast?-13.76:-13.36)
 if(toast)armTo(i,1-i,cup.position.clone().add(V(s*.126,.08,0)))
 if(phase==='brew')armTo(i,1-i,V(s*.51,.83+.18*(i?blue():red())*sin(t*13),Z+.44))
 }
 let eye=close?V(.16,1.85,8.1):carry?V(x*.66,8.62,z+6.98):V(.46*sin(t*.48),toast?2.24:3.54,toast?-8.36:-6.25)
 let target=close?V(0,1.18,1.7):carry?V(x*.71,.4,z-1.23):V(0,win?.84:1.12,-13.79)
 C.position.copy(eye);C.lookAt(target);warm.position.set(X-2,3,Z+2);rim.position.set(X+1,4,Z-3)
 camSnap=false;R.render(scene,C)
}
let prev=performance.now();function frame(now){let dt=min(.1,(now-prev)/1000);prev=now;while(dt>0){step(min(dt,.01));dt-=.01}draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)
