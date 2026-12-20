const actors=[costume(0),costume(1)],text=['听，风从瓦下面吹上来了。','撑开伞，我送你过去！','我到了，换我来接你！','收伞，往下冲！','快看，整座城都亮了。','还好，这一路有你。']
const voices=lines.map((l,i)=>new Audio('speak'+i+'.wav')),helpers=actors.map(({r})=>{let h=new T.SkeletonHelper(r.root);h.material.depthTest=false;h.renderOrder=20;h.visible=false;scene.add(h);return h})
let leadSide=0,mode='menu',solo=false,P,keys,t=0,clock=0,cp=0,seq=0,fail=0,bones=false,strong=true,angle=false,line=-1,voiceTime=0,playing=false,headset=false,shotTime=0,last=0,events=[],why='',camX=0
function silence(){if(line>=0)voices[line].pause();playing=false;$('#sub').hidden=true}
function speak(n){
 silence();line=n;voiceTime=0;playing=true;events.push([t,n]);let a=voices[n];a.currentTime=0
 if(!headset)a.play().catch(()=>{if(playing&&line===n&&voiceTime<.5)$('#progress').textContent='按键开启声音'})
 $('#sub').hidden=false;$('#sub').innerHTML='<span style="color:'+(n%2?'#90faff':'#ffdb97')+'">'+(n%2?'青兔　':'赤兔　')+text[n]+'</span>'}
function lips(i){
 if(!playing||i!==line%2)return null
 let cues=lines[line].cues,j=0,v=!headset&&!voices[line].paused?voices[line].currentTime:voiceTime
 while(j+1<cues.length&&cues[j+1][0]<=v)j++
 let [u,id]=cues[j],[end,next]=cues[j+1]||[u+.1,0]
 return {id,next,blend:sat((v-end+.044)/.044)*.72}
}
function spawn(){
 keys={};fail=0;leadSide=0;P=[-1,1].map((s,i)=>{let x=cp?16.6+i*1.6:-1.62+i*1.87
 return {x,z:-s*.53,v:0,y:surface(cp,x),floor:cp,land:0,phase:0,turn:0,look:0,open:0,vy:0,hold:false,mood:[0,0,0,0,0]}})
}
spawn()
function start(s){audio();solo=s;cp=seq=0;spawn();clock=0;mode='play';$('section').hidden=$('#again').hidden=$('#panel').hidden=true;$('#hud').hidden=false;$('#blue').textContent=solo?'青兔　自动送风和跟随':'青兔　← → 移动　↑ 跳 / 按住撑伞　↓ 俯冲　/ 送风';speak(0)}
function menu(){silence();mode='menu';cp=0;spawn();$('#panel').hidden=$('#again').hidden=$('#hud').hidden=true;$('section').hidden=false;$('#duo').textContent='双人同行　↵'}
function pause(){if(mode==='play'){mode='pause';keys={};if(playing)voices[line].pause();$('section').hidden=false;$('#duo').textContent='继续　↵'}else if(mode==='pause'){mode='play';$('section').hidden=true;if(playing&&!headset)voices[line].play().catch(()=>{})}else menu()}
$('#duo').onclick=()=>mode==='pause'?pause():start(false);$('#one').onclick=()=>start(true)
$('#lab').onclick=()=>{audio();mode='lab';$('section').hidden=true;$('#panel').hidden=false;speak(0)}
onblur=()=>{if(mode==='play')pause()}
function leap(p){if(p.floor>=0&&!fail){p.vy=6;p.floor=-1;note(526,.16)}}
onkeydown=e=>{if(e.repeat)return;if(ac?.state==='suspended')ac.resume()
 let k=e.code;if(k==='Escape')return pause()
 if(k==='Enter'&&mode!=='lab'){e.preventDefault();if(mode!=='play')return mode==='pause'?pause():start(mode==='win'?solo:location.hash==='#solo')}
 if(mode!=='play')return
 if(k==='KeyR'){spawn();seq=cp?2:0;return}
 if(k==='Space'&&clock<6.55){clock=6.55;silence();return}
 keys[k]=true
 if(clock>=6.55&&(k==='KeyW'||k==='ArrowUp'&&!solo))leap(P[+(k==='ArrowUp')])
}
onkeyup=e=>keys[e.code]=false
function fall(s){if(!fail){fail=1.2;why=s;note(134,.35)}}
function step(dt){
 if(mode==='pause')return;t+=dt;clock+=dt
 if(playing){voiceTime+=dt;if(voiceTime>=lines[line].duration)silence()}
 if(mode==='lab'){if(!playing&&voiceTime>0&&t-shotTime>3.85){speak((line+1)%6);shotTime=t}return}
 if(mode==='win'){if(!playing&&line===3){clock=0;speak(4)}if(clock>3.06&&line===4)speak(5);return}
 if(mode!=='play')return
 if(clock<6.55){if(clock>3.43&&line===0)speak(1);return}
 if(fail){fail-=dt;if(fail<=0){spawn();seq=cp?2:0}return}
 let [r,b]=P
 P.forEach((p,i)=>{p.hold=p.floor>=0&&!!(solo&&i?b.floor===0&&r.floor!==1:keys[i?'Slash':'KeyF']||i&&keys.NumpadDivide)})
 windPower=+P.some(p=>p.hold)
 P.forEach((p,i)=>{
 let bot=solo&&i,q=P[1-i],dx=+!!keys[i?'ArrowRight':'KeyD']-+!!keys[i?'ArrowLeft':'KeyA'],glide=keys[i?'ArrowUp':'KeyW'],dive=keys[i?'ArrowDown':'KeyS']
 if(bot){
 let cross=!cp&&b.floor!==1&&r.floor===1&&r.hold
 dx=cp?+(b.x<max(17,r.x-.75)):cross||b.floor<0?1:0
 if((cross&&p.floor===0&&p.x>=2)||(cp&&p.floor===1&&p.x>=21.02))leap(p)
 if(cp&&p.floor<0||cp&&p.floor===2&&r.x>=39&&p.x<40)dx=1
 glide=true;dive=cp&&p.x>34.6
 }
 if(p.hold)dx=0
 let air=p.floor<0
 let sail=air&&glide&&!dive
 p.open=mix(p.open,+sail,dt*15);p.v=mix(p.v,dx*(air?6.2:5.32),dt*(air?4.7:14))
 if(sail)p.v+=dt*(.76+.54*sin(2*t)+2.15*sin(p.x*.64))
 let prevY=p.y;p.x=max(cp?14.4:-6.2,min(44,p.x+p.v*dt))
 if(!cp&&p.x>20)p.x=20
 if(p.floor>=0&&(p.x>roofs[p.floor].end||p.x<roofs[p.floor].x)){p.floor=-1;p.vy=0}
 if(p.floor<0){
 let rising=p.x>3.8&&p.x<9.7&&q.hold&&sail
 let force=dive?-27:sail?-9.5:-18
 if(sail&&p.x>=28&&p.x<37)p.vy=mix(p.vy,-.24,dt*4)
 else if(rising)p.vy=mix(p.vy,2.32,dt*7)
 else p.vy=max(sail?-2.36:-12,p.vy+force*dt)
 p.y+=p.vy*dt
 for(let j=0;j<3;j++){let a=roofs[j],y=surface(j,p.x)
 if(p.x>=a.x&&p.x<=a.end&&p.vy<=0&&prevY>=y-.04&&p.y<=y){p.floor=j;p.land=1;p.vy=0;p.y=y;note(362,.13);break}}
 if(p.x>=41&&p.floor<0&&p.y> -1.86)fall('风把伞推过头了　·　越过灯串就按住下键俯冲')
 if(p.y< -5.6)fall(cp?'在第二段屋脊的金边起跳，越过灯串后再俯冲':'起跳前，让同伴在瓦面上按住送风键')
 }else p.y=surface(p.floor,p.x)
 p.phase+=abs(p.v)*dt*2.6;p.turn=.97*dx;p.look=.4*dx;p.land=max(0,p.land-5*dt)
 if(!cp&&p.floor===1&&!seq){seq=1;speak(2)}
 })
 if(!cp&&P.every(p=>p.floor===1)){cp=1;note(903,.6)}
 if(cp&&!leadSide&&P.some(p=>p.floor<0))leadSide=r.x>=b.x?-1:1
 if(cp&&seq<2&&max(r.x,b.x)>31.2){seq=2;speak(3)}
 if(cp&&P.every(p=>p.floor===2&&p.x>39)){mode='win';clock=0;$('#again').hidden=false;$('#nextStreet').href='street.html#'+(solo?'solo':'duo');for(let [j,f] of [523,659,784,1046].entries())setTimeout(()=>note(f,.82),j*145);if(line!==3||!playing)speak(4);note(884,2)}
}
function draw(){
 let dt=min(.06,max(1/120,t-last));last=t
 let lab=mode==='lab',m=mode==='menu',win=mode==='win',intro=mode==='play'&&clock<6.55,close=lab||m||intro||win
 let avg=(P[0].x+P[1].x)/2,span=abs(P[1].x-P[0].x),cx=close?(win?42:0):avg+1.4
 let cy=close?(win?-1.72:0):max(-1.2,(P[0].y+P[1].y)/2)
 weather(t,cx,cy)
 let u=intro?sat((clock-5.46)/1.09):0
 P.forEach((p,i)=>{
 let v={...p},s=i?1:-1
 if(!close&&cp&&leadSide){let k=sat((avg-21.25)*.55)*sat((38.6-avg)*.72)*sat(1-span/7);v.z+=s*.56*k;v.x+=s*leadSide*1.95*k}
 if(close){let x=win?42+s*1.08:m?2+i*1.69:s*(lab?1.64:1.51)
 if(m)x=-.28+i*2.32
 v={...p,x,y:surface(win?2:0,x),floor:win?2:0,z:s*.12,v:0,turn:lab&&angle?1.38:-s*.25,look:-s*.72,open:lab||m||intro&&clock<5?1:0,hold:false}
 if(intro){v.x=mix(x,p.x,u);v.y=surface(0,v.x)}}
 v.mood=win?[.69,0,0,0,0]:fail?[0,0,0,1,0]:[.06,v.vy< -4?.96:0,v.hold?.35:0,0,0]
 actors[i].pose(v,t,dt,lips(i),lab?(strong?12:1):abs(v.v)+windPower*3+1.8)
 helpers[i].visible=lab&&bones
 let a=shadows[i];a.visible=v.floor>=0;if(a.visible){a.position.set(v.x,v.y+.084,v.z);a.rotation.order='ZXY';a.rotation.z=Math.atan(roofs[v.floor].s)}
 })
 let dist=max(16.6,span+8.8)
 if(m){C.position.set(1,2.35,10.58);C.lookAt(-1.52,1.38,0)}
 else if(close){C.position.set(cx+.42*sin(t*.61),cy+2.1+u*2,8.35+u*7);C.lookAt(cx,cy+1.36,0)}
 else{C.position.set(cx-1.08,cy+4.82,dist);C.lookAt(cx,cy+.98,0)}
 $('#msg').textContent=win?'风过钟楼　·　第五室完成':intro?'空格跳过对白':fail?why:cp?max(...P.map(p=>p.x))>32?'越过灯串，下压俯冲落瓦':'第二跃　·　跑到金边起跳，按住撑伞':seq?'先到的人按住送风，接同伴过来':windPower?'风起了　·　另一人在金边起跳，持续撑伞':'一人站稳送风，另一人向右助跑'
 $('#progress').textContent=cp?'钟楼　02 / 02':'风渡　01 / 02'
 $('footer').style.display=close?'none':'flex'
 R.render(scene,C)
}
let prev=performance.now();function frame(now){let dt=min(.1,(now-prev)/1000);prev=now;while(dt>0){step(min(.01,dt));dt-=.01}draw();requestAnimationFrame(frame)}requestAnimationFrame(frame)
if(location.hash==='#solo'){$('#one').textContent='继续单人　↵';$('#duo').textContent='改为双人'}




