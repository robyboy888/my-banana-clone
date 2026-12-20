const clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),vec=(...a)=>new T.Vector3(...a)
let g=new Voyage(),menu=true,t=0,last=0,mute=false,ac,music=$('audio'),cams=[0,1].map(()=>new T.PerspectiveCamera(48,16/9,.09,116)),prev=''
function audio(){if(mute)return;ac??=new AudioContext;ac.resume();music.volume=.18;music.play().catch(()=>{})}
function sound(h){if(!ac||mute)return;for(let n of [1,2.01,3]){
 let o=ac.createOscillator(),v=ac.createGain();o.frequency.value=h*n;v.gain.value=.076/n;v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+1.36);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+1.4)}}
const towerFX=webWorld(false);function start(s){webScene=-1;webRun(7,s);audio();g=new Voyage(s,sound);menu=false;prev=''}
function go(){if(g.won){webJump(8,g.solo);return}if(g.pause)g.pause=false;else if(menu||g.won)start(menu?false:g.solo)}
$('#start').onclick=go;$('#one').onclick=()=>start(true);$('#pause').onclick=()=>g.key('KeyP',true)
$('#audio').onclick=e=>{mute=!mute;webSound(mute);if(mute)music.pause();else audio();e.target.textContent=mute?'声音 关':'声音 开'}
onkeydown=e=>{if(e.repeat)return
 let k=e.code;if(k.startsWith('Arrow')||['Enter','Slash','Space'].includes(k))e.preventDefault()
 if(k==='Escape'){webStop();g=new Voyage;menu=true}
 else if(k==='Enter')go()
 else if(!menu&&!g.won){if(music.paused)audio();g.key(k,true)}}
onkeyup=e=>g.key(e.code,false)
onblur=()=>{if(!menu&&!g.won){g.pause=true;g.keys.clear()}}
function boat(x,y,z){
 let p=group(x,y,z)
 for(let j of [-1,1]){B(ivory,.39*j,0,0,.09,.75,2.18,p).rotation.z=-j*.62;B(0xff8850,0,.07,j*.92,.67,.42,.46,p).rotation.x=j*.58}
 B(wood,0,-.23,0,.58,.11,2.35,p);O(0xffad45,0,.33,0,.25,.37,.25,p,true);glow(p,0xffa031,0,.42,0,2.45);return p}
let paper=boat(0,.25,-3.3),ship=boat(0,-.4,-84)
ship.scale.setScalar(2.4)
let ray=group(0,25.55,-134);let shaft=make(cone,0xffcb55,0,0,22,3.2,45,3.2,ray,true);shaft.rotation.x=-PI/2;shaft.material=shaft.material.clone();Object.assign(shaft.material,{transparent:true,opacity:.19,depthWrite:false,blending:T.AdditiveBlending})
glow(ray,0xffda61,0,0,0,13)
let barrier=group(0,0,-56)
for(let i=-3;i<=3;i++)B(wood,i,.76,0,.18,1.7,.26,barrier)
for(let y of [.26,1.36])B(gold,0,y,0,8,.15,.21,barrier)
function pad(x,y,d,c){let m=group(x,y,-d);D(navy,0,.062,0,1.25,.12,1.25,m);make(hoop,c,0,.14,0,1.17,1.17,1.17,m,true).rotation.x=PI/2;return m}
let player=[0,1].map(i=>{
 let s=i?1:-1,c=colors[i],act=rabbit(i)
 let winch=pad(s*9,0,15,c);D(gold,0,.56,-.63,.27,1,.27,winch)
 let wheel=make(hoop,c,0,1.26,-.64,.6,.6,.6,winch,true)
 let deck=Array.from({length:18},(_,j)=>{let p=group(9*s,0,-20.33-j*.669);B(j%2?0xa45a3e:0xc17a4a,0,-.106,0,3.84,.22,.65,p)
 for(let u of [-1,1])B(gold,u*1.74,.03,0,.102,.1,.66,p,true)
 return p})
 let lens=pad(s*8,0,46,c)
 let prism=make(new T.OctahedronGeometry(),c,0,1.57,-.84,.53,.82,.53,lens,true)
 let receiver=group(s*8+(i?2:0),1.58,-53.84)
 make(hoop,gold,0,0,0,.84,.84,.84,receiver,true);D(wood,0,-.84,0,.116,1.74,.116,receiver)
 let beam=B(c,0,1.58,0,.082,.082,1,S,true)
 let hit=glow(receiver,c,0,0,0,4.35)
 let ferry=group(s*8,4,-74);B(wood,0,-.31,0,4.7,.51,4.36,ferry)
 for(let j=-3;j<=3;j++)B(0xb47647,0,-.085,j*.613,4.65,.16,.59,ferry)
 make(hoop,c,0,.064,0,1.42,1.42,1.42,ferry,true).rotation.x=PI/2
 for(let u of [-1,1]){B(gold,u*2.26,.22,0,.15,.46,4.41,ferry);O(c,u*2.26,.56,0,.19,.19,.19,ferry,true)}
 pad(s*2,4,124,c);if(!i)pad(-8,4,105,c)
 let marker=group();make(hoop,c,0,.19,0,1.46,1.46,1.46,marker,true).rotation.x=PI/2
 let arrow=make(cone,c,0,2.5,0,.24,.48,.24,marker,true);arrow.rotation.x=PI
 return ()=>{
 let a=g.p[i],h=baseY(a.d)
 act({...a,z:-a.d,height:h,turn:menu||g.shot?.id==='letter'?0:a.turn},t)
 wheel.rotation.y=a.lit?t*2:0
 deck.forEach((o,j)=>o.position.y=-1.48*(1-smooth((g.bridges[i]-j*.041)*3.95)))
 let dx=(g.mirror[i]-2)*2;prism.rotation.y=t*.8;beam.position.set(8*s+dx/2,1.58,-50.34);beam.scale.z=Math.hypot(dx,7);beam.rotation.y=-Math.atan2(dx,7);hit.visible=g.mirror[i]===2+i
 ferry.position.z=-74-30*g.trip[i];let [x,d]=g.target(i)
 marker.position.set(x,baseY(d),-d);marker.visible=!menu&&!g.shot&&!g.won&&!(g.trip[i]>0&&g.trip[i]<1);arrow.position.y=2.59+.165*sin(4*t)
 }})
let pollen=new T.BufferGeometry();pollen.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:6300},(_,i)=>i%3===0?rnd()*36-18:i%3===1?rnd()*10:5-rnd()*147),3));let dust=new T.Points(pollen,new T.PointsMaterial({color:0xffd08a,map:glowTex,transparent:true,depthWrite:false,size:.21,blending:T.AdditiveBlending}));S.add(dust)
function ui(){
 const sh=g.shot,dialog=menu||g.pause||g.won,play=!dialog&&!sh
 $('section').hidden=!dialog;$('#one').hidden=!menu
 if(dialog){
 $('h1').textContent=menu?'最后一盏灯':g.won?'渡船归港':'暂泊'
 $('p').innerHTML=menu?'双铃已响，上游的引航塔却仍然一片漆黑。<br>循着纸船留下的信，一起去点亮它。':g.won?'最后一班渡船循光归来。<br>第七章完成　·　行动用时 '+Math.ceil(g.time)+' 秒':'P 继续　·　R 回到本段　·　Esc 重新选模式'
 $('#start').textContent=menu?'双人出发　↵':g.won?'下一章 · 雨夜茶楼　↵':'继续探索　↵'}
 $('#film').hidden=!sh||dialog;$('#line').hidden=!play||g.solo
 for(let el of ['#tips','#top','footer','header'])$(el).hidden=!play
 if(sh&&!dialog)$('#story').textContent=({letter:sh.t<2.3?'纸船上留着一行字。':'“天亮前，请给最后一班渡船留盏灯。”',ridge:'两束光穿过镜湖，山路开了。',tower:'“看，塔顶的灯芯还在！”',return:sh.t<3?'灯亮了。':'江面上，终于传来了船桨声。'})[sh.id]
 if(!play)return
 $('#blue').textContent=g.solo?'青兔 · 自动同行':'青兔　方向键行走　/ 互动'
 let m=g.mirror
 $('#top span').textContent=g.charge?'引航灯　'+Math.round(g.charge*100)+'%':g.trip[1]===1?'引航塔 · 同时点灯':g.p.some(a=>a.d>66)?'云渡　'+(g.trip[0]<1?'青送红':'红接青')+'　'+Math.floor(g.trip[g.trip[0]<1?0:1]*100)+'%':g.open?'镜湖 · 前往山顶':g.p.some(a=>a.d>33)?'左镜 '+(m[0]+1)+' → 3　　右镜 '+(m[1]+1)+' → 4':'花港 · 各自为对方搭桥'
 g.p.forEach((a,i)=>{
 let [x,d,msg]=g.target(i),dx=x-a.x,dy=d-a.d,r=Math.hypot(dx,dy)
 let hint=r<1.8?(i?' / ':' F '):(abs(dx)>abs(dy)?dx>0?'→':'←':dy>0?'↑':'↓')+' '+Math.ceil(r)+' m'
 if(g.trip[i]>0&&g.trip[i]<1){msg='渡台上 · 等待同伴持续接引';hint=''}
 if(msg.startsWith('等待'))hint='';if(g.solo&&i)hint='搭档'
 $('#tips').children[i].textContent=hint+'　'+msg})
}
function frame(ms){
 let dt=min(.066,(ms-last)/1000);last=ms
 webPause(g.pause);towerFX(t,-g.p[0].d,7);if(!g.pause)t+=dt
 if(!menu)for(let n=0;n<6;n++)g.step(dt/6)
 ui();player.forEach(fn=>fn());let sh=g.shot,id=menu?'menu':sh?.id||(g.won?'end':'play'),u=sh?smooth(sh.t/sh.duration):1
 let dual=id==='play'&&!g.solo
 let home=id==='return'||id==='end'
 river.material.uniforms.t.value=t;dust.position.set(sin(t),sin(.73*t),0)
 towerWindows.forEach((m,j)=>m.color.set(0x252339).lerp(new T.Color(0xffc061),home?smooth((u-j*.048)*9):0))
 ray.visible=home&&u>.2;ray.rotation.y=-.25+.46*sin(t*1.5);ray.rotation.x=.5;ship.visible=home;ship.position.set(-5+6*u,-.38+.09*sin(t*3),-79-19*u);ship.rotation.y=2.84
 barrier.position.y=g.open?-3:0
 let night=clamp(g.p[0].d/112);sky.material.uniforms.night.value=night;S.fog.color.set(0xcf8c82).lerp(new T.Color(0x35446d),night);sun.intensity=2.15-night*.92
 R.setScissorTest(true)
 for(let i=0;i<(dual?2:1);i++){
 let a=g.p[i],y=baseY(a.d),cam=cams[i],w=dual?720:1440
 let eye=[a.x,y+8.35,7.2-a.d],look=[a.x,y+.75,-a.d-1.84]
 if(id==='menu'){eye=[4*sin(t*.23),6,9];look=[0,1.1,-9]}
 if(id==='letter'){eye=[-2.5+4*u,1.74+9*u,1+u*6];look=[0,1.08,-3.7-14*u]}
 if(id==='ridge'){eye=[-10+20*u,5.8+3*u,-40];look=[0,1.9,-58]}
 if(id==='tower'){eye=[-6+9*u,5.25+5*u,-88-21*u];look=[0,9+6*u,-132]}
 if(home){eye=u<.56?[17-21*u,10+17*u,-101]:[6-10*(u-.56),2.22,-82];look=u<.56?[0,16,-133]:[ship.position.x,1.66,ship.position.z]}
 let alpha=id===prev&&id==='play'?1-Math.exp(-dt*12):1
 cam.position.lerp(vec(...eye),alpha);cam.focusPoint??=vec(...look);cam.focusPoint.lerp(vec(...look),alpha)
 cam.aspect=w/810;cam.updateProjectionMatrix();cam.lookAt(cam.focusPoint);sky.position.copy(cam.position)
 sun.position.set(-14,23,cam.position.z-17);sun.target.position.set(0,0,cam.position.z-8);sun.target.updateMatrixWorld()
 R.setViewport(i*w,0,w,810);R.setScissor(i*w,0,w,810);R.shadowMap.needsUpdate=true;R.render(S,cam)
 }
 if(g.won&&prev!=='end')webRun(7,g.solo,true);prev=id;requestAnimationFrame(frame)}
if(location.search.includes('solo'))start(true);else if(location.search.includes('duo'))start(false)
requestAnimationFrame(frame)
