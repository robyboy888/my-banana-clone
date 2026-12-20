const T=THREE,R=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"}),S=new T.Scene,C=new T.PerspectiveCamera(60,16/9,.075,180),M=C.clone(),rt=new T.WebGLRenderTarget(640,360),{sin,cos,PI,max,min,abs,pow}=Math
R.setSize(1280,720,false);document.body.appendChild(R.domElement)
S.fog=new T.FogExp2(0x8278a0,.024)
let seed=7,rand=()=> (seed=seed*16807%2147483647)/2147483647,cl=x=>max(0,min(1,x)),ease=x=>(x=cl(x),x*x*(3-2*x)),vec=(...a)=>new T.Vector3(...a)
const sky=new T.Mesh(new T.SphereGeometry(148,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform float night;
void main(){vec3 q=normalize(v);float h=max(q.y,0.);
vec3 a=mix(vec3(1.,.57,.33),vec3(.13,.10,.37),smoothstep(0.,.51,h));
vec3 b=mix(vec3(.34,.37,.63),vec3(.012,.024,.105),smoothstep(0.,.46,h));
vec3 c=mix(a,b,night);float m=length(q-normalize(vec3(.19,.255,-1.)));
c+=vec3(1.,.77,.41)*(.6*exp(-9.*m)+.94*(1.-smoothstep(.064,.066,m)));
vec2 uv=vec2(atan(q.x,q.z),q.y)*135.;float star=fract(sin(dot(floor(uv),vec2(12.9,78.2)))*43758.);
c+=night*step(.976,star)*(1.-smoothstep(.0,.139,length(fract(uv)-.5)));
gl_FragColor=vec4(c,1.);}`}))
S.add(sky)
const hemi=new T.HemisphereLight(0xffdeec,0xae839b,1.55),sun=new T.DirectionalLight(0xffcc87,2.1)
sun.position.set(10,14,-6);S.add(hemi,sun)
let cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,20,14),leaf=new T.DodecahedronGeometry(),pole=new T.CylinderGeometry(1,1,1,10),ring=new T.TorusGeometry(1,.055,8,48)
let banks=new Map(),lit=surface(),hot=new T.MeshBasicMaterial(),g=null
function part(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,l=false){
 let o=g?new T.Mesh(geo,l?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.57})):new T.Object3D()
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz)
 if(g)g.add(o);else{let k=geo.uuid+l+Math.floor((z+6)/32);if(!banks.has(k))banks.set(k,[geo,l?hot:lit,[]]);o.updateMatrix();banks.get(k)[2].push([o.matrix,new T.Color(c)])}return o}
const box=(...a)=>part(cube,...a),orb=(...a)=>part(ball,...a),light=(c,x,y,z,w,h,d)=>part(ball,c,x,y,z,w,h,d,0,0,0,true)
const wood=0x672e2a,trim=0xc9874f,roof=0x22304a,gold=0xffd372,white=0xfff3d4,red=0xff4c22,cyan=0x33faff
let glows=[]
function lantern(x,y,z,s=1,col=red){
 light(col,x,y,z,.31*s,.39*s,.31*s);light(col==red?0xffb346:white,x,y,z,.32*s,.27*s,.32*s)
 for(let a of [-1,1])part(pole,wood,x,y+a*.36*s,z,.17*s,.09*s,.17*s)
 box(trim,x,y-.57*s,z,.04*s,.44*s,.04*s);glows.push(x,y,z)}
function tier(x,y,z,w,d){
 for(let a of [-1,1]){
 box(roof,x+a*w*.24,y+.57,z,w*.55,.24,d,0,0,-a*.39)
 box(trim,x+a*w*.49,y+.02,z,.13,.16,d)
 for(let j=-1;j<=1;j+=2){
 box(wood,x+a*w*.245,y+.44,z+j*d*.49,w*.55,.19,.15,0,0,-a*.39)
 box(roof,x+a*w*.49,y+.15,z+j*d*.48,.9,.18,.34,0,0,a*.38)}
 for(let i=0;i<=14;i++)box(0x39425b,x+a*w*.24,y+.72,z+d*(i/14-.5),w*.55,.073,.082,0,0,-a*.39)
 }
 box(roof,x,y+1.15,z,.31,.28,d+.5)}
for(let a of [-1,1]){
 box(0x39354b,a*9,-.6,-75,3,3,230)
 for(let j=-3;j<26;j++){
 let z=-j*7.7,x=a*(11+rand()),h=1+Math.floor(rand()*2.6)
 for(let i=0;i<6;i++)box(i%2?0x736471:0x625868,7.55*a,.52,z+i*1.28-3.2,.57,1,1.23)
 box(0x977567,a*8.6,1,z,2.9,.22,7.69)
 for(let k=0;k<h;k++){
 let y=1+k*3.23
 box([0xb35e42,0x99504a,0xe0af83][j%3+3>5?0:abs(j)%3],x,y+1.53,z,4.8,3.12,6.85)
 for(let i=-2;i<=2;i++){
 let zz=z+i*1.22
 box(wood,x-a*2.45,y+1.54,zz,.15,2.94,.18)
 box(rand()<.21?0x774439:rand()<.6?0xffbb56:0xffdf92,x-a*2.46,y+1.59,zz+.55,.09,1.68,.96,0,0,0,true)
 for(let u of [.28,.56,.84])box(wood,x-a*2.53,y+1.58,zz+u,.055,1.72,.044)
 for(let u of [.96,1.98,2.31])box(wood,x-a*2.56,y+u,zz+.55,.09,.06,1.15)}
 box(wood,x-a*2.72,y+.12,z,1.5,.23,7.2)
 for(let l of [.46,.94,2.84])box(wood,x-a*3.24,y+l,z,.11,.11,7.22)
 for(let i=-6;i<=6;i++)box(wood,x-a*3.21,y+.54,z+i*.54,.09,.91,.09)
 tier(x,y+3,z,7.35,7.43)
 for(let i of [-1,1])lantern(x-a*3.73,y+2.39,z+i*2.42,.91)
 }
 if(j%3==0){
 let xx=a*7.35,zz=z+3.6
 part(pole,wood,xx,2.7,zz,.22,4.1,.23,0,0,a*.21)
 for(let i=0;i<32;i++)part(leaf,[0x982849,0xff877c,0xde4656,0xffb47e][i%4],xx-a*.65+rand()*3-1.5,4+rand()*2,zz+rand()*3-1.5,rand()+.54,.75,1,rand(),rand())
 }
 if(j%4==0)for(let k=0;k<6;k++){
 let xx=a*16,yy=6+k*3.1;box(wood,xx,yy,z,5,3.3,5);tier(xx,yy+1.55,z,8,8)
 for(let b of [-1,1])lantern(xx+b*3.6,yy+1,z+3.7)}
 for(let i=0;i<3;i++){let zz=z+i*2.5;box(wood,a*7.28,1.58,zz,.17,1.18,.17);box(trim,a*7.28,1.96,zz,.13,.11,2.53)}
}
} for(let j=0;j<10;j++){
 let z=-5-j*17
 for(let i=-10;i<=10;i++){
 let y=5.5+i*i*.023
 box(wood,i*.74,y,z,.8,.038,.038,0,0,i*.06)
 if(i%2==0)lantern(i*.74,y-.43,z,.88)}
}
function bridge(z){
 for(let i=-20;i<=20;i++){
 let u=i*.074,x=7.8*sin(u),y=4.65*cos(u),r=-Math.atan(.596*Math.tan(u))
 box(0x655268,x,y,z,.65,.76,3.15,0,0,r)
 for(let a of [-1,1]){
 box(trim,x,y+.38,z+a*1.58,.66,.12,.13,0,0,r)
 box(0x972e21,x,y+1.38,z+a*1.52,.67,.16,.19,0,0,r)
 if(i%2==0)box(wood,x,y+.9,z+a*1.52,.14,1.24,.15)
 if(i%6==0)lantern(x,y+1.98,z+a*1.52,.85)}
 }}
bridge(-28);bridge(-72);bridge(-166)
for(let a of [-1,1]){
 box(wood,a*5.8,4,-112,1,9,1.25);tier(a*5.8,8,-112,6,6)
 box(trim,a*5.8,5,-112,1.1,.23,1.35)
 lantern(a*4.3,2.35,-111,2,a<0?red:cyan)
 part(ring,a<0?red:cyan,a*4.3,2.35,-110.8,1.25,1.25,1.25,0,0,0,true)}
box(wood,0,7.1,-112,12,.7,1.52)
for(let i=0;i<580;i++){let x=(rand()-.5)*15,z=15-rand()*200;if(abs(x)<6)continue
 box(wood,x,.06,z,.51,.13,.51);box(0xffb440,x,.31,z,.35,.42,.35,0,0,0,true);glows.push(x,.3,z)}
detail();landscapes();for(let [geo,mat,list] of banks.values()){
 let mesh=new T.InstancedMesh(geo,mat,list.length);list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});S.add(mesh)}
function points(arr,size,col){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3))
 let obj=new T.Points(geo,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(${size.toFixed(1)}/-p.z,1.,450.);}`,fragmentShader:`void main(){float a=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(${col},a*a*a);}`}))
 S.add(obj);return obj}
points(glows,2100,'1.,.31,.045')
let dust=points(Array.from({length:4500},(_,i)=>i%3==0?rand()*17-8.5:i%3==1?rand()*9:-rand()*195),122,'1.,.73,.22')
let water=new T.Mesh(new T.PlaneGeometry(130,246,150,320),new T.ShaderMaterial({uniforms:{swells:{value:0},tex:{value:rt.texture},time:{value:0}},vertexShader:`uniform float swells,time; varying vec3 p;varying vec4 q;void main(){p=(modelMatrix*vec4(position,1.)).xyz;p.y+=swells*(.11*sin(1.4*p.x+.7*p.z+time*2.4)+.055*sin(2.3*p.z-.75*p.x+time*3.2));q=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position=q;}`,fragmentShader:`
uniform sampler2D tex;uniform float time;varying vec3 p;varying vec4 q;
float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 v){vec2 i=floor(v),u=fract(v);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){vec2 uv=q.xy/q.w*.5+.5;uv.y=1.-uv.y;
vec2 a=p.xz*vec2(1.7,10.);float t=time;float n=noise(a+t)+.46*noise(a*2.3-t)+.32*noise(a*5.+t)-.89;
vec2 v=uv+vec2(.012*n,.072*n+.009*sin(p.z*9.+t+p.x*3.))*min(1.,12./q.w);
vec3 c=texture2D(tex,clamp(v,.002,.998)).rgb;
c=mix(c*vec3(.73,.85,.98),vec3(.025,.155,.225),.21+min(.36,1.6/q.w));
float f=pow(1.-clamp(normalize(cameraPosition-p).y,0.,1.),3.);
c=mix(c,vec3(.018,.14,.145),.18*(1.-f));
float rip=noise(a*.38+vec2(t*.35,t*.83))-.5;
c+=vec3(.27,.48,.55)*pow(max(0.,1.-abs(n+rip*.3-.47)*7.),5.)*.27;
c+=vec3(.35,.7,.8)*smoothstep(.54,.87,n);gl_FragColor=vec4(c,1.);}`}))
water.rotation.x=-PI/2;S.add(water)
function group(){g=new T.Group();S.add(g);return g}
let gate=group()
for(let i=-10;i<=10;i++){box(wood,i*.51,3,-112,.48,7,.43);box(trim,i*.51,1.1,-111.76,.07,2.2,.06)}
for(let y of [.38,4.8])box(trim,0,y,-111.68,11,.17,.14)
function tri(c,...p){let h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(p,3));h.computeVertexNormals();let o=part(h,c,0,0,0,1,1,1);o.material.side=T.DoubleSide}
function boat(a){
 let b=group(),c=a<0?0xff3823:0x10dddf
 for(let k of [-1,1]){
 tri(white,0,.91,-1.91,k*.42,.03,-.93,0,.01,-.78);tri(white,0,.05,1.04,k*.76,.54,.86,0,.91,-1.91)
 tri(c,0,.05,1.04,k*.76,.54,.86,k*.42,.03,-.93)
 tri(0xffc25c,k*.42,.03,-.93,k*.76,.54,.86,0,.91,-1.91)
 tri(white,0,.91,-1.91,k*.42,.03,-.93,0,.01,-.78);tri(white,0,.05,1.04,k*.76,.54,.86,0,.74,.64)
 }
 const lead=heroNine(a<0?0:1,b,true)
 for(let k of [-1,1]){
 for(let i=0;i<9;i++)orb(gold,k*(.414+i*.037),.076+.056*i,-.908+i*.216,.026,.031,.031)
 box(trim,k*.53,.44,.32,.031,.04,.92,-.12)
 }
 let ribbons=[]
 for(let j=0;j<12;j++)ribbons.push(box(c,0,0,0,.17,.045,.136))
 let trail=[]
 for(let i=0;i<210;i++)trail.push((rand()-.5)*2,rand(),rand())
 let foam=points(trail,128,a<0?'1.,.52,.19':'.28,.94,1.')
 let base=trail.slice()
 let lamp=new T.PointLight(c,4,3.6);b.add(lamp);lamp.position.set(0,.64,.86)
 return (t,z,player)=>{
 let x=player.x,jump=player.y
 lead({x:0,height:.28,z:.09,turn:game.mode==='menu'?(a<0?.27:-.27):Math.PI-player.v*.09,action:jump>.08||game.calm},t)
 b.position.set(x,.084+(player.heave||0)+.036*sin(7*t+a)+jump,z)
 b.rotation.set(.045*sin(t*5)+player.vy*.034,-player.v*.055,-player.v*.037+(player.roll||0))
 ribbons.forEach((o,i)=>{o.position.set(.21*a+i*.053*a,.959+.13*sin(t*10-i*.63)*i/12,.31+i*.101);o.rotation.y=.45*a;o.rotation.x=.48*cos(t*10-i*.63)})
 let attr=foam.geometry.attributes.position
 for(let j=0;j<210;j++){let v=(base[3*j+2]+t*1.66)%1,h=base[3*j];attr.setXYZ(j,x+Math.sign(h)*(.42+abs(h)*(.29+v*.84)),.04+base[3*j+1]*(1-v)*.47,z+.17+v*5)}
 foam.visible=jump<.28;attr.needsUpdate=true;foam.frustumCulled=false
 }}
let boats=[boat(-1),boat(1)]
