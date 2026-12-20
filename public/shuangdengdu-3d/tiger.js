function tiger(){
 let root=group(),h=group(root),body=group(root),eyes=[],ears=[],paws=[],socks=[],c=plush(0xea853a),milk=plush(0xffedc7),stripe=0x733422
 O(c,0,2,-3.9,3.44,2.73,4.22,body)
 loft(h,c,[[.02,-2,.01],[1.81,-1.72,1.31],[2.84,-.91,1.93],[2.83,.64,1.94],[2.12,1.75,1.51],[.88,2.16,.64],[.01,2.2,.01]])
 let lower=O(milk,0,-1.34,1.53,1.22,.59,.6,h)
 O(0x651c25,0,-1.17,1.952,.74,.36,.267,h)
 O(0xff816f,0,-1.365,2.153,.404,.175,.106,h)
 for(let j=-1;j<=1;j++){let o=O(stripe,j*.51,1.42,1.595-abs(j)*.053,.16,.695,.125,h);o.rotation.x=-.51;o.rotation.z=-j*.178}
 for(let s of [-1,1]){
 let ear=group(h);ears.push(ear);ear.position.set(s*1.92,1.09,-.07)
 loft(ear,c,[[.75,0,.58],[.934,.55,.507],[.66,1.27,.36],[.28,2.02,.215],[.01,2.19,.03]])
 loft(ear,0xe98375,[[.46,.39,.056],[.634,.63,.125],[.212,1.68,.06],[.005,1.92,.01]],0,0,.393).rotation.x=-.146
 let lid=group(h);lid.position.set(1.159*s,.19,1.814);lid.rotation.y=s*.32
 O(0x542123,0,0,0,.668,.764,.224,lid);O(0xf7b638,0,0,.047,.608,.694,.222,lid)
 let pupil=group(lid);O(0x211627,0,0,.17,.321,.596,.134,pupil);O(ivory,-.124,.251,.295,.111,.127,.034,pupil,true);O(ivory,.135,-.29,.289,.05,.047,.029,pupil,true)
 eyes.push({lid,pupil})
 O(milk,s*.618,-.817,1.87,.883,.649,.517,h)
 for(let j=0;j<3;j++){
 let z=1.298-j*.104;O(stripe,s*2.32,-.64+j*.396,z,.515,.108,.172,h).rotation.y=s*.68
 tube(h,ivory,.019,[s*.95,-.81-j*.154,2.28],[s*2,-.72-j*.31,2.35],[s*3.54,-.51-j*.55,2.12])
 O(0x8c4a31,s*(.93+.12*(j%2)),-.72-j*.155,2.34,.044,.046,.04,h)
 }
 let paw=group();paws.push(paw);O(c,0,.982,-.68,1.08,1.61,1.14,paw).rotation.x=-.59
 O(milk,0,.28,0,1.265,.88,1.167,paw)
 for(let j=-1;j<2;j++){O(milk,j*.7,.03,1.01-.19*abs(j),.539,.544,.608,paw);O(0xf58c88,j*.68,-.399,.92-.19*abs(j),.223,.139,.223,paw)}
 O(0xf09392,0,-.514,0,.59,.15,.616,paw)
 }
 O(0x923e38,0,-.464,2.258,.399,.229,.208,h);O(0xf68b77,0,-.418,2.331,.316,.148,.14,h)
 O(0xa5181d,0,-1.94,-.18,2.47,.382,1.92,h);O(gold,0,-2.32,1.7,.477,.456,.46,h);B(dark,0,-2.4,2.15,.614,.072,.055,h)
 let tail=group(body);tail.position.set(2.34,2,-4);tube(tail,c,.49,[0,0,0],[2,2,0],[2.67,5,0],[1.61,5.6,0]);O(milk,1.61,5.6,0,.498,.484,.5,tail)
 for(let a of [root,...paws])a.traverse(o=>{if(o.isMesh)o.castShadow=true})
 return {root,paws,pose(z,t,awake,look,hit,height){
 root.position.z=z;h.position.set(.6*sin(t*1.54)*awake,2.14+awake*(1.39+.19*sin(t*7)),0);h.rotation.set(.11*awake,.075*look,.067*sin(t*2.24))
 tail.rotation.z=sin(t*1.53)*.31
 eyes.forEach(({lid,pupil},i)=>{let s=i?1:-1;lid.scale.y=.052+.956*awake*(1-.928*max(0,1-abs(t%4.7-2.34)*12));pupil.position.x=.063*look;pupil.position.y=-.12*awake;ears[i].rotation.z=-s*(.39+.23*(1-awake)+.089*sin(4*t+i))
 let o=paws[i];if(hit&&hit.i===i){let reach=min(sat(hit.age/.72),sat((2.65-hit.age)/.47));o.position.set(mix(s*2.72,hit.x,reach),mix(.62,height,reach),mix(z+1.56,hit.z,reach));o.rotation.x=-.67*sat(height/4)*reach}
 else{o.position.set(s*2.72,.6+awake*.38*(1+sin(t*7+s*1.57)),z+1.56+awake*.62*cos(t*7+s*1.57));o.rotation.x=0}})
 lower.position.y=-1.36-.22*awake*(1+sin(6*t))
 }}
}

