const levels=[
 {name:'初渡灯市',start:0,end:51,pace:4.15,goal:'各自收集至少 2 盏同色河灯',path:[[10,1.7],[20,3.55],[33,1.45],[44,3.2]],bars:[]},
 {name:'双灯水闸',start:51,end:117,pace:4.8,goal:'避开浮桶，驶入两侧光环开闸',path:[[60,3.7],[73,1.45],[87,3.78],[98,1.65]],bars:[]},
 {name:'飞渡月桥',start:117,end:159,pace:5.3,goal:'越过三道横木，两船一起抵达月桥',path:[[122,1.9],[134,3.45],[146,1.6],[157,2.8]],bars:[127,139,152]},
 {name:'竹溪问渡',start:245,end:425,pace:5,goal:'红船掌火 · 青船引水',path:[[259,2],[280,3.8],[302,2.4],[321,4.1],[350,1.6],[371,3.3],[395,4],[415,1.5]],bars:[],locks:[[293,4.1,2,0],[384,1.7,4.1,1]],ferries:[270,337,405]},
 {name:'雪峡回澜',start:485,end:705,pace:5.55,goal:'穿越横流 · 合力升桥',path:[[498,3.8],[522,1.6],[554,3.2],[573,1.5],[602,4],[630,2.5],[662,3.9],[697,2]],bars:[],locks:[[535,3.7,1.6,1],[611,1.6,4,0],[680,4,4,2]],ferries:[510,588,649]}
]
const hazards=[{z:61,x:1.19},{z:73,x:4.08},{z:87,x:1.35,moving:true},{z:98,x:4.22},{z:134,x:1.2},{z:146,x:4.24}]
const hzX=(h,t)=>h.x+(h.moving?.49*Math.sin(t*2):0)
class RiverGame{
 constructor(audio=()=>{}){this.sound=audio;this.keys=new Set;this.reset(0);this.mode='menu';this.solo=false}
 reset(i){
 this.blocked=null;this.stage=0;this.power=[0,0];this.lift=0;this.calm=false;this.yielding=false;this.index=i;this.level=levels[i];this.z=this.level.start;this.elapsed=0;this.keys.clear()
 this.players=[-1,1].map(side=>({x:side*1.7,side,v:0,y:0,vy:0,lit:false,got:new Set,queue:0}))
 this.mode='run';this.gate=i===2?1:0;this.reason='';this.time=0;this.bonus=0
 if(i===0)this.previous=0
 }
 start(solo,i=0){this.solo=solo;this.first=i;this.previous=0;this.reset(i)}
 input(key,down){
 if(!down){this.keys.delete(key);return}
 if(this.keys.has(key))return
 if(key==='Escape'){this.mode='menu';this.keys.clear();return}
 if(key==='KeyP'&&['run','pause'].includes(this.mode)){this.mode=this.mode==='run'?'pause':'run';this.keys.clear();return}
 if(key==='KeyR'&&this.mode!=='menu'){this.reset(this.index);return}
 if(key==='Enter'&&this.mode!=='run'){this.action();return}
 this.keys.add(key)
 if(this.mode==='run'&&(key==='KeyW'||key==='ArrowUp'&&!this.solo))this.players[key==='KeyW'?0:1].queue=.14
 }
 action(){
 switch(this.mode){
 case 'menu':this.start(false);break
 case 'pause':this.mode='run';break
 case 'fail':this.reset(this.index);break
 case 'next':this.previous+=this.count();this.reset(this.index+1);break
 case 'win':this.mode='menu';break}
 }
 count(){return this.players.reduce((s,p)=>s+p.got.size,0)}
 fail(msg){this.mode='fail';this.reason=msg;this.sound('crash')}
 step(dt){
 if(this.mode!=='run')return
 this.time+=dt;const L=this.level
 let stop=this.index===1&&this.z>=105&&this.gate<1
 let speed=stop?0:L.pace*(this.keys.has('KeyS')||(!this.solo&&this.keys.has('ArrowDown'))?.52:1)
 const lock=L.locks?.[this.stage]
 this.calm=this.index>=3&&(this.keys.has('Slash')&&!this.solo||this.solo&&!!lock&&this.z>=lock[0]-5)
 this.yielding=!!L.ferries?.some(d=>d-this.z>2.9&&d-this.z<3.2&&this.players.some(p=>Math.abs(p.x-ferryX(d,this.time))<2.6))
 if(this.yielding)speed=0
 if(lock&&this.z>=lock[0])speed=0
 if(this.index>=3)speed*=1+.12*Math.sin(this.z*.23)
 this.z+=speed*dt
 this.players.forEach((p,i)=>{
 let dir=Number(this.keys.has(i?'ArrowRight':'KeyD'))-Number(this.keys.has(i?'ArrowLeft':'KeyA'))
 if(i&&this.solo){
 let target=L.path.find(([z])=>z>=this.z-2.08)?.[1]??(this.index===1?4.3:2.4)
 if(lock&&this.z>lock[0]-6)target=lock[2];dir=Math.max(-1,Math.min(1,(target-p.x)*1.8))
 if(L.bars.some(z=>z-this.z>=.65&&z-this.z<2.35)&&p.y===0)p.queue=.1
 }
 const flow=this.index<3||this.calm?0:(this.index===4?2.35:1.38)*Math.sin(.19*this.z+this.time*1.27)
 p.v+=(dir*5.65+flow*(p.y>0?0:1)-p.v)*(1-Math.exp(-dt*(this.index<3?12:6)))
 if(this.index>=3){
 let surface=wave(p.x,-this.z,this.time),force=55*(surface-(p.heave||0))-8*(p.hv||0)
 p.hv=(p.hv||0)+dt*force;p.heave=(p.heave||0)+p.hv*dt
 p.roll=Math.atan2(wave(p.x+.45,-this.z,this.time)-wave(p.x-.45,-this.z,this.time),.9)
 }
 p.x=p.side*Math.min(5.15,Math.max(.83,p.side*(p.x+dt*p.v)))
 if(p.queue>0&&p.y===0){p.vy=6.85;this.sound('hop')}
 p.queue=Math.max(0,p.queue-dt);p.vy-=14.1*dt;p.y=Math.max(0,p.y+p.vy*dt)
 if(i&&this.solo&&L.bars.length){const d=Math.min(...L.bars.map(z=>Math.abs(z-this.z)));p.y=Math.max(0,1.62*(1-(d/2.36)**2));p.vy=0} if(p.y===0)p.vy=0
 L.path.forEach(([z,x],k)=>{
 if(!p.got.has(k)&&Math.abs(z-this.z)<.87&&Math.abs(p.x-p.side*x)<1.04&&p.y<1.2){p.got.add(k);this.sound(i?'blue':'red')}
 })
 if(this.index===1&&!p.lit&&this.z>=102&&Math.abs(p.x-4.3*p.side)<.88){p.lit=true;this.sound(i?'blue':'red')}
 })
 if(lock&&this.z>=lock[0]){
 const ok=this.players.map((p,i)=>Math.abs(Math.abs(p.x)-lock[i+1])<.95&&p.y===0&&(i?this.solo||this.keys.has('Slash'):this.keys.has('KeyF')))
 if(this.blocked!==null&&!this.keys.has(this.blocked?'Slash':'KeyF'))this.blocked=null
 for(let i=0;i<2;i++){
 let ready=lock[3]===2?ok.every(Boolean):ok[i]&&(lock[3]===i||this.power[1-i]>=1)
 let old=this.power[i]
 if(this.blocked===i)ready=false; if(old<1)this.power[i]=ready?Math.min(1,old+dt*1.3):Math.max(0,old-dt*2)
 if(old<1&&this.power[i]===1){this.sound(i?'blue':'red');if(lock[3]===i&&!(this.solo&&i===0)&&this.keys.has(i?'KeyF':'Slash'))this.blocked=1-i}
 }
 if(this.power.every(v=>v===1)){
 this.lift+=dt
 if(this.lift>=1){this.stage++;this.lift=0;this.power=[0,0];this.sound('done')}
 }
 }
 if(this.players.every(p=>p.lit)&&this.gate<1){this.gate=Math.min(1,this.gate+dt*.85);if(this.gate===1)this.sound('done')}
 for(const p of this.players){
 if(p.y<.9&&hazards.some(h=>Math.abs(this.z-h.z)<.77&&Math.abs(p.x*p.side-hzX(h,this.time))<1.07))return this.fail((p.side<0?'红':'青')+'船撞到浮桶，绕开或跳过去')
 if(p.y<.83&&L.bars.some(z=>Math.abs(this.z-z)<.46))return this.fail('碰到横木了，靠近金色箭头时起跳')
 }
 if(this.z>=L.end){
 if(!this.index&&this.players.some(p=>p.got.size<2))return this.fail('两艘船都要各收集至少 2 盏灯')
 this.mode=this.index===levels.length-1?'win':'next';this.sound('done')
 }
 }
}




