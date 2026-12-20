const T=THREE,$=s=>document.querySelector(s),R=new T.WebGLRenderer({canvas:$('canvas'),antialias:true}),S=new T.Scene(),{sin,cos,PI,abs,min,max}=Math
R.setSize(1440,810,false);R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.type=T.PCFSoftShadowMap
S.background=new T.Color(0x384c83);S.fog=new T.FogExp2(0x7a72a2,.031)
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
const baseY=d=>max(0,min(4,(d-56)/3)),cone=new T.ConeGeometry(1,1,10)
function pine(x,y,z,H){
 D(0x613633,x,y+H*.4,z,.24,H*.83,.24)
 for(let j=0;j<4;j++)make(cone,[0x123c48,0x185552,0x286858,0x438269][j],x,y+H*(.4+j*.16),z,(.31-.043*j)*H,H*.57,(.31-.043*j)*H)}
function blossom(x,y,z){
 D(0x502431,x,y+2,z,.38,5,.38).rotation.z=.16
 for(let i=0;i<8;i++){
 let q=i*2.4
 D(0x502431,x+cos(q),y+3.43,z+sin(q),.14,3.7,.14).rotation.set(sin(q)*.93,0,-cos(q)*.93)
 for(let j=0;j<10;j++){
 let xx=x+2*cos(q)+rnd()*2-1,zz=z+2*sin(q)+rnd()*2-1
 make(leaf,[0xc93565,0xe76386,0xff989c,0xffbcab][j%4],xx,y+4+rnd()*2,zz,1.06,.72,1.02).rotation.y=q
 for(let k=0;k<3;k++)make(leaf,0xffcac1,xx+rnd(),y+3.6+rnd()*1.8,zz,.14,.076,.13)}}}
for(let side of [-1,1]){
 for(let d=-10;d<160;d+=4){
 let x=side*(22+rnd()*6),h=baseY(d),z=-d
 make(leaf,d<70?0x4d5362:0x47537a,x,h-1,z,6,4+rnd()*7,7).rotation.y=rnd()
 if(d%12===2)make(cone,0x4a507f,side*36,7,z,14,24+rnd()*30,16)
 if(d<34||d>108){if(d%8===2)blossom(side*18,h,z)}
 else pine(side*(18+rnd()*2),h,z,7+rnd()*9)
 }
 for(let d of [6,39,116]){
 let x=side*20,y=baseY(d)
 for(let j=0;j<2;j++){
 B(wood,x,y+1.6,-d,6,3.4,7);roof(x,y+3.31,-d,8.6)
 for(let k=-4;k<=4;k++)B(0xffb361,x-side*3.04,y+1.65,-d+k*.7,.08,1.84,.57,null,true)
 y+=3.75}}
}
for(let [from,to,h] of [[-2,20,0],[32,56,0],[68,76,4],[102,135,4]]){
 let L=to-from,mid=-(to+from)*.5
 B(0x494260,0,h-3.24,mid,32,6.1,L)
 for(let k=0;k<L;k++)for(let j=0;j<16;j++){
 let dock=from<0||from===68
 let c=(dock?[0xba6c41,0xc08054,0xb46440]:[0x9094af,0x787c9c,0x88849e])[Math.floor(rnd()*3)]
 B(c,j*2-15,h-.101,-from-k-.5,1.978,.2,.973)
 if(j===7||j===8)B(gold,j===7?-2:2,h+.006,-from-k-.5,.048,.02,.98)}
 for(let s of [-1,1]){
 for(let j=0;j<=L;j+=2){
 B(wood,s*15.84,h+.54,-from-j,.21,1.28,.21)
 if(j%6===0)lamp(s*15.8,h+1.82,-from-j)}
 for(let v of [.4,.98])B(wood,s*15.86,h+v,mid,.15,.14,L)
 for(let k=0;k<L*7;k++){
 let x=s*(11+rnd()*4.6),z=-from-rnd()*L
 make(leaf,from===32?0xd6ccff:0xff9a82,x,h+.034,z,.11,.027,.061).rotation.y=rnd()*PI
 if(k%5===0)make(leaf,0x4c8180,x,h+.13,z,.27,.24,.21)}
 }
}
for(let k=0;k<36;k++){
 let d=56+(k+.5)/3,y=baseY(d)
 B(0x976049,0,y-.13,-d,7.95,.26,.361).rotation.x=.322
 for(let s of [-1,1]){
 B(gold,s*3.91,y+.63,-d,.11,.11,.39).rotation.x=.322
 if(k%4===0){B(wood,s*3.91,y,-d,.21,1.6,.21);lamp(s*3.9,y+1.28,-d)}}}
const towerWindows=[];for(let j=0;j<5;j++){
 let y=4+j*4.16,w=15-j*1.82
 B(wood,0,y+1.95,-134,w-1,4.25,4)
 let panes=new T.MeshBasicMaterial({color:0x323049});towerWindows.push(panes)
 for(let k=-4;k<=4;k++)B(0xffc474,k*(w-1)/10,y+2,-131.94,(w-1)*.085,2.58,.11,S,true).material=panes
 for(let v of [1,2.9])B(wood,0,y+v,-131.81,w,.1,.18)
 roof(0,y+4.17,-134,w+2)
 for(let a of [-1,1])lamp(a*w*.46,y+3.38,-131.61)}
D(gold,0,26,-134,.11,4,.11);O(gold,0,28,-134,.47,.65,.47)
for(let s of [-1,1]){
 for(let d of [19,33,55,69,75,103,128]){
 let y=baseY(d)
 for(let x of [4.6,12.3]){
 B(wood,s*x,y+.81,-d,.29,1.78,.29);lamp(s*x,y+2.11,-d)}}
 for(let i=0;i<25;i++){
 let z=-78-rnd()*22,x=s*(13+rnd()*9)
 make(leaf,0x565970,x,-1,z,2.6,rnd()*5,2.6);if(i%6===0)pine(x,.1,z,6)}
}
for(let i=0;i<210;i++){let x=rnd()*32-16,z=-21-rnd()*10
 if(abs(abs(x)-9)<2)continue
 D(0x307267,x,-.68,z,.31,.04,.31)
 if(i%5===0)O(0xff9d9a,x,-.57,z,.145,.114,.145)}
for(let list of staticMap.values()){
 let a=list[0],m=new T.InstancedMesh(a.geometry,a.material,list.length)
 list.forEach((o,i)=>{o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=a.castShadow;m.receiveShadow=true;S.add(m)}
const sky=new T.Mesh(new T.SphereGeometry(90,40,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float night;varying vec3 v;
void main(){vec3 q=normalize(v);float h=smoothstep(-.06,.6,q.y);vec3 c=mix(mix(vec3(1.,.57,.33),vec3(.37,.34,.61),night),vec3(.025,.052,.19),h);float m=distance(q,normalize(vec3(.32,.31,-1.)));c+=vec3(1.,.83,.46)*(.63*exp(-m*9.)+1.-smoothstep(.078,.08,m));vec2 p=q.xy*115.;c+=step(.978,fract(sin(dot(floor(p),vec2(72.3,11.8)))*42573.4))*(1.-smoothstep(.0,.12,length(fract(p)-.5)))*night;gl_FragColor=vec4(c,1.);}`}))
S.add(sky)
let river=new T.Mesh(new T.PlaneGeometry(110,240),new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
uniform float t;varying vec2 p;void main(){float q=.09*sin(21.*p.y+sin(3.*p.x+t)*3.+t)+.06*sin(37.*p.y+6.*p.x-t)+.04*sin(p.y*87.+t*3.);vec3 c=mix(vec3(.014,.08,.21),vec3(.09,.5,.54),.51+q*2.2);
c+=vec3(.96,.52,.24)*pow(abs(cos((p.x+q*2.)*.73)),32.)*max(0.,.36+3.*q);c+=smoothstep(.135,.205,q)*vec3(.39,.7,.8);gl_FragColor=vec4(c,1.);}`}))
river.rotation.x=-PI/2;river.position.set(0,-.76,-73);S.add(river)

