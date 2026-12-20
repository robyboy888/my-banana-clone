function surface(){
 const cv=document.createElement('canvas');cv.width=cv.height=512
 const ctx=cv.getContext('2d'),d=ctx.createImageData(512,512)
 let p=0
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
 let u=x*PI/256,v=y*PI/256,grain=sin(48*v+2*sin(3*u+sin(v*5))+sin(u*6+v*13))
 let l=151+grain*21+19*sin(v*32+sin(u*4))+68*(rand()-.5)+9*sin(u*13+v*11)
 d.data.set([l,l,l,255],p);p+=4}
 ctx.putImageData(d,0,0)
 let tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 let m=new T.MeshStandardMaterial({roughness:.81,map:tex,bumpMap:tex,bumpScale:.042})
 m.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec3 wp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
 sh.fragmentShader='varying vec3 wp;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 vec2 st=vec2(wp.x+wp.z,wp.y+.15*wp.z)*vec2(.39,.46);
 float grain=texture2D(map,st).r;
 float mottled=texture2D(map,wp.xz*.23+wp.y*.06).r;
 diffuseColor.rgb*=.48+.79*grain+.27*mottled;
 diffuseColor.rgb*=mix(vec3(.33,.44,.43),vec3(1.),smoothstep(.0,1.3,wp.y));
 diffuseColor.rgb*=.75+.25*smoothstep(.0,.65,mod(wp.y-.1,3.23));
 `)}
 return m
}
function detail(){
 const cone=new T.ConeGeometry(1,1,12),tile=new T.CylinderGeometry(1,1,1,7)
 for(let a of [-1,1]){
 for(let j=-1;j<25;j++){
 let z=-j*7.7,xx=a*7.13
 for(let k=0;k<3;k++)for(let i=0;i<7;i++){
 let v=z+(i-3)*1.1+k%2*.55
 box([0x756875,0x8e8382,0x615860,0x857774][Math.floor(rand()*4)],xx,.18+k*.311,v,.38+rand()*.08,.289,1.072)}
 for(let i of [-1,1]){
 let u=z+i*2.28
 part(tile,wood,6.81*a,.55,u,.135,1.67,.135)
 for(let h of [.73,.79,.85])part(pole,trim,6.81*a,h,u,.156,.044,.156)
 }
 if(j%3==1){
 for(let i=0;i<11;i++)box(0x995833,6.55*a,.79,z+i*.23,1.55,.14,.218)
 part(pole,wood,6.38*a,1.87,z+1,.046,2.26,.046)
 part(cone,j%2?0xad3428:0xc87930,6.38*a,2.86,z+1,1.42,.64,1.42)
 for(let k=0;k<12;k++){
 let q=k*PI/6
 part(pole,trim,6.38*a+.68*cos(q),2.897,z+1+.68*sin(q),.018,1.54,.018,0,-q,1.15)}
 for(let i=0;i<4;i++)part(pole,0x92502c,6.29*a,1.09,z+i*.49,.23,.49,.23)
 }
 if(j%4==2){
 let u=6.54*a
 for(let i=0;i<39;i++){
 let v=z+rand()*3,x=u+rand()*1.85-1
 let h=1.3+rand()*2.21
 for(let k=0;k<5;k++)part(leaf,k%2?0x48704c:0x779358,x+.14*sin(k+i),5.69-k*h/5,v,.075,.44,.105,.25,0,.13)}
 }
 if(j%3==0){
 let c=document.createElement('canvas');c.width=128;c.height=384
 let b=c.getContext('2d');b.fillStyle=j%2?'#922a16':'#20364c';b.fillRect(0,0,128,384);b.strokeStyle=b.fillStyle='#ffdc99';b.lineWidth=4;b.strokeRect(8,8,112,368)
 b.font='bold 81px KaiTi,serif';b.textAlign='center';let word=['茶坊','酒肆','客栈','渡口'][abs(j)%4];b.fillText(word[0],64,166);b.fillText(word[1],64,274)
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 let sign=new T.Mesh(new T.PlaneGeometry(.83,2.49),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));sign.position.set(6.23*a,3.51,z+1.6);sign.rotation.y=-a*.38;S.add(sign)
 box(wood,6.85*a,4.8,z+1.6,2.4,.1,.1)
 }
 }}
}
