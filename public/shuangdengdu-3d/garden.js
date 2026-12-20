const glyphs=['风','雨','月','星'].map(s=>canvas(192,b=>{b.fillStyle='#182340';b.beginPath();b.arc(96,96,93,0,2*PI);b.fill();b.strokeStyle='#ffcd80';b.lineWidth=7;b.stroke();b.fillStyle='#fff2c3';b.textAlign='center';b.textBaseline='middle';b.font='bold 111px KaiTi,serif';b.fillText(s,96,102)}))
let rabbits=[rabbit(0),rabbit(1)],objects=[0,1].map(i=>{
 let side=i?1:-1,c=colors[i],bridge=group(6*side,0,.5)
 for(let j=-6;j<=6;j++){B(0xb85b2c,0,-.105,j*.401,2.62,.245,.39,bridge)}
 for(let s of [-1,1]){B(gold,1.26*s,.028,0,.065,.059,5.2,bridge,null);for(let j of [-2,0,2])D(wood,s*1.26,.18,j,.07,.53,.07,bridge)}
 let torch=group(6*side,0,6.3)
 D(navy,0,.16,0,.56,.31,.56,torch);D(gold,0,.33,0,.49,.086,.49,torch);D(navy,0,.65,0,.22,.64,.22,torch)
 let bulb=O(c,0,1.25,0,.33,.43,.33,torch,true);D(gold,0,1.7,0,.31,.1,.31,torch)
 let light=new T.PointLight(c,3,5);torch.add(light);light.position.y=1.76
 let bell=group(8*side,0,-6)
 D(gold,0,.93,0,.41,.51,.41,bell);O(gold,0,1.19,0,.405,.32,.405,bell);D(c,0,.69,0,.47,.085,.47,bell,true);O(gold,0,.54,0,.115,.115,.115,bell)
 let wheel=group(4*side,.16,-9)
 D(navy,0,0,0,.91,.33,.91,wheel);D(gold,0,.18,0,.78,.06,.78,wheel)
 let dial=make(new T.OctahedronGeometry(),c,0,1.1,0,.43,.65,.43,wheel,true)
 let sign=new T.Sprite(new T.SpriteMaterial({map:glyphs[0],depthWrite:false}));sign.position.set(0,2.33,-.76);sign.scale.set(1.12,1.12,1);wheel.add(sign)
 let marker=group(),halo=make(hoop,c,0,.06,0,1.12,1.12,1.12,marker,true);halo.rotation.x=PI/2
 let pointer=make(new T.ConeGeometry(.164,.33,4),c,0,2.34,0,1,1,1,marker,true);pointer.rotation.x=PI
 let pad=group(side*1.15,0,-11);D(navy,0,.035,0,.8,.07,.8,pad);make(hoop,c,0,.09,0,.76,.76,.76,pad,true).rotation.x=PI/2
 return (p,t)=>{
 bridge.position.y=-1.66*(1-game.p[1-i].bridge)
 light.intensity=p.lit?12:1;bulb.scale.y=p.lit?.49:.28
 bell.visible=!p.bell||game.done;bell.position.set(game.done?2.6*side:8*side,game.done?2.6:.15*sin(t*3)+.23,game.done?-13.52:-6)
 bell.rotation.z=game.done?.22*sin(6*t):0;sign.visible=p.bell&&!game.done;sign.material.map=glyphs[p.seal]
 if(p.found)sign.material.color.setHex(0xffdb6f);else sign.material.color.setHex(0xffffff)
 dial.rotation.y=p.seal*PI/2+t*.35;dial.visible=!p.found
 let [x,z]=game.target(i);marker.position.set(x,0,z);marker.visible=!game.done&&mode!=='intro';pointer.visible=!p.bell||p.found;pointer.position.y=2.46+.17*sin(t*4)
 }})
let petals=Array.from({length:260},()=>{let g=make(leaf,0xffb9b3,rnd()*23-11.5,rnd()*10,rnd()*24-13,.074,.017,.048,S);g.castShadow=false;return [g,g.position.x,g.position.y]})
let wishes=Array.from({length:30},()=>{let g=group(rnd()*19-9.5,0,-8-rnd()*7);B(0xffb252,0,0,0,.45,.65,.45,g,true);D(wood,0,-.34,0,.22,.063,.22,g);glow(g,0xff961c,0,0,0,2.2);return g})
let cams=[0,1].map(()=>new T.PerspectiveCamera(49,8/9,.12,100)),music=$('audio'),ac,muted=false,mode='intro',game,split=true,clock=0,finish=0,last=0
const symbols=['风','雨','月','星']
function audio(){if(muted)return;ac??=new AudioContext;ac.resume();music.volume=.18;music.play().catch(()=>{})}
function chime(f){if(!ac||muted)return
 for(let ratio of [1,2,3.01]){let o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f*ratio;v.gain.value=.072/ratio;v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+1.1);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+1.2)}}
const courtFX=webWorld(false)
function change(m){
 webPause(m==='pause')
 if(m==='play'||m==='done')webRun(6,game.solo,m==='done')
 if(m==='intro'){webStop();webScene=-1}
 mode=m;game.keys.clear();$('section').hidden=m==='play'||m==='rise';$('#one').hidden=m!=='intro'
 $('h1').textContent=({intro:'月下灯庭',pause:'稍歇片刻',done:'双铃同响'})[m]||''
 $('p').innerHTML=m==='intro'?'风把灯楼的两枚铃吹散了。<br>上岸点灯，为彼此搭桥，再让归家的铃声响起来。':m==='pause'?'P 继续　·　R 重来　·　Esc 回到本章开头':'两枚风铃重新挂回楼前，渡口的灯又亮了。<br>第六章完成　·　'+Math.floor(game.time)+' 秒'
 $('#start').textContent=m==='intro'?'双人登岸　↵':m==='pause'?'继续探索　↵':'下一章 · 最后一盏灯　↵'
 $('#blue').textContent=game.solo?'青兔 · 搭档同行':'青兔　方向键行走　 / 互动'
 for(let el of ['#tips','footer','#top'])$(el).hidden=m!=='play'
 }
function start(solo){audio();game=new Garden(solo,chime);split=!solo;change('play')}
function go(){if(mode==='done'){location.href='beacon.html?'+(game.solo?'solo':'duo');return}if(mode==='pause')change('play');else if(mode==='intro')start(false);else if(mode==='done')start(game.solo)}
$('#one').onclick=()=>start(true);$('#start').onclick=go
$('#audio').onclick=e=>{muted=!muted;webSound(muted);if(muted)music.pause();else audio();e.target.textContent='声音 '+(muted?'关':'开')}
$('#pause').onclick=()=>{if(mode==='play')change('pause');else if(mode==='pause')change('play')}
onkeydown=e=>{let k=e.code;if(e.repeat)return
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Slash','Enter'].includes(k))e.preventDefault()
 if(k==='Enter')go()
 else if(k==='Escape'){game=new Garden();change('intro')}
 else if(k==='KeyP')$('#pause').click()
 else if(k==='KeyR')start(game.solo)
 else if(k==='KeyV')split=!split
 else if(mode==='play')(audio(),game.input(k,true))}
onkeyup=e=>game.input(e.code,false)
onblur=()=>{if(mode==='play')change('pause')}
function tips(){
 let [a,b]=game.p
 $('#top span').textContent=game.duet?'双铃合鸣　'+Math.round(game.duet*100)+'%':a.found&&b.found?'灯楼 · 两人同时按住互动键':a.bell||b.bell?'互报暗号 · 调整自己的星盘':'点石灯 → 过桥 → 找回两枚铃'
 game.p.forEach((p,i)=>{
 let [x,z,what]=game.target(i),near=game.near(p,x,z),dx=x-p.x,dz=z-p.z
 let dir=abs(dx)>abs(dz)?dx>0?'→':'←':dz>0?'↓':'↑'
 let message=(near?(i&&game.solo?'搭档':i?' / ':' F '):dir+' '+Math.ceil(Math.hypot(dx,dz))+' m')+'　'+what
 if(what.startsWith('等待'))message=what
 if(p.bell&&!p.found)message+='「'+symbols[p.seal]+'」'
 if((a.bell||b.bell)&&!game.p[1-i].found)message+='　'+(i?'红盘要「月」':'青盘要「星」')
 if(i===0&&game.solo&&p.bell&&!p.found)message+='　目标「月」'
 $('#tips').children[i].textContent=message
 })}
function frame(ms){
 let dt=min(.08,(ms-last)/1000);last=ms
 courtFX(clock,1,6);if(mode!=='pause')clock+=dt
 if(mode==='play'){for(let n=0;n<4;n++)game.step(dt/4);tips()
 if(game.done){finish=clock;change('rise')}}
 if(mode==='rise'&&clock-finish>4.1)change('done')
 let t=clock;water.material.uniforms.t.value=t
 game.p.forEach((p,i)=>{rabbits[i](p,t);objects[i](p,t)})
 petals.forEach(([o,x,y],i)=>{o.position.y=10-((y+t*.72)%10);o.position.x=x+1.4*sin(t+i);o.rotation.set(t+i,i+t*.3,i+t)})
 wishes.forEach((o,i)=>{o.visible=game.done;o.position.y=(clock-finish)*(1.2+i*.049)-i%3*.43;o.rotation.y=t+i})
 let dual=split&&(mode==='play'||mode==='pause');$('#line').hidden=!dual
 R.setScissorTest(true)
 for(let i=0;i<(dual?2:1);i++){
 let cam=cams[i],p=game.p[i],w=dual?720:1440
 let x=p.x,z=p.z,d=1
 if(!dual){
 let a=game.p[0],b=game.p[1];x=(a.x+b.x)*.5;z=(a.z+b.z)*.5
 d=max(1.08,.47+abs(a.x-b.x)/15,.62+abs(a.z-b.z)/9)
 }
 if(mode==='intro'){x=0;z=3.8;d=1.48}
 if(game.done){x=0;z=-10;d=1.12}
 cam.aspect=w/810;cam.updateProjectionMatrix()
 cam.position.set(x,9.6*d,z+7.8*d);cam.lookAt(x,game.done?2.6:.3,z-1.25*d)
 R.setViewport(w*i,0,w,810);R.setScissor(w*i,0,w,810);R.shadowMap.needsUpdate=i===0;R.render(S,cam)
 }
 requestAnimationFrame(frame)}
game=new Garden();change('intro')
if(location.search.includes('solo'))start(true);else if(location.search.includes('duo'))start(false)
requestAnimationFrame(frame)
