const $=s=>document.querySelector(s),music=$('audio')
let chapter=Math.min(4,Math.max(0,webNumber-1));let ac,muted=false,low=false
function sound(id){
 if(!ac||muted)return
 let osc=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime
 osc.type=id==='crash'?'triangle':'sine';osc.frequency.value=({blue:880,red:660,hop:290,done:523,crash:135})[id]
 osc.frequency.exponentialRampToValueAtTime(id==='crash'?45:osc.frequency.value*1.5,t+.18)
 v.gain.setValueAtTime(.094,t);v.gain.exponentialRampToValueAtTime(.001,t+.45);osc.connect(v).connect(ac.destination);osc.start();osc.stop(t+.46)}
let game=new RiverGame(sound)
function unlock(){if(!ac)ac=new AudioContext();ac.resume();music.volume=.25;if(!muted)music.play().catch(()=>{})}
function refresh(){
 webPause(game.mode==='pause')
 if(game.mode==='run')webRun(game.index+1,game.solo)
 if(['next','win'].includes(game.mode))webRun(game.index+1,game.solo,true,game.count())
 if(['fail','menu'].includes(game.mode)){webScene=-1;webStop()}
 let m=game.mode,L=game.level,menu=m==='menu',run=m==='run'
 $('section').hidden=run;$('#status').hidden=!run;$('#prompt').hidden=!run;$('#pause').hidden=!run;$('#solo').hidden=!menu;$('#chapters').hidden=!menu;document.querySelectorAll('[data-i]').forEach(el=>el.classList.toggle('gold',Number(el.dataset.i)===chapter))
 $('#tag').textContent=menu?'TWIN LANTERNS':('第 '+(game.index+1)+' 关  /  '+L.name)
 $('h1').textContent=({menu:'双灯渡',next:'顺利靠岸',win:'抵达灯庭',fail:'再试一次',pause:'暂泊'})[m]||''
 $('#message').textContent=({menu:chapter?'从「'+levels[chapter].name+'」启航':'一条河，两艘纸船。一起点亮回家的路。',next:'本段收灯 '+game.count()+' / '+L.path.length*2+'　·　下一关 '+levels[game.index+1]?.name,win:'航程完成　·　共收集 '+(game.previous+game.count())+' / '+levels.slice(game.first).reduce((v,l)=>v+l.path.length*2,0)+' 盏河灯',fail:game.reason,pause:L.goal})[m]||''
 $('#go').textContent=({menu:'双人启航  ↵',next:'进入下一关  ↵',win:'登岸 · 第六关  ↵',fail:'重试本关  ↵',pause:'继续航行  ↵'})[m]||''
 $('footer').innerHTML='<b>红船　A D 转向 · W 跳跃 · S 减速</b>　　　<i>'+(game.solo&&!menu?'青船　搭档自动驾驶':'青船　← → 转向 · ↑ 跳跃 · ↓ 减速')+'</i>'+(run?(game.index>=3?'　 F 点火 · / 引水　 P 暂停':'　　 R 重试　Esc 返回'):'<br>顺流自动前进　/　任一人减速，两船同步减速')
 }
function input(k,on){if(k==='Enter'&&on&&game.mode==='win'){land();return}let before=game.mode;if(k==='Enter'&&on&&game.mode==='menu')game.start(false,chapter);else game.input(k,on);if(before!==game.mode)refresh()}
window.addEventListener('keydown',e=>{
 if(e.repeat||!['KeyF','Slash','KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyP','KeyR','Enter','Escape'].includes(e.code))return
 e.preventDefault();if(!ac||music.paused&&!muted)unlock();input(e.code,true)})
window.addEventListener('keyup',e=>input(e.code,false))
window.addEventListener('blur',()=>{game.keys.clear();if(game.mode==='run')input('KeyP',true)})
document.querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>{chapter=Number(el.dataset.i);refresh()});function land(){location.href='garden.html?'+(game.solo?'solo':'duo')}
$('#go').onclick=()=>{if(game.mode==='win'){land();return}unlock();if(game.mode==='menu')game.start(false,chapter);else game.action();refresh()}
$('#solo').onclick=()=>{unlock();game.start(true,chapter);refresh()}
$('#pause').onclick=()=>input('KeyP',true)
$('#music').onclick=e=>{muted=!muted;webSound(muted);if(muted)music.pause();else unlock();e.target.textContent='音乐 '+(muted?'关':'开')}
$('#quality').onclick=e=>{low=!low;R.setSize(low?864:1280,low?486:720,false);rt.setSize(low?384:640,low?216:360);e.target.textContent='画质 '+(low?'流畅':'高')}
let pickups=levels.map(L=>L.path.map(([z,x])=>[-1,1].map(a=>{
 let b=group(),col=a<0?red:cyan
 part(ring,col,0,0,0,.72,.72,.72,0,0,0,true)
 part(pole,wood,0,-.37,0,.27,.09,.27)
 orb(col,0,0,0,.32,.39,.32,0,0,0,true)
 part(pole,gold,0,.37,0,.24,.09,.24,0,0,0,true)
 for(let i=0;i<6;i++)box(trim,.312*sin(i*PI/3),0,.312*cos(i*PI/3),.026,.63,.026)
 b.position.set(a*x,1,-z);return b})))
let barrels=hazards.map(h=>[-1,1].map(a=>{
 let b=group();part(pole,0x923e21,0,.52,0,.66,1.19,.66)
 for(let y of [.21,.84,1.08])part(pole,y===.84?0xff732d:0x29262d,0,y,0,.683,.107,.683,0,0,0,y===.84)
 for(let i=0;i<12;i++)box(wood,.65*sin(i*PI/6),.54,.65*cos(i*PI/6),.034,1.09,.034)
 for(let k of [-1,1])box(white,0,.52,.68,.68,.088,.045,0,0,k*.7,true)
 return b}))
for(let z of levels[2].bars){
 group();part(pole,wood,0,.31,-z,.32,13,.32,0,0,PI*.5)
 for(let i=-6;i<=6;i++)part(pole,0xff8124,i,.31,-z,.33,.26,.33,0,0,PI*.5,true)
 for(let a of [-1,1])for(let i=1;i<=5;i+=2)for(let k of [-1,1])box(gold,i*a+k*.28,.064,-z+2.47,.72,.05,.14,0,-k*.64,0,true)
}
let pads=[-1,1].map(a=>{
 let b=group(),col=a<0?red:cyan
 part(ring,col,0,.09,0,1.12,1.12,1.12,PI/2,0,0,true)
 let disc=part(ring,col,0,1.38,-1,.96,.96,.96,0,0,0,true)
 let ray=part(pole,col,0,1.77,-3.25,.076,6.49,.076,1.39,0,0,true)
 b.position.set(a*4.3,0,-105);return {b,disc,ray}})
group()
for(let i=-6;i<=6;i++)for(let k=0;k<2;k++)box((i+k)%2?white:wood,i,.058,-159+k*.48,1,.04,.48)
let clock=0,last=0,acc=0
function render(){
 let t=clock,z=-game.z,n=game.index===3?.08:game.index===4?.89:ease(game.z/108),menu=game.mode==='menu',L=game.level
 S.fog.color.set(0xe89976).lerp(new T.Color(0x44447b),n);sky.material.uniforms.night.value=n
 hemi.intensity=1.91-.39*n;sun.intensity=2.38-.9*n;dust.position.y=sin(t)*.48
 riverFX(t,z,game.index);gate.position.y=game.gate*7;wildFrame(game,t);water.position.z=z;water.material.uniforms.swells.value=game.index>=3?1:0
 boats.forEach((fn,i)=>fn(t,z,game.players[i]))
 pickups.forEach((arr,j)=>arr.forEach((set,k)=>set.forEach((b,i)=>{b.visible=!menu&&j===game.index&&L.path[k][0]>game.z-1.05&&!game.players[i].got.has(k);b.position.y=1.01+.13*sin(t*3+k)})))
 barrels.forEach((arr,j)=>arr.forEach((b,i)=>{b.position.set((i?1:-1)*hzX(hazards[j],game.time),.05*sin(t*3+j),-hazards[j].z)}))
 pads.forEach(({b,disc,ray},i)=>{b.visible=game.index===1;ray.visible=game.players[i].lit;disc.material.color.set(ray.visible?gold:i?cyan:red)})
 let eye=menu?[1.6*sin(t*.32),2.14,6.1]:[0,3.22,z+7.9],aim=menu?[0,1.74,-5]:[0,.45,z-4.8]
 if(!menu){
 let a=1-ease(game.elapsed/2.05),mx=(game.players[0].x+game.players[1].x)*.5
 eye[0]+=mx*.38+.19*sin(t*.6)+a*1.36;eye[1]+=a*1.61+.09*sin(t*.77);eye[2]+=a*.82
 aim[0]=mx*.25;aim[1]+=.2*a
 }
 C.position.set(...eye);C.lookAt(...aim);M.position.set(eye[0],-eye[1],eye[2]);M.lookAt(aim[0],-aim[1],aim[2])
 sky.position.copy(M.position);water.visible=false;R.setRenderTarget(rt);R.clear();R.render(S,M)
 sky.position.copy(C.position);water.visible=true;water.material.uniforms.time.value=game.index>=3?game.time:t
 R.setRenderTarget(null);R.clear();R.render(S,C)
 if(game.mode==='run'){
 let [a,b]=game.players
 $('#info').innerHTML='0'+(game.index+1)+'　'+L.name+'　　<b>红 '+a.got.size+'/'+L.path.length+'</b>　<i>青 '+b.got.size+'/'+L.path.length+'</i>　　'+Math.ceil(L.end-game.z)+' m'
 $('#track').style.transform='scaleX('+cl((game.z-L.start)/(L.end-L.start))+')'
 let s=game.index<3?L.goal:guide(game)
 if(game.index===1&&game.z>98)s=game.gate>0?'双灯齐亮 · 水闸开启':(a.lit?'红灯已亮':'红船向左')+'　/　'+(b.lit?'青灯已亮':'青船向右')
 if(game.index===2){let d=L.bars.find(v=>v>game.z)-game.z;if(d<6)s=d<((game.keys.has('KeyS')||game.keys.has('ArrowDown'))?1.75:3.4)?'现在跳！　W  /  ↑':'准备跳跃　'+Math.ceil(d)+' m'}
 $('#prompt').innerHTML='<span>'+s+'</span>'
 }}
function tick(ms){
 let dt=last?Math.min(.12,(ms-last)/1000):0;last=ms
 if(game.mode==='run'||game.mode==='menu')clock+=dt
 acc+=dt;let prior=game.mode
 while(acc>=1/120){game.step(1/120);acc-=1/120}
 if(prior!==game.mode)refresh()
 render();requestAnimationFrame(tick)}
const riverFX=webWorld(true),wildFrame=makeWild();refresh();
 if(webQuery.has('solo')||webQuery.has('duo')){unlock();game.start(webQuery.has('solo'),chapter);refresh()}requestAnimationFrame(tick)

