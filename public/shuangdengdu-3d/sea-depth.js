const reef=group(below)
box(reef,0x154455,0,-22,-98,140,1,200)
for(let j=0;j<195;j++){
 let x=(j%2?1:-1)*(14+rand()*32),y=-21,z=-42-rand()*108,h=rand()*10+4
 obj(reef,stone,j%2?0x1c6770:0x154553,x,y,z,4,h,4)
 for(let k=-2;k<=2;k++){
  let c=j%3?0xff6273:0x55e8cd
  beam(reef,c,.094,V(x,y+h*.79,z),V(x+k*.54,y+h+1.48-abs(k)*.35,z+.28*k))
  orb(reef,c,x+k*.54,y+h+1.48-abs(k)*.35,z+.28*k,.15,.16,.15,true)
 }
}
const ruin=group(reef,5,-21,-80);ruin.rotation.z=-.23
pagoda(ruin,0,0,0,1.26,4)
for(let j=0;j<6;j++){
 let x=(j%2?1:-1)*(7+j%3),z=-86-j*6
 obj(reef,cyl,0x38737e,x,-15,z,.57,13,.57)
 obj(reef,cyl,0xac965e,x,-8,z,.82,.4,.82)
}
for(let j=0;j<20;j++){
 const x=sin(j*31)*10,z=-118-j*1.32
 for(let k=-2;k<=2;k++){beam(reef,j%2?0xb74159:0x138778,.13,V(x,-21,z),V(x+k*.61,-15+sin(j)*2-abs(k),z));orb(reef,0xffbf76,x+k*.61,-15+sin(j)*2-abs(k),z,.13,.14,.13,true)}
}
for(const [x,y,z] of [[-6,-12,-118],[6,-6,-128],[-1,-10,-141]])for(const side of [-1,1]){
 let a=V(x+side*4.6,-21,z)
 for(let j=1;j<=12;j++){
  const q=j/12,b=V(x+side*4.6*(1-q**5),-21+q*(y+26),z+.24*sin(j))
  beam(reef,0xca4257,.43,a,b)
  const tip=V(b.x+side*(1+.6*sin(j)),b.y+1.3,b.z+.8*sin(j))
  beam(reef,0xf77759,.16,b,tip)
  orb(reef,0xffcf85,tip.x,tip.y,tip.z,.18,.23,.18)
  a=b
 }
}
batch(reef)
const whale=group(below),tail=group(whale,0,0,4)
orb(whale,0x19678c,0,0,0,2.35,1.72,5.35)
orb(whale,0x96ccc8,0,-.61,-.66,2.19,1.24,4.53)
orb(tail,0x19678c,0,0,1.1,1.12,1.04,2.8)
for(let s of [-1,1]){
 orb(whale,0x195472,2.16*s,-.4,-.51,2.41,.26,.81).rotation.y=-s*.67
 orb(tail,0x247b98,1.42*s,0,3.55,1.97,.24,.78).rotation.y=-s*.37
 orb(whale,0x071b2b,s*1.77,.01,-3.3,.2)
 orb(whale,0xbbffff,s*1.84,.09,-3.42,.052,.052,.06,true)
 for(let j=0;j<17;j++)orb(whale,0x68fafa,s*(1.7+sin(j*.22)*.48),.45+.19*sin(j*.73),j*.34-2.7,.062,.054,.068,true)
}
const fish=Array.from({length:42},(_,j)=>orb(below,j%3?0xeeb560:0x4df4ea,0,0,0,.32,.115,.087))
const bubbles=new Float32Array(1800),bg=new T.BufferGeometry()
bg.setAttribute('position',new T.BufferAttribute(bubbles,3))
const dust=new T.Points(bg,new T.PointsMaterial({color:0xafffff,transparent:true,opacity:.64,size:.055}));dust.frustumCulled=false;below.add(dust)
const rays=group(below)
for(let j=0;j<14;j++){
 let b=obj(rays,cyl,new T.MeshBasicMaterial({color:0x5affff,transparent:true,opacity:.032,blending:T.AdditiveBlending,depthWrite:false}),rand()*52-26,-8,-60-j*6,1+rand()*1.8,32,1);b.rotation.z=-.45
}
const beacon=group(),halo=obj(beacon,hoop,0xffe6a3,0,0,0,2.54,2.54,2.54,true),rune=obj(beacon,hoop,0x53ffed,0,0,0,2.28,2.28,2.28,true)
glow(beacon,0xffda62,0,0,0,5,.43)
for(let i=0;i<8;i++)lamp(beacon,cos(i*.7854)*2.52,sin(i*.7854)*2.52,0,.15,i%2?0x76fff9:gold)
let spark=group()
for(let i=0;i<52;i++)orb(spark,i%2?0x87fff7:0xffc16e,0,0,0,.075,.086,.07,true)
const sonar=obj(S,hoop,new T.MeshBasicMaterial({color:0x5bfffe,transparent:true}),0,0,0);sonar.rotation.x=PI/2
const stormCloud=group(),vortex=[]
for(let j=0;j<3;j++){
 let g=group(stormCloud)
 vortex.push(g)
 for(let k=0;k<7;k++){
  let b=obj(g,hoop,new T.MeshBasicMaterial({color:0x94f8ff,transparent:true,opacity:.53-k*.05}),0,.22,0,1+.45*k);b.rotation.x=PI/2
  orb(g,ivory,k*.55,.42,0,.14,.09,.28,true)
 }
}
const rainGeo=new T.BufferGeometry(),drops=new Float32Array(1200)
for(let j=0;j<drops.length;j++)drops[j]=rand()*34-17
rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
const rain=new T.Points(rainGeo,new T.PointsMaterial({color:0xe8ffff,size:.089,transparent:true,opacity:.74}));stormCloud.add(rain)
const wing=group(craft)
for(let s of [-1,1]){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([s,0,-2,6*s,.9,.48,s*1.45,0,2],3));g.computeVertexNormals()
 obj(wing,g,new T.MeshStandardMaterial({side:T.DoubleSide,color:s<0?0xff8552:0x58ece1}),0,0,0)
 for(let k=0;k<5;k++)beam(wing,gold,.033,V(1.28*s,.04,-1.7+k*.85),V(6*s,.91,.48))
}
const tunes=new Audio('score.mp3');tunes.volume=.31;tunes.loop=true
let audioCtx,quiet=false
function note(f){
 if(quiet)return
 try{audioCtx??=new AudioContext();const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.074,t);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.connect(g).connect(audioCtx.destination);o.start();o.stop(t+.94)}catch{}
}
function music(){if(quiet||paused)tunes.pause();else if(tunes.paused)tunes.play().catch(()=>{})}


