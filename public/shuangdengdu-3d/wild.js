function wave(x,z,t){return .11*Math.sin(1.4*x+.7*z+t*2.4)+.055*Math.sin(2.3*z-.75*x+t*3.2)}
function ferryX(z,t){return 8.5*Math.sin(z+t*.64)}
function landscapes(){
 const cone=new T.ConeGeometry(1,1,9)
 for(let ice of [0,1])for(let a of [-1,1]){
 let start=ice?465:225,end=ice?744:455
 for(let d=start;d<end;d+=3.3){
 let x=a*(9.85+rand()*2),z=-d,h=2+rand()*4
 part(leaf,ice?0x476582:0x637961,x,0,z,3.45,h,3.9,rand(),rand())
 part(leaf,ice?0xe6fbff:0x8ebc57,x,h*.66,z,3,.37*h,3.21,.16,rand())
 if(rand()<.34){
 let hh=9+rand()*26
 part(cone,ice?0x405674:0x587f7a,a*23,hh*.36,z,13,hh,14)
 part(cone,ice?0xeaffff:0x507367,a*23,hh*.72,z,4.2,hh*.33,4.7)}
 for(let k=0;k<3;k++){
 let u=x+rand()*2-1,v=z+rand()*3,H=5+rand()*9
 if(ice){
 part(pole,wood,u,H*.4,v,.24,H,.24)
 for(let j=0;j<4;j++){
 let w=1.86-j*.34
 part(cone,0x123745,u,H*(.45+j*.16),v,w,H*.48,w)
 part(cone,0xd4e9fd,u,H*(.49+j*.16),v,w*.88,H*.42,w*.88)}
 }else{
 let lean=a*rand()*.23
 part(pole,0x558645,u,H*.5,v,.13,H,.13,0,0,lean)
 for(let j=1;j<6;j++){
 let y=H*j/6
 part(pole,0xb4b961,u-lean*(y-H*.5),y,v,.149,.09,.149)
 if(j>=3)for(let k of [-1,1])part(leaf,k>0?0x8cba34:0x33754a,u-lean*(y-H*.5)+k*.9,y+.47,v,1.65,.24,.54,rand(),rand(),k*.49)}
 }}
 if(rand()<.3){
 box(wood,6.6*a,.68,z,1.6,.22,2.3);box(wood,6.5*a,1.14,z,.13,2.1,.13)
 lantern(6.5*a,2.36,z,.84,ice?cyan:red)}
 if(!ice)for(let i=0;i<6;i++){
 let xx=a*(5.95+rand()*1.45),zz=z+rand()*3
 part(pole,0x489140,xx,.11,zz,.28,.042,.28)
 if(i===0)orb(0xff95a7,xx,.23,zz,.19,.2,.19)}
 }
 }
 for(let d of [293,384,535,611,680,425,705]){
 for(let a of [-1,1]){
 box(wood,6*a,3.7,-d-5,.62,8,.62);box(trim,6*a,1.2,-d-5,.86,2,.86)
 lantern(a*5.04,5.56,-d-5,1.55,a<0?red:cyan)
 for(let y of [2.45,6,7])box(trim,a*6,y,-d-5,.77,.19,.77)}
 for(let y of [6.6,7.65])box(wood,0,y,-d-5,14.6,.45,.78)
 for(let j=-7;j<=7;j++)box(roof,j,8+.016*j*j,-d-5,1.14,.35,1.81,0,0,.032*j)
 }
}
function makeWild(){
 let locks=[],rafts=[]
 for(let L of levels.slice(3)){
 L.locks.forEach(([z,r,b,order],j)=>{
 let bar=group()
 for(let y of [.52,1.34])box(wood,0,y,0,11.6,.28,.55)
 for(let i=-5;i<=5;i++)box(trim,i,1,0,.16,1.73,.22)
 let spots=[-r,b].map((x,i)=>{
 let pad=group(),c=i?cyan:red
 part(ring,c,0,.22,0,1.1,1.1,1.1,PI/2,0,0,true)
 part(ring,c,0,1.6,-1.8,.88,.88,.88,0,0,0,true)
 let flame=part(new T.OctahedronGeometry(),c,0,1.55,-1.8,.28,.56,.28,0,0,0,true)
 pad.position.set(x,0,-z);return {pad,flame}})
 locks.push({bar,spots,L,j,z})})
 for(let z of L.ferries){
 let boat=group()
 part(leaf,wood,0,.32,0,2.05,.46,.81)
 box(trim,0,.62,0,3.52,.17,1.24)
 for(let a of [-1,1])box(wood,0,.72,a*.57,3.57,.22,.12)
 part(pole,0x234450,0,1.21,0,.31,1.13,.31)
 orb(0xdf9c69,0,1.98,0,.265,.321,.265)
 for(let a of [-1,1])orb(0x181629,a*.088,1.99,.246,.025,.04,.025)
 part(new T.ConeGeometry(.69,.37,18),0xe4ad60,0,2.38,0,1,1,1)
 let oar=part(pole,trim,.78,1,.75,.051,3.7,.051)
 let arm=part(pole,0x29668b,.37,1.46,.27,.124,.85,.124,0,0,1.3)
 part(pole,wood,-1.3,1.15,0,.047,1,.047);orb(0xff9b37,-1.3,1.75,0,.23,.27,.23,0,0,0,true)
 rafts.push({boat,oar,arm,z})}}
 
 let snow=points(Array.from({length:5400},(_,i)=>i%3===0?rand()*21-10:i%3===1?rand()*18:-rand()*47),86,'.72,.91,1.')
 let lines=points(Array.from({length:900},(_,i)=>i%3===0?rand()*12-6:i%3===1?.16:-rand()*14),68,'.68,.94,1.')
 return (G,t)=>{
 let d=G.z,u=G.time
 snow.visible=G.index===4;snow.position.set(sin(t),-((t*1.3)%7),-d+7)
 lines.visible=G.index>=3&&!G.calm;lines.position.set(1.1*sin(.19*d+1.27*u-PI/2),0,3-d)
 if(G.index>=3){
 S.fog.color.set(G.index===3?0x9fbaa2:0x739cc3);sun.color.set(G.index===3?0xffda96:0xbde9ff)
 hemi.color.set(G.index===3?0xf4ffdd:0xc9dfff);dust.position.z=-d+10
 }else{sun.color.set(0xffcc87);hemi.color.set(0xffdeec);dust.position.z=0}
 for(let {bar,spots,L,j,z} of locks){
 let show=G.level===L&&abs(z-d)<66
 bar.visible=show;bar.position.set(0,j<G.stage?5.5:j===G.stage?5.5*ease(G.lift):0,-z-5)
 spots.forEach(({pad,flame},i)=>{pad.visible=show&&j>=G.stage;flame.rotation.y=t*2
 flame.scale.y=.45+(G.stage===j?G.power[i]:0);flame.material.color.set(G.stage===j&&G.power[i]>=1?gold:i?cyan:red)})}
 for(let {boat,oar,arm,z} of rafts){
 boat.visible=abs(z-d)<58
 let x=ferryX(z,u);boat.position.set(x,wave(x,-z,u),-z);boat.rotation.z=.065*sin(t*3)
 oar.rotation.z=.54*sin(u*3);oar.position.x=.81+.23*sin(u*3);arm.rotation.z=1.31+.44*sin(u*3)}
 }}
function guide(G){
 let L=G.level,q=L.locks[G.stage],d=G.z
 if(G.yielding)return '船夫：借过！　纸船已自动让行'
 if(q&&d>q[0]-12){
 if(G.lift)return '双灯合鸣 · 前方吊桥升起'
 let order=q[3]===2?'同时按住':G.power[q[3]]===1?(q[3]?'再点火':'再引水'):(q[3]?'先引水':'先点火')
 if(G.blocked!==null)order='松开 '+(G.blocked?'/' : 'F')+' 再按';let mark=i=>G.power[i]>=1?'✓':abs(abs(G.players[i].x)-q[i+1])<.95?'到位':abs(G.players[i].x)>q[i+1]?'向内':'向岸'
 return order+'　<b>红 F '+mark(0)+'</b>　<i>青 '+(G.solo?'自动':'/')+' '+mark(1)+'</i>'+(d<q[0]?'　距机关 '+Math.ceil(q[0]-d)+' m':'　'+Math.floor(50*(G.power[0]+G.power[1]))+'%')}
 if(L.ferries.some(z=>z>d&&z-d<12))return '前方渡船横穿 · 留意船夫'
 return (G.calm?'青船引水中 · 横流平息':G.solo?'横流区 · 搭档会在机关前引水':'按住 / 引水，可暂时平息横流')+'　｜　机关 '+G.stage+'/'+L.locks.length
}

