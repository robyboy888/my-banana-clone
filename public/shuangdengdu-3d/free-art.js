'use strict'
webHome.remove()
const T=THREE,$=s=>document.getElementById(s),V=(...a)=>new T.Vector3(...a),{sin,cos,PI,abs,min,max}=Math,clamp=(a,l,h)=>max(l,min(a,h)),lerp=(a,b,k)=>a+(b-a)*k
const S=new T.Scene(),cam=new T.PerspectiveCamera(48,innerWidth/innerHeight,.12,540),R=new T.WebGLRenderer({antialias:true})
document.body.prepend(R.domElement)
function resize(){R.setPixelRatio(min(devicePixelRatio,1.65));R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=resize;resize()
S.fog=new T.FogExp2(0xffddbc,.008)
const skyLight=new T.HemisphereLight(0xfff5e1,0x64bcca,1.8),sun=new T.DirectionalLight(0xffdfaf,2.15)
sun.position.set(-22,25,-8);S.add(sun,skyLight)
let seed=932;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function group(parent=S,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const materials=new Map(),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,20,14),cone=new T.CylinderGeometry(.18,1,1,8),stone=new T.DodecahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,14),hoop=new T.TorusGeometry(1,.033,8,72)
function obj(g,geo,c,x,y,z,a=1,b=a,d=a,lit=false){
 let key=c+'_'+lit
 if(!materials.has(key)&&!c.isMaterial)materials.set(key,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.68,flatShading:geo===stone||geo===cone}))
 let o=new T.Mesh(geo,c.isMaterial?c:materials.get(key));o.position.set(x,y,z);o.scale.set(a,b,d);g.add(o);return o
}
const box=(g,...a)=>obj(g,cube,...a),orb=(g,...a)=>obj(g,ball,...a),gold=0xffbc53,teal=0x126071,wood=0x803426,ivory=0xffebbd,red=0xd84425
function beam(g,c,r,a,b){let o=obj(g,cyl,c,0,0,0,r,a.distanceTo(b),r);o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
function batch(g){
 g.updateWorldMatrix(true,true);let inv=g.matrixWorld.clone().invert(),m=new Map()
 g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;let k=o.geometry.id+'-'+o.material.id;if(!m.has(k))m.set(k,[]);m.get(k).push(o)})
 for(let aa of m.values()){if(aa.length<3)continue;let mesh=new T.InstancedMesh(aa[0].geometry,aa[0].material,aa.length);aa.forEach((a,i)=>{mesh.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,a.matrixWorld));a.parent.remove(a)});g.add(mesh)}
}
function gradient(){
 let c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),a=ctx.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff');a.addColorStop(.25,'#fffb');a.addColorStop(1,'#fff0');ctx.fillStyle=a;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
const glowMap=gradient()
function glow(g,c,x,y,z,w,opacity=.56){const s=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:c,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(x,y,z);s.scale.setScalar(w);g.add(s);return s}
function lamp(g,x,y,z,r,c=0xff6b28){
 orb(g,c,x,y,z,r,r*1.19,r,true);obj(g,cyl,gold,x,y+r,z,r*.65,r*.32,r*.65)
 box(g,red,x,y-r*1.52,z,r*.18,r*.86,r*.18)
}
const sky=new T.Mesh(new T.SphereGeometry(400,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{storm:{value:0},night:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform float storm,night,cloudPhase,flashSky;
uniform vec3 sunDir;uniform float afterglow;
float hash5(vec2 a){return fract(sin(dot(a,vec2(12.782,45.19)))*1743.25);}
float vale(vec2 p){
 vec2 k=floor(p),r=fract(p);r=r*r*(3.-2.*r);
 return mix(mix(hash5(k),hash5(k+vec2(1,0)),r.x),mix(hash5(k+vec2(0,1)),hash5(k+vec2(1,1)),r.x),r.y);
}

void main(){vec3 d=normalize(p);float h=smoothstep(-.08,.44,d.y);vec3 c=mix(vec3(1.,.68,.37),vec3(.033,.36,.62),h);c=mix(c,mix(vec3(.045,.087,.21),vec3(.008,.016,.076),h),night);c=mix(c,vec3(.042,.09,.17),storm*.93);vec2 uv=d.xz/(max(0.,d.y)+.11)+vec2(cloudPhase*.036,cloudPhase*.012);
float mist=vale(uv)*.6+vale(uv*2.34)*.28+vale(uv*5.3)*.12;
float l=distance(d,sunDir);
float shape=smoothstep(.46-storm*.17,.81,mist)*smoothstep(.015,.18,d.y);
c=mix(c,mix(vec3(.98,.8,.64),vec3(.073,.096,.156),max(night,storm)),shape*.94);
c+=vec3(.75,.84,1.)*flashSky*(.5+mist);c+=vec3(1.,.58,.19)*(.046/(l+.002)+2.*(1.-smoothstep(.058,.062,l)))*(1.-storm)*(1.-night)*(1.-shape);vec3 coralSky=mix(vec3(1.,.265,.079),vec3(.095,.049,.224),smoothstep(-.035,.4,d.y));
coralSky=mix(coralSky,vec3(.83,.136,.058),shape*.7);
coralSky+=vec3(1.,.62,.17)*(.058/(l+.009)+3.6*(1.-smoothstep(.071,.075,l)));
c=mix(c,coralSky,afterglow);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}))
S.add(sky)
const waterMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{cross10:{value:1},t:{value:0},storm:{value:0},night:{value:0},boat:{value:new T.Vector2()},lampOn:{value:0},wake:{value:0},bow:{value:new T.Vector2(0,1)}},vertexShader:`uniform float t,storm;uniform vec2 boat,bow;varying vec3 p;void main(){p=position+modelMatrix[3].xyz;float a=1.+storm*1.4;p.y+=a*(.24*sin(p.x*.49+p.z*.21+t*1.32)+.16*sin(p.z*.86-t*1.71)+.08*sin(p.x*1.1+p.z*.62+t*2.))+storm*3.9*(1.-.91*smoothstep(.55,2.75,dot(p.xz-boat,vec2(-bow.x,bow.y))))*pow(.5+.5*sin(p.x*.52+p.z*.36-t*1.86),6.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec3 p;uniform sampler2D floorColor,floorZ;
uniform mat4 projSea;
uniform vec3 sunDir;uniform float afterglow;
uniform float t,storm,night,wake,lampOn,cross10;uniform vec2 boat,bow;
void main(){vec3 v=normalize(cameraPosition-p);vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(n.y<0.)n=-n;vec2 q=p.xz;
float h=sin(q.y*5.1+t*2.+sin(q.x*1.7))+sin(q.x*2.3+q.y*4.7-t*2.1)+sin(q.y*14.+sin(q.x*4.+t));
n=normalize(n+vec3(.037*h,0.,.047*sin(h+q.y*5.)));float f=pow(1.-clamp(dot(v,n),0.,1.),3.);
vec3 c=mix(vec3(.005,.145,.223),vec3(.012,.565,.519),clamp(.52+p.y*.82+.12*sin(q.x*.35),0.,1.));
c=mix(c,vec3(.004,.07,.125),storm*.74+night*.54);c=mix(c,mix(vec3(.72,.63,.45),vec3(.07,.13,.25),storm+night*.49),f*.92);
vec2 rip=vec2(sin(q.x*5.8+t*1.6+sin(q.y*3.)),cos(q.y*7.2-t*2.1+sin(q.x*4.)));
n=normalize(n+vec3(rip.x,0.,rip.y)*.078);
float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
c=mix(c,vec3(.48,.81,.93),rim*.55*(1.-storm)*(1.-night*.85));
vec3 r=reflect(-v,n);float sun=pow(max(0.,dot(r,sunDir)),125.);c+=vec3(1.,.69,.27)*sun*2.6*(1.-storm)*(1.-night);
vec2 a=mat2(bow.y,-bow.x,bow.x,bow.y)*(q-boat);float edge=abs(abs(a.x)-1.48-.25*a.y);float trail=(1.-smoothstep(.03,.43,edge))*smoothstep(-2.,1.,a.y)*(1.-smoothstep(1.,12.,a.y))*wake;
vec3 dirSea=refract(-v,n,1./1.333);
vec3 start=(viewMatrix*vec4(p,1.)).xyz;
float slope=max(.09,-(viewMatrix*vec4(dirSea,0.)).z);
float seg=clamp((p.y+3.)/max(.1,-dirSea.y),.2,12.);
vec2 tc=vec2(0.);
for(int j=0;j<2;j++){
 vec4 projected=projSea*vec4(p+dirSea*seg,1.);
 tc=projected.xy/projected.w*.5+.5;
 float z=texture2D(floorZ,tc).x;
 float zm=.12*540./(540.-z*(540.-.12));
 seg=clamp((zm+start.z)/slope,0.,15.);
}
float edgeUV=min(min(tc.x,tc.y),min(1.-tc.x,1.-tc.y));
float transmission=(1.-rim)*smoothstep(0.,.07,edgeUV)*(1.-smoothstep(8.,14.,seg))*(1.-.85*storm)*(1.-night*.86);
vec3 bottom=texture2D(floorColor,tc).rgb;
bottom*=exp(-vec3(.31,.105,.076)*seg);
bottom*=.82+.36*smoothstep(.6,1.52,sin(q.x*2.+h*.37)+cos(q.y*3.+t));
c=mix(c,bottom+vec3(.002,.14,.16),transmission*.72);
float blaze=pow(max(0.,dot(normalize(v.xz),-normalize(sunDir.xz))),38.);
 float goldPath=blaze*smoothstep(-.3,.44,sin(q.y*6.+q.x*2.+t+2.4*h));
 c=mix(c,vec3(.094,.044,.111)+vec3(.69,.182,.081)*(.4+.48*f+.17*h)+vec3(1.7,.578,.105)*goldPath,afterglow);
float silver=pow(max(0.,dot(r,normalize(vec3(-.32,.18,-1.)))),84.);
c+=night*silver*vec3(.46,.74,1.6);
c+=lampOn*vec3(.05,.85,.73)*exp(-.21*dot(a+vec2(0.,2.),a+vec2(0.,2.)))*(.86+.14*h);
float shore=min(abs(length(q-vec2(-35.,27.))-7.7),abs(length(q-vec2(49.,-16.))-8.6));
float foam=(1.-smoothstep(.1,1.7,shore+.4*sin(t*2.+h)))*.64+smoothstep(2.32,2.89,h)*.72+trail*(.68+.18*h)+smoothstep(.36,.52,p.y/(1.+storm*1.4))*.47;
c*=1.-.52*night;c+=vec3(.64,.96,.92)*(1.-night*.62)*(.89+.11*sin(h*2.))*(foam+smoothstep(3.1,4.55,p.y)*.62);c=mix(c,vec3(.88,.67,.49)*(max(.07,1.-storm*.77-night*.85)),smoothstep(48.,168.,length(cameraPosition-p)));gl_FragColor=vec4(c,cross10);
#include <colorspace_fragment>
}`})
const sea=new T.Mesh(new T.PlaneGeometry(380,380,330,330).rotateX(-PI/2),waterMat);S.add(sea)
function wave(x,z,t){return (1+waterMat.uniforms.storm.value*1.4)*(.24*sin(x*.49+z*.21+t*1.32)+.16*sin(z*.86-t*1.71)+.08*sin(x*1.1+z*.62+t*2))+waterMat.uniforms.storm.value*3.9*(.5+.5*sin(x*.52+z*.36-t*1.86))**6}
const surface=group(),below=group(),clouds=group(surface),arch=group(surface),palace=group(surface,0,23,-201)
function pagoda(g,x,y,z,scale,n){
 let b=group(g,x,y,z);b.scale.setScalar(scale)
 for(let k=0;k<n;k++){
  let r=2.6-k*.24,h=k*2.45
  box(b,wood,0,h+1,0,r*1.53,2,r*1.48)
  for(let i=-2;i<=2;i++)box(b,0xffbd5c,i*r*.284,h+1,r*.751,r*.19,1.27,.08,true)
  for(let s of [-1,1]){
   box(b,red,s*r*.83,h+1,r*.77,.2,2.4,.2)
   box(b,teal,s*r*.96,h+2.23,0,r*.57,.22,r*2.37).rotation.z=s*.34
   lamp(b,s*r*.94,h+1.65,r*.86,.27)
  }
  box(b,gold,0,h+1.96,0,r*2.25,.12,r*2.2)
  obj(b,cone,0x123d51,0,h+2.63,0,r*1.62,1.28,r*1.62).rotation.y=PI/8
 }
 obj(b,cone,gold,0,n*2.45+1,0,.21,2,.21)
}
for(let j=0;j<32;j++){
 const x=(j%2?1:-1)*(j<2?15:18+rand()*34),z=j<2?-13:-j*6.4+12,r=3+rand()*5,h=j<2?8:r*(.9+rand()*1.8)
 for(let k=0;k<6;k++){
 let a=k*1.047,X=x+cos(a)*r*.56,Z=z+sin(a)*r*.58,H=h*(.33+.7*rand())
 obj(arch,stone,k%2?0x426276:0x335361,X,-.7,Z,r*.56,H,r*.56)
 obj(arch,stone,k%2?0x268269:0x3b9569,X,H*.68,Z,r*.58,H*.24,r*.55)
 }
 if(j%3===0||j===1)pagoda(arch,x,h*.7,z,.56+rand()*.44,2+j%4)
 for(let k=0;k<4;k++)obj(arch,stone,0x1c5c59,x+(rand()-.5)*r,h*.91,z+rand()*r*.62,.76,2.2,.78)
}
for(let j=0;j<50;j++){
 let x=rand()*260-130,z=-rand()*270,y=14+rand()*27
 for(let k=0;k<5;k++)orb(clouds,0xfff1d6,x+k*3,y+rand()*1.5,z,3+rand()*5,1+rand()*2,4)
}
for(let j=0;j<9;j++){
 let x=j===0?0:sin(j*2.4)*22,z=j===0?0:cos(j*2.4)*10,y=j===0?0:-2+rand()*5,r=j?4:9
 obj(palace,stone,0x334958,x,y-2,z,r,4,r)
 obj(palace,cyl,0x39867a,x,y+.38,z,r,.8,r)
 pagoda(palace,x,y+.78,z,j?.84:1.63,j?2+j%3:6)
 for(let k=0;k<5;k++)obj(palace,cone,0x91f5ea,x+r*.66+k*.14,y-6,z,.17,12+rand()*8,.16,true)
}
for(let j=0;j<120;j++)lamp(palace,rand()*64-32,rand()*26-8,rand()*26-8,.17+rand()*.23)
batch(arch);batch(clouds);batch(palace)
const ship=group(),craft=group(ship),rig=group(craft,0,.36,-1.13)
for(let k=0;k<19;k++){
 let z=k*.27-2.48,r=1.91-.126*z*z
 box(craft,k%2?0x9b4926:0xb75e30,0,.18,z,r*2,.17,.261)
 box(craft,wood,0,-.091,z,r*1.92,.51,.28)
 for(let s of [-1,1]){
  box(craft,gold,s*r,.32,z,.13,.18,.28)
  if(k%4===0)box(craft,wood,s*r,.52,z,.084,.53,.095)
 }
}
for(let s of [-1,1]){
 for(let j=-2;j<2;j++)beam(craft,wood,.048,V(s*(1.91-.126*j*j),.77,j),V(s*(1.91-.126*(j+1)**2),.77,j+1))
 lamp(craft,s*1.41,.95,2,.215,s<0?0xff6324:0x32fff7)
 glow(craft,s<0?0xff8213:0x31f7fa,s*1.41,.95,2,.97)
}
obj(rig,cyl,wood,0,2.34,0,.076,4.8,.076)
const sail=group(rig),sheets=[]
for(let j=0;j<7;j++){
 const geo=new T.PlaneGeometry(1,1,18,3),cloth=obj(sail,geo,new T.MeshStandardMaterial({color:j%2?0xffd69a:0xd43d24,side:T.DoubleSide}),0,0,0)
 sheets.push([geo,geo.attributes.position.array.slice(),j])
 let w=2.03-.17*j
 beam(sail,0x76361e,.029,V(-w,1.36+j*.44,0),V(w,1.36+j*.44,0))
}
function billow(t,power){
 for(let [g,base,j] of sheets){
  const a=g.attributes.position
  for(let k=0;k<a.count;k++){
   const u=base[3*k],v=base[3*k+1]+.5,h=j+v
   a.setXYZ(k,u*(4.06-.34*h),1.36+h*.44+.075*u*sin(t*3+h),-(1-4*u*u)*(.25+.35*power+.09*sin(t*4+h))+.055*sin(h*4+t*5))
  }
  a.needsUpdate=true;g.computeVertexNormals()
 }
}
const cast=paperCast(ship),pose=[cast.smallActor(0),cast.smallActor(1)]
cast.crew.forEach((r,i)=>{ship.add(r.root);r.root.scale.setScalar(.81);const l=new T.PointLight(i?0x54ffff:0xff9d52,1.37,3.8);ship.add(l);l.position.set(i?1:-1,1.55,1.62)})

