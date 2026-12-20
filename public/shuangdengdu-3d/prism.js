document.title='双灯渡 · 碎瓷迷宫'
let ac,osc,vol
const S=1.65,amber=0xffac32,cyan=0x2efaff,white=0xf4e9ce,navy=0x113560
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-15,right:15,bottom:-13,top:13,near:.1,far:42});sun.shadow.camera.updateProjectionMatrix();sun.position.set(-7,16,8);sun.shadow.normalBias=.024
fire.intensity=0;light(-7,4,6,0xffe4c4,27);light(7,4,6,0x93dcff,25);scene.children.find(o=>o.isHemisphereLight).intensity=1.08
const tiles=tex(1024,1024,c=>{
 c.fillStyle='#12334a';c.fillRect(0,0,1024,1024)
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){
 c.fillStyle=['#284657','#294c5a','#355566','#264459'][Math.floor(rnd()*4)];c.fillRect(x*128+1,y*128+1,126,126)
 c.strokeStyle='#769b9b77';c.strokeRect(x*128+5,y*128+5,118,118)
 for(let j=0;j<28;j++){c.fillStyle='#94bdcc0b';c.fillRect(x*128+rnd()*100,y*128+rnd()*128,25,1)}
 }
 for(let j=0;j<26;j++){let x=rnd()*1024,y=rnd()*1024;c.strokeStyle='#e6ad6166';c.beginPath();c.moveTo(x,y);for(let k=0;k<8;k++)c.lineTo(x+=rnd()*32,y+=rnd()*54-27);c.stroke()}
})
let islands=[],floor=group(),AO=group(),water=group()
const rt=new T.WebGLRenderTarget(400,450),reflect=new T.PerspectiveCamera(),proj=new T.Matrix4()
let wet=new T.ShaderMaterial({uniforms:{u:{value:rt.texture},m:{value:proj},time:{value:0}},vertexShader:'uniform mat4 m; varying vec4 q;varying vec2 v;void main(){vec4 w=modelMatrix*vec4(position,1.);q=m*w;v=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform sampler2D u;uniform float time;varying vec4 q;varying vec2 v;void main(){vec2 p=q.xy/q.w*.5+.5;p.y+=.0017*sin(v.x*13.+time)*cos(v.y*24.);gl_FragColor=vec4(texture2D(u,p).rgb,.24);\n#include <colorspace_fragment>\n}',transparent:true,depthWrite:false})
const groundMat=new T.MeshStandardMaterial({map:tiles,roughness:.31,bumpMap:tiles,bumpScale:.033})
function contact(x,z,r){let o=make(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:glowTex,color:0x020610,transparent:true,opacity:.88,depthWrite:false}),x,.035,z,r,r,1,AO);o.rotation.x=-PI/2;o.renderOrder=3}
let walls=[],plates=[],portals=[]
function shard(x,z,w,h,d,a){
 let s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-w*.46,h*.71);s.lineTo(-w*.26,h*.62);s.lineTo(w*.23,h);s.lineTo(w/2,h*.46);s.lineTo(w/2,0);s.closePath()
 let g=group();g.position.set(x,0,z);g.rotation.y=a
 let o=make(new T.ExtrudeGeometry(s,{depth:d,bevelSize:.034,bevelThickness:.04,bevelSegments:3}),white,0,0,-d/2,1,1,1,g);o.castShadow=true;o.receiveShadow=true
 for(let k=0;k<2;k++)B(navy,0,.13+k*.1,d/2+.05,w*.91,.048,.02,g)
 for(let j=0;j<5;j++)O(navy,w*.105*sin(j*1.257),h*.41+w*.075*cos(j*1.257),d/2+.048,.076,.093,.015,g)
 contact(x,z,w+1)
}
for(let s of [-1,1]){
 let x=5.51*s
 let b=B(groundMat,x,-.22,-.7,10.42,.44,13.2,floor);b.receiveShadow=true
 let f=make(new T.PlaneGeometry(10.42,13.2),wet,x,.018,-.7,1,1,1,water);f.rotation.x=-PI/2
 for(let j of [-1,1]){B(gold,x+j*5.18,.01,-.7,.055,.05,13.2,floor);B(gold,x,.01,-.7+j*6.55,10.44,.05,.077,floor)}
 for(let j=0;j<7;j++)shard(s*(.95+j*1.5),-7.47,1.44,.78+rnd()*1.4,.18,0)
 for(let j=0;j<6;j++)shard(s*10.94,-5.9+j*2.08,1.98,1.1+rnd(),.19,PI/2)
 lantern(10*s,3.2,-6.55,.73);lantern(10.63*s,2.73,4.8,.55)
 let pad=group();pad.position.set(s*4.48,.04,4.45);plates.push(pad);D(jade,0,.04,0,.86,.08,.86,pad);flat(gold,.095,.78,pad);glow(pad,s<0?amber:cyan,0,.2,0,1.6)
 for(let j=0;j<6;j++)O(gold,.36*sin(j*PI/3),.1,.36*cos(j*PI/3),.11,.032,.11,pad)
}
for(let [x,z,w] of [[-8.95,0,3.36],[-4.72,0,2.55],[-4.9,-4.65,2.9],[-1.38,3.1,2],[3.65,-3.48,2.65],[4.82,.42,3.28],[8.91,1.15,3.45],[1.78,3.21,2.78]]){
 walls.push({x,z,w});for(let j=-1;j<=1;j++)shard(x+j*w*.326,z,w/3,.66+rnd()*.36,.35,0)
}
let coords=[[-4,2],[-4,-2],[-1,-2],[-1,1],[1,1],[1,-1],[4,-1],[4,2],[4,-3.5],[-4,-3.5]]
let posts=coords.map(([a,b],i)=>{
 let x=a*S,z=b*S,g=group();g.position.set(x,0,z);contact(x,z,2.53)
 D(navy,0,.1,0,.72,.2,.72,g);flat(gold,.21,.65,g);D(jade,0,.25,0,.54,.12,.54,g)
 let rot=group(g);let pane=B(0x9ad9dd,0,.75,0,1.4,.93,.102,rot);pane.castShadow=true
 for(let s of [-1,1]){B(gold,s*.69,.76,0,.07,1.02,.153,rot);B(gold,0,.75+s*.47,0,1.48,.066,.17,rot)}
 B(white,0,1.26,0,1.38,.036,.1,rot,true)
 let halo=ring(gold,0,.29,0,.82,g);halo.rotation.x=PI/2
 return {x,z,a,b,rot,halo}
})
function port(x,z,c){
 let g=group();g.position.set(x*S,0,z*S)
 D(gold,0,.25,0,.43,.5,.43,g);O(c,0,.84,0,.34,.41,.34,g,true);ring(gold,0,.82,0,.55,g).rotation.y=PI/2
 let sp=glow(g,c,0,.97,0,2.1);portals.push(sp)
}
port(-6,2,amber);port(6,2,amber);port(6,-1,cyan);port(-6,-2,cyan)
let beams=group(),materials={},rays=[],bits=[],P=[],active=0,solo=false,mode='menu',keys={},time=0,won=0,unlocked=false,win=false,actors=[bunny(0),bunny(1)]
function beam(x,z,a,b,c){
 let len=Math.hypot(a-x,b-z)*S
 for(let i=0;i<2;i++){
 let k=c+'_'+i,m=materials[k]??=new T.MeshBasicMaterial({color:i?c:0xfff9d9,transparent:true,depthWrite:false,opacity:i?.47:1})
 let o=B(m,(x+a)*S/2,.8,(z+b)*S/2,len,i?.14:.041,i?.14:.041,beams);o.rotation.y=-Math.atan2(b-z,a-x)}
 glow(beams,c,a*S,.8,b*S,1.23)
}
// Nearest positive ray intersection. Two diagonal mirror normals exchange axes.
function trace(x,z,dx,dz,c,tx,tz){
 let path=[]
 for(let k=0;k<24;k++){
 let idx=-1,d=100
 posts.forEach(({a,b},i)=>{let v=(a-x)*dx+(b-z)*dz;if(v>0&&v<d&&(a-x)*dz===(b-z)*dx){idx=i;d=v}})
 if(idx<0){let a=dx?6*dx:x,b=dz?(dz>0?3.5:-4.3):z;beam(x,z,a,b,c);return {ok:a===tx&&b===tz,path}}
 let {a,b}=posts[idx];beam(x,z,a,b,c);path.push(idx);x=a;z=b;let s=bits[idx];[dx,dz]=[dz*s,dx*s]
 }return {ok:false,path}
}
function update(){
 beams.clear();let a=trace(-6,2,1,0,amber,6,2)
 if(a.ok&&!unlocked){unlocked=true;note(780,1)}
 let b=unlocked?trace(6,-1,-1,0,cyan,-6,-2):{ok:false,path:[]}
 rays=[a,b];win=a.ok&&b.ok
 portals[1].visible=a.ok;portals[2].visible=unlocked;portals[3].visible=b.ok
}
function reset(){
 keys={};active=0;unlocked=win=false;bits=[1,1,-1,-1,1,1,-1,-1,-1,1]
 P=[-1,1].map((s,i)=>({x:s*8.15,z:4.25,h:0,v:0,phase:0,walk:0,face:0,grip:0,land:0}))
 update()
}
reset()
function start(s){audio();solo=s;reset();mode='play';$('section').hidden=$('#again').hidden=true;$('#hud').hidden=false;$('#mid').textContent=(solo?'Q 换兔　':'')+'R 重来　Esc 暂停'}
function pause(){if(mode==='play'){mode='pause';keys={};$('section').hidden=false;$('#duo').textContent='继续　↵';$('#note').textContent='镜面反射方向以瓷座上的斜线为准。'}else if(mode==='pause'){mode='play';$('section').hidden=true}}
$('#duo').onclick=()=>mode==='pause'?pause():start(false);$('#one').onclick=()=>start(true)
function near(i){let p=P[i],d=1.74,k=-1;posts.forEach((o,j)=>{let v=Math.hypot(o.x-p.x,o.z-p.z);if((o.x>0)===!!i&&v<d){d=v;k=j}});return k}
onblur=()=>{if(mode==='play')pause()}
onkeydown=e=>{
 if(ac?.state==="suspended")ac.resume();if(e.repeat)return;let k=e.code
 if(k==='Escape')return pause()
 if(k==='Enter'&&mode!=='play'){e.preventDefault();return mode==='pause'?pause():start(mode==='win'?solo:false)}
 if(mode!=='play')return
 if(k==='KeyR')return reset()
 if(solo&&k==='KeyQ'){active=1-active;keys={};return}
 keys[k]=true;let i=solo?active:+(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Slash','NumpadDivide'].includes(k)),p=P[i]
 if((k==='Space'||k==='Enter')&&!p.h){p.v=6.4;note(382)}
 if(['KeyF','Slash','NumpadDivide'].includes(k)){
 let n=near(i);if(n<0||p.h>.1)return
 let o=posts[n];p.face=Math.atan2(o.x-p.x,o.z-p.z);p.grip=1;bits[n]*=-1;note(520+n*22);update()
 }
}
onkeyup=e=>keys[e.code]=false
function step(dt){
 if(mode==='pause')return;time+=dt;if(mode!=='play')return
 P.forEach((p,i)=>{
 let key=(a,b)=>Number(!!(solo?active===i&&(keys[a]||keys[b]):keys[i?b:a]))
 let dx=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),dz=key('KeyS','ArrowDown')-key('KeyW','ArrowUp'),v=Math.hypot(dx,dz)
 p.grip=max(0,p.grip-dt*2.7);p.land=max(0,p.land-dt*4)
 p.v-=dt*16;if(p.h>0&&p.h+p.v*dt<=0)p.land=1
 p.h=max(0,p.h+p.v*dt);if(!p.h)p.v=0
 p.walk=v?1:0;if(v){p.phase+=dt*14;p.face=Math.atan2(dx,dz)}
 function clear(x,z){return !posts.some(o=>Math.hypot(o.x-x,o.z-z)<.88)&&!walls.some(o=>p.h<.91&&abs(x-o.x)<o.w/2+.27&&abs(z-o.z)<.47)}
 let f=dt*4.65/max(1,v),x=clamp(p.x+dx*f,i?.69:-10.21,i?10.21:-.69),z=clamp(p.z+dz*f,-6.92,5.47)
 if(clear(x,p.z))p.x=x;if(clear(p.x,z))p.z=z
 for(let w of walls)if(!p.h&&abs(p.x-w.x)<w.w/2+.27&&abs(p.z-w.z)<.47)p.z=w.z+(p.z<w.z?-.48:.48)
 })
 if(win&&P.every((p,i)=>!p.h&&Math.hypot(p.x-(i?4.48:-4.48),p.z-4.45)<1)){mode='win';P.forEach(p=>{p.face=0;p.walk=0;p.land=0;p.h=0});won=time;note(660,2);note(990,2);$('#again').hidden=false}
}
const clamp=(v,a,b)=>min(b,max(a,v)),focus=[-5.5,5.5],hot=[amber,cyan].map(c=>new T.MeshBasicMaterial({color:c}))
function view(i,x,y,z,tx,ty,tz,width){
 C.aspect=width/810;C.position.set(x,y,z);C.lookAt(tx,ty,tz);C.updateProjectionMatrix();C.updateMatrixWorld()
 reflect.copy(C);reflect.position.y=-y;reflect.up.set(0,-1,0);reflect.lookAt(tx,-ty,tz);reflect.updateMatrixWorld()
 proj.multiplyMatrices(reflect.projectionMatrix,reflect.matrixWorldInverse)
 floor.visible=water.visible=AO.visible=false;R.setScissorTest(false);R.setRenderTarget(rt);R.render(scene,reflect)
 floor.visible=water.visible=AO.visible=true;R.setRenderTarget(null);R.setScissorTest(true);R.setViewport(i*width,0,width,810);R.setScissor(i*width,0,width,810);R.render(scene,C)
}
function draw(){
 let t=time,end=mode==='win',menu=mode==='menu'
 wet.uniforms.time.value=t;R.shadowMap.needsUpdate=true
 for(let j=0;j<rain.length;j+=6){let h=rain[j+4]-rain[j+1];rain[j+1]=((j*1.719-t*11)%16+16)%16-5;rain[j+4]=rain[j+1]+h}rg.attributes.position.needsUpdate=true
 posts.forEach((o,j)=>{let q=bits[j]>0?-PI/4:PI/4;o.rot.rotation.y+=(q-o.rot.rotation.y)*.46;let side=+(o.x>0);o.halo.visible=near(side)===j;o.halo.material=hot[side]})
 P.forEach((p,i)=>{if(end){p.z+=(4.45-p.z)*.12;p.x+=((i?4.48:-4.48)-p.x)*.12}actors[i](p,t);shadows[i].position.set(p.x,.061,p.z);shadows[i].scale.set(2.1,1.73,1);shadows[i].renderOrder=4;plates[i].visible=win})
 if(menu){view(0,-5.4,4.35,10,-10,.85,3.34,1440);return}
 $('#red').textContent=(solo&&active===0?'◆ ':'')+'赤兔　西庭';$('#cyan').textContent='东庭　青兔'+(solo&&active===1?' ◆':'')
 $('#msg').textContent=end?'双月合璧　·　屋檐上，传来一声猫叫':win?'两束光已接通　·　各自站上花印':!unlocked?'引金光向东　·　让光穿过中缝':'金光 '+(rays[0].ok?'◆':'◇')+'　青光 '+(rays[1].ok?'◆':'◇')+'　·　两路同时点亮'
 $('#hint').textContent=end?'':win?'寻找靠近画面下方的两枚花印':solo?'当前操控'+(active?'青兔':'赤兔')+'　·　WASD / 方向键　F 转镜　空格跳':P.map((p,i)=>near(i)>=0?(i?'青兔　/ 转镜':'赤兔　F 转镜'):'').filter(Boolean).join('　　 ')
 $('footer').style.display=end?'none':'flex'
 for(let i=0;i<2;i++){let p=P[i],u=end?min(1,(t-won)*.6):0,x=focus[i]+(p.x-focus[i])*(.055+.945*u),z=-.73+(p.z+.73)*(.055+.945*u)
 view(i,x,21-16*u,z+11.5-6.1*u,x,u,z,720)}
}
let prev=performance.now();function frame(now){let dt=min(.1,(now-prev)/1000);prev=now;while(dt>0){step(min(dt,.012));dt-=.012}draw();requestAnimationFrame(frame)}requestAnimationFrame(frame)
if(location.hash==='#solo'||location.hash==='#duo')start(location.hash==='#solo')


