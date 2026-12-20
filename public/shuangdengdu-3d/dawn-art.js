document.title='双灯渡 · 黎明茶会'
const roofs=[{s:0}],surface=()=>0,clamp=(x,a,b)=>max(a,min(b,x)),litGold=0xffc366
sky.position.set(0,6,-76);sky.scale.set(154,77,.2);scene.fog=new T.FogExp2(0x172345,.026)
sun.position.set(4,10,6);sun.intensity=1.67;sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-11,right:11,top:13,bottom:-13,near:.1,far:46});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;scene.add(sun.target);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
const warm=light(-2,3,2,0xff9e51,38),rim=light(1,4,-2,0x69dfff,38)
const mahogany=0x561a1d,actors=[costume(0),costume(1)]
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


scene.children.filter(o=>o.isLineSegments).forEach(o=>o.visible=false)
scene.fog=new T.FogExp2(0xffd5ae,.029)
sky.position.set(0,7,-47);sky.scale.set(108,54,.2)
sky.material.map=tex(2048,1024,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,620)
 ;['#5479a0','#e7adb2','#ffcb8c','#fff5ce'].forEach((v,i)=>g.addColorStop(i/3,v))
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let j=0;j<130;j++){c.fillStyle='#fff8db39';c.beginPath();c.ellipse(rnd()*w,230+rnd()*380,30+rnd()*170,rnd()*6,0,0,7);c.fill()}
 c.fillStyle='#fffde3';c.beginPath();c.arc(1090,524,55,0,7);c.fill()
 for(let i=0;i<5;i++){c.fillStyle=['#e5a393','#c28785','#986d79','#675769','#393c50'][i];c.beginPath();c.moveTo(0,h)
 for(let x=0;x<=w;x++)c.lineTo(x,555+i*52+56*cos(x/83+i*4)+19*sin(x/34+i)+4*sin(x/6)+rnd()*3)
 c.lineTo(w,h);c.fill()}
})
sun.position.set(4,8,-10);sun.target.position.z=-5;rim.color.setHex(0xffbc66)
const stops=[[-2.6,-1],[2.4,-4.5],[-1.9,-8],[0,-11.8]],pads=[],flowers=[]
function bloom(g,x,y,z,size){
 let f=group(g);f.position.set(x,y,z);f.scale.setScalar(size)
 for(let j=0;j<5;j++){let a=j*1.257;O(j%2?0xffb0a7:0xffded1,.56*sin(a),.56*cos(a),0,.43,.54,.23,f).rotation.z=-a}
 O(gold,0,0,.18,.29,.29,.21,f);return f
}
for(let i=0;i<2;i++)bloom(actors[i].r.head,(i?1:-1)*.37,.32,.36,.095)
for(let j=0;j<40;j++)B(wood,0,-.16,4-j*.49,10,.32,.482).receiveShadow=true
for(let s of [-1,1]){
 for(let x of [4.1,4.17,4.75])B(gold,s*x,.01,-5.6,.024,.02,19.5)
 for(let j=0;j<9;j++){
 let z=4-j*2.4;B(mahogany,4.79*s,.42,z,.19,.98,.19);D(gold,4.79*s,.91,z,.155,.08,.155)
 if(j%2===1)lantern(s*4.79,1.48,z,.51)
 for(let k=0;k<2;k++)B(wood,4.79*s,.23+k*.52,z-1.2,.14,.124,2.4)
 }
 for(let j=0;j<6;j++){
 let z=3-j*4.2,x=s*(8+rnd()*2)
 B(mahogany,x,-1,z,4,6,4)
 for(let k=0;k<5;k++)B(0x233349,x,2+k*.3,z,5-k*.7,.34,5-k*.7)
 for(let k=0;k<6;k++)B(0xffc07e,x-s*2.02,1,z-1.5+k*.6,.08,1.31,.48,scene,true)
 }
 for(let k=0;k<3;k++){
 let z=-3-k*6,x=5.7*s
 tube(scene,mahogany,.136,[x,-1,z],[x-s*.36,2,z],[x-s*1.37,3.5,z],[x-s*3.9,4.12,z])
 for(let j=0;j<6;j++){let a=j*.57,b=3.1+a*.35,h=rnd()*1.1
 tube(scene,mahogany,.044,[x-s*(a+1),b,z],[x-s*(a+1.32),b+h,z+.14],[x-s*(a+1.92),b+h+.19,z+.41])
 for(let l=0;l<7;l++)bloom(scene,x-s*(a+1.25+rnd()),b+h+rnd()*.55,z+rnd()*.69,.08+rnd()*.14)
 }}
}
stops.forEach(([x,z],i)=>{
 let g=group();g.position.set(x,.045,z);flat(gold,0,1,g);flat(ivory,0,.91,g)
 for(let j=0;j<8;j++){let a=j*PI/4;O(jade,.74*sin(a),0,.74*cos(a),.1,.024,.19,g).rotation.y=a}
 let drop=group(g);O(0x6fffee,0,0,0,.162,.21,.162,drop,true);glow(drop,0x6fffff,0,0,0,1)
 pads.push({g,drop})
})
const tray=group(),water=D(0x64ebe2,0,.179,0,.337,.012,.337,tray),porcelain=new T.MeshStandardMaterial({color:0xe7fff4,roughness:.16})
B(mahogany,0,0,0,1.38,.08,.8,tray);B(gold,0,-.02,0,1.42,.024,.82,tray)
vase(tray,porcelain,[[.2,.04],[.31,.09],[.4,.24],[.36,.24],[.26,.105],[0,.105]])
flat(gold,.24,.39,tray)
const table=group();table.position.set(0,0,-13.55)
D(wood,0,.51,0,1.55,.18,1.55,table);D(mahogany,0,.2,0,1,.42,1,table);flat(gold,.574,1.4,table)
const pot=group(table);pot.position.y=.61
vase(pot,jade,[[.27,0],[.42,.09],[.46,.27],[.39,.43],[.28,.49],[0,.49]])
flat(gold,.49,.28,pot);O(jade,0,.5,0,.33,.077,.33,pot);O(gold,0,.61,0,.082,.08,.082,pot)
tube(pot,jade,.083,[.35,.21,0],[.58,.32,0],[.72,.54,0],[.82,.56,0])
ring(gold,-.45,.32,0,.26,pot);const motif=bloom(pot,0,.26,.447,.121)
const cups=[-1,1].map(s=>{let g=group();vase(g,porcelain,[[.072,0],[.14,.046],[.176,.18],[.16,.18],[.12,.05],[0,.04]]);flat(gold,.18,.17,g);D(0xc46112,0,.15,0,.15,.01,.15,g);return g})
const petals=Array.from({length:90},()=>O(0xffb6af,0,0,0,.042,.087,.014))
const mist=Array.from({length:14},()=>glow(pot,0xffeddb,0,0,0,.44))
for(let s of [-1,1]){
 for(let j=0;j<9;j++){
 let g=group();g.position.set(s*3.86,.017,3-j*2)
 let f=bloom(g,0,0,0,.16);f.rotation.x=-PI/2;f.scale.z=.015
 for(let k of [-1,1])O(gold,0,0,.38*k,.033,.011,.12,g)
 }
 tube(scene,mahogany,.065,[s*3,0,-15],[s*2.8,1.9,-15],[s*2.01,2.69,-15],[s*.92,2.94,-15])
 for(let j=0;j<23;j++)bloom(scene,s*(1+j*.063),2.95-.014*j+rnd()*.25,-15+rnd()*.33,.055+.081*rnd())
}
