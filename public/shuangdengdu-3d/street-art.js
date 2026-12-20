document.title='双灯渡 · 灯笼长街'
const roofs=[{s:0}],surface=()=>0,clamp=(x,a,b)=>max(a,min(b,x)),litGold=0xffc366
sky.position.set(0,6,-76);sky.scale.set(154,77,.2);scene.fog=new T.FogExp2(0x172345,.026)
sun.position.set(4,10,6);sun.intensity=1.67;sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-11,right:11,top:13,bottom:-13,near:.1,far:46});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;scene.add(sun.target);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
const warm=light(-2,3,2,0xff9e51,38),rim=light(1,4,-2,0x69dfff,38)
let silkMaps=['#ff431c','#ff9927','#147e93'].map((c,i)=>tex(512,256,(a,w,h)=>{
 let g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#511130');g.addColorStop(.28,c);g.addColorStop(.51,i===2?'#87ffef':'#ffcc69');g.addColorStop(.75,c);g.addColorStop(1,'#561633');a.fillStyle=g;a.fillRect(0,0,w,h)
 for(let y=0;y<h;y+=9){a.fillStyle='#58052347';a.fillRect(0,y,w,1.8)}
 for(let x=0;x<=512;x+=128){a.fillStyle='#54101e44';a.fillRect(x,0,3,256)
 a.strokeStyle='#fff1bc';a.lineWidth=2;a.beginPath();a.arc(x+64,126,47,0,7);a.stroke()
 a.fillStyle='#963522';a.font='bold 65px SimSun';a.textAlign='center';a.fillText(['渡','灯','月'][i],x+64,147)
 for(let j=0;j<5;j++){a.fillStyle='#ffe38b';a.beginPath();a.ellipse(x+13+6*cos(j*1.257),88+7*sin(j*1.257),4,6,j*1.257,0,7);a.fill()}}
 for(let y of [52,57,196,201]){a.fillStyle='#ffdf8a';a.fillRect(0,y,w,2)}
})).map(map=>new T.MeshBasicMaterial({map}))
const lamps=[],batches=new Map(),down=[],rings=[],ropes=[],actors=[costume(0),costume(1)]
function paper(g,x,y,z,s,i=0){
 let l=group(g);l.position.set(x,y,z);l.scale.setScalar(s)
 make(ball,silkMaps[i],0,0,0,.73,.88,.73,l);D(gold,0,.807,0,.315,.105,.315,l);D(gold,0,-.807,0,.315,.105,.315,l)
 D(0xb4261a,0,-1.25,0,.064,.88,.064,l);D(gold,0,-1.09,0,.09,.12,.09,l)
 glow(l,i===2?0x36fff5:0xff7410,0,0,.08,3.4).material.opacity=.39
 return l
}
function block(c,x,y,z,w,h,d,a=0,b=0){
 let m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(a,0,b)),V(w,h,d))
 if(!batches.has(c))batches.set(c,[]);batches.get(c).push(m)
}
let tiles=0x142443,mahogany=0x561a1d
for(let s of [-1,1])for(let j=0;j<14;j++){
 let z=4-j*5.05,x=s*(s>0&&j<6?18.5:9.6),top=3+rnd()*5
 for(let k=0;k<4;k++){
 let y=top-k*3.6;block(mahogany,x,y-1.93,z,5.5,3.56,4.86)
 for(let u=-3;u<=3;u++){block(rnd()<.7?0xffb34b:0xa54c24,x-s*2.78,y-1.83,z+u*.584,.08,1.79,.47)}
 for(let u of [-.6,0,.6])block(dark,x-s*2.86,y-1.8+u,z,.17,.075,4.92)
 block(tiles,x,y,z,7.24,.31,5.2);block(gold,x-s*3.59,y-.18,z,.096,.059,5)
 for(let u of [-1,1])block(tiles,x+u*3.68,y+.16,z,.93,.18,5,0,u*.4)
 }
 if(j<10)for(let y of [top-1.45,top-5.05,top-8.65])lamps.push(paper(scene,x-s*3.38,y,z,.78,j%3===0?1:0))
}
for(let j=0;j<18;j++){
 let z=2-3*j
 for(let i=0;i<17;i++){let x=i-8;block(i%3?0x89472c:0x145368,x,-7.3+rnd()*.1,z,.87,.08,2.9)}
 for(let i=0;i<9;i++)block(i%2?0xffb34b:0xff6e35,rnd()*12-6,-7+rnd(),z,.14,.06,.38)
}
for(let z of [-10,-19,-30,-37,-44,-51]){
 let y=z===-10?10:6.85
 tube(scene,dark,.027,[-7,y+1,z],[0,y-.75,z],[7,y+1,z])
 for(let j=-4;j<=4;j++)lamps.push(paper(scene,j*1.48,y-1.07+j*j*.084,z,.52,j%3===0?1:0))
}
for(let [c,v] of batches){
 let material=[0xffb34b,0xff6e35].includes(c)?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.56})
 let m=new T.InstancedMesh(box,material,v.length);v.forEach((a,i)=>m.setMatrixAt(i,a));scene.add(m)
}
const floorTex=tex(512,1024,(c,w,h)=>{for(let j=0;j<16;j++){c.fillStyle=['#763424','#6b2d25','#89452b'][j%3];c.fillRect(0,j*64,w,62);for(let k=0;k<210;k++){c.fillStyle=rnd()<.5?'#ffc38622':'#280c1529';c.fillRect(rnd()*512,j*64+rnd()*62,60*rnd(),1)}}})
floorTex.wrapT=T.RepeatWrapping;floorTex.repeat.y=2
const deckMat=new T.MeshStandardMaterial({map:floorTex,bumpMap:floorTex,bumpScale:.04,roughness:.29})
function deck(z,len,w){
 let a=B(deckMat,0,-.28,z,w,.56,len);a.receiveShadow=true
 for(let s of [-1,1]){
 B(gold,s*(w/2-.16),.015,z,.06,.027,len)
 for(let i=0;i<len;i+=2.45){let d=z-len/2+i;B(wood,s*w/2,.23,d,.19,1.03,.19);O(gold,s*w/2,.77,d,.14,.148,.14)}
 B(wood,s*w/2,.54,z,.14,.14,len)
 }
}
deck(1,8,9);deck(-19.5,15,9);deck(-33.4,7.2,6.7);let bridge=B(deckMat,0,-.28,-28.4,6.72,.56,2.82);bridge.receiveShadow=true
let arch=group();for(let s of [-1,1]){B(wood,4.5*s,4.47,-7.5,.42,16,.42,arch);D(gold,s*4.5,8,-7.5,.33,.2,.33,arch);lamps.push(paper(arch,s*3.49,6.72,-7.5,.82))}
B(wood,0,8.38,-7.5,10.5,.41,.46,arch)
for(let s of [-1,1]){
 let o=D(0xcda264,0,0,0,.045,1,.045);ropes.push(o);let a=ring(gold,s*.76,1,-2,.218);rings.push(a)
}
function line3(o,a,b){o.position.lerpVectors(a,b,.5);o.scale.y=a.distanceTo(b);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}
function seal(x,z,c,r){let g=group();g.position.set(x,.046,z);D(c,0,0,0,r,.04,r,g);flat(gold,.053,r*.94,g);let l=glow(g,c,0,.19,0,2.8*r);return g}
let seals=[seal(-.72,-1.97,0xce2821,.69),seal(.72,-1.97,0x057877,.69)],rescueSeal=seal(0,-26.52,0xfc922b,.88)
const switches=[[-2.42,-17.2],[2.42,-22.53]],markers=switches.map(([x,z])=>seal(x,z,0xffa31c,.97))
for(let i=0;i<9;i++){
 let s=i%2?1:-1,z=-16.8-i*1.21,g=group();g.position.set(s*4.25,0,z)
 B(wood,0,1.87,0,.128,3.94,.128,g);D(gold,0,2.76,0,.106,.126,.106,g);B(wood,-s*.46,3.72,0,1.19,.11,.11,g)
 let a=paper(g,-s*.833,3.04,0,.774,i%3===1?1:0);down.push({g,s,a})
}
let fences=[-18.8,-24.1].map(z=>{let g=group();g.position.z=z;B(mahogany,0,.54,0,8.9,1.08,.21,g);for(let y of [.136,.98])B(gold,0,y,.13,8.84,.054,.048,g);for(let x of [-3,-1.5,0,1.5,3])ring(gold,x,.55,.15,.31,g);return g})
let plank=group();plank.position.set(-1.52,0,-27.08);B(wood,0,.041,-1.32,2.9,.125,2.64,plank)
let catchLine=D(gold,0,0,0,.036,1,.036)
let finalLamp=paper(scene,0,2.85,-35,1.42,1);D(wood,0,5.55,-35,.037,3.25,.037)
for(let s of [-1,1]){B(wood,s*3,3,-35,.34,6,.34);D(gold,s*3,4.76,-35,.28,.3,.28)}
B(wood,0,5.89,-35,7.8,.4,.48)
let sparks=Array.from({length:100},()=>O(0xffcb5e,0,0,0,.038,.047,.038,scene,true))
function upgrade({r},i){
 let brooch=group(r.chest);brooch.position.set(-.19,.027,.34)
 for(let j=0;j<5;j++)O(ivory,.053*sin(j*1.257),.053*cos(j*1.257),0,.039,.045,.024,brooch)
 O(gold,0,0,.031,.032,.032,.028,brooch)
 for(let s of [-1,1]){for(let j=0;j<3;j++)O(0xaf6551,s*(.302+j*.036),-.152+.021*(j%2),.423-j*.027,.012,.013,.013,r.head)}
 let pack=O(i?jade:mahogany,0,-.16,-.375,.277,.247,.119,r.chest)
 ring(gold,0,-.16,-.485,.183,r.chest)
 for(let j=0;j<5;j++)O(ivory,.09*sin(j*1.257),-.16+.09*cos(j*1.257),-.5,.042,.043,.019,r.chest)
}
actors.forEach(upgrade)


