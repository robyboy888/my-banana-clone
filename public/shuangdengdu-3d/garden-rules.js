class Garden {
 constructor(solo=false,notify=()=>{}){
 this.solo=solo;this.notify=notify;this.keys=new Set;this.time=0;this.done=false;this.duet=0
 this.p=[-1,1].map(side=>({x:side*1.1,z:9,side,turn:Math.PI,walking:false,phase:0,lit:false,bridge:0,bell:false,seal:0,found:false}))
 }
 target(i){
 const a=this.p[i],b=this.p[1-i],s=a.side
 if(!a.lit)return [s*6,6.3,'点亮石灯，为对岸搭桥']
 if(a.z>3&&b.bridge<1)return [6*s,3.65,'等待搭档点灯']
 if(a.z>-2.16&&a.z<3.16)return [6*Math.sign(a.x),-3.1,'沿金桥向前过河']
 if(a.z>-2.35)return [6*s,a.z>3.15&&Math.abs(a.x-6*s)>1?3.8:-3.1,'沿金桥向前过河']
 if(!a.bell)return [8*s,-6,'取回风铃']
 if(!a.found)return [4*s,-9,'转动星盘']
 return [s*1.15,-11,'同伴就位后按住合鸣']
 }
 near(a,x,z){return Math.hypot(a.x-x,a.z-z)<1.36}
 use(i){
 let a=this.p[i],s=a.side
 if(!a.lit&&this.near(a,6*s,6.3)){a.lit=true;this.notify(440+i*150)}
 else if(a.lit&&!a.bell&&this.near(a,8*s,-6)){a.bell=true;this.notify(760+i*160)}
 else if(a.bell&&!a.found&&this.near(a,4*s,-9)){
 a.seal=(a.seal+1)%4;a.found=a.seal===(i?3:2);this.notify(a.found?1046:330)}
 }
 input(k,on){
 if(!on){this.keys.delete(k);return}
 if(this.keys.has(k)||this.done)return
 this.keys.add(k);if(k==='KeyF')this.use(0);if(k==='Slash'&&!this.solo)this.use(1)
 }
 step(dt){
 if(this.done)return
 this.time+=dt
 this.p.forEach((a,i)=>{
 if(a.lit)a.bridge=Math.min(1,a.bridge+dt*1.1)
 let [x,z]=this.target(i),bot=i&&this.solo,axis=(r,l)=>Number(this.keys.has(r))-Number(this.keys.has(l))
 let dx=bot?x-a.x:axis(i?'ArrowRight':'KeyD',i?'ArrowLeft':'KeyA'),dz=bot?z-a.z:axis(i?'ArrowDown':'KeyS',i?'ArrowUp':'KeyW')
 let len=Math.hypot(dx,dz)
 if(bot&&len<.13){len=0;if(this.time>=(this.autoAt||0)){this.use(i);this.autoAt=this.time+.45}}
 a.walking=!!len
 if(!len)return
 a.phase+=dt*12;a.turn=Math.atan2(dx,dz)
 const allowed=(u,v)=>{
 if(Math.abs(u)>10.36||v>10.48||v< -12.3)return false
 if(v<3.16&&v> -2.16)return this.p.some(p=>p.bridge>=1&&Math.abs(u+6*p.side)<1.06)
 return true}
 let X=a.x+dx/len*dt*4.55,Z=a.z+dz/len*dt*4.55
 if(allowed(X,a.z))a.x=X
 if(allowed(a.x,Z))a.z=Z
 })
 const together=this.p.every((a,i)=>a.found&&this.near(a,1.15*a.side,-11)&&(i?this.solo||this.keys.has('Slash'):this.keys.has('KeyF')))
 this.duet=together?Math.min(1,this.duet+dt*.8):0
 if(this.duet===1){this.done=true;this.notify(880)}
 }
}
if(typeof module!=='undefined')module.exports=Garden
