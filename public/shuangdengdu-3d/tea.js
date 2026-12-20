const T=THREE,{sin,cos,abs,min,max,PI}=Math,$=s=>document.querySelector(s),scene=new T.Scene,C=new T.PerspectiveCamera(32,16/9,.1,100),R=new T.WebGLRenderer({canvas:$('canvas'),antialias:true,preserveDrawingBuffer:true})
R.setSize(1440,810,false);scene.background=new T.Color(0x123452);scene.fog=new T.FogExp2(0x254264,.016)
const ivory=0xffefd4,gold=0xe7a849,colors=[0xd42326,0x008a96],wood=0x722e1b,dark=0x361721,jade=0x116569,box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,20,14),cyl=new T.CylinderGeometry(1,1,1,48),hoop=new T.TorusGeometry(1,.075,8,48),mats={}
function tex(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t}
let seed=42,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const glowTex=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.3,'#ffffff80');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
const grain=tex(1024,128,c=>{c.fillStyle='#904126';c.fillRect(0,0,1024,128);for(let i=0;i<1400;i++){c.strokeStyle=i%2?'#ffb05626':'#240a1a37';let y=rnd()*128,x=rnd()*1300-300;c.beginPath();for(let k=0;k<300;k+=6)c.lineTo(x+k,y+sin((x+k)/69+y*.05)*2+rnd());c.stroke()}})
function group(g=scene){let a=new T.Group;g.add(a);return a}
function make(geo,c,x,y,z,w,h,d,g=scene,lit=false){let k=c+'_'+lit,m=c.isMaterial?c:mats[k]??=lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c===wood?0xffffff:c,map:c===wood?grain:null,metalness:c===gold?.46:.04,roughness:c===jade?.18:.48});let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o}
const B=(...a)=>make(box,...a),O=(...a)=>make(ball,...a),D=(...a)=>make(cyl,...a),ring=(c,x,y,z,r,g)=>make(hoop,c,x,y,z,r,r,r,g),flat=(c,y,r,g)=>ring(c,0,y,0,r,g).rotation.x=PI/2
function glow(g,color,x,y,z,w){let s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.66}));g.add(s);s.position.set(x,y,z);s.scale.setScalar(w);return s}
function tube(g,c,r,...pts){return make(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),36,r,12),c,0,0,0,1,1,1,g)}
function vase(g,c,pts){return make(new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),64),c,0,0,0,1,1,1,g)}
function light(x,y,z,c,n){let l=new T.PointLight(c,n,12);scene.add(l);l.position.set(x,y,z);return l}
scene.add(new T.HemisphereLight(0xfff2dc,0xbc7375,1.6));let sun=new T.DirectionalLight(0xffd493,2);sun.position.set(-5,9,5);scene.add(sun);light(1,6,-3,0x59dfff,75);light(6,5,2,0xff9339,9);let fire=light(-3,1,1,0xff5010,10)
let night=tex(1536,768,(c,w,h)=>{let s=c.createLinearGradient(0,0,0,h);s.addColorStop(0,'#061435');s.addColorStop(.6,'#4084a1');s.addColorStop(1,'#12253d');c.fillStyle=s;c.fillRect(0,0,w,h);c.shadowBlur=70;c.shadowColor='#a5ffff';c.fillStyle='#fff6c8';c.beginPath();c.arc(875,308,65,0,7);c.fill();c.shadowBlur=0
for(let i=0;i<4;i++){c.fillStyle=['#305575','#213858','#172745','#101b30'][i];for(let x=-50;x<w;x+=100){let y=400+i*79+rnd()*80;c.fillStyle=['#305575','#213858','#172745','#101b30'][i];c.fillRect(x,y,121,400);for(let k=0;k<(x===1050?4:1);k++){let a=y-k*58;c.fillStyle='#11223a';c.fillRect(x+22,a-44,69,52);c.beginPath();c.moveTo(x-23,a-28);c.quadraticCurveTo(x+25,a-16,x+55,a-82);c.quadraticCurveTo(x+82,a-19,x+132,a-28);c.lineTo(x+108,a);c.lineTo(x,a);c.fill();for(let j=0;j<6;j++){c.fillStyle=rnd()<.4?'#eb9e52':'#2b3748';c.fillRect(x+30+j*9,a-14,4,14)}}}}})
B(new T.MeshBasicMaterial({map:night}),0,3,-11,36,18,.2)
for(let x=-15;x<=15;x+=3){if(abs(x)>3)B(wood,x,3,-7,.27,20,.38);for(let y of [-.6,7.8]){B(wood,x,y,-7,3,.24,.32);for(let j=-1;j<=1;j++)B(wood,x+j,y+(y>0?1:-1),-7,.13,2,.2)}}
ring(wood,0,3,-7,5.78);ring(gold,0,3,-6.96,5.35)
function lantern(x,y,z,s){let g=group();g.position.set(x,y,z);g.scale.setScalar(s);D(dark,0,3,0,.028,6,.028,g);O(0xff5622,0,0,0,.74,1,.74,g,true);for(let i=-4;i<=4;i++)flat(i%4?0xbf3919:gold,i*.216,.75*Math.sqrt(1-(i*.216)**2),g);D(gold,0,-1.42,0,.045,1,.045,g);D(0xbd1511,0,-1.89,0,.104,.68,.104,g);glow(g,0xff6c15,0,0,.73,4);return g}
let lamps=[lantern(-7,5,-2,1.2),lantern(-5.4,6,-3,.69),lantern(8.5,6,-4,1),lantern(4.8,6.8,-5,.55)]
for(let x of [-6.1,7.1]){let y=x<0?0:3.3;B(wood,x,y-3,0,9,5.7,3);for(let j=0;j<6;j++)B(wood,x,y-.13,j*.62-1.55,9.1,.26,.6);for(let j of [.19,.52,2.96])B(gold,x,y-j,1.89,9.12,.046,.05);for(let i=-3;i<5;i+=2){B(dark,x+i,y-1.7,1.52,1.89,2.22,.1);B(wood,x+i,y-1.7,1.61,1.74,2,.1);ring(gold,x+i,y-1.51,1.78,.18);O(gold,x+i,y-1.35,1.8,.1,.1,.1)}}
let pot=group();vase(pot,jade,[[0,-3],[1.27,-3],[1.69,-2.67],[1.95,-1.9],[1.92,-1.3],[1.66,-.73],[1.28,-.44],[1.35,-.24],[1.16,-.24],[1,-.6],[0,-.8]])
for(let y of [-.29,-.49,-2.79])flat(gold,y,y<-1?1.56:1.32,pot)
tube(pot,jade,.27,[-1.3,-2,0],[-1.53,-1.55,1.7],[-1.69,-.97,2.14],[-1.91,-.76,2.27]);let lip=ring(gold,-1.91,-.76,2.27,.269);lip.rotation.y=-1.08;lip.rotation.x=-.74;O(0x10292e,-1.91,-.76,2.27,.23,.23,.23);ring(gold,1.94,-1.55,.32,.88)
for(let j=-9;j<=9;j++){let a=j*.16;for(let k=0;k<5;k++)O(k?ivory:gold,1.96*sin(a)+.085*sin(k*1.57),-1.55+.23*cos(a*4)+.09*cos(k*1.57),1.96*cos(a),.06,.085,.05,pot)}
let lid=group();D(jade,0,-.17,0,1.41,.26,1.41,lid);flat(gold,-.07,1.4,lid);flat(gold,0,1,lid);D(gold,0,-.32,0,.96,.1,.96,lid)
for(let i=0;i<2;i++){let x=i?-5:-2.95;D(colors[i],x,.035,0,.81,.07,.81);let r=ring(gold,x,.083,0,.79);r.rotation.x=PI/2;let label=tex(128,128,c=>{c.fillStyle=i?'#89ffff':'#ffaf66';c.font='bold 96px SimSun';c.textAlign='center';c.fillText(i?'水':'火',64,99)});B(new T.MeshBasicMaterial({map:label,transparent:true}),x,-.6,1.98,.85,.85,.01)}
let loop=ring(gold,3.33,4.4,-.45,.41);D(gold,3.33,7,-.45,.03,4.45,.03);let bell=group();bell.position.set(5.55,6.72,-.95);D(gold,0,2,0,.03,4,.03,bell);vase(bell,gold,[[.68,-.25],[.48,-.1],[.4,.38],[.22,.56],[0,.59]]);O(0xffae40,0,-.27,0,.14,.14,.14,bell,true);B(0xca2621,0,-.79,0,.22,.84,.04,bell)
let rain=new Float32Array(900*6);for(let j=0;j<rain.length;j+=6){rain[j]=rnd()*32-16;rain[j+1]=rnd()*16-5;rain[j+2]=-8+rnd()*5;rain[j+3]=rain[j]+.07;rain[j+4]=rain[j+1]+rnd()*.64;rain[j+5]=rain[j+2]}
let rg=new T.BufferGeometry;rg.setAttribute('position',new T.BufferAttribute(rain,3));scene.add(new T.LineSegments(rg,new T.LineBasicMaterial({color:0xc1efff,transparent:true,opacity:.27})))
let shadows=[0,1].map(()=>{let s=new T.Mesh(new T.PlaneGeometry(1.96,1.16),new T.MeshBasicMaterial({map:glowTex,color:0x140b16,transparent:true,depthWrite:false}));scene.add(s);s.rotation.x=-PI/2;return s})
let drops=Array.from({length:19},()=>O(0x75e9ff,0,0,0,.05,.116,.05,scene,true))
tube(scene,0x495b35,.15,[-8,3.12,-1.43],[-6,2.83,-1.16],[-5,2.54,-.61]);D(gold,-5,2.46,-.61,.185,.13,.18)
for(let i=0;i<5;i++){
let x=7.65+i*.23,y=3.32+i*.135;D(ivory,x,y,-.86,.76,.12,.76);ring(jade,x,y+.04,-.86,.73).rotation.x=PI/2}
for(let i=0;i<3;i++){
let x=i===0?9:-9,y=i===0?4:-.1+i*2.7,s=Math.sign(x),z=i===0?-2:-1.9
tube(scene,dark,.074,[x,y,z],[x-s*1.25,y+.65,z],[x-s*1.85,y+1.65,z],[x-s*3.2,y+2.06,z])
for(let j=0;j<15;j++){let f=rnd(),a=x-s*(1.85+f*1.35),b=y+1.65+f*.41+rnd()*.32;for(let k=0;k<5;k++)O(j%2?0xffb5ab:0xd43c4c,a+.093*cos(k*1.257),b+.093*sin(k*1.257),z,.086,.09,.067);O(gold,a,b,z+.05,.06,.06,.06)}}
let steam=Array.from({length:36},()=>glow(scene,0xb9ecff,0,0,0,1)),flames=Array.from({length:14},()=>glow(scene,0xff4f06,0,0,0,.5)),actors=[rabbit(0),rabbit(1)]
let boiled=false,assistDelay=0,qActive=false,camX=-1,keys={},P,mode='menu',solo=false,heat,water,hold,h,latched,clock=0,elapsed,won,fail,ac,osc,vol
function audio(){if(ac)return;ac=new AudioContext;osc=ac.createOscillator();vol=ac.createGain();vol.gain.value=0;osc.connect(vol).connect(ac.destination);osc.start();let buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=buf.getChannelData(0),v=0;for(let i=0;i<a.length;i++)a[i]=v=.82*v+.023*(rnd()-.5);let n=ac.createBufferSource();n.buffer=buf;n.loop=true;n.connect(ac.destination);n.start()}
function note(f,len=.4){if(!ac)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.091,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ac.destination);o.start();o.stop(t+len)}
function reset(){boiled=false;assistDelay=0;P=[-2.95,-5].map((x,i)=>({x,z:i?-.36:.36,height:0,v:0,ground:'desk',turn:0,phase:0}));qActive=false;heat=water=hold=h=elapsed=won=fail=0;latched=false;keys={}}
reset()
function start(s){audio();solo=s;reset();camX=-1;mode='play';$('section').hidden=true;$('#hud').hidden=false;$('#blue').textContent=s?'单人 · 青兔自动　← → ↑ 可接管':'双人 · 青兔　← → 移动　↑ 跳　/ 互动'}
$('#duo').onclick=()=>mode==='pause'?pause():start(false);$('#one').onclick=()=>start(true)
function pause(){if(mode==='play'){mode='pause';if(vol)vol.gain.value=0;keys={};$('section').hidden=false;$('#duo').textContent='继续　↵';$('#note').textContent='A D / ← → 移动　W / ↑ 跳跃　F / 斜杠 互动'}else if(mode==='pause'){mode='play';$('section').hidden=true}}
onblur=()=>{if(mode==='play')pause()}
onkeydown=e=>{let k=e.code;if(e.repeat)return;if(k==='Escape')pause();if(k==='Enter'&&mode!=='play'){if(mode==='pause')pause();else start(mode==='win'?solo:false)}if(mode!=='play')return;if(k==='KeyR')reset();keys[k]=true;if(k==='KeyW'||k==='ArrowUp')P[+(k==='ArrowUp')].jump=.16}
onkeyup=e=>keys[e.code]=false
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),near=(p,x)=>abs(p.x-x)<.88
function step(dt){
clock+=dt;if(mode!=='play')return;elapsed+=dt;camX+=((latched?1.1:hold?.05:-1)-camX)*dt*2.3
let [r,q]=P,act=[keys.KeyF,solo?true:keys.Slash||keys.NumpadDivide],fireOn=!boiled&&act[0]&&near(r,-2.95)&&r.ground==='desk',wet=act[1]&&near(q,-5)&&q.ground==='desk'
heat=clamp(heat+dt*(fireOn?.32:-.28));water=clamp(water+dt*(wet?.35:-.14))
qActive=wet;let ready=heat>=.54&&heat<.92&&water>.52
if(ready&&!hold&&!latched){boiled=solo;hold=5.8;note(660,1)}
hold=boiled&&!latched?5.8:max(0,hold-dt)
if(!latched&&P.some((p,i)=>act[i]&&p.ground==='shelf'&&near(p,3.33))){latched=true;note(880);hold=0}
let goal=latched?(P.some(p=>p.ground==='desk')?0:P.some(p=>p.ground==='lid')||h>1?3.3:0):hold>0&&hold<4.05&&heat<.93?3.3:0
if(latched&&P.some(p=>!p.ground&&p.x< -1.42))goal=0
// Solo has no timer. Keep the lift down until both riders have landed.
if(boiled){
 const aboard=P.every(p=>p.ground==='lid'||p.ground==='shelf')
 goal=aboard||h>1.5&&!P.some(p=>p.ground==='desk')?3.3:0
}
h+=clamp(goal-h,-dt*2.35,dt*2.12)
P.forEach((p,i)=>{
let dx=i?(+!!keys.ArrowRight)-(+!!keys.ArrowLeft):(+!!keys.KeyD)-(+!!keys.KeyA)
if(solo&&i){
 let manual=keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp
 assistDelay=manual?1.2:Math.max(0,assistDelay-dt)
 let label=assistDelay?'单人 · 青兔手动　松键后恢复自动':'单人 · 青兔自动　← → ↑ 可接管'
 if($('#blue').textContent!==label)$('#blue').textContent=label
 if(!assistDelay){
 if(!boiled){
  if(p.ground==='desk'&&Math.abs(p.x+5)>.06)dx=Math.sign(-5-p.x)
 }else if(p.ground==='desk'){
  if(h<.08){p.jump=.1;dx=1}
 }else if(p.ground==='lid'){
  if(latched&&h>3.17){p.jump=.1;dx=1}
  else if(Math.abs(p.x-.7)>.06)dx=Math.sign(.7-p.x)
 }else if(p.ground==='shelf'){
  if(latched&&p.x<5.45)dx=1
 }else if(p.x<(latched&&p.height>2?5.45:.7))dx=1
 }
}
p.action=act[i]&&!!p.ground&&(near(p,i?-5:-2.95)||near(p,3.33));p.walking=dx&&p.ground;p.turn=dx*1.17;p.phase+=dt*14
if(p.ground==='lid')p.height=h
if(p.jump>0&&p.ground){p.v=7.25;p.ground=null;p.jump=0;note(i?587:440,.23)}p.jump-=dt
let old=p.height;p.x=clamp(p.x+dx*dt*5.6,-7.3,7.5)
let land=p.x<=-1.58?'desk':abs(p.x)<=1.34?'lid':p.x>=2.56?'shelf':null,y=land==='desk'?0:land==='lid'?h:3.3
p.v-=dt*20;p.height+=p.v*dt;p.ground=null
if(land&&old>=y-.05&&p.height<=y&&p.v<=0){p.ground=land;p.height=y;p.v=0}
if(p.height< -2.5){if(latched&&P.every(a=>a.ground!=='shelf'))latched=false;Object.assign(p,{x:i?-5:-2.95,height:0,v:0,ground:'desk'});fail++;note(150)}
})
if(P.every(p=>p.ground==='shelf'&&p.x>4.65)&&latched){won=clock;mode='win';note(659,3);note(988,2);note(1318,1.6)}
}
function draw(){
let t=clock,end=mode==='win',m=mode==='menu',e=end?clamp((t-won)/2.7):0
if(vol){vol.gain.value=mode==='play'?heat*.029:0;osc.frequency.value=heat>.92?1140:hold?523:260+heat*290}
let blend=clamp((h/3.3)),focus=m?1.7:camX,zoom=m?16:18.6
C.position.set(focus+sin(t*.42)*.42+e*3,6.9+e,zoom-e*8);C.lookAt(focus+e*4,1.81+blend*.42+e*2.85,0)
P.forEach((p,i)=>{let a=end?{...p,x:p.x+(4.65+i*1.62-p.x)*min(1,e*3),turn:i?-.36:.36,walking:false,action:false}:p;actors[i](a,t);shadows[i].position.set(a.x,a.height+.035,a.z);shadows[i].visible=!!a.ground});drops.forEach((s,j)=>{let k=(t*1.3+j/19)%1;s.visible=!!qActive;s.position.set(-5+.14*sin(j),2.4*(1-k),-.61+.42*k)});$('#nextRoom').hidden=!end;$('#msg').style.top=end?'82%':'12%';$('header').style.display=end?'none':'flex';$('footer').style.display=end?'none':'flex'
lid.position.y=h;lid.rotation.z=sin(24*t)*(heat>.92?.12:!hold&&heat>.3?.032:0)
fire.intensity=5+heat*(34+sin(t*24)*6);loop.position.y=latched?3.76:4.4+.08*sin(t*3);bell.rotation.z=(end?.7:.08)*sin(t*4)
lamps.forEach((l,i)=>l.rotation.z=.045*sin(t*1.4+i))
steam.forEach((s,j)=>{let k=(j/36+t*.56)%1;s.position.set(sin(j*7+k*3)*(.75+k*.68),-.39+k*(h+1.08),sin(j)*.73);s.scale.setScalar(.86+k*1.34);s.material.opacity=(1-k)*(.026+max(heat*water,h*.22)*.85)})
flames.forEach((s,j)=>{let k=(j/14+t*1.4)%1;s.position.set(-2.95+sin(j*4)*.46,.06+k*heat*1.3,.62);s.material.opacity=(1-k)*heat;s.scale.set(.52,.9,1)})
for(let j=0;j<rain.length;j+=6){let l=rain[j+4]-rain[j+1];rain[j+1]=((j*1.719-t*11)%16+16)%16-5;rain[j+4]=rain[j+1]+l}rg.attributes.position.needsUpdate=true
$('i').style.setProperty('--n',heat*100+'%');$('i:last-of-type');document.querySelectorAll('i')[1].style.setProperty('--n',water*100+'%')
$('#msg').textContent=end?'铃响了　·　雨夜茶楼通关　↵ 再玩一次':latched?P.every(p=>p.ground==='shelf')?'一起去碰响风铃':'绳圈已扣住　·　等你上来':P.some(p=>p.ground==='shelf')?'绳圈　 F / 斜杠':heat>.92?'壶鸣刺耳，火太旺了':hold>4.05?'壶开了！':hold?'余热　'+hold.toFixed(1)+' 秒':heat>.42&&water<.5?'壶里缺水':water>.52?'水满了，炉火还弱':'两个人，一起去柜顶摇铃'
if(boiled&&!end){
 let [red,blue]=P
 $('#msg').textContent=latched?'绳圈已扣好，一起向右走到风铃':red.ground==='shelf'?(near(red,3.33)?'按互动扣住绳圈':'向左靠近绳圈，按互动'):red.ground==='lid'?(h>3.18?'向右跳上柜顶，靠近绳圈':'站稳，等壶盖升到顶'):blue.ground==='lid'?'青兔在等你，向右跳上壶盖':'水开啦！松开互动，青兔先跳'
}
R.render(scene,C)}
let prev=performance.now();function frame(now){let dt=min(.09,(now-prev)/1000);prev=now;while(dt>0){step(min(dt,1/90));dt-=1/90}draw();requestAnimationFrame(frame)}requestAnimationFrame(frame)




