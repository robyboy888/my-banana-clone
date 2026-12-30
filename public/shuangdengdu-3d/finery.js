// Matching nautical knots and soft contact shadows attached to the active deck.
const shadows7=[],threads7=[]
for(let i=0;i<2;i++){
 const r=cast.crew[i],thread=i?0xe43925:0x08979e
 for(const limb of r.limbs){
  const knot=group(limb.hand,0,.027,0)
  const threadPoints=[]
  for(let j=0;j<48;j++){
   let a=j*PI/24
   threadPoints.push(V(.132*cos(a),.015*sin(7*a),.132*sin(a)))
  }
  const braid=new T.TubeGeometry(new T.CatmullRomCurve3(threadPoints,true),64,.017,5,true)
  knot.add(new T.Mesh(braid,new T.MeshStandardMaterial({color:thread,roughness:.62})))
  const bead=group(knot,limb.s*.12,-.032,.06)
  orb(bead,gold,0,0,0,.044,.051,.044)
  orb(bead,thread,0,0,.036,.027)
  threads7.push(bead)
  const seams=group(limb.foot)
  for(let k of [-1,1])orb(seams,0xce9f7f,.047*k,.031,.301,.005,.037,.013)
  obj(seams,hoop,thread,0,-.044,.08,.167,.231,.14).rotation.x=PI/2
 }
 const veil=document.createElement('canvas');veil.width=veil.height=96
 let pen=veil.getContext('2d'),shade=pen.createRadialGradient(48,48,2,48,48,48)
 shade.addColorStop(0,'#190916ed');shade.addColorStop(.52,'#160d184d');shade.addColorStop(1,'#13091200')
 pen.fillStyle=shade;pen.fillRect(0,0,96,96)
 const shadow=new T.Mesh(new T.PlaneGeometry(1.48,.96).rotateX(-PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(veil),transparent:true,depthWrite:false,opacity:.59,polygonOffset:true,polygonOffsetFactor:-2}))
 shadows7.push(shadow);ship.add(shadow)
}
function ground7(){
 const base=movie?town:land?(port?port.g:town):ship
 shadows7.forEach((sh,i)=>{
  if(sh.parent!==base)base.add(sh)
  const f=cast.crew[i].root.position
  sh.visible=!!movie||!(riding||over&&i)
  sh.position.set(f.x,base===ship?.281:.073,f.z+.034)
  sh.material.opacity=.65*clamp(1-(f.y-sh.position.y)*1.52,0,1)
 })
 threads7.forEach((g,i)=>g.rotation.z=.14*sin(t*4.4+i))
}
