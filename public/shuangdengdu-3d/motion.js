function tideDraw(dt){
 const k=1-Math.exp(-dt*5)
 lit.forEach((o,i)=>o.visible=!!(lights&1<<i))
 $('map').style.display=land?'none':'block';$('wind').hidden=land
 beacon.visible=!land&&!over
 rope.visible=!!over
 cast.crew.forEach((r,i)=>{
  ribbon[i].rotation.x=.4+.35*sin(t*6+i)+abs(speed)*.095
  if(land&&typeof port!=="undefined"&&port)return
  if(land){
   let p=walkers[i];if(r.root.parent!==town)town.add(r.root)
   pose[i]({x:p.x,z:p.z,height:.08,walk:p.run||0,turn:p.yaw||0,phase:t*9,action:down('KeyE')},t)
   r.root.rotation.x=0;r.deform()
  }else if(i&&over){
   S.add(r.root)
   const x=pos.x+5.2*(1-haul)+.8,z=pos.z+1+sin(t*3)*.46
   r.root.position.set(x,wave(x,z,t)-.56, z);r.root.rotation.x=-.38
   const a=ship.localToWorld(V(-.8,1.33,1)),b=r.root.position.clone().add(V(0,1,0))
   rope.position.lerpVectors(a,b,.5);rope.scale.set(.052,a.distanceTo(b),.052);rope.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
  }else{
   if(r.root.parent!==ship)ship.add(r.root)
   if(brace){r.root.rotation.x=.51;r.root.position.y-=.11}
   r.root.rotation.z=act===1?-roll*.57:0
  }
 })
 jumper.visible=foam.visible=ringSea.visible=leap>0
 if(leap){
  let q=1-leap/5
  jumper.position.copy(origin).add(V(10-17*q,46*q*(1-q)-4,-13))
  jumper.rotation.order='YXZ';jumper.rotation.y=PI/2;jumper.rotation.x=1.19-2.48*q
  let age=q<.62?q*5:(q-.62)*5
  foam.position.copy(origin).add(V(q<.62?8:-4,0,-13))
  ringSea.position.copy(foam.position);ringSea.position.y=.35;ringSea.scale.setScalar(1+age*4)
  for(let j=0;j<96;j++){
   let a=age*(.72+.28*sin(j)),r=1+a*(2+cos(j*8))
   dummy.position.set(r*sin(j*5),a*(6+4*sin(j*7))-5*a*a,r*cos(j*5))
   dummy.scale.set(.11,.27,.11);dummy.updateMatrix();spray.setMatrixAt(j,dummy.matrix)
  }
  spray.instanceMatrix.needsUpdate=true
 }
}
function specialCamera(k){
 if(land&&typeof port!=="undefined"&&port)return
  if(land){
  cam.position.lerp(V(15,8.7,8),k);cam.lookAt(15,1.6,-4);return
 }
 if(over){
  cam.position.lerp(V(pos.x+4,9,pos.z+11),k);cam.lookAt(pos.x+2,1,pos.z);return
 }
 if(leap){
  const q=1-leap/5,b=sin(q*PI)
  cam.position.lerp(V(pos.x+5.4-12*b,5.4-2*b,pos.z+10),k)
  cam.lookAt(pos.x+1.22*(1-b),1.72+3*b,pos.z-3.42-4*b);return
 }
}
