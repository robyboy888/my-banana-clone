// Render actual submerged objects independently of the opaque water surface.
const shallows=new T.Scene(),bed=group(shallows)
shallows.background=new T.Color(0x044754)
shallows.add(new T.HemisphereLight(0xc5ffff,0x356487,1.74))
const beachLight=new T.DirectionalLight(0xffedc8,2.3);beachLight.position.set(-12,18,4);shallows.add(beachLight)
const coves=[[8,0],[-35,44],[49,3],[34,-38],[-38,-34]]
for(const [x,z] of coves){
 obj(bed,cyl,0xa2b893,x,-5.7,z,14,2,14)
 for(let i=0;i<70;i++){
  let a=2.4*i,r=2+rand()*11
  const X=x+cos(a)*r,Z=z+sin(a)*r
  obj(bed,stone,i%3?0x397e73:0xb2ab77,X,-4.5,Z,.65+rand(),.4+rand()*1.35,.95)
  if(i%4===0)for(let j=-2;j<=2;j++)beam(bed,i%8?0xd47954:0x278469,.084,V(X,-4,Z),V(X+j*.33,-2.1-.24*abs(j),Z+.25*j))
 }
}
batch(bed)
const shoal=Array.from({length:23},(_,i)=>{
 const body=group(shallows)
 orb(body,i%3?0xf89d22:0xffecc2,0,0,0,.38,.114,.15)
 obj(body,cone,0xec7924,-.4,0,0,.174,.24,.1).rotation.z=-PI/2
 return body
})
function buffer(){
 let target=new T.WebGLRenderTarget(2,2,{depthBuffer:true})
 target.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType)
 return target
}
const seaPass=buffer(),deepPass=buffer(),postScene=new T.Scene(),postCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const vp=new T.Matrix4(),viewport=new T.Vector2(),lightPath=V()
Object.assign(waterMat.uniforms,{floorColor:{value:seaPass.texture},floorZ:{value:seaPass.depthTexture},projSea:{value:vp},sunDir:{value:lightPath}})
const shafts=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{
 sceneTex:{value:deepPass.texture},zTex:{value:deepPass.depthTexture},inv:{value:new T.Matrix4()},eye:{value:cam.position},clockT:{value:0},strength:{value:1}
},vertexShader:`varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`varying vec2 st;
uniform sampler2D sceneTex,zTex;
uniform mat4 inv;
uniform float clockT,strength;
uniform vec3 eye;
void main(){
 vec3 c=texture2D(sceneTex,st).rgb;
 float d=texture2D(zTex,st).r;
 vec4 endP=inv*vec4(st*2.-1.,d*2.-1.,1.);
 vec3 ray=endP.xyz/endP.w-eye;
 float L=min(length(ray),43.);
 vec3 stepRay=normalize(ray)*L/18.;
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 vec3 P=eye+stepRay*jitter;
 float vol=0.;
 for(int j=0;j<18;j++){
  vec2 p=P.xz+P.y*vec2(.46,-.21);
  float ca=sin(p.x*.81+sin(p.y*.32+clockT*.37)+clockT*.18)
    +.63*cos(p.y*.86+sin(p.x*.54-clockT*.28));
  float beam=smoothstep(.73,1.6,ca);
  vol+=beam*exp(-float(j)*L*.0036)*(.4+.6*smoothstep(-34.,-7.,P.y));
  P+=stepRay;
 }
 float seaFade=smoothstep(0.,4.,-eye.y);
 c=mix(c,vec3(.006,.076,.115)+vec3(.015,.13,.15)*max(0.,normalize(ray).y),seaFade*smoothstep(19.,43.,L)*.96);
 c+=vec3(.14,.86,1.)*(vol*L*.00155*strength);
 c*=1.-.23*dot(st-.5,st-.5);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`})
postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),shafts))
function renderOcean(){
 R.getDrawingBufferSize(viewport);cam.updateMatrixWorld()
 if(sub){
  deepPass.setSize(viewport.x,viewport.y)
  R.setRenderTarget(deepPass);R.render(S,cam);R.setRenderTarget(null)
  shafts.uniforms.inv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
  shafts.uniforms.clockT.value=t;shafts.uniforms.strength.value=1.48-.55*nightfall-.32*rainfall
  R.render(postScene,postCam);return
 }
 let near=coves.reduce((a,b)=>D(...a)<D(...b)?a:b)
 shoal.forEach((f,i)=>{
  const a=t*.46+i*.37
  f.position.set(near[0]+6*sin(a)+sin(i)*2,-1.54+.36*sin(t*2+i),near[1]+4*cos(a)+cos(3*i)*2)
  f.rotation.y=a;f.rotation.z=.12*sin(t*6+i)
 })
 seaPass.setSize(Math.ceil(viewport.x*.57),Math.ceil(viewport.y*.57))
 R.setRenderTarget(seaPass);R.render(shallows,cam);R.setRenderTarget(null)
 vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 R.render(S,cam)
}
