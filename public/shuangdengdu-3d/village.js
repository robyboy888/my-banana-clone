let speakerIndex=0,returnTime=-1,letter=0,portrait=false,speaking=null,talkLeft=0,reply=''
const people=[],names=['阿棠','鲁七','阿绫'],homes=[town,ports[0].g,ports[1].g]
const errands=['潮生集 · 找灯匠阿棠','松风岛 · 把灯骨交给鲁七','霞织岛 · 请阿绫缝好帆灯','潮生集 · 把帆灯带给阿棠','归帆灯已亮']
const speech=[
 ['阿棠：爹的船今晚归港。能请鲁七修好这副灯骨吗？','阿棠：松风岛的鲁七，认得这道旧榫。','阿棠：阿绫的帆布，连海风都吹不破。','阿棠：是爹的船！他看见咱们的灯了！','阿棠：爹说，远远就认出了那道红边。'],
 ['鲁七：这把刨子，还是阿棠爹送我的。','鲁七：榫头合上了。去霞织岛，让阿绫蒙上帆布吧。','鲁七：阿绫在东边的霞织岛，别让灯骨沾水。','鲁七：快把新灯送到潮生集去吧。','鲁七：老伙计平安回来了。明早一起喝茶！'],
 ['阿绫：我在给归航的船留一块红帆。','阿绫：先让鲁七补好灯骨，我再裁布。','阿绫：缝好啦！红边朝海，快送回潮生集。','阿绫：快去吧，阿棠还在码头等着呢。','阿绫：下次出海，我也想去看看那座王城。']
]
const tasks=['挑灯','刨木','理线']
function resident(i){
 const home=homes[i],root=group(home),body=group(root,0,.6,0),face=group(body,0,1.03,0)
 const coat=[0xb6332e,0x164953,0x6b356b][i],skin=[0xffcd96,0xd38b5b,0xffd6ab][i]
 const legs=[],hands=[]
 for(let s of [-1,1]){
  const foot=group(root,s*.145,.61,0);legs.push(foot)
  obj(foot,cyl,0x26303b,0,-.23,0,.119,.48,.119);orb(foot,0x382738,0,-.47,.07,.14,.117,.21)
  const arm=group(body,s*.32,.5,0);hands.push(arm)
  orb(arm,coat,0,-.2,0,.135,.31,.13)
  orb(arm,skin,0,-.49,0,.103)
  orb(face,0x231623,s*.142,0,.351,.043,.063,.035)
  orb(face,ivory,s*.139,.022,.38,.014)
  orb(face,0xff896d,s*.23,-.082,.297,.06,.023,.025)
  orb(face,skin,s*.385,-.064,0,.063,.09,.064)
 }
 obj(body,new T.CylinderGeometry(.29,.44,.83,20),coat,0,.163,0)
 obj(body,cyl,gold,0,.12,0,.382,.073,.382)
 box(body,ivory,0,.432,.306,.14,.44,.04).rotation.z=-.61
 orb(face,skin,0,0,0,.403,.415,.38)
 orb(face,0x251c29,0,.166,-.04,.428,.354,.397)
 const mouth=orb(face,0x8c4239,0,-.133,.353,.063,.024,.024)
 if(i===1){
  obj(face,cone,0xc98b39,0,.46,0,.638,.31,.638)
  orb(face,0x403637,0,-.29,.18,.258,.199,.221)
  box(hands[0],wood,0,-.45,.1,.095,.84,.098)
  box(hands[0],0x344453,0,-.06,.1,.42,.21,.22)
 }else{
  orb(face,0x251c29,.16,.47,-.094,.21)
  for(let j=0;j<5;j++)orb(face,i?0xf388df:gold,.277+.083*sin(j*1.257),.35+.08*cos(j*1.257),.235,.06)
  if(!i)lamp(hands[0],0,-.79,.06,.22)
  else obj(hands[0],cyl,0xfda768,0,-.53,.12,.132,.51,.132).rotation.z=1.2
 }
 const mark=obj(root,new T.OctahedronGeometry(.13),gold,0,2.7,0,1,1.62,1,true)
 const shade=orb(root,new T.MeshBasicMaterial({color:0x210e13,transparent:true,opacity:.26,depthWrite:false}),0,.01,0,.46,.012,.32)
 root.position.set(2.8,.09,1)
 return {root,body,face,legs,hands,mark,mouth,i,mode:'',x:3,z:1}
}
for(let i=0;i<3;i++)people.push(resident(i))
const festival=group(town)
for(let j=0;j<11;j++){
 let x=(j-5)*1.14,y=3.6+.034*x*x
 lamp(festival,x,y,3.42,.225,j%2?0xff9836:0xf64025)
 glow(festival,0xff9024,x,y,3.42,1.46)
 if(j<10)beam(festival,wood,.028,V(x,y+.26,3.42),V(x+1.14,3.86+.034*(x+1.14)**2,3.42))
}
batch(festival)
function localPerson(){return land?people[port?port[3]:0]:null}
function closeBy(n){return n&&walkers.some(w=>Math.hypot(w.x-n.root.position.x,w.z-n.root.position.z)<2.64)}
function speak(){
 let n=localPerson()
 if(!n||arrival||depart||!closeBy(n)){say(errands[letter]+' · 靠近居民按 T',2.4);return}
 if(talkLeft>0)return
 const dist=w=>Math.hypot(w.x-n.root.position.x,w.z-n.root.position.z)
 speakerIndex=!solo&&dist(walkers[1])<dist(walkers[0])?1:0
 const before=letter;
 speaking=n;talkLeft=4.8;reply=speech[n.i][letter]
 if(n.i!==[0,1,2,0][letter]&&letter<4&&rainfall>.3)reply=['阿棠：雨打灯纸，像不像小鱼在啄米？','鲁七：等雨歇了再上桐油。你们也歇会儿。','阿绫：雨来了，快帮我看着这几匹布。'][n.i]
 if(n.i===[0,1,2,0][letter]){
  letter++;note(392+letter*88)
  if(letter===4){returnTime=t;const reward=min(3,8-planks);planks+=reward;charm=true;reply+='　平安结'+(reward?'、杉木 +'+reward:'')}
  save()
 }
 if(before===3&&letter===4){premiere(true);return}
 say(reply,4.8);residentVoice(n,before)
}
const skiff=group(surface)
obj(skiff,stone,wood,0,.06,0,1.42,.72,3.67)
box(skiff,gold,0,.52,0,2.23,.14,4.55)
box(skiff,wood,0,.63,0,2.18,.16,4.51)
for(let s of [-1,1]){
 beam(skiff,wood,.07,V(s,0,1.53),V(s,3.2,1.53))
 lamp(skiff,s,2.62,1.53,.32)
 glow(skiff,0xff8c38,s,2.62,1.53,2.33)
}
for(let j=0;j<11;j++)box(skiff,j%2?red:0xf5763d,j*.24-1.2,3.26-j**2*.001,1.12,.24,.15,2.52)
orb(skiff,teal,0,1.26,-1.07,.38,.65,.31)
orb(skiff,0xffbe8a,0,2,-1.07,.32,.36,.32)
obj(skiff,cone,0xc59052,0,2.37,-1.07,.61,.36,.61)
for(let s of [-1,1])orb(skiff,wood,s*.115,2.01,-1.37,.04)
const welcome=group(skiff,-.28,1.55,-1.07)
box(welcome,teal,0,.29,0,.2,.67,.24);orb(welcome,0xffbe8a,0,.71,0,.14)
for(let s of [-1,1]){
 for(let j=-2;j<2;j++)beam(skiff,0x9d4729,.069,V(s*1.08,.94,j),V(s*1.08,.94,j+1))
 for(let j=-2;j<3;j++)beam(skiff,wood,.05,V(s*1.08,.62,j),V(s*1.08,.95,j))
 obj(skiff,cyl,0xba8142,s*.76,1.06,.61,.26,.72,.26)
 obj(skiff,cyl,0x6d4023,s*.76,1.34,.61,.28,.069,.28)
}
orb(skiff,0x3b291d,0,1.84,-1.28,.206,.146,.12)
function daily(dt){
 talkLeft=max(0,talkLeft-dt)
 if(!talkLeft||speaking!==localPerson()||!land||(speaking&&!closeBy(speaking))){speaking=null;talkLeft=0}
 festival.visible=letter===4
 skiff.visible=festival.visible
 if(skiff.visible){
  let q=returnTime<0?1:clamp((t-returnTime)/6,0,1)
  skiff.position.set(17+8*(1-q),.16+.17*sin(t),5.8+14*(1-q)**2)
  skiff.position.y+=wave(skiff.position.x,skiff.position.z,t)*.78;skiff.rotation.set(.04*sin(t),.42+.42*q,.04*cos(t))
  welcome.rotation.z=.48+.48*sin(t*5)
 }
 for(let n of people){
  let {i,root,legs,hands,face,body}=n
  const evening=nightfall>.55,hide=rainfall>.27
  const schedule=Math.floor((t+i*6)/(8+i))%4
  const route=[[-3.5,-.77],[2.88,.63],[3.2,2.76],[-2.72,1.55]]
  const [x,z]=hide?[i===1?-3.6:3.67,-1.28]:evening?[-3.25+i*.57,2.6]:route[(schedule+i)%4]
  const dx=x-root.position.x,dz=z-root.position.z,d=Math.hypot(dx,dz),chat=speaking===n
  const walk=!chat&&d>.08
  if(walk){
   let step=min(d,dt*(.87+.13*i))
   root.position.x+=dx/d*step;root.position.z+=dz/d*step
  }
  n.mode=chat?'交谈':walk?'散步':hide?'避雨':evening?'望海':tasks[i]
  const a=chat?Math.atan2(walkers[speakerIndex].x-root.position.x,walkers[speakerIndex].z-root.position.z):walk?Math.atan2(dx,dz):.27*sin(t+i)
  root.rotation.y+=Math.atan2(sin(a-root.rotation.y),cos(a-root.rotation.y))*min(1,dt*6)
  root.visible=land?localPerson()===n:D(homes[i].position.x,homes[i].position.z)<36
  body.position.y=.59+.022*sin(t*(walk?14:3)+i)
  face.rotation.x=.065*sin(t*(chat?8:2)+i)
  n.mouth.scale.y=chat&&!spoken?.035+.023*sin(t*17):.018
  n.mark.visible=!chat&&[0,1,2,0][letter]===i;n.mark.rotation.y=t*1.6;n.mark.position.y=2.62+.11*sin(t*3)
  hands.forEach((h,j)=>{
   legs[j].rotation.x=walk?.57*sin(7*t+j*PI):0
   h.rotation.x=walk?-legs[j].rotation.x:chat?-.94+.27*sin(t*5+j):j?-.36:-.91+.49*sin(t*(i+2))
  })
 }
}
function residentHUD(){
 const n=localPerson()
 if(n&&!arrival&&!depart){
  $('bearing').textContent=names[n.i]+' · '+n.mode+(speaking?'':closeBy(n)?'　T 交谈':'　靠近按 T')
  $('keys').innerHTML+='<br>灯信　'+errands[letter]
 }
}
