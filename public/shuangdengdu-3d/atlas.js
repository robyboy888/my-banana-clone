const atlas=document.createElement('canvas')
atlas.width=960;atlas.height=740;atlas.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:min(86vw,108vh);border:1px solid #dbb171;border-radius:18px;box-shadow:0 15px 65px #001329bb;display:none;cursor:pointer'
document.body.appendChild(atlas)
const chart=atlas.getContext('2d'),X=x=>480+x*4,Y=z=>430+z*4
let reading=false
function atlasView(on){
 voicePause(on);reading=on;keys.clear();paused=on;music();atlas.style.display=on?'block':'none'
 if(!on)return
 const g=chart
 g.fillStyle='#092c3b';g.fillRect(0,0,960,740);g.strokeStyle='#86e7c21c';g.lineWidth=1
 for(let i=0;i<960;i+=40){g.beginPath();g.moveTo(i,0);g.lineTo(i,740);g.moveTo(0,i);g.lineTo(960,i);g.stroke()}
 function txt(text,x,y,size,color='#fff1c8'){
  g.font='bold '+size+'px KaiTi,serif';g.fillStyle=color;g.textAlign='center';g.fillText(text,x,y)
 }
 function oval(x,y,r,color){g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=color;g.fill()}
 txt('鲸 背 群 岛　·　航 海 图',480,48,31)
 g.strokeStyle='#e2be7466';g.strokeRect(160,82,640,580);txt('北 ↑',865,112,22)
 for(let [x,z,r] of coast){
  oval(X(x),Y(z),r*4,'#498181');oval(X(x),Y(z),r*3.4,'#39695a');oval(X(x)-3,Y(z)-2,r*2.3,'#829661')
 }
 g.fillStyle='#9d7244';g.fillRect(X(8),Y(-9),56,46)
 for(let i=0;i<8;i++){
  const [name,x,z,bit]=stops[i],u=X(x),v=Y(z)+(i===route9?45:0)
  oval(u,v,10,i===target?'#ffac45':'#83ffe9')
  txt(((i===route9?log9.choice:i===route8?tale8.step===4:i>3?plans&(1<<(i-4)):charted&bit)?'✓ ':'')+name,u+(i===0?70:0),v+(i===2?35:-20),21)
 }
 const u=X(pos.x),v=Y(pos.z)
 g.save();g.translate(u,v);g.rotate(heading);g.fillStyle='#ff7243';g.beginPath();g.moveTo(0,-17);g.lineTo(11,12);g.lineTo(0,7);g.lineTo(-11,12);g.closePath();g.fill();g.restore()
 txt('点击地名设为目的地　·　按 H 收起　·　红色箭头是你',480,711,21)
}
atlas.onclick=e=>{
 const r=atlas.getBoundingClientRect(),x=(e.clientX-r.left)*960/r.width,y=(e.clientY-r.top)*740/r.height
 let best=86
 stops.slice(0,8).forEach((o,i)=>{let d=Math.hypot(X(o[1])+(i===0?70:0)-x,Y(o[2])+(i===route9?45:0)-y);if(d<best){best=d;target=i}})
 atlasView(false)
}
addEventListener('keydown',e=>{
 if(yard)return
 if((e.code==='KeyH'&&(!paused||reading))||reading){
  e.stopImmediatePropagation()
  if(!e.repeat&&['Escape','KeyH','KeyP'].includes(e.code))atlasView(!reading)
 }
},true)
addEventListener('blur',()=>{if(reading){atlasView(false);menu(true)}},true)
