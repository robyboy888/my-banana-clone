const el=id=>document.getElementById(id),titles=['一壶茶','错层抽屉','碎瓷迷宫','巨猫惊醒','雨中屋檐','灯笼长街','黎明茶会']
const goals=['登上柜顶，一起敲响风铃','把抽屉拼成楼梯，取下梅花印的信','两庭互传光束，照亮杯底的路','跑向窗边，跳过竹杠，避开猫爪','把风留给同伴，一起飞到钟楼','牵住彼此，荡过整条长街','接三盏晨露，赴一场日出前的茶会','请柬落款　·　一直陪你走到这里的青兔']
const text=['你听！柜子里，好像有谁在敲门。','露出来的那个角，是封信！','天亮以后，请到长街尽头，一起喝茶。','咦？背面这只茶盏，怎么碎了？','拼好啦！嘘，桌子底下有动静。','快，窗边有把伞！','看，钟楼亮了。往那边飞！','过了这条街，就到啦！','原来，约我来喝茶的，是你呀。','嗯。我想和你，一起看日出。']
const lines=[[],[0,1],[2,3],[4],[5],[6],[7],[8,9]],voices=text.map((_,i)=>new Audio('letter'+i+'.mp3'))
const saveKey='teahouse.story.1',wait=n=>new Promise(r=>setTimeout(r,n))
let current,room=-1,single=false,busy=false,skip=false,done,stored,watch,beginAt,prior=0
try{stored=JSON.parse(localStorage.getItem(saveKey))}catch{}
function save(n){webSave(8,single,n===7);try{localStorage.setItem(saveKey,JSON.stringify({n,single,seconds:prior+Math.floor((Date.now()-beginAt)/1000)}))}catch{}}
function mount(n,preview=false){
 const f=document.createElement('iframe');f.title=titles[n];f.allow='autoplay';f.style.opacity='0';f.style.transition='opacity .48s'
 const css='<style>section a,#again,#nextRoom,#end,#demo,#lab{display:none!important}'+(preview?'section{display:none!important}':'')+'</style>'
 const audioSetup='<script>const roomSounds=[];window.Audio=function(src){const a=new parent.Audio(src);roomSounds.push(a);return a};window.AudioContext=parent.AudioContext;<\/script>'
 const bridge='<script>window.story={play:s=>start(s),state:()=>{if(mode==="win"){document.querySelector("#hud").hidden=true}return mode},solo:()=>solo,stop:()=>{roomSounds.forEach(a=>a.pause());if(typeof ac!=="undefined"&&ac)ac.close()}};addEventListener("keydown",e=>{if(mode==="win"){e.stopImmediatePropagation();e.preventDefault()}},true)<\/script>'
 return new Promise((resolve,reject)=>{
 f.onload=()=>{let w=f.contentWindow;if(!w.story)return reject(Error(titles[n]))
 if(preview&&busy){f.remove();resolve(null);return}
 if(current){current.contentWindow.story?.stop();current.remove()}
 current=f;f.style.opacity=1;resolve(w)}
 f.srcdoc=rooms[n].replace('<main>',css+audioSetup+'<main>')+bridge;el('stage').append(f)
 })
}
function jump(){if(!busy)return;skip=true;done?.()}
el('skip').onclick=jump
async function transition(n,fromWin=false){
 if(busy)return
 busy=true;skip=false;clearInterval(watch);el('home').hidden=true
 const veil=el('veil');veil.inert=false;veil.classList.add('show')
 el('caption').textContent=fromWin?'✓　'+titles[n-1]+'　通关':'第 八 章　/　雨 夜 茶 楼'
 el('heading').textContent=n===7?'信的背面':'壹贰叁肆伍陆柒'[n]+'　'+titles[n]
 el('trail').innerHTML=titles.map((_,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')
 el('goal').textContent=goals[n];el('line').textContent='';el('skip').hidden=!fromWin
 window.focus();el('skip').focus({preventScroll:true})
 await wait(620);el('cover').hidden=true
 let next=n<7?mount(n):Promise.resolve(null)
 if(fromWin)for(let j of lines[n]){
 if(skip)break
 el('line').textContent=(j%2?'青兔　':'赤兔　')+text[j]
 let a=voices[j];a.currentTime=0
 await new Promise(resolve=>{
 let timer=setTimeout(finish,5200)
 function finish(){clearTimeout(timer);a.pause();a.onended=null;done=null;resolve()}
 done=finish;a.onended=finish;a.play().catch(()=>{clearTimeout(timer);timer=setTimeout(finish,3100)})
 })
 await wait(180)
 }
 if(!fromWin)await wait(1250)
 let w=await next
 if(n<7){
 room=n;current.focus();w.focus();w.story.play(single);save(n)
 watch=setInterval(()=>{
 let state=w.story.state()
 if(state==='pause'){el('home').hidden=false;return}
 el('home').hidden=true
 if(state==='win'){
 clearInterval(watch);single=w.story.solo()
 setTimeout(()=>transition(n+1,true),n===5?6900:1250)
 }
 },100)
 }else{
 save(7);el('complete').hidden=false
 el('last').textContent=(single?'单人同行':'双人同行')+'　·　七室通关　·　约 '+Math.ceil((prior+(Date.now()-beginAt)/1000)/60)+' 分钟'
 }
 veil.classList.remove('show');veil.inert=true;busy=false
}
function begin(n,s,seconds=0){if(busy)return;beginAt=Date.now();single=s;prior=seconds;el('complete').hidden=true;transition(n)}
el('home').onclick=()=>location.reload()
el('two').onclick=()=>begin(0,false);el('one').onclick=()=>begin(0,true)
el('again').onclick=()=>begin(0,single)
if(stored&&titles[stored.n]){el('resume').hidden=false;el('resume').textContent='继续'+(stored.single?'单人':'双人')+'　·　'+titles[stored.n];el('resume').onclick=()=>begin(stored.n,stored.single,stored.seconds)}
onkeydown=e=>{if(e.code==='Space'&&busy){e.preventDefault();jump()}else if(e.code==='Enter'&&!el('cover').hidden&&e.target===document.body)begin(0,false)}
if(webQuery.has('resume')&&stored&&titles[stored.n])begin(stored.n,stored.single,stored.seconds)
else if(webQuery.has('solo')||webQuery.has('duo'))begin(0,webQuery.has('solo'))
else mount(6,true)
