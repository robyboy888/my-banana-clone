class Voyage{
 constructor(solo=false,sound=()=>{}){this.solo=solo;this.sound=sound;this.time=0;this.keys=new Set;this.reset(0);this.scene('letter',4.6)}
 reset(n=this.cp){
 this.cp=n;this.keys.clear();this.shot=null;this.won=false;this.pause=false;this.charge=0;this.cd=0
 this.bridges=[+!!n,+!!n];this.mirror=n>=2?[2,3]:[0,0];this.open=n>=2
 this.trip=[+(n>=3),+(n>=3)];this.p=[-1,1].map(s=>({x:[1.3,8,4,8][n]*s,d:[4,36,70,107][n],side:s,phase:0,turn:Math.PI,action:0,walking:false,lit:n>0}))
 }
 scene(id,duration){this.keys.clear();this.shot={id,duration,t:0};this.p.forEach(p=>p.walking=false)}
 skip(){if(this.shot?.id==='return')this.won=true;this.shot=null;this.keys.clear()}
 dist(i,x,d){let p=this.p[i];return Math.hypot(p.x-x,p.d-d)}
 hold(i){return i&&this.solo?true:this.keys.has(i?'Slash':'KeyF')}
 key(k,down){
 if(!down){this.keys.delete(k);return}
 if(this.keys.has(k))return
 if(k==='KeyP'){this.pause=!this.pause;this.keys.clear();return}
 if(k==='KeyR'){this.reset();return}
 if(this.pause||this.won)return
 if(this.shot){if(k==='Space')this.skip();return}
 this.keys.add(k)
 if(k==='KeyF')this.use(0)
 if(k==='Slash'&&!this.solo)this.use(1)
 }
 use(i){
 const a=this.p[i];a.action=.42
 if(!a.lit&&this.dist(i,a.side*9,15)<1.85){a.lit=true;this.sound(420+160*i)}
 if(!this.open&&this.dist(i,a.side*8,46)<1.85){
 if(!i)this.mirror[0]=(this.mirror[0]+1)%4
 this.mirror[1]=(this.mirror[1]+1)%4;this.sound(340+84*this.mirror[1])
 if(this.mirror[0]===2&&this.mirror[1]===3){this.open=true;this.scene('ridge',2.8)}
 }}
 legal(x,d){
 if(Math.abs(x)>15.4||d<.5||d>131)return false
 if(d>20&&d<32)return this.bridges.some((v,i)=>v===1&&Math.abs(x-(i?9:-9))<1.65)
 if(d>56&&d<68)return this.open&&Math.abs(x)<3.6
 if(d>76&&d<102)return false
 return true
 }
 target(i){
 let a=this.p[i],s=a.side
 if(!a.lit)return [9*s,15,'点亮绞盘 · 替搭档铺桥']
 if(a.d<=20&&this.bridges[i]<1)return [9*s,18,'等待另一侧铺桥']
 if(a.d<32.4){
 let lane=a.d>20&&a.d<32?Math.sign(a.x):s
 return [9*lane,a.d<=20&&Math.abs(a.x-9*s)>1?18:34,'沿木桥过河']}
 if(!this.open)return [8*s,46,i?'青轮只转右镜':'红轮同时转动两面镜']
 if(a.d<56&&Math.abs(a.x)>2.65)return [0,54,'到两镜中间的坡口']
 if(a.d<68.5)return [0,70,'沿石坡登上云渡']
 if(this.trip[0]<1)return i?[8,74,'按住引渡红兔']:[-8,74,'站上西台，等待青兔']
 if(this.trip[1]<1)return i?[8,74,'站上东台，等待红兔']:[-8,105,'按住接引青兔']
 return [s*2,124,'两人同时按住，点灯']
 }
 step(dt){
 if(this.pause||this.won)return
 if(this.shot){this.shot.t+=dt;if(this.shot.t>=this.shot.duration)this.skip();return}
 this.time+=dt;this.cd-=dt
 for(let i=0;i<2;i++){
 let a=this.p[i],bot=i&&this.solo
 a.action=Math.max(0,a.action-dt)
 if(a.lit)this.bridges[1-i]=Math.min(1,this.bridges[1-i]+dt*.78)
 if(this.trip[i]>0&&this.trip[i]<1){a.walking=false;continue}
 let [x,d]=this.target(i)
 let dx=bot?x-a.x:+this.keys.has(i?'ArrowRight':'KeyD')-this.keys.has(i?'ArrowLeft':'KeyA')
 let dz=bot?d-a.d:+this.keys.has(i?'ArrowUp':'KeyW')-this.keys.has(i?'ArrowDown':'KeyS')
 let len=Math.hypot(dx,dz)
 if(bot&&len<.18){len=0;if(this.cd<=0&&(!a.lit||!this.open&&this.mirror[0]===2)){this.use(1);this.cd=.55;if(this.shot)return}}
 a.walking=len>0
 if(!len)continue
 a.phase+=dt*13;a.turn=Math.atan2(dx,-dz)
 let xx=a.x+dx*dt*6.85/len,dd=a.d+dz*dt*6.85/len
 if(this.legal(xx,a.d))a.x=xx
 if(this.legal(a.x,dd)&&(a.lit||dd<=20))a.d=dd
 }
 let [a,b]=this.p
 if(!this.cp&&this.p.every(o=>o.d>=32))this.cp=1
 if(this.cp<2&&this.p.every(o=>o.d>=68))this.cp=2
 let i=this.trip[0]<1?0:1,ctrl=1-i,rider=this.p[i],x=i?8:-8
 if(this.trip[i]<1&&this.hold(ctrl)&&this.dist(ctrl,-x,i?105:74)<1.8&&(this.trip[i]>0||this.dist(i,x,74)<1.68)){
 this.p[ctrl].action=.3;this.trip[i]=Math.min(1,this.trip[i]+dt/3.6)
 rider.x=x;rider.d=74+30*this.trip[i];rider.walking=false
 if(this.trip[i]===1){this.sound(740);if(i){this.cp=3;this.scene('tower',3.2)}}
 }
 if(this.trip[1]===1){
 let both=this.p.every((a,i)=>this.hold(i)&&this.dist(i,a.side*2,124)<1.85)
 this.charge=both?Math.min(1,this.charge+dt*.65):0
 if(both)a.action=b.action=.3
 if(this.charge===1){this.sound(988);this.scene('return',6)}
 }
 }
}
if(typeof module!=='undefined')module.exports=Voyage
