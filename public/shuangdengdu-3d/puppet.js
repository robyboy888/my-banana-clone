// Continuous lofts with elliptical sections and a procedural nap.
function loft(parent,m,sections,x=0,y=0,z=0){
 let v=[],uv=[],ix=[],n=32,curve=new T.CatmullRomCurve3(sections.map(a=>new T.Vector3(...a))),l=32
 for(let j=0;j<=l;j++){let a=curve.getPoint(j/l)
 for(let i=0;i<=n;i++){let t=i*2*PI/n;v.push(a.x*sin(t),a.y,a.z*cos(t));uv.push(i/n,j/l);let k=j*(n+1)+i;if(i<n&&j<l)ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}}
 let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return make(geo,m,x,y,z,1,1,1,parent)}
const nap=tex(512,512,c=>{c.fillStyle='#eee6dd';c.fillRect(0,0,512,512);for(let j=0;j<60000;j++){c.fillStyle=j%2?'#ffffff85':'#9564564a';c.fillRect(rnd()*512,rnd()*512,1,3+rnd()*6)}})
const weave=tex(512,512,c=>{
 c.fillStyle='#f6eee4';c.fillRect(0,0,512,512)
 for(let y=0;y<512;y+=4)for(let x=0;x<512;x+=8){
 c.fillStyle='#99565749';c.fillRect(x+y%8,y,4,2)
 c.fillStyle='#ffffff';c.fillRect(x+y%8,y+2,4,1)}
})
function plush(c){
 let hair=c===0xffefd7,map=hair?nap:weave
 return new T.MeshPhysicalMaterial({color:hair?0xfff6e6:c,map,bumpMap:map,bumpScale:hair?.008:.016,roughness:hair?.84:.69,sheen:1,sheenColor:new T.Color(hair?0xffeddb:0xefaa8b)})
}
function downy(head,mesh){
 const a=mesh.geometry.attributes.position,v=[]
 for(let j=0;j<9300;j++){
 let u=8+j*17.374%21,k=Math.floor(u)*33,ang=j*2.39996,frac=u%1
 let sample=(axis,offset=0)=>mix(a[axis](k+offset),a[axis](k+33+offset),frac)
 let y=sample('getY')-1.31,x=sample('getX',8)*sin(ang),z=sample('getZ')*cos(ang)
 if(z>.12&&y<.27)continue
 let f=1.016+.011*sin(j*47)
 v.push(x*.99,y,z*.99,x*f,y*f-.009,z*f)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 head.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0xfff4d9,transparent:true,opacity:.19,depthWrite:false})))
}
const fur=plush(0xffefd7)
const sat=x=>min(1,max(0,x)),mix=(x,y,k)=>x+(y-x)*k
function puppet(id){
 const root=group(),bones=[],rest=[],skin=[],cloth=plush(id?0x009796:0xd6321d),limbs=[],faceParts=[]
 function joint(name,parent,x,y,z){
 let a=new T.Bone;a.name=name;parent.add(a);let v=new T.Vector3(x,y,z);a.position.copy(v);if(parent!==root)a.position.sub(rest[parent.idx]);a.idx=bones.length;bones.push(a);rest.push(v);return a}
 const pelvis=joint('hips',root,0,.41,0),spine=joint('spine',pelvis,0,.58,0),chest=joint('chest',spine,0,.8,0),neck=joint('neck',chest,0,.98,0),head=joint('head',neck,0,1.31,0),jaw=joint('jaw',head,0,1.15,.39),tail=joint('tail',pelvis,0,.46,-.35)
 function bind(o,chain){
 let g=o.geometry.clone();o.updateMatrix();g.applyMatrix4(o.matrix);root.remove(o)
 let ids=[],w=[],p=g.attributes.position
 for(let j=0;j<p.count;j++){
 let y=p.getY(j),k=0
 while(k<chain.length-2&&y>rest[chain[k+1].idx].y)k++
 let l=chain[k].idx,r=chain[k+1].idx,t=sat((y-rest[l].y)/(rest[r].y-rest[l].y));t=t*t*(3-2*t)
 ids.push(l,r,0,0);w.push(1-t,t,0,0)}
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4))
 let m=new T.SkinnedMesh(g,o.material);m.frustumCulled=false;root.add(m);skin.push(m);return m}
 bind(loft(root,cloth,[[.03,.29,.03],[.41,.34,.34],[.45,.48,.39],[.39,.72,.34],[.34,.89,.28],[.04,.97,.04]]),[pelvis,spine,chest,neck])
 let skull=bind(loft(root,fur,[[.01,-.42,.01],[.33,-.368,.315],[.574,-.19,.478],[.591,.06,.513],[.496,.335,.436],[.27,.482,.25],[.01,.532,.01]],0,1.31),[neck,head])
 downy(head,skull)
 O(fur,0,0,-.07,.165,.165,.17,tail)
 for(let j=0;j<3;j++)O(j===1?gold:cloth,0,.056+j*.043,0,.423,.059,.37,chest)
 for(let j=0;j<3;j++)O(gold,.066*j-.08,.18-.102*j,.365,.031,.034,.025,spine)
 O(gold,0,.088,.38,.077,.077,.042,chest)
 let belt=ring(gold,0,-.016,0,.424,pelvis);belt.rotation.x=PI/2;belt.scale.y*=.83
 let mouth=O(0x571428,0,-.066,.069,.105,.048,.024,jaw)
 let geo=mouth.geometry=ball.clone(),base=geo.attributes.position
 geo.morphAttributes.position=['smile','gasp','frown'].map((n,k)=>{let a=base.clone();a.name=n;for(let j=0;j<a.count;j++){let x=a.getX(j),y=a.getY(j);a.setXY(j,x*[1.19,.69,.88][k],y*[.55,1.64,.39][k]+x*x*[1.12,0,-.86][k])}return a});mouth.updateMorphTargets()
 O(0xa54a48,0,-.144,.51,.045,.031,.027,head)
 for(let i=0;i<2;i++){
 let s=i?1:-1,side=i?'R':'L',bone=(n,...v)=>joint(side+'.'+n,...v)
 let ear=bone('ear',head,s*.205,1.63,0),tip=bone('earEnd',ear,s*.205,2.11,0)
 bind(loft(root,fur,[[.056,0,.046],[.145,.27,.123],[.145,.64,.114],[.082,.815,.06],[.003,.87,.003]],s*.205,1.63),[head,ear,tip])
 bind(O(0xff9685,s*.205,2.065,.089,.086,.31,.044,root),[ear,tip])
 if(i===id){for(let j=0;j<5;j++)O(cloth,.083*sin(1.257*j),.19+.081*cos(1.257*j),.118,.066,.069,.044,ear);O(gold,0,.19,.161,.043,.053,.043,ear)}
 let arm=bone('shoulder',chest,s*.355,.81,0),elbow=bone('elbow',arm,s*.416,.61,0),hand=bone('wrist',elbow,s*.415,.406,.025)
 bind(loft(root,cloth,[[.08,.39,.08],[.133,.48,.136],[.123,.655,.123],[.123,.782,.13],[.036,.88,.046]],s*.395,0),[hand,elbow,arm])
 let cuff=ring(gold,0,.064,0,.125,hand);cuff.rotation.x=PI/2
 O(fur,0,-.044,.014,.112,.126,.129,hand);O(fur,-.064,-.022,.107,.052,.06,.052,hand)
 let hip=bone('hip',pelvis,s*.19,.416,0),knee=bone('knee',hip,s*.19,.26,.018),foot=bone('ankle',knee,s*.19,.134,0)
 bind(O(fur,s*.19,.28,0,.142,.218,.14,root),[foot,knee,hip])
 O(fur,0,.018,.082,.169,.14,.233,foot);O(0x643220,0,-.07,.082,.173,.063,.234,foot)
 let eye=bone('eye',head,s*.222,1.251,.476)
 O(0x321926,0,0,0,.097,.123,.058,eye);O(0xfff9de,-.026,.041,.053,.032,.034,.014,eye,true);O(0xffe6ca,.034,-.033,.054,.012,.013,.007,eye,true)
 O(0x694231,0,-.01,.036,.078,.089,.029,eye)
 O(0x27172c,0,.012,.056,.062,.074,.018,eye)
 O(0xfff6da,-.028,.04,.076,.027,.029,.008,eye,true)
 O(0xffc88c,.032,-.04,.073,.011,.01,.006,eye,true)
 
 let brow=O(0xc98f74,s*.221,.114,.446,.051,.01,.012,head)
 O(0xff9c93,s*.356,-.155,.385,.093,.043,.026,head);O(fur,s*.046,-.175,.462,.058,.036,.023,head)
 limbs.push({s,ear,tip,arm,elbow,hand,hip,knee,foot,eye,brow})
 }
 root.updateMatrixWorld(true);let rig=new T.Skeleton(bones);skin.forEach(o=>o.bind(rig));root.traverse(o=>{if(o.isMesh)o.castShadow=true})
 let mood=[0,0,0,0,0],previous=0
 function animate(p,t,dt){
 let tune=1-Math.exp(-dt*12),goal=p.emotion||[0,0,0,0,0]
 mood=mood.map((v,i)=>mix(v,goal[i],tune))
 let [smile,fear,effort,ouch,sleep]=mood,run=p.run,hop=sat(p.h),stride=sin(p.phase)*run
 root.position.set(p.x,.025+p.h,p.z);root.rotation.y+=Math.atan2(sin(p.yaw-root.rotation.y),cos(p.yaw-root.rotation.y))*tune
 pelvis.position.y=.41+.059*abs(stride)-.118*p.land-.07*ouch+.012*sin(t*4)
 spine.rotation.x=.2*run+.23*p.land-.12*fear;chest.rotation.y=.18*stride;neck.rotation.x=-.17*run-.13
 head.rotation.x=-.13+.08*sin(t*3)-.11*fear+.33*sleep;head.rotation.y=mix(head.rotation.y,p.look*.35,tune*.62);head.rotation.z=(id?-1:1)*(.063*smile+.027*sin(t*2+id))-.14*ouch;tail.rotation.x=.42*sin(t*9)
 jaw.rotation.x=.21*fear+.09*smile;mouth.morphTargetInfluences[0]=smile;mouth.morphTargetInfluences[1]=fear;mouth.morphTargetInfluences[2]=max(ouch,effort)
 for(let {s,ear,tip,arm,elbow,hand,hip,knee,foot,eye,brow} of limbs){
 let a=s*stride;hip.rotation.x=-.87*a-.72*hop;knee.rotation.x=.96*max(0,-a)+.73*hop+.35*p.land;foot.rotation.x=-.36*knee.rotation.x
 arm.rotation.x=.91*a-.93*p.use-.56*fear;arm.rotation.z=s*(.16+hop*1.1+.42*smile+.72*p.use);elbow.rotation.x=-.35*run-.84*p.use-.33*effort;hand.rotation.z=s*.27*p.use
 ear.rotation.z=-s*(.19+.057*sin(t*4+id+s*.39)+.09*fear+.72*sleep+.47*ouch);ear.rotation.x=-.54*run+.2*fear+.18*p.land;tip.rotation.z=mix(tip.rotation.z,-s*(.064*sin(t*4+id-.82)+.13*smile),tune*.6);tip.rotation.x=-.2+.18*sin(9*t+s)*run-.41*sleep
 let blink=max(0,1-abs(((t+.33*id+.8)%3.22)-1.61)*15)
 eye.scale.y=max(.065,(1-blink)*(1+.22*fear-.14*smile-.32*effort-.96*max(sleep,ouch)));eye.rotation.y=.36*p.look
 brow.rotation.z=s*(.39*effort-.46*fear-.32*ouch);brow.position.y=.127+.055*fear-.035*effort;brow.position.z=.48-.017*fear
 }
 }
 return {root,rig,skin,mouth,animate}
}
