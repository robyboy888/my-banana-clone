document.title='双灯渡 · 雨中屋檐'
let ac,osc,vol
const roofs=[{x:-7,end:3,y:-.66,s:.1},{x:14,end:22,y:1.34,s:.067},{x:34,end:48,y:-2.3,s:.072}]
const surface=(i,x)=>roofs[i].y+(x-roofs[i].x)*roofs[i].s
scene.fog=new T.FogExp2(0x234064,.025);sun.intensity=1.85;sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-16,right:16,top:14,bottom:-14,near:.1,far:48});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;scene.add(sun.target);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
let moonlight=new T.DirectionalLight(0x9ddbff,2.45);scene.add(moonlight);moonlight.position.set(3,6,-6)
let flash=new T.DirectionalLight(0xc2edff,0);scene.add(flash);flash.position.set(1,6,3)
const slate=new T.MeshStandardMaterial({color:0x254758,roughness:.18,metalness:.29}),ridge=new T.MeshStandardMaterial({color:0x39596a,roughness:.21,metalness:.32})
let lit=[],drops=[],draft=[],city=group()
function house(x,z,y,s,floors){
 let g=group(city);g.position.set(x,y,z);g.scale.setScalar(s)
 for(let k=0;k<floors;k++){
 let u=k*1.96,w=3.46-.36*k
 B(0x301f29,0,u-.94,0,w*1.6,1.96,3,g)
 B(0x0d2434,0,u,0,w*2,.32,4,g)
 for(let j=-4;j<=4;j++){let a=w*.162*j;B(rnd()<.58?0xffba66:0xb8633a,a,u-.9,1.52,w*.109,.89,.036,g,true)}
 for(let r of [-1,1]){B(0x0f283b,r*w*.45,u+.63,0,w,.21,4,g).rotation.z=-r*.39
 B(0x0d2737,r*w,u+.27,0,.91,.21,4,g).rotation.z=r*.43}
 B(wood,0,u-.9,1.57,w*1.61,.075,.05,g)
 }
 D(gold,0,floors*1.96-.5,0,.06,1.56,.06,g)
}
for(let j=0;j<16;j++)house(j*5-15,-15-rnd()*10,-7-rnd()*4,.77+rnd()*.65,j%4===0?5:2)
for(let j=0;j<9;j++)house(-9+j*8,-8-rnd()*4,-8-rnd()*2,.93,2)
let glowlight=light(0,3,3,0xffbb71,29)
const env=tex(512,256,c=>{let grad=c.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#172838');grad.addColorStop(.25,'#95bed4');grad.addColorStop(.6,'#384461');grad.addColorStop(1,'#08132c');c.fillStyle=grad;c.fillRect(0,0,512,256);for(let j=0;j<16;j++){c.fillStyle='#ffb164';c.fillRect(rnd()*512,114,7,24)}})
env.mapping=T.EquirectangularReflectionMapping;slate.envMap=ridge.envMap=env
for(let [i,a] of roofs.entries()){
 let w=a.end-a.x,g=group();g.position.set(a.x,a.y,0);g.rotation.z=Math.atan(a.s);let l=w*Math.sqrt(1+a.s*a.s)
 let base=B(slate,l/2,-.21,0,l,.32,4.37,g);base.receiveShadow=true
 B(wood,l/2,-4.49,0,l,8,3.26,g)
 for(let k=0;k<3;k++)B(k===1?gold:wood,l/2,-.47-k*.14,1.96,l,.115,.23,g)
 for(let j=.2;j<l;j+=.43){
 let tile=D(ridge,j,-.141,0,.194,4.62,.194,g);tile.rotation.x=PI/2;tile.receiveShadow=true
 ring(0x7395a3,j,-.141,2.31,.138,g);O(gold,j,-.141,2.31,.037,.037,.024,g)
 let o=O(0x8cbfcf,j,-.36,2.31,.017,.24,.017,g,true);drops.push({o,r:rnd()})
 }
 for(let j=.7;j<l;j+=1.24){B(0xffb257,j,-2,1.65,.89,1.88,.06,g,true);for(let v of [-.32,0,.32])B(wood,j+v,-2,1.7,.055,2,.05,g)}
 for(let s of [0,1]){let x=s?l-.26:.27;D(gold,x,.07,0,.048,4.39,.048,g).rotation.x=PI/2;lit.push(lantern(a.x+x,surface(i,a.x+x)-1.45,2,.66))}
}
for(let j=0;j<2;j++){
 let g=group();g.position.set(j?28:8.5,0,-1);draft.push(g)
 for(let k=0;k<28;k++)glow(g,j?0xffac30:0x56ffff,rnd()*7-3.5,rnd()*8-3,rnd()*3-1,.54)
}
for(let j=0;j<2;j++){let x=j?33:23;B(wood,x,6,-2,.25,6,.25);lit.push(lantern(x,4,-1.6,.65))}
tube(scene,0x472323,.035,[23,5.5,-1.8],[28,4.8,-1.8],[33,5.5,-1.8])
for(let j=0;j<6;j++)lit.push(lantern(24+j*1.56,4.72+.04*(j-2.5)**2,-1.84,.32))
house(44,-5,-2.3,1.34,4)
for(let x of [40,45]){B(wood,x,.1,-1.2,.24,4.5,.24);lit.push(lantern(x,1.8,-1.12,.72))}
let lightning=group()
tube(lightning,new T.MeshBasicMaterial({color:0xe5faff}),.056,[0,17,-12],[1,13,-12],[.26,11,-12],[1.41,11.4,-12],[1,8,-12],[2,5,-12])
let ribbon=group()
for(let j=0;j<24;j++){let s=j%2?1:-1;B(0xffdc80,s*.18,0,0,.41,.046,.04,ribbon,true).rotation.z=-s*.61}
let windPower=0
function weather(t,x,y){
 sky.position.x=x*.84;sun.position.set(x-6,y+12,7);sun.target.position.set(x,y,0);glowlight.position.set(x,y+3,3.1)
 let f=t%9.1;flash.intensity=7*(max(0,1-abs(f-2.53)*15)+.67*max(0,1-abs(f-2.77)*10));lightning.visible=flash.intensity>.4;lightning.position.x=x+6
 for(let j=0;j<rain.length;j+=6){let v=((j*1.987-t*(13+j%7))%24+24)%24-10;rain[j]=x+((j*1.972+v*.13)%42+42)%42-21;rain[j+1]=v;rain[j+2]=j*1.72%12-7;rain[j+3]=rain[j]+.086;rain[j+4]=v+.54;rain[j+5]=rain[j+2]}rg.attributes.position.needsUpdate=true
 for(let {o,r} of drops){let a=(t*(1.15+r)+r)%1;o.position.y=-.36-a*a*6;o.scale.y=.04+a*.56}
 lit.forEach((g,i)=>g.rotation.z=.079*sin(t*2+i)+windPower*.032)
 draft.forEach((g,i)=>g.children.forEach((o,j)=>{o.position.y=((t*(i?2.7:1.8)+j*.56)%9)-3;o.material.opacity=i?.37:windPower?.9:.08}))
 ribbon.children.forEach((o,j)=>{o.position.x=(j<12?7.5:28.6)+(j%2?.17:-.17);o.position.y=((t*2+(j>>1)*.95)%5.7)-1;o.visible=j<12?windPower>0:true})
}
