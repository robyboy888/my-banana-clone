const T=THREE,$=s=>document.querySelector(s),R=new T.WebGLRenderer({canvas:$('canvas'),antialias:true}),S=new T.Scene(),{sin,cos,PI,abs,min,max}=Math
R.setSize(1440,810,false);R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.type=T.PCFSoftShadowMap
S.background=new T.Color(0x525d96);S.fog=new T.FogExp2(0x5965a0,.023)
let seed=52,rnd=()=> (seed=seed*16807%2147483647)/2147483647
S.add(new T.HemisphereLight(0xffefff,0xce99cf,1.51))
let sun=new T.DirectionalLight(0xffd7a3,2.07);sun.position.set(-13,22,-9);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-24,right:24,bottom:-24,top:24,near:.2,far:65});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.026;S.add(sun)
const wood=0x873021,gold=0xe6ad51,navy=0x18304b,ivory=0xffedcc,colors=[0xff4b2c,0x1bdcd8],box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16),leaf=new T.IcosahedronGeometry(1,0),rod=new T.CylinderGeometry(1,1,1,14),hoop=new T.TorusGeometry(1,.043,8,48),mats=new Map,staticMap=new Map
function canvas(size,paint){let c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex}
let grain=canvas(512,(b,n)=>{b.fillStyle='#eadbc7';b.fillRect(0,0,n,n);for(let i=0;i<31000;i++){b.fillStyle=rnd()>.5?'#75401f22':'#fff9dd55';b.fillRect(rnd()*n,rnd()*n,rnd()*14+1,1.3)}})
function make(geo,c,x,y,z,w,h,d,parent=null,lit=false){
 let k=c+'-'+lit+'-'+(geo===box)
 if(!mats.has(k))mats.set(k,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,map:geo===box?grain:null,roughness:c===gold?.29:.82,metalness:c===gold?.58:0}))
 let m=mats.get(k),o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=!lit;o.receiveShadow=true
 if(parent)parent.add(o);else{let id=k+geo.uuid;if(!staticMap.has(id))staticMap.set(id,[]);staticMap.get(id).push(o)}return o}
const B=(...a)=>make(box,...a),O=(...a)=>make(ball,...a),D=(...a)=>make(rod,...a)
function group(x=0,y=0,z=0){let g=new T.Group;g.position.set(x,y,z);S.add(g);return g}
let glowTex=canvas(128,b=>{let q=b.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.28,'#ffffff70');q.addColorStop(1,'#ffffff00');b.fillStyle=q;b.fillRect(0,0,128,128)})
function glow(p,c,x,y,z,w){let s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,transparent:true,opacity:.67,depthWrite:false}));s.scale.set(w,w,1);s.position.set(x,y,z);p.add(s);return s}
function lamp(x,y,z){
 O(0xff652c,x,y,z,.34,.42,.34,null,true)
 for(let a of [-1,1])D(gold,x,y+a*.37,z,.21,.115,.21)
 D(0xffbd55,x,y,z,.345,.19,.345,null,true);D(gold,x,y-.63,z,.034,.4,.034);glow(S,0xff721f,x,y,z,2.65)}
function roof(x,y,z,w){
 for(let a of [-1,1])for(let k=0;k<4;k++){
 let xx=x+a*(k+.5)*w/8,yy=y+.105*(k-2.55)**2
 B(navy,xx,yy,z,w/8+.12,.22,4.75).rotation.z=a*(k-2.05)*.19
 B(gold,xx,yy-.08,z+2.37,w/8+.12,.09,.1).rotation.z=a*(k-2.05)*.19
 for(let j=0;j<4;j++)D(0x28445b,xx+(j-1.5)*w/32,yy+.12,z,.075,4.8,.075).rotation.x=PI/2
 }}
for(let a of [-1,1]){
 for(let k=0;k<3;k++){
 let x=15*a,z=-13+k*11
 B(wood,x,3,z,5.1,7,8);roof(x,6.8,z,8);roof(x,3.4,z,8)
 for(let j=0;j<10;j++)for(let y of [1.85,5.1])B(0xffac52,x-2.57*a,y,z+j*.74-3.4,.08,1.62,.58,null,true)
 }
 for(let z=-14;z<12;z+=2.6){B(wood,a*10.86,.58,z,.23,1.51,.23);B(gold,a*10.86,1.39,z,.31,.14,.31);if(z< -2||z>3)lamp(a*10.86,1.9,z)}
 for(let z of [-8,7])for(let y of [.42,1.01])B(wood,a*10.86,y,z,.16,.17,z<0?12:8)
 for(let z of [-12,-3,5,11]){
 let x=a*(12.85+rnd());D(0x4a272e,x,2,z,.42,6,.42).rotation.z=a*.17
 for(let j=0;j<8;j++){
 let r=j*2.4;D(0x542f27,x+cos(r),3.4,z+sin(r),.13,3.8,.13).rotation.set(.95*sin(r),0,-.95*cos(r))
 for(let k=0;k<13;k++){
 let X=x+cos(r)*2.25+rnd()*2-1,Y=5+rnd()*1.8,Z=z+sin(r)*2.25+rnd()*2-1
 make(leaf,[0xdd547d,0xfb8799,0xffb3b1,0x982651][k%4],X,Y,Z,1.12,.77,1.13).rotation.y=r
 for(let u=0;u<6;u++)make(leaf,0xffbdb6,X+rnd()*2-1,Y-.77,Z+rnd()*2-1,.115,.068,.14)
 }}
 }
}
for(let j=0;j<20;j++)for(let k=0;k<11;k++){
 let x=2*k-10
 B([0xb36542,0x9f4e30,0xaf5935][j%3],x,-.15,3.2+j*.4,1.978,.31,.382)
 if(j<14)B([0x838199,0x737992,0x94919d][(j+k)%3],x,-.19,-2.38-j*.82,1.972,.38,.8)
}
for(let z of [3,-2]){B(wood,0,-.43,z,22,.83,.19);for(let x=-10;x<=10;x+=2){D(wood,x,-.44,z,.14,1.55,.14);D(gold,x,.33,z,.16,.075,.16)}}
for(let j=0;j<800;j++){
 let x=rnd()*21-10.5,z=rnd()>.5?3+rnd()*8:-2-rnd()*11
 make(leaf,0xffb3c4,x,.035,z,.042+rnd()*.05,.012,.05).rotation.y=rnd()*PI
}
for(let k=-2;k<=2;k++){
 let x=k*3.65
 B(wood,x,2.5,-15,.48,6,.52);lamp(x,3.58,-13.92)
 for(let j=0;j<6;j++)B(0xffbb70,x+j*.51,2,-15.28,.45,3.35,.12,null,true)
}
B(0x56556c,0,-.28,-15,22,.6,4.3)
B(wood,0,2.42,-15.66,21,4.86,.32)
for(let j=0;j<3;j++)B(0x9991a2,0,.1+j*.2,-13.15-j*.43,13,.2,.54)
for(let x=-8;x<=8;x+=2){D(gold,x,.84,-14.21,.13,1.22,.13);B(wood,x,1.38,-14.21,2,.13,.13)}
roof(0,5.19,-15.6,19);roof(0,7.1,-15.6,13)
B(wood,0,4.6,-15,17,.47,.67)
for(let j=-3;j<=3;j++)for(let y of [1,2.75,3.72])B(wood,j*2,y,-15.1,2,.085,.18)
for(let i=0;i<2;i++){
 let x=i?1.2:-1.2
 for(let a of [-1,1])B(ivory,x+a*.42,.01,11.98,.12,.68,2.5).rotation.z=-a*.53
 B(colors[i],x,.06,12,1,.27,2.2)
}
let water=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
uniform float t;varying vec2 v;void main(){vec2 p=v;float r=.05*sin(15.*p.y+sin(p.x*5.+t)*2.+t)+.08*sin(6.*p.x+31.*p.y-t);float m=.11*sin(p.y*53.+p.x*5.+2.*t)+r;
vec3 c=mix(vec3(.03,.12,.22),vec3(.09,.44,.51),.48+m*1.55);c+=vec3(.92,.47,.21)*pow(abs(cos((p.x+2.*r)*.78)),25.)*(.38+1.7*m);c+=vec3(.5,.75,.9)*smoothstep(.18,.28,m);gl_FragColor=vec4(c,1.);}`}))
water.position.y=-.64;water.rotation.x=-PI/2;S.add(water)
for(let i=0;i<155;i++){let x=rnd()*22-11,z=rnd()*4.3-1.7;if(abs(abs(x)-6)<2)continue
 D(0x206f5b,x,-.59,z,.24,.04,.24);if(i%5===0)O(0xffafb5,x,-.49,z,.11,.15,.11)}
for(let list of staticMap.values()){
 let a=list[0],m=new T.InstancedMesh(a.geometry,a.material,list.length)
 list.forEach((o,i)=>{o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=a.castShadow;m.receiveShadow=true;S.add(m)}
