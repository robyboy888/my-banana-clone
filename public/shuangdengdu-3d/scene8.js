const flames8=pads8.map(p=>glow(shrine8,0xffdf78,p.position.x,.45,-3.4,2))
const rescue8=[-1,1].map(s=>{let g=group(shrine8,s*.72,.14,.18);for(let j=0;j<15;j++)glow(g,s<0?amber8:ice8,-s*.048*j,.088*j,-.16*j,.44);return g})
function props8(){
 const m=mode8,q=tale8.step
 lamp8.visible=q===4&&(m!=='end'||age8>=18.25);lamp8.rotation.y=t*.65
 shoal8.position.y=m==='isle'||m==='clue'?1.28:1.28-8*clamp((tide8()+.27)/.75,0,1)
 junk8.visible=(q===2||q===3)&&high8()||['echo','plunge'].includes(m)||m==='clue'&&age8>9||m==='end'&&age8<18.25
 junk8.position.set(12,.16+sin(t)*.28-(m==='end'?max(0,age8-14)*3:0),-41)
 junk8.rotation.z=.034*sin(t*.8);veil8.rotation.y=.05*sin(t)
 pulse8.visible=m!=='echo'||played8>=0&&age8-.48-played8*1.01<.69
 let col=m==='echo'&&sequence8[played8]===0?0xff541c:ice8
 lens8.material.color.setHex(col);aura8.material.color.setHex(col)
 shrine8.visible=m==='vault'||m==='end'&&age8<14.6
 if(lamp8.visible&&keeper8.parent!==tower8){tower8.add(keeper8);keeper8.position.set(-1,1.6,3.3)}
 if(!mode8)keeper8.visible=true
 if(!lamp8.visible&&keeper8.parent!==shrine8){shrine8.add(keeper8);keeper8.position.set(0,.03,-2.27)}
}
function adventureDraw8(dt){
 const m=mode8,k=Math.floor(age8/3.65),f=age8/3.65-k
 props8();prompt8()
 keeper8.visible=!(m==="end"&&k===3)
 cast.crew.forEach(r=>r.root.visible=!(m==="end"&&(k===1||k===2)))
 sub=shrine8.visible
 ship.visible=false;sky.visible=surface.visible=sea.visible=!sub;below.visible=sub
 nightfall=m==='end'&&k>=5?.13:m==='isle'||m==='waitLow'?.23:.82
 const u=waterMat.uniforms
 u.t.value=t;sky.material.uniforms.night.value=u.night.value=nightfall
 u.wake.value=u.storm.value=sky.material.uniforms.storm.value=0
 stormCloud.visible=false;rain.material.opacity=0;stars.visible=!sub&&nightfall>.5
 sun.intensity=sub?2.6:2.2-nightfall;sun.position.set(-14,21,16)
 S.fog.density=sub?.015:.012;S.fog.color.setHex(sub?0x084f68:nightfall>.5?0x344967:0xffd6b3)
 sea.position.set(0,0,-32)
 if(sub||m==='isle'||m==='clue'){
  const parent=sub?shrine8:shoal8
  cast.crew.forEach((r,i)=>{
   if(r.root.parent!==parent)parent.add(r.root)
   outfits8[i].forEach(g=>g.visible=sub)
   let p=crew8[i];r.root.scale.setScalar(.96)
   pose[i]({x:p.x,z:p.z,height:.16,ground:1,turn:m==='end'?PI:p.yaw,walk:m==='end'?0:p.run,phase:t*9},t)
   const shade=shadows7[i];if(shade.parent!==parent)parent.add(shade)
   shade.visible=true;shade.position.set(p.x,.115,p.z);shade.material.opacity=.57
   r.root.rotation.x=0;r.deform()
  })
  locks8.forEach((g,i)=>{g.position.y=tale8.codes[i]===3?-5:0;lore8[i].rotation.y=t;rescue8[i].visible=charge8>0;stoneLights[i].scale.setScalar(2+charge8)})
  flames8.forEach((g,j)=>{let i=+(j>=3);g.visible=runes8[i].slice(0,tale8.codes[i]).includes(j%3)})
  bubble8.visible=m!=='end'||k<3
 }
 function shot(x,y,z,a,b,c){cam.position.set(x,y,z);cam.lookAt(a,b,c)}
 const size=max(1,1.58/cam.aspect)
 if(m==='vault')shot(-51,-29+18*size,-65+10*size,-51,-29,-65)
 else if(m==='isle'||m==='waitLow')shot(-10,1+14*size,-40+10*size,-10,1,-40)
 else if(m==='end'&&k<4){
  if(k===1||k===2)shot(-51+.45*sin(age8),-27.36,-63.95-f*.39,-51,-27.57,-67.25)
  else if(k===3)shot(-51,-27.1,-68.91+f*.38,-51,-27.76,-64.68)
  else shot(-51.4+f*.8,-24.6,-59.8-f,-51,-27.75,-66.11)
  keeper8.rotation.x=.048*sin(t*3)
 }
 else if(m==='intro'||m==='end'&&k>=5){
  if(k===2||k===5)shot(9-f,17,-15,5,15,-22)
  else if(k===3||k===6)shot(6-f,4,-12-f,4,3,-19)
  else shot(-10+age8*.96,7+age8,-1-age8*.36,5,9,-22)
 }else if(m==='clue'&&k<3)shot(-5-f,5,-32-f,-10,2.65,-42)
 else if(m==='plunge')shot(22-2*(k+f),8-1.6*(k+f),-33-f-k,12,3-k,-41)
 else shot(10+sin(age8*.4)*2,5.3,-20,12,5,-41)
 sky.position.copy(cam.position);stars.position.copy(cam.position);if(!pause8)voiceTick(dt);renderOcean()
}

