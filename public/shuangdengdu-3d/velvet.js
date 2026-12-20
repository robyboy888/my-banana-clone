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
 let u=5+j*17.374%22,k=Math.floor(u)*33,ang=j*2.39996
 let y=a.getY(k)-1.31,x=a.getX(k+8)*sin(ang),z=a.getZ(k)*cos(ang)
 if(z>.28&&y<.27)continue
 let f=1.024+.021*sin(j*47)
 v.push(x*.99,y,z*.99,x*f,y*f-.009,z*f)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 head.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0xfff4d9,transparent:true,opacity:.32,depthWrite:false})))
}
const fur=plush(0xffefd7)
function bunny(i){
 let root=group(),body=group(root),head=group(body),cloth=plush(i?0x009aa3:0xd8311c),arms=[],legs=[],eyes=[],ears=[]
 head.position.y=1.28
 loft(body,cloth,[[.01,.24,.01],[.36,.3,.3],[.45,.46,.38],[.393,.71,.35],[.32,.93,.28],[.04,1.02,.04]])
 loft(head,fur,[[.01,-.42,.01],[.33,-.368,.315],[.574,-.19,.478],[.591,.06,.513],[.496,.335,.436],[.27,.482,.25],[.01,.532,.01]])
 for(let s of [-1,1]){
 let e=group(head);ears.push(e);e.position.set(s*.205,.31,0)
 loft(e,fur,[[.04,0,.04],[.15,.29,.11],[.143,.65,.112],[.09,.84,.068],[.003,.9,.003]])
 O(0xff987c,0,.47,.084,.087,.326,.042,e)
 let eye=group(head);eyes.push(eye);eye.position.set(.22*s,-.061,.474)
 O(0x25111e,0,0,0,.096,.123,.055,eye);O(0xffffff,-.024,.036,.052,.03,.03,.012,eye,true);O(0xffffff,.032,-.035,.052,.012,.012,.008,eye,true)
 O(0x694231,0,-.01,.036,.078,.089,.029,eye)
 O(0x27172c,0,.012,.056,.062,.074,.018,eye)
 O(0xfff6da,-.028,.04,.076,.027,.029,.008,eye,true)
 O(0xffc88c,.032,-.04,.073,.011,.01,.006,eye,true)
 
 O(0xff9d84,.337*s,-.145,.382,.086,.044,.034,head);O(ivory,.065*s,-.183,.46,.084,.056,.039,head)
 let a=group(body);arms.push(a);a.position.set(.33*s,.82,0);O(cloth,.075*s,-.15,0,.139,.23,.145,a);O(fur,.084*s,-.35,0,.115,.12,.122,a)
 let foot=group(root);legs.push(foot);foot.position.set(s*.194,.15,0);O(fur,0,.02,.067,.17,.168,.241,foot);O(0x76402b,0,-.086,.07,.173,.068,.246,foot)
 }
 // Short tapered fibres follow the cheek surface.
 let points=[]
 for(let j=0;j<2600;j++){let a=rnd()*PI*2,v=rnd()*.44-.205,r=.57-.8*v*v;let x=r*sin(a),z=.87*r*cos(a);if(z>.23)continue;points.push(x,v,z,x*1.045,v-.018,z*1.045)}
 let fuzz=new T.BufferGeometry();fuzz.setAttribute('position',new T.Float32BufferAttribute(points,3));head.add(new T.LineSegments(fuzz,new T.LineBasicMaterial({color:ivory,transparent:true,opacity:.12,depthWrite:false})))
 O(0x722e30,0,-.126,.513,.05,.032,.027,head);O(fur,0,.45,-.39,.16,.17,.16,body)
 for(let j=0;j<3;j++)O(j===1?gold:cloth,0,.885+j*.046,0,.438,.062,.384,body)
 for(let j=0;j<4;j++)O(gold,-.1+j*.064,.77-j*.104,.356,.034,.034,.024,body)
 for(let j=0;j<13;j++){let a=j*PI*2/13;O(cloth,.365*sin(a),.39,.307*cos(a),.096,.151,.09,body)}
 for(let j=0;j<5;j++)O(i?0x00b9b9:0xea3115,.092*sin(j*1.257),.235+.092*cos(j*1.257),.13,.067,.068,.05,ears[i])
 O(gold,0,.235,.18,.05,.05,.05,ears[i])
 root.traverse(o=>{if(o.isMesh)o.castShadow=true})
 return(p,t)=>{let stride=sin(p.phase)*p.walk,air=p.h>.01,reach=sin(p.grip*PI),squat=p.land
 root.position.set(p.x,p.h+.02,p.z);root.rotation.y+=Math.atan2(sin(p.face-root.rotation.y),cos(p.face-root.rotation.y))*.32
 body.position.y=.03*abs(stride)+.018*sin(t*3)-.095*squat;body.rotation.x=.18*reach+.16*squat+.07*p.walk;head.rotation.x=-.42+.08*sin(t*2)
 for(let j=0;j<2;j++){let s=j?1:-1;legs[j].position.z=s*stride*.245;legs[j].position.y=.15+(air?.12:max(0,s*stride)*.14);arms[j].rotation.x=-1.6*reach+.65*s*stride;arms[j].rotation.z=s*(air?1.28:.13+.2*reach);ears[j].rotation.z=s*(.16+.11*squat+.06*sin(6*t+j));ears[j].rotation.x=-.1-.25*p.walk+.17*sin(t*4)*p.walk;eyes[j].scale.y=abs(sin(t*1.25+i+.5))<.048?.12:1}
 }
}

