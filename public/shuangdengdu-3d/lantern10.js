// A fish lantern travels with the players until the fishmonger receives it.
function fishLamp10(g){
 const lamp=group(g)
 orb(lamp,0xff862f,0,0,0,.42,.29,.24,true)
 for(let j=-1;j<=1;j++){
  let rim=obj(lamp,hoop,0xad3721,j*.164,0,0,.225,.276,.252)
  rim.rotation.y=PI/2
 }
 for(let s of [-1,1]){
  orb(lamp,0xffd477,-.51,.097*s,0,.227,.102,.071,true).rotation.z=-.48*s
  orb(lamp,inkSea10.getHex(),.235,.045,s*.188,.063)
 }
 beam(lamp,0xd87521,.028,V(0,.26,0),V(0,.52,0))
 for(let j=-1;j<=1;j++)box(lamp,silk10,j*.037,-.42,0,.025,.31,.026)
 glow(lamp,0xff8c36,0,0,0,1.74,.36)
 return lamp
}
const fishGift10=fishLamp10(city10),prize10=group(craft,-1.34,.93,-1.11)
for(let j=0;j<2;j++){
 const cord=group(prize10,j*.17,0,0)
 for(let k=0;k<6;k++)orb(cord,k%2?ivory:foam9,0,-.081*k,0,.059,.057,.059,true)
}
const splashes10=dive10.map(()=>Array.from({length:22},()=>orb(abyss10,0xb2f5ff,0,0,0,.045,.067,.045,true)))
function gifts10(){
 prize10.visible=!!(tideLog.market&4)
 fishGift10.visible=true
 if(tideLog.market===2){
  const p=dive10[0]
  fishGift10.position.set(p.x+6+.82,p.y+26.11,p.z+65)
 }else fishGift10.position.set(tideLog.market&4?5.47:-5.52,2.21+.07*sin(t*3),1.46)
 if(spoken?.channel==='sea'&&+spoken.id[0]>=2)fishGift10.visible=false
 fishGift10.rotation.z=.16*sin(t*2)
 splashes10.forEach((list,i)=>list.forEach((o,j)=>{
  let q=(airtime10-1.11)*1.53,p=dive10[i]
  o.visible=q>=0&&q<1
  if(o.visible)o.position.set(p.x+q*sin(j*7)*2,4*q*(1-q)*(1+sin(j)),p.z+q*cos(j*7)*2)
 }))
}
