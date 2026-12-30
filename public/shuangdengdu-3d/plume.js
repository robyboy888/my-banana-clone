const brushed=new Set()
for(const [i,r] of cast.crew.entries()){
 r.root.traverse(o=>{
  const m=o.material
  if(!m||!m.isMeshStandardMaterial||!m.bumpMap||brushed.has(m))return
  brushed.add(m)
  const fur=m.roughness>.9
  m.customProgramCacheKey=()=>fur?'nap5':'brocade5'
  m.onBeforeCompile=shader=>{
   shader.uniforms.moist=wetness
   shader.fragmentShader='uniform float moist;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=1.-.42*moist;')
    .replace('#include <opaque_fragment>',(fur?
    'float halo=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6); outgoingLight=outgoingLight*(1.-moist*.17)+vec3(.59,.41,.22)*halo*(1.-moist*.57);':
    'vec2 thread=vMapUv*vec2(124.,84.);float sheen=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);float filigree=smoothstep(.89,.98,cos(vMapUv.y*56.+sin(vMapUv.x*25.)*1.7));outgoingLight*=1.-.22*moist;outgoingLight+=vec3(.28,.17,.064)*(filigree*.55+.61*sheen)+vec3(.022)*sin(thread.x)*cos(thread.y);')+'\n#include <opaque_fragment>')
  }
 }
 )
 for(let limb of r.limbs){
  for(let k=0;k<2;k++){
   let v=[]
   for(let j=0;j<580;j++){
    let a=rand()*PI*2,h=k?.34*rand():.38*rand()+.095
    let rad=k?.147*Math.sqrt(1-(h/.372)**2):.103+.043*sin(h*3.8)
    let x=rad*sin(a),z=rad*.78*cos(a),f=1.04+rand()*.135
    v.push(x*.94,h,z*.94,x*f,h+.02+rand()*.017,z*f)
   }
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
   let fuzz=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffefd4,opacity:.33,transparent:true,depthWrite:false}))
   ;(k?limb.tip:limb.ear).add(fuzz)
  }
 }
}
function actFive(){
 cast.crew.forEach((r,i)=>{
  r.neck.rotation.z=0
  if(speaking){
   const a=walkers[i],n=speaking.root.position
   const theta=Math.atan2(n.x-a.x,n.z-a.z)-r.root.rotation.y
   r.root.rotation.y+=.28*Math.atan2(sin(theta),cos(theta));r.head.rotation.y+=clamp(Math.atan2(sin(theta),cos(theta)),-.66,.66)
   r.head.rotation.x+=.097*sin(t*5+i)
   if(!spoken&&talkLeft<1.38&&i===letter%2){r.jaw.rotation.x=.17+.092*sin(t*16);r.mouth.scale.y=.077+.03*sin(t*16)}
  }else if(portrait&&!land&&!over){
   r.head.rotation.y+=.17*sin(t*1.36+i*1.8)
   r.head.rotation.z+=.064*sin(t*2+i)
  }
  for(let a of r.limbs)a.tip.rotation.x+=.22*wetness.value+.074*sin(t*4+i)
  r.deform()
 })
}
function faceCam(dest,look,c,s){
 if(land&&localPerson()===people[0]&&returnTime>=0&&t-returnTime<7&&t-returnTime>1.65){
   let q=clamp((t-returnTime-1.65)/5.35,0,1)
   dest.set(9+2*q,5.1-1.3*q,-5);look.set(16,1.67,5+5*(1-q));return
 }
 if(land&&speaking){
  const g=homes[speaking.i],p=speaking.root.position
  let x=g.position.x+(walkers[speakerIndex].x+p.x)*.5,z=g.position.z+(walkers[speakerIndex].z+p.z)*.5
  dest.set(x+(x<g.position.x?1.6:-1.6),4.16,z+5.25);look.set(x,2.15,z);return
 }
 if(!portrait||over||land)return
 if(portrait===2){
   dest.set(pos.x-9*s+9*c,pos.y+10.2,pos.z+9*c+9*s)
   look.set(pos.x+2*s,pos.y-.7,pos.z-2*c);return
 }
 let h=pos.y+(riding?1.55:.29)
 dest.set(pos.x-s*4.84+c*.76,h+1.69,pos.z+c*4.84+s*.76)
 look.set(pos.x+s*.76,h+1.08,pos.z-c*.76)
}
