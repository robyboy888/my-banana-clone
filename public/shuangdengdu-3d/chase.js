let ac,osc,vol,cat=tiger(),pair=[puppet(0),puppet(1)],mode='menu',solo=false,time=0,elapsed=0,keys={},P,cp,hit,smashes,open,fail,finish,split=false,shot=0,spin=false,shake=0,misses=0
const clamp=(x,a,b)=>min(b,max(a,x)),posts=[8,31,47],targets=[17,40],stage=group(),chaseLight=light(0,5,3,0xffdfac,37)
scene.children.slice(0).forEach(o=>{if(o.isLight&&o!==chaseLight&&o.isPointLight)o.intensity=0})
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-10,right:10,top:11,bottom:-11,near:.1,far:48});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;scene.add(sun.target);scene.fog.density=.032
let back=B(new T.MeshBasicMaterial({map:night}),0,4,-18,45,20,.2)
let lamps=[],sets=[]
for(let j=-1;j<11;j++){
 let g=group(stage);sets.push(g);g.position.z=j*6
 for(let i=-3;i<=3;i++){let b=B(wood,1.36*i,-.154,0,1.342,.3,6,g);b.receiveShadow=true}
 for(let s of [-1,1]){
 B(gold,s*4.58,.005,0,.055,.02,6,g);B(0xb44923,s*4.41,.005,0,.115,.02,6,g)
 B(wood,s*6.67,2.5,0,.46,13,.48,g);B(gold,s*6.67,1.24,0,.52,.18,.54,g)
 B(wood,s*7,.2,0,.34,.31,6,g);B(wood,s*7,4.7,0,.34,.31,6,g)
 for(let i=-2;i<=2;i++)B(wood,s*7,2.43,i,.092,4.46,.082,g)
 let l=lantern(s*5.8,3.8,j*6,.725);lamps.push(l)
 let jar=group(g);jar.position.set(s*4.88,0,1.3)
 vase(jar,j%2?jade:ivory,[[0,0],[.56,0],[.78,.58],[.73,.98],[.345,1.36],[.37,1.56],[.295,1.58],[.27,1.2],[0,.9]])
 flat(gold,.65,.78,jar);flat(gold,1.55,.37,jar)
 for(let a=-2;a<3;a++)O(j%2?ivory:0x26406a,.757*sin(a*.64),.8,.757*cos(a*.64),.064,.105,.063,jar)
 }}
let gates=group(),pads=[],dust=[],danger=group()
for(let z of posts){
 let rail=D(0xdd7830,0,.357,z,.273,9.46,.273,stage);rail.rotation.z=PI/2;rail.castShadow=true
 for(let i=-4;i<=4;i++){let a=D(i%2?gold:0x941716,i,.357,z,.292,.173,.292,stage);a.rotation.z=PI/2}
 for(let x of [-2.5,0,2.5])for(let s of [-1,1])B(0xffe8aa,x+.205*s,.034,z-2.43,.517,.034,.092,stage,true).rotation.y=-s*.59
}
for(let i=0;i<2;i++){
 let s=i?1:-1,g=group();g.position.set(s*2,.04,23);D(colors[i],0,.02,0,1.24,.055,1.24,g);flat(gold,.063,1.18,g);pads.push(glow(g,i?0x00ffff:0xff3d11,0,.21,0,2))
 B(wood,s*4.39,2.6,25,.47,5.2,.46);B(gold,s*4.39,4.9,25,.57,.2,.55)
}
B(0xa6221c,0,1.05,25,9,2.1,.34,gates)
for(let j=-1;j<2;j++){B(gold,0,1.05+j*.88,25.185,9,.045,.055,gates);ring(gold,j*2.61,1.04,25.27,.6,gates)}
for(let s of [-1,1])B(gold,s*4.2,.04,55,.23,.05,2)
B(0xfdd976,0,.018,55,9.4,.034,.18,stage,true)
let warning=new T.MeshBasicMaterial({color:0xff3421,transparent:true,opacity:.5,depthWrite:false})
D(warning,0,.05,0,1.9,.02,1.9,danger);flat(0xff8a33,.08,1.83,danger)
for(let j=0;j<3;j++)D(0xffceb0,(j-1)*.57,.094,.67-.18*abs(j-1),.234,.02,.234,danger,true)
D(0xffceb0,0,.089,-.27,.62,.024,.53,danger,true)
let wrecks=targets.map(z=>{let g=group();g.position.z=z;for(let i=-3;i<=3;i++){B(wood,i*.49,.17,0,.478,.34,2.42,g);B(gold,i*.49,.36,1.13,.476,.03,.063,g)}return g})
for(let j=0;j<27;j++){let o=B(j%4?wood:gold,0,0,0,.1+rnd()*.26,.07,.23+rnd()*.79);o.visible=false;dust.push(o)}
function reset(z=0){
 cp=z;keys={};misses=z?misses:0;elapsed=z?3:0;hit=null;split=false;fail=shake=finish=0;open=z?1:0;smashes=z?1:0
 P=[-1,1].map(s=>({x:s*2,z,h:0,v:0,run:0,yaw:0,phase:0,land:0,use:0,look:0,emotion:[],ready:false}))
 for(let p of P)p.emotion=[0,0,0,0,0]
 dust.forEach(o=>o.visible=false);wrecks.forEach((o,j)=>{o.visible=false;o.position.x=j?-2:2})
}
reset()
function start(s){audio();solo=s;reset();mode='play';$('section').hidden=$('#again').hidden=true;$('#hud').hidden=false;$('#blue').textContent=s?'青兔　自动搭档':'青兔　↑ 前进　← → 横移　回车 跳　/ 互动'}
function menu(){$('#mixer').hidden=true;mode='menu';reset();$('section').hidden=false;$('#again').hidden=$('#hud').hidden=true;$('#note').innerHTML='「嘘，别碰那串铃铛……」<br>沿长桌向镜头跑。跳过竹杠，躲开猫爪，合力逃到屋檐。';$('#duo').textContent='双人同行　↵'}
function pause(){if(mode==='play'){mode='pause';keys={};$('section').hidden=false;$('#note').textContent='两人站在各自颜色的门扣上，按住互动键。';$('#duo').textContent='继续　↵'}else if(mode==='pause'){mode='play';$('section').hidden=true}else menu()}
const poses=['好奇','惊醒','奔跑','腾跃','拉门','跌坐','欢呼','打盹']
function demo(){$('#mixer').hidden=false;$('#manual').checked=false;reset();mode='demo';$('section').hidden=$('#hud').hidden=true;$('#again').hidden=false;$('#again').innerHTML=poses.map((n,i)=>'<button onclick="preset('+i+')">'+n+'</button>').join('')+'<button onclick="spin=!spin">转身</button><button onclick="menu()">返回</button>'}
$('#demo').onclick=demo;$('#duo').onclick=()=>mode==='pause'?pause():start(false);$('#one').onclick=()=>start(true)
onblur=()=>{if(mode==='play')pause()}
function jump(p){if(p.h===0&&p.v===0){p.v=7.52;note(468,.18)}}
onkeydown=e=>{if(ac?.state==='suspended')ac.resume();if(e.repeat)return;let k=e.code
 if(k==='Escape')return pause()
 if(mode==='demo'){if(+e.key>=1&&+e.key<=8)preset(+e.key-1);return}
 if(mode!=='play'){if(k==='Enter'){e.preventDefault();if(mode==='pause')pause();else start(mode==='win'?solo:false)}return}
 if(k==='KeyR')return reset(cp)
 keys[k]=true
 if(elapsed<1.6&&k==='Space'){elapsed=1.6;return}
 if(!fail&&(k==='Space'||k==='Enter'&&!solo))jump(P[+(k==='Enter')])
}
onkeyup=e=>keys[e.code]=false
function lose(reason){if(fail)return;fail=1.15;misses++;shake=.29;note(111);$('#tip').textContent=reason}
function step(dt){
 if(mode==='pause')return;time+=dt;if(mode!=='play')return;elapsed+=dt;shake=max(0,shake-dt)
 if(fail){fail-=dt;if(fail<=0){let n=misses;reset(cp);elapsed=2;misses=n}return}
 if(elapsed<1.6)return
 let lead=max(P[0].z,P[1].z),last=min(P[0].z,P[1].z)
 if(lead-last>6.7)split=true;if(lead-last<4.2)split=false
 if(!hit&&smashes<2&&lead>=targets[smashes]-6.7){
 let i=solo?0:+(P[1].z>P[0].z),x=P[i].x
 hit={i:+(x>0),x,z:targets[smashes],age:0};wrecks[smashes].position.x=x;wrecks[smashes].visible=true;note(212,.8)}
 if(hit){
 hit.age+=dt
 if(hit.age>=1.21&&!hit.down){
 hit.down=true;shake=.32;note(74,.7);wrecks[smashes].visible=false;smashes++;dust.forEach(o=>o.visible=true)
 }
 if(hit.down)for(let p of P)if(abs(p.x-hit.x)<1.9&&abs(p.z-hit.z)<1.67)lose('猫爪落下了　·　看见红圈就横移，或等它收爪')
 if(hit.age>2.65){hit=null;dust.forEach(o=>o.visible=false)}
 }
 P.forEach((p,i)=>{
 let bot=i&&solo,go=bot?p.z<P[0].z-.001:keys[i?'ArrowUp':'KeyW'],dx=+!!keys[i?'ArrowRight':'KeyD']-+!!keys[i?'ArrowLeft':'KeyA']
 if(bot){let target=hit&&abs(hit.x-2)<2.25&&hit.z>p.z-2.3?-1.6:2;dx=abs(target-p.x)>.08?Math.sign(target-p.x):0
 if(posts.some(z=>z-p.z<2.13&&z>p.z+.07)&&go)jump(p)}
 p.x=clamp(p.x+dx*dt*5.7,-3.96,3.96)
 let speed=go?5.62:0
 if(p.z>last+10&&p.h===0&&!posts.some(z=>z>p.z&&z-p.z<.65))speed=0
 if(open<.96&&p.z>=23)speed=0
 if(p.z>=55)speed=0
 p.v-=dt*18;p.h+=p.v*dt;if(p.h<=0){if(p.v< -2)p.land=1;p.h=p.v=0}
 p.z=min(open<.96?23:55,p.z+speed*dt);p.run=+(!!speed||!!dx);p.phase+=dt*(speed?15:10);p.yaw=dx*.68
 p.land=max(0,p.land-dt*5)
 if(posts.some(z=>abs(p.z-z)<.36&&p.h<.57))lose('碰到竹杠了　·　在金色箭头上起跳')
 p.ready=p.z>=22&&p.z<=23.1&&abs(p.x-(i?2:-2))<1.15&&!!(bot||keys[i?'Slash':'KeyF']||i&&keys.NumpadDivide)
 p.use=mix(p.use,+p.ready,dt*10)
 })
 if(P.every(p=>p.ready)&&!open){open=.01;note(740);cp=26}
 if(open)open=min(1,open+dt*1.7)
 if(P.every(p=>p.z>=55)&&!fail){mode='win';finish=time;note(659,2);note(988,3);$('#again').innerHTML='<a id="nextRoof" href="roof.html#'+(solo?'solo':'duo')+'">第五室 · 雨中屋檐 →</a><button onclick="start(solo)">再跑一次</button><button onclick="demo()">角色试镜</button><button onclick="menu()">返回</button>';$('#again').hidden=false}
}
let helpers=pair.map(({root})=>{let h=new T.SkeletonHelper(root);h.material.depthTest=false;h.material.transparent=true;h.renderOrder=999;scene.add(h);return h})
let controls=['微笑','惊讶','用力','委屈','困倦'].map(n=>{let label=document.createElement('label');label.style.display='block';label.style.marginTop='.78em';label.textContent=n;let c=document.createElement('input');c.type='range';c.value=0;c.style.width='96%';c.oninput=()=>$('#manual').checked=true;label.append(c);$('#sliders').append(label);return c})
function preset(n){shot=n;$('#manual').checked=false}
let track=0,lastDraw=0
function view(i,x,y,z,tx,ty,tz,width,at){
 C.aspect=width/810;C.position.set(x+shake*sin(time*94)*.57,y+shake*cos(time*68)*.38,z);C.lookAt(tx,ty,tz);C.updateProjectionMatrix()
 sets.forEach(g=>g.visible=g.position.z<at+13&&g.position.z>at-22);lamps.forEach(g=>g.visible=g.position.z<at+3&&g.position.z>at-21)
 gates.visible=at>18.2&&at<26;gates.scale.y=.43*max(.001,1-open)
 R.setScissorTest(true);R.setViewport(i*width,0,width,810);R.setScissor(i*width,0,width,810);R.render(scene,C)
}
function draw(){
 let dt=min(.1,max(1/60,time-lastDraw));lastDraw=time
 let d=mode==='demo',m=mode==='menu',end=mode==='win',awake=m||d?0:sat((elapsed-.48)*1.68),t=time
 let last=min(...P.map(p=>p.z)),lead=max(...P.map(p=>p.z)),mid=(last+lead)/2,far=split&&!d&&!m&&!end
 let catZ=last-6.5+1.2*awake-9*sat((time-finish)*.7)*end
 let handH=hit?.age||0
 cat.root.visible=!d;cat.paws.forEach(o=>o.visible=!d)
 cat.pose(catZ,t,awake,hit?hit.x:(P[0].x+P[1].x)*.5,hit,.54+5.4*(1-sat((handH-.89)/.32)+sat((handH-2.13)/.48)))
 danger.visible=!!hit&&!hit.down
 if(hit){danger.position.set(hit.x,.39,hit.z);warning.opacity=.43+.27*sin(19*t)
 if(hit.down)dust.forEach((o,i)=>{let a=hit.age-1.21;o.position.set(hit.x+sin(i*41)*a*6,.32+(3+i%7)*a-a*a*9,hit.z+cos(i*41)*a*4);o.rotation.set(i+a*9,4*a,2*i+8*a);o.visible=o.position.y>0})}
 let k=end?sat((t-finish)*.62):0
 P.forEach((p,i)=>{
 let s=i?1:-1
 let v={...p,emotion:fail?[0,0,0,1,0]:end?[1,0,0,0,0]:hit||elapsed<2.9&&!m?[0,awake,0,0,0]:[0,0,p.run*.58+p.use*.4,0,0],look:hit?sat(hit.x-p.x+1)*2-1:s*.24*sin(t*3)}
 if(m)Object.assign(v,{x:1.86+i*1.42,z:i?-.49:.12,yaw:-.25,look:-.9,emotion:[.19,0,0,0,0]})
 if(end)Object.assign(v,{x:mix(p.x,s*.91,k),h:.26*abs(sin(t*4)),yaw:-s*.31,use:.65,run:0,look:-s*.7})
 if(d)Object.assign(v,{x:s*.85,z:0,h:shot===3?.61*abs(sin(t*2)):0,yaw:spin?t:-s*.14,phase:t*14,run:+(shot===2),use:shot===4?1:shot===6?.73:0,land:+(shot===5),look:sin(2*t),emotion:[+(shot===6),+(shot===1),+(shot===4||shot===2),+(shot===5),+(shot===7)]})
 if(d&&$('#manual').checked)v.emotion=controls.map(c=>+c.value/100)
 helpers[i].visible=d&&$('#rig').checked
 pair[i].animate(v,t,dt);shadows[i].position.set(v.x,.059,v.z);shadows[i].scale.set(1.9,1.28,1);pads[i].material.opacity=p.ready?.98:.44
 })
 for(let j=0;j<rain.length;j+=6){let l=rain[j+4]-rain[j+1];rain[j+1]=((j*1.719-t*11)%16+16)%16-5;rain[j+4]=rain[j+1]+l}rg.attributes.position.needsUpdate=true
 back.position.z=last-18;sun.position.set(-5,10,mid+4);sun.target.position.z=mid;chaseLight.position.set(0,4.8,mid+3)
 $('#divider').hidden=!far;$('#progress').textContent=end?'第四室完成':Math.floor(last)+' / 55';$('#foot').style.display=end?'none':'flex'
 $('#msg').textContent=end?'屋檐在前面，抓紧我的手！':fail?'回到'+(cp?'茶门':'起点'):elapsed<1.6?'糟了，它醒了！':hit&&!hit.down?'横移躲开红圈！':!open&&lead>19?'站上同色圆盘　按住门扣':posts.some(z=>z>=last&&z-last<5.8)?'踩到箭头时跳！':'按住 W / ↑　向镜头跑'
 if(!fail)$('#tip').textContent=end?'':elapsed<1.6?'空格跳过':!open&&lead>19?'赤兔 F　'+(solo?'青兔自动拉门':'青兔 /')+(P.some(p=>p.ready)?'　·　等同伴':''):far?'分屏中　·　靠近同伴自动合屏':''
 if(d)return view(0,0,1.53,6.5,0,1.24,0,1440,0)
 if(m)return view(0,1.65,3,8,0,1.84,-2,1440,0)
 if(far){P.forEach((p,i)=>view(i,p.x*.68,7.38,p.z+11.5,p.x*.68,1.14,p.z+1.43,720,p.z));return}
 let span=lead-last
 let lift=hit?min(1,hit.age*3,(2.65-hit.age)*2):0
 let high=max(lift,...posts.map(z=>sat((4.7-abs(mid-z+1.8))/3)),sat((4-abs(mid-23))/2))
 view(0,0,4.76+span*.24-2.8*k+high*4.67,mid+11.77+span*.64-5.92*k,0,1.91-.72*k-.86*high,mid+.31+high*1.72,1440,mid)
}
let prev=performance.now();function frame(now){let dt=min(.091,(now-prev)/1000);prev=now;while(dt>0){step(min(.01,dt));dt-=.01}draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)
if(location.hash==='#solo'||location.hash==='#duo')start(location.hash==='#solo')




