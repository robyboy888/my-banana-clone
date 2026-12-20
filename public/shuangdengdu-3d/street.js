let ac,osc,vol,solo=false,mode='menu',phase,t=0,age=0,elapsed=0,P,keys,cp=0,retries=0,hold=0,fallAt,tilt,omega,tries=0,release,chain,miss,linked,progress,side,drop,stamp,started,previous,record=false,events=[],active=-1,voiceAt=0,queue=[],camSnap=true
const sounds=speech.map((_,i)=>{let a=new Audio('street'+i+'.mp3');a.preload='auto';a.volume=.88;return a}),$id=n=>document.getElementById(n)
function hush(){queue=[];sounds.forEach(a=>a.pause());active=-1;$('#sub').hidden=true}
function say(n){if(active>=0){queue.push(n);return}
 active=n;voiceAt=t;events.push([t,n]);let a=sounds[n];a.currentTime=0;if(!record&&$('#sound').checked)a.play().catch(()=>{})
 $('#sub').textContent=(speech[n][1]?'青兔　':'赤兔　')+speech[n][0];$('#sub').style.color=speech[n][1]?'#96ffff':'#ffd89f';$('#sub').hidden=false}
function chord(freq){for(let j=0;j<4;j++)setTimeout(()=>note(freq*[1,1.25,1.5,2][j],.94),j*127)}
function change(n){phase=n;age=hold=0;camSnap=true}
function checkpoint(n){
 cp=n;keys={};linked=false;release=[false,false];tilt=-.668;omega=tries=0;miss='';drop=0;chain=n>=3?9:n===2?5:0;fallAt=-100
 let z=[1.6,-13.72,-18.35,-23.6,-30.66][n]
 P=[-1,1].map((s,i)=>({x:s*(n?1.23:1.74),z,y:0,vy:0,vz:0,v:0,phase:0,land:0,open:0,floor:0,look:0,turn:PI,hold:false,mood:[0,0,0,0,0]}))
 change(['meet','west','east','edge','run'][n]);hush()
}
function start(s){audio();solo=s;retries=elapsed=0;events=[];mode='play';checkpoint(0);change('intro');say(0);$('section').hidden=true;$('#end').hidden=true;$('#hud').hidden=false;$('#blue').textContent=solo?'青兔　自动搭档':'青兔　方向键移动　/ 牵手或救援　回车 松绳'}
function menu(){hush();mode='menu';checkpoint(0);$('section').hidden=false;$('#hud').hidden=$('#end').hidden=true;$('#duo').textContent='双人同行　↵';$('#note').innerHTML='「来，拉住我的手。」<br>从钟楼荡过灯海，别让同伴掉进雨里。'}
function pause(){if(mode==='play'){mode='pause';keys={};if(active>=0)sounds[active].pause();$('section').hidden=false;$('#duo').textContent='继续　↵';$('#note').textContent='松开按键歇一下。R 可从最近的灯台重试。'}else if(mode==='pause'){mode='play';$('section').hidden=true;if(active>=0&&!record&&$('#sound').checked)sounds[active].play().catch(()=>{})}else menu()}
$('#duo').onclick=()=>mode==='pause'?pause():start(false);$('#one').onclick=()=>start(true)
onblur=()=>{if(mode==='play')pause()}
function retry(){let swingRetry=phase==='fail'||phase==='swing';retries++;checkpoint(cp);if(!cp&&swingRetry){meet(1,-1.98);linked=true;change('join')}}
const dist=(p,x,z)=>Math.hypot(p.x-x,p.z-z),ready=i=>i?solo||keys.Slash||keys.NumpadDivide:keys.KeyF
function letGo(i){
 let p=P[i];if(release[i])return
 release[i]=true;p.vz=-5.94*cos(tilt)*omega;p.vy=8.9*sin(tilt)*omega+2.3;p.flying=true;note(490+i*146)
}
onkeydown=e=>{
 if(e.repeat)return;let k=e.code;if(ac?.state==='suspended')ac.resume()
 if(k==='Escape')return pause()
 if(mode!=='play'){if(k==='Enter'&&mode!=='win'){e.preventDefault();if(mode==='pause')pause();else start(location.hash==='#solo')}return}
 if(k==='KeyR')return retry()
 if(phase==='intro'&&k==='Space'){hush();change('meet');return}
 if(phase==='swing'&&(k==='Space'||k==='Enter'&&!solo)){if(release[+(k==='Enter')])return;if(tilt>.51&&omega>0)letGo(+(k==='Enter'));else if(!release[+(k==='Enter')])fail('等提示变金再松绳　·　回到钟楼边重试')}
 keys[k]=true
}
onkeyup=e=>keys[e.code]=false
function fail(s){if(phase==='fail')return;change('fail');miss=s;note(126);hush()}
function walk(i,lo,hi,target){
 let p=P[i],dx=+!!keys[i?'ArrowRight':'KeyD']-+!!keys[i?'ArrowLeft':'KeyA'],dz=+!!keys[i?'ArrowDown':'KeyS']-+!!keys[i?'ArrowUp':'KeyW']
 if(solo&&i){dx=target[0]-p.x;dz=target[1]-p.z;let l=Math.hypot(dx,dz);if(l<.09)dx=dz=0;else{dx/=l;dz/=l}}
 let f=5.2/max(1,Math.hypot(dx,dz)),r=phase==='run'?3:4.11
 p.x=clamp(p.x+dx*f*delta,-r,r);p.z=clamp(p.z+dz*f*delta,lo,hi)
 p.v=Math.hypot(dx,dz)*f;if(p.v)p.turn=Math.atan2(dx,dz)
 p.phase+=p.v*delta*2.61;p.land=max(0,p.land-delta*4)
}
let delta=0
function meet(a,b){
 for(let i=0;i<2;i++){let p=P[i];p.x=mix(p.x,i?.62:-.62,a);p.z=mix(p.z,b,a);p.turn=0;p.v=0}
}
function step(dt){
 if(mode==='pause')return
 delta=dt;t+=dt;age+=dt
 if(active>=0&&t-voiceAt>speech[active][2]-.09){active=-1;$('#sub').hidden=true;if(queue.length)say(queue.shift())}
 if(mode==='win'){if(age>2.61&&phase==='end'){change('epilogue');say(8)}return}
 if(mode!=='play')return;elapsed+=dt
 let [a,b]=P
 if(phase==='intro'){if(age>1.95&&active!==1&&age<2.15&&active<0)say(1);if(age>4.26)change('meet');return}
 if(phase==='fail'){if(age>1.65)retry();return}
 if(phase==='meet'){
 walk(0,-2.51,3.7);walk(1,-2.51,3.7,[.72,-1.97])
 if(P.every((p,i)=>dist(p,i?.72:-.72,-1.97)<1.01&&ready(i)))hold+=dt;else hold=0
 if(hold>.28){change('join');linked=true;say(2);note(660)}
 }else if(phase==='join'){
 meet(.1,-1.98)
 if(age>2.16){change('swing');linked=false;say(3);P.forEach((p,i)=>{p.floor=-1;p.x=i?1.11:-1.11})}
 }else if(phase==='swing'){
 if(tilt>.48&&omega>0&&!release.every(Boolean))dt*=.52
 let drive=(+!!keys.KeyW+ +(solo||!!keys.ArrowUp))*.5
 let torque=drive*1.14*max(0,1-abs(tilt)*2.2)*(omega>=0?1:-1)
 omega+=dt*(-12.8/8.9*sin(tilt)-.098*omega+torque)
 omega=clamp(omega,-1.36,1.36);tilt+=omega*dt
 if(abs(tilt)>1.03){tilt=1.03*Math.sign(tilt);omega=-omega*.25}
 if(solo&&tilt>.608&&omega>0)letGo(1)
 for(let i=0;i<2;i++){
 let p=P[i]
 if(!release[i]){p.z=-7.5-8.9*sin(tilt);p.y=7.09-8.9*cos(tilt);p.turn=PI;p.phase+=dt*3}
 else if(p.flying){
 p.vy-=dt*14;p.y+=p.vy*dt;p.z+=p.vz*dt
 if(p.z<=-12.08&&p.vy<0&&p.y>=-.15&&p.y<=0){p.z=max(-14.11,p.z);p.y=0;p.flying=false;p.floor=0;p.land=1;note(785)}
 if(p.y< -2.3){fail('松绳时机偏了　·　等提示变金再松绳');return}
 }}
 if(P.every((p,i)=>release[i]&&!p.flying)){cp=1;change('west');chord(392)}
 }else if(phase==='west'||phase==='east'){
 let j=phase==='east'?1:0,[x,z]=switches[j]
 walk(0,z-1.08,-12.45);walk(1,z-1.08,-12.45,solo?[a.x+1.14,a.z]:null)
 if(P.some(p=>dist(p,x,z)<1.04)){
 if(!j)say(4);woodfall(j?4:5);fallAt=t;chain=j?9:5;cp=j?3:2;change(j?'edge':'east');note(299)
 }
 }else if(phase==='edge'){
 walk(0,-26.5,-12.45);walk(1,-26.5,-12.45,[0,-26.32])
 if(a.z<=-26.18&&b.z< -24.4){change('drop');a.v=b.v=0;a.floor=-1;b.turn=0;say(5);note(108)}
 }else if(phase==='drop'){
 drop=sat(age*1.65);a.x=mix(a.x,-1.96,.066);a.z=mix(a.z,-27.84,.08);a.y=-2.36*drop;a.turn=0
 if(age>.88)change('save')
 }else if(phase==='save'){
 walk(1,-26.62,-22.9,[0,-26.48]);b.turn=0
 let steer=+!!keys.KeyD- +!!keys.KeyA
 a.x=clamp(a.x+steer*3.4*dt,-3.13,2.91);a.y=-2.2+.18*sin(t*4)
 let catchable=abs(a.x-b.x)<.79&&dist(b,0,-26.52)<1.06
 if(catchable&&ready(0)&&ready(1))hold+=dt;else hold=max(0,hold-2*dt)
 if(hold>.44){change('lift');linked=false;say(6);note(831)}
 }else if(phase==='lift'){
 let f=sat(age/1.7);linked=f>.34;a.x=mix(a.x,-.605,.124);b.x=mix(b.x,.605,.124);b.z=-26.82;a.z=-27.79+.47*sat(f*3)+.53*sat((f-.5)*2);a.y=-2.22*(1-f)**3+.41*sin(PI*f);b.y=-.08*sin(PI*f)
 if(age>1.95){cp=4;change('run');linked=false;P.forEach(p=>{p.y=0;p.floor=0});chord(440)}
 }else if(phase==='run'){
 walk(0,-34.35,-26.5);walk(1,-34.35,-26.5,[.66,-34])
 if(P.every(p=>p.z<=-33.1)){mode='win';change('end');meet(1,-33.65);linked=true;hush();say(7);chord(523);$('#end').hidden=false;$('#stats').textContent='并肩抵达　·　用时 '+Math.ceil(elapsed)+' 秒　·　重试 '+retries+' 次';try{localStorage.setItem('street-finished','1')}catch{}}
 }
}
menu()
const labels=['钟楼','灯阵','断桥','长街尽头']
function guide(){
 let [a,b]=P,s='',bar=0
 if(phase==='intro')s='钟楼之上　·　空格跳过'
 if(phase==='meet')s=P.every((p,i)=>dist(p,i?.72:-.72,-1.97)<1.01)?(solo?'按住 F 牵手':'同时按住 F 和 / 牵手'):'站进前方同色圆圈　·　赤左青右'
 if(phase==='join')s='牵好啦　·　准备抓绳'
 if(phase==='swing'){
 let good=tilt>=.56&&tilt<.997&&omega>0
 s=good?(solo?'现在！空格松绳':'现在！空格、回车松绳'):release.every(Boolean)?'落到对面！':(solo?'按住 W 摆荡，等金色提示':'按住 W 和 ↑ 摆荡，等金色提示')
 bar=sat((tilt+1)/1.98)}
 if(phase==='west'||phase==='east')s=phase==='west'?'往左前方走，踩亮第一盏引路灯':'转向右前方，踩亮第二盏引路灯'
 if(phase==='edge')s='往前跑！两人都到断桥边'
 if(phase==='drop')s='桥断了！'
 if(phase==='save'){s=dist(b,0,-26.52)>=1.06?'青兔到金色圆环接应':abs(a.x-b.x)>=.79?'赤兔按 A / D 移到青兔正下方':solo?'按住 F，抓紧！':'同时按住 F 和 / ，抓紧！';bar=hold/.44}
 if(phase==='lift')s='别怕，我拉住你了！'
 if(phase==='run')s='一起向前，抵达长街尽头的大灯笼'
 if(phase==='fail')s=miss
 $('#msg').textContent=s;$('#msg').style.color=s.includes('现在')?'#35200b':'#fff1ca';$('#msg').style.background=s.includes('现在')?'#ffdd6b':'#081525e6'
 $('#meter').hidden=!bar;$('#bar').style.width=bar*100+'%';$('#count').textContent=labels[cp===0?0:cp<3?1:cp===3?2:3]
 $('#hud').hidden=mode==='win';$('#sub').style.bottom=mode==='win'?'29%':'10%'
}
function armTo(i,side,goal){
 let {arm,elbow,hand,digits}=actors[i].r.limbs[side]
 ik(arm,elbow,hand,goal,V(side?1:-1,-1,.52))
 for(let f of digits)f.tip.rotation.y=(side?-1:1)*(f.thumb?-1:1)*1.25
}
function woodfall(n){
 if(!ac)return
 for(let j=0;j<n;j++){
 let dur=.26,at=ac.currentTime+j*.17,b=ac.createBuffer(1,Math.floor(ac.sampleRate*dur),ac.sampleRate),samples=b.getChannelData(0),v=0
 for(let k=0;k<samples.length;k++){let s=k/ac.sampleRate;v=v*.76+Math.random()-.5;samples[k]=(.11*v+.1*sin(6.283*(140+j*22)*s))*Math.exp(-28*s)}
 let a=ac.createBufferSource();a.buffer=b;a.connect(ac.destination);a.start(at)
 }}
let lastTime=0,look=V(),boom=V()
function draw(){
 let dt=clamp(t-lastTime,.008,.07);lastTime=t
 let [a,b]=P,m=mode==='menu',intro=phase==='intro',end=mode==='win',swing=phase==='swing'||phase==='fail',save=['drop','save','lift'].includes(phase)
 let x=(a.x+b.x)/2,z=(a.z+b.z)/2,span=Math.hypot(a.x-b.x,a.z-b.z),zoom=max(0,span-4)
 if(!m)guide()
 let focused=m||intro||end||phase==='join'
 let actorsAt=[]
 for(let i=0;i<2;i++){
 let p=P[i],s=i?1:-1,v={...p},face=null
 if(phase==='join'||end){v.turn=i?-.18:.18;v.look=i?-.63:.63}
 if(swing&&!release[i]){v.turn=1.5;v.x=s*1.11}
 if(phase==='lift'){v.turn=i?3.46:2.82}
 if(m||intro)Object.assign(v,{x:(m?1.65:0)+s*.804,z:1.4+i*.32,turn:-s*.19,look:-s,mood:[.44,0,0,0,0]})
 else {v.mood=end?[1,0,0,0,0]:phase==='fail'?[0,0,0,1,0]:save||swing?[0,.65,.19,0,0]:[.19,0,0,0,0];v.look=linked?-s*.86:0}
 if(active>=0&&speech[active][1]===i){
 let wave=speech[active][3],at=(t-voiceAt)/speech[active][2]*wave.length,j=Math.floor(at),amp=wave[j]||0
 face={id:amp<.055?21:amp>.48?2:amp>.27?1:6,next:amp>.46?3:14,blend:.23}
 }
 v.listen=active>=0&&speech[active][1]!==i;actors[i].pose(v,t,dt,face,swing?8:2);actorsAt.push(v)
 shadows[i].visible=v.floor>=0;shadows[i].position.set(v.x,.071,v.z)
 if(!m&&swing&&!release[i]){
 let h=V(v.x+.165,p.y+1.085,p.z+(i?.593:-.593))
 rings[i].position.copy(h);line3(ropes[i],V(h.x,8.32,-7.5+(i?.593:-.593)),h);armTo(i,i?0:1,h)
 }
 ropes[i].visible=rings[i].visible=swing&&!release[i]
 if(save&&!linked){armTo(i,i?0:1,V(p.x,p.y+(i?.34:1.25),p.z+(i?-.3:.19)))}
 }
 if(linked){
 let goal=V(x,.87+(a.y+b.y)/2,z+.05);armTo(0,phase==='lift'?0:1,goal);armTo(1,phase==='lift'?1:0,goal)
 }
 catchLine.visible=save&&!linked;if(catchLine.visible)line3(catchLine,V(0,.07,-26.91),V(a.x,a.y+1.11,a.z))
 seals.forEach((o,i)=>{o.visible=phase==='meet'||phase==='join';o.children[2].material.opacity=dist(P[i],o.position.x,-1.97)<1?.98:.38})
 markers[0].visible=phase==='west';markers[1].visible=phase==='east'
 rescueSeal.visible=(save&&phase!=='lift')||phase==='edge';bridge.visible=phase==='run'||end;plank.visible=!bridge.visible
 plank.rotation.x=-1.58*drop;plank.visible=!bridge.visible&&drop<.65
 down.forEach(({g,s,a},j)=>{let f=j>=chain?0:chain===9&&j<5?1:sat((t-fallAt-(j-(chain===9?5:0))*.17)*1.65)
 g.rotation.x=-f*1.41;g.rotation.z=s*.23*f;a.rotation.z=-s*.55*sin(f*PI)})
 fences.forEach((o,i)=>o.scale.y=chain>i*5?max(.001,1-(t-fallAt)*1.55-(i===0&&chain>5?1:0)):1)
 lamps.forEach((l,j)=>{l.rotation.z=.084*sin(t*1.9+j);l.visible=l.position.z<z+1.2||l.parent===arch})
 sparks.forEach((o,j)=>{let f=(j*.132+t*.63)%1;o.visible=end||save||t-fallAt<2.35
 if(o.visible){o.position.set(x+sin(j*4.35)*(1+f*5),f*5-.36,z+cos(j*2.2)*3);o.scale.set(.028,.057,.025);o.rotation.z=j+t*2}})
 finalLamp.rotation.y=t*.42
 for(let j=0;j<rain.length;j+=6){let y=(j*.39+t*2.1)%12;rain[j]=j*13.73%25-12.5;rain[j+1]=y-3;rain[j+2]=z+j*1.27%19-15;rain[j+3]=rain[j]+.064;rain[j+4]=y-2.91;rain[j+5]=rain[j+2]}rg.attributes.position.needsUpdate=true
 let eye=V(x*.81,6.62+zoom*.47,z+7.82+zoom*.58),target=V(x*.7,.57,z-1.32)
 if(m){eye=V(.2,2.14,8.34);target=V(.19,1.13,1.35)}
 if(intro||phase==='join'){eye=V(.41*sin(t*.72),1.85,z+5.87);target=V(0,1.18,z)}
 if(swing){let d=min(5,span*.73),lead=clamp(z,-14.2,-3.55)
 eye=V(8.92+d,5.73+d*.25,lead+6.71);target=V(0,.82+(a.y+b.y)*.28,lead-1.03)}
 if(save){eye=V(-.23,7.72,-26.05);target=V(-.23,-.46,-27.46)
 if(phase==='lift'){eye=V(.42,1.87,-33.32);target=V(0,.89,-27.15)}
 down.forEach(({g,s},j)=>g.visible=!(s>0&&j>5))}else down.forEach(({g})=>g.visible=true)
 if(end){eye=V(.42*sin(t*.63),1.97,-26.47);target=V(0,.98,-33.65)}
 arch.visible=!swing&&z>-6
 if(swing){arch.visible=false;lamps.forEach(l=>{if(l.position.x>3&&l.position.z>-17)l.visible=false})}
 let smooth=camSnap?1:1-Math.exp(-dt*(swing?13:6.3));boom.lerp(eye,smooth);look.lerp(target,smooth);camSnap=false
 C.position.copy(boom);C.lookAt(look);sun.position.set(4,10,z+6);sun.target.position.z=z
 warm.position.set(x-2,3,z+2);rim.position.set(x+1,4,z-3)
 R.render(scene,C)
}
let prev=performance.now();function frame(now){let dt=min(.1,(now-prev)/1000);prev=now;while(dt>0){step(min(dt,.01));dt-=.01}draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)
if(location.hash==='#solo')$('#one').textContent='继续单人　↵'





