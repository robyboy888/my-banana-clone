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
let rain=new Float32Array(900*6);for(let j=0;j<rain.length;j+=6){rain[j]=rnd()*32-16;rain[j+1]=rnd()*16-5;rain[j+2]=-8+rnd()*5;rain[j+3]=rain[j]+.07;rain[j+4]=rain[j+1]+rnd()*.64;rain[j+5]=rain[j+2]}
let rg=new T.BufferGeometry;rg.setAttribute('position',new T.BufferAttribute(rain,3));scene.add(new T.LineSegments(rg,new T.LineBasicMaterial({color:0xc1efff,transparent:true,opacity:.27})))
let shadows=[0,1].map(()=>{let s=new T.Mesh(new T.PlaneGeometry(1.96,1.16),new T.MeshBasicMaterial({map:glowTex,color:0x140b16,transparent:true,depthWrite:false}));scene.add(s);s.rotation.x=-PI/2;return s})
function audio(){if(ac)return;ac=new AudioContext;osc=ac.createOscillator();vol=ac.createGain();vol.gain.value=0;osc.connect(vol).connect(ac.destination);osc.start();let buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=buf.getChannelData(0),v=0;for(let i=0;i<a.length;i++)a[i]=v=.82*v+.023*(rnd()-.5);let n=ac.createBufferSource();n.buffer=buf;n.loop=true;n.connect(ac.destination);n.start()}
function note(f,len=.4){if(!ac)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.091,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ac.destination);o.start();o.stop(t+len)}
document.title='双灯渡 · 错层抽屉'
let ac,osc,vol,retreat=false
const brass=new T.MeshStandardMaterial({color:0xffcb72,metalness:.56,roughness:.28}),lacquer=new T.MeshStandardMaterial({color:0x085356,roughness:.32,metalness:.18}),walnut=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.055,color:0xd19b7b,roughness:.42})
const cache={}
function trim(m,x,y,z,w,h,d,g=scene,r=.04){
 let k=[w,h,d,r].join(),a=w/2-r,b=h/2-r
 if(!cache[k]){let s=new T.Shape;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);let geo=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:4});geo.center();cache[k]=geo}
 return make(cache[k],m,x,y,z,1,1,1,g)
}
function scroll(g,x,y,z,s){
 let a=[];for(let i=0;i<=27;i++){let t=i*.25,r=.31-i*.009;a.push([x+s*r*sin(t),y+r*cos(t),z])}tube(g,brass,.024,...a)}
function face(g,w,n){
 B(walnut,0,-.84,0,w,1.62,2.55,g)
 trim(wood,0,-.88,1.32,w+.02,1.6,.18,g)
 trim(brass,0,-.89,1.426,w-.21,1.31,.073,g,.023)
 trim(n%2?0x722922:lacquer,0,-.89,1.47,w-.28,1.23,.092,g)
 for(let s of [-1,1]){
 scroll(g,s*(w/2-.55),-.95,1.54,s)
 for(let j of [-1,1]){let x=s*(w/2-.22),y=-.88+j*.58
 trim(brass,x,y,1.55,.31,.26,.08,g,.026);O(0x76371a,x,y,1.604,.052,.052,.028,g)}
 }
 for(let j=0;j<8;j++){let t=j*PI/4;O(brass,.237*sin(t),-.76+.237*cos(t),1.544,.12,.12,.055,g)}
 O(dark,0,-.76,1.61,.285,.285,.065,g);ring(brass,0,-.76,1.68,.24,g)
 O(brass,0,-.77,1.72,.13,.13,.13,g)
 let pull=ring(brass,0,-1.035,1.84,.295,g);pull.rotation.x=-.21
 trim(wood,0,-.09,0,w+.08,.18,2.91,g);B(brass,0,-.155,1.477,w,.047,.042,g)
 return pull
}
let lamps=[lantern(-7.8,5.35,-2.1,1.1),lantern(-6,6.4,-3,.7),lantern(8.45,6.6,-3,.8)]
let gears=[],X=[-6.5,-3.25,0,3.25,6.5],Y=[0,1,2,3,3.92],w=[4,2.48,2.48,2.48,4],boxes=[],pins=[],bars=[],handles=[],rims=[]
for(let i=0;i<5;i++){
 let x=X[i],y=Y[i],g=group();boxes.push(g);g.position.set(x,y,0)
 handles.push(face(g,w[i],i))
 if(!i||i===4){for(let k=1;k<=4;k++){let f=group();f.position.set(x,y-k*1.69,0);face(f,w[i],k)}continue}
 let gear=group();gear.position.set(x,y-2.1,-1.38);gears.push(gear)
 for(let k=0;k<16;k++){let a=k*PI/8;B(0xa26532,.8*sin(a),.8*cos(a),0,.15,.26,.18,gear).rotation.z=-a;if(k%4===0)B(gold,.4*sin(a),.4*cos(a),0,.063,.76,.12,gear).rotation.z=-a}
 ring(brass,0,0,.06,.72,gear);O(brass,0,0,.09,.19,.19,.09,gear)
 for(let k=0;k<4;k++)B(0x553427,x,y-1.4-k*1.16,-1.48,2.8,.05,.05)
 B(0x24161c,x,y-3.95,-1.97,3.19,9,.75)
 for(let s of [-1,1]){
 let a=x+s*1.46
 B(walnut,a,y-3.5,-.6,.27,8,2.39)
 B(brass,a,y-3.5,.645,.082,8,.075)
 for(let j=-14;j<=2;j++)B(gold,a,y+j*.23,.704,j%4?.14:.245,.029,.03)
 let pin=trim(brass,a,y,1.18,.34,.15,.24,scene,.035);pins.push({pin,a,s,i})
 }
 let line=B(0xffc75b,x,y,-.98,2.88,.058,.12,scene,true);bars[i]=line
 rims[i]=B(0xffcc66,0,-.048,1.493,2.31,.035,.035,g,true)
}
for(let i=0;i<8;i++){
 let x=-8.1+i*.41
 B(i%2?lacquer:0x963825,x,-.25-i*.08,1.44,.19,.22,.12)
}
function jar(x,y,z,s,c){
 let g=group();g.position.set(x,y,z);g.scale.setScalar(s)
 vase(g,c,[[0,0],[.51,0],[.58,.12],[.62,1.18],[.57,1.34],[.39,1.48],[.38,1.62]])
 for(let a of [.14,1.24,1.55])flat(brass,a,a>1.3?.4:.59,g)
 D(wood,0,1.64,0,.47,.16,.47,g);O(brass,0,1.79,0,.13,.16,.13,g)
 for(let a=-2;a<=2;a++)for(let j=0;j<5;j++)O(ivory,.6*sin(a*.57)+.07*sin(j*1.257),.7+sin(a)*.23+.07*cos(j*1.257),.61*cos(a*.57),.057,.064,.04,g)
}
B(wood,-6,-.1,-2.56,5,.2,2.9);jar(-7.56,0,-2.2,1.54,jade);jar(-6.1,0,-2.37,.95,0xa82e20)
let letter=group();letter.position.set(6.7,4.86,-.55);trim(ivory,0,0,0,1.12,.72,.1,letter)
for(let s of [-1,1])B(gold,.256*s,.14,.066,.626,.035,.027,letter).rotation.z=s*.55
O(0xb52314,0,0,.102,.127,.127,.045,letter);glow(letter,0xffb32b,0,0,-.18,2.9)
let motes=Array.from({length:42},()=>glow(scene,0xffc054,0,0,0,.14+rnd()*.18))
let actors=[rabbit(0),rabbit(1)]
let clamp=(v,a,b)=>min(b,max(a,v)),keys,players,stage,phase,solo,t=0,mode='menu',mist=0,flash=0,finished=0,cam=0
function reset(){
 keys={};retreat=false;stage=1;phase=0;mist=flash=finished=cam=0
 players=[0,1].map(i=>({x:i?-5.75:-6.95,z:i?-.29:.31,height:0,v:0,ground:0,last:0,phase:0,turn:0,jump:0}))
}
reset()
function start(s){audio();reset();solo=s;mode='run';$('section').hidden=$('#again').hidden=true;$('#hud').hidden=false;$('#blue').textContent=s?'青兔　自动搭档':'青兔　← → 移动　↑ 跳　/ 机关'}
function pause(){if(mode==='run'){keys={};mode='pause';$('section').hidden=false;$('#duo').textContent='继续　↵';$('#note').textContent='茶柜暂歇　·　单人试玩将重新开始'}else if(mode==='pause'){mode='run';$('section').hidden=true}}
$('#duo').onclick=()=>mode==='pause'?pause():start(false);$('#one').onclick=()=>start(true)
onblur=()=>{if(mode==='run')pause()}
const op=i=>i?'Slash':'KeyF',lift=()=>stage%2,eligible=i=>players[i].ground>=(i===lift()?stage-1:max(0,stage-2))
function lock(i){
 if(stage>3||i===lift()||!eligible(i))return
 if(abs(phase-1)<=.156){note(440*1.26**stage,1.2);stage++;retreat=false;phase=0;flash=.55;mist=0}
 else{mist=.68;note(116,.2)}
}
onkeydown=e=>{
 if(ac?.state==='suspended')ac.resume();if(e.repeat)return
 let k=e.code==='NumpadDivide'?'Slash':e.code
 if(k==='Escape')return pause()
 if(k==='Enter'&&mode!=='run'){e.preventDefault();return mode==='pause'?pause():start(mode==='win'?solo:location.hash==='#solo')}
 if(mode!=='run')return
 if(k==='KeyR')return reset()
 keys[k]=true
 if(k==='KeyW'||k==='ArrowUp')players[+(k==='ArrowUp')].jump=.16
 if(k==='KeyF'||k==='Slash'&&!solo)lock(+(k==='Slash'))
}
onkeyup=e=>keys[e.code==='NumpadDivide'?'Slash':e.code]=false
function step(dt){
 if(mode==='pause')return
 t+=dt;if(mode!=='run')return
 flash=max(0,flash-dt);mist=max(0,mist-dt)
 let a=lift(),on=stage<=3&&eligible(a)&&(solo&&a?!retreat:keys[op(a)])
 if(!flash)phase=clamp(phase+dt*(on?.56+.14*stage:-.66),0,1.47)
 if(solo&&a){if(phase>=1.24)retreat=true;if(phase<.22)retreat=false}
 if(solo&&a===0&&phase>=.99&&phase<1.15&&eligible(1))lock(1)
 players.forEach((p,i)=>{
 let dx=Number(!!keys[i?'ArrowRight':'KeyD'])-Number(!!keys[i?'ArrowLeft':'KeyA'])
 if(solo&&i){
 let target=min(stage-1,4);if(stage===4)target=4
 dx=0
 if(p.ground>=0&&p.ground<target)p.jump=.12
 if(p.last<target&&p.x<X[p.last+1]+.35)dx=1
 }
 p.action=stage<=3&&eligible(i)&&(i===a&&on||keys[op(i)])
 p.walking=dx&&p.ground>=0;p.phase+=dt*14;p.turn=dx*1.12
 if(p.jump>0&&p.ground>=0){p.ground=-1;p.v=8.2;p.jump=0;note(i?590:390,.18)}
 p.jump-=dt
 p.x=clamp(p.x+dx*dt*5.35,-8.18,8.15)
 let old=p.height;p.v-=dt*20;p.height+=p.v*dt;p.ground=-1
 for(let j=0;j<= (stage===4?4:stage-1);j++){
 if(abs(p.x-X[j])<w[j]/2+.04&&old>=Y[j]-.001&&p.height<=Y[j]&&p.v<=0){p.ground=p.last=j;p.height=Y[j];p.v=0;break}}
 if(p.height<Y[p.last]-2.55){p.x=X[p.last];p.ground=p.last;p.height=Y[p.last];p.v=0;note(170)}
 })
 if(players.every(p=>p.ground===4)){mode='win';finished=t;note(660,2);note(988,2);$('#again').hidden=false}
}
function draw(){
 let end=mode==='win',l=lift(),u=clamp((t-finished)/2,0,1)*(+end),gap=phase-1
 let left=min(...players.map(p=>p.x)),right=max(...players.map(p=>p.x),stage<=3?X[stage]:6.5)
 let mid=mode==='menu'?0:(left+right)/2
 cam+=(mid-cam)*.095
 let dist=mode==='menu'?19:max(13.8,(right-left+5.25)*1.115)
 C.position.set(cam+1.05,6+cam*.28,dist-4*u);C.lookAt(cam,2.32+cam*.28+.63*u,0)
 for(let j=1;j<4;j++){
 let locked=j<stage,delta=locked?0:j===stage?gap*2.1:-2.1
 gears[j-1].rotation.z=delta*1.5
 boxes[j].position.y=Y[j]+delta
 boxes[j].position.z=locked?0:-.42
 handles[j].rotation.x=-.24-.32*sin(phase*PI)*(j===stage)
 bars[j].visible=!locked;bars[j].material=newMat(j===stage?0xffde69:0x795034)
 rims[j].material=newMat(locked?0x6bffd3:j===stage&&abs(gap)<.156?0xffff8c:0xec7843)
 }
 for(let {pin,a,s,i} of pins){pin.position.x=a-(i<stage?.23:0)*s;pin.material=i===stage&&abs(gap)<.156?newMat(0xfff487):brass}
 players.forEach((p,i)=>{let v=end?{...p,x:p.x+(5.65+1.52*i-p.x)*u,walking:false,turn:i?-.4:.4}:p;actors[i](v,t);shadows[i].position.set(v.x,v.height+.032,v.z);shadows[i].visible=p.ground>=0})
 letter.position.set(6.7-.32*u,5.13+.14*sin(2*t)-.48*u,-.55+1.41*u);letter.scale.setScalar(1-.24*u);letter.rotation.z=sin(t)*.11
 lamps.forEach((g,i)=>g.rotation.z=.055*sin(t+i))
 motes.forEach((s,j)=>{s.position.set(9*sin(j*42+t*.12),((j*4.18+t*.45)%10)-2,1+sin(j)*1.8);s.material.opacity=.5+.37*sin(t*2+j)})
 for(let j=0;j<rain.length;j+=6){let h=rain[j+4]-rain[j+1];rain[j+1]=((j*1.719-t*11)%16+16)%16-5;rain[j+4]=rain[j+1]+h}rg.attributes.position.needsUpdate=true
 let name=i=>i?'青兔':'赤兔',key=i=>i?(solo?'（自动）':' / '):' F ',jump=i=>name(i)+'先跳到第'+(i===l?stage-1:stage-2)+'只抽屉'
 $('#count').textContent='铜锁　'+(stage-1)+' / 3'
 $('#msg').textContent=end?'信上写着「沿着碎瓷里的月光来找我。」':flash?'咔哒！　铜锁已扣紧':stage===4?'一起跳上右侧茶柜取信':mist?'还没对齐，再试一次':!eligible(l)?jump(l):!eligible(1-l)?jump(1-l):abs(gap)<=.156?name(1-l)+'　轻按'+key(1-l)+'落锁！':gap>.156?name(l)+'松手，让抽屉回落':name(l)+'按住'+key(l)+'升起　·　'+name(1-l)+'对齐时按'+key(1-l)
 $('#msg').style.color=abs(gap)<.156?'#fff28a':'#fff2ce'
 $('footer').style.display=end?'none':'flex'
 R.render(scene,C)
}
const basic={};function newMat(c){return basic[c]??=new T.MeshBasicMaterial({color:c})}
let prev=performance.now()
function frame(now){let dt=min(.09,(now-prev)/1000);prev=now;while(dt>0){step(min(dt,1/100));dt-=.01}draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)
if(location.hash==='#solo'||location.hash==='#duo')start(location.hash==='#solo')



