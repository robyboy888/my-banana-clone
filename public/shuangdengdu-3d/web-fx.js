function webWorld(river){
 const root=new T.Group;S.add(root)
 const lamp=new T.MeshBasicMaterial({color:0xffda77}),redGlass=new T.MeshBasicMaterial({color:0xff6238})
 const bead=new T.SphereGeometry(1,9,6),cube=new T.BoxGeometry(),cloth=new T.CylinderGeometry(.145,.294,.76,9)
 const goldLeaf=new T.MeshStandardMaterial({color:0xcb8439,metalness:.43,roughness:.4})
 const hair=new T.MeshStandardMaterial({color:0x211a2a}),skin=new T.MeshStandardMaterial({color:0xffc18a})
 let seed=27242
 const dice=()=>((seed=seed*16807%2147483647)/2147483647)
 let crowd=[],sails=[],tiles=new Map()
 function thing(g,geo,m,x,y,z,a,b,d){
 let o=new T.Mesh(geo,m);g.add(o);o.position.set(x,y,z);o.scale.set(a,b,d);return o}
 const brocade=[0xb14339,0x26505b,0x99475f,0xd18643,0x236961].map(color=>new T.MeshStandardMaterial({color,roughness:.85}))
 if(river){
 for(let i=0;i<44;i++){
 let s=i%2?1:-1,g=new T.Group;root.add(g)
 let m=brocade[i%5]
 thing(g,cloth,m,0,.57,0,1,1,1)
 thing(g,bead,goldLeaf,0,.72,0,.222,.032,.222)
 thing(g,bead,skin,0,1.136,0,.206,.251,.209)
 thing(g,bead,hair,0,1.26,-.036,.223,.153,.22)
 thing(g,bead,hair,0,1.43,-.066,.092,.123,.11)
 for(let a of [-1,1]){
 thing(g,bead,hair,a*.085,1.123,.193,.021,.027,.021)
 thing(g,cube,m,a*.218,.741,.06,.128,.398,.14).rotation.z=.31*a
 }
 let legs=[-1,1].map(a=>thing(g,cube,hair,a*.102,.159,0,.113,.33,.165))
 if(i%3===0)thing(g,bead,lamp,.31,.48,.132,.136,.163,.127)
 crowd.push({g,s,x:s*(7.85+dice()*.32),z:dice()*172,legs})
 }
 for(let k=0;k<6;k++){
 let g=new T.Group;root.add(g);let a=k%2?-1:1
 for(let j=-4;j<=4;j++){
 thing(g,cube,goldLeaf,j*.36,.08*j*j,0,.382,.055,.056).rotation.z=j*.36
 if(!(j%2))thing(g,bead,k%2?lamp:redGlass,j*.36,.08*j*j-.19,0,.121,.193,.12)
 }
 sails.push({g,a})
 }
 }
 const dustGeo=new T.BufferGeometry,arr=new Float32Array(330*3)
 for(let i=0;i<arr.length;i+=3){arr[i]=dice()*30-15;arr[i+1]=dice()*10;arr[i+2]=dice()*49-40}
 dustGeo.setAttribute('position',new T.BufferAttribute(arr,3))
 let dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffcd83,size:.057,depthWrite:false,transparent:true,opacity:.76}))
 root.add(dust)
 let blink=new T.PointLight(0xffbb68,1.1,7);root.add(blink)
 return (t,z,j)=>{
 for(let [i,p] of crowd.entries()){
 let travel=(p.z+t*.51*p.s+1700)%170
 p.g.visible=Math.abs(travel+z)<38&&j<3
 p.g.position.set(p.x,1.13+.026*Math.abs(Math.sin(t*4+i)),-travel)
 p.g.rotation.y=p.s>0?2.96:.14
 p.legs[0].rotation.x=.46*Math.sin(t*5+i);p.legs[1].rotation.x=-p.legs[0].rotation.x
 }
 for(let [i,p] of sails.entries()){
 p.g.position.set(p.a*(6.56+.23*Math.sin(t+i)),4.7+.24*Math.sin(i+t*1.92),-([258,289,353,515,588,671][i]))
 p.g.rotation.z=.12*Math.sin(t+i)
 }
 dust.position.set(Math.sin(.62*t),.72*Math.cos(.4*t),z)
 dust.material.color.setHex(j===4?0xd5f5ff:j===3?0xd1ff91:0xffd48e)
 dust.material.size=j===4?.102:.052
 blink.position.set(2.2*Math.sin(.7*t),1.92,z-1.55);blink.intensity=1.41+.25*Math.sin(t*3)
 }
}
