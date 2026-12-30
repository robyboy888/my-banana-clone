const speakerNames=['赤兔','青兔','阿棠','鲁七','阿绫']
const lines6=new Map()
for(const id in cues){const a=new Audio('voices/'+id+'.mp3');a.preload=id.includes('d')?'none':'auto';lines6.set(id,a)}
let spoken=null,voiceFail=false
const lineIndex=new Map(Object.entries(cues).map(([id,[line]])=>[id[0]+line,id]))
function dialogueId(line){
 const [who,words]=line.split(/[　：]/)
 return lineIndex.get(String([...speakerNames,'沈遥'].indexOf(who))+words)
}
function dubLine(line,channel){
 const id=dialogueId(line)
 if(!id)return
 pronounce(id);spoken.channel=channel
 return id
}
function hush(){
 if(typeof keeperMouth8!=='undefined')keeperMouth8.scale.y=.018
 if(spoken)spoken.audio.pause()
 spoken=null;tunes.volume=.31
}
function pronounce(id,offset=0){
 hush()
 const audio=lines6.get(id)
 if(!audio)return
 spoken={id,audio,elapsed:offset}
 audio.currentTime=offset;audio.muted=quiet;audio.volume=.95
 tunes.volume=.095;audio.play().catch(e=>{if(e.name!=='AbortError')voiceFail=true})
}
function voicePause(stop){
 if(!spoken)return
 if(stop)spoken.audio.pause()
 else if(!spoken.audio.ended)spoken.audio.play().catch(()=>{})
}
function voiceTick(dt){
 if(!spoken)return
 let {id,audio}=spoken
 audio.muted=quiet
 spoken.elapsed+=dt
 if(audio.ended||spoken.elapsed>cues[id][1]+2){
  hush()
  if(id==='20'&&land){pronounce('03');say('赤兔：'+cues['03'][0],cues['03'][1]);talkLeft=cues['03'][1];speaking=people[0]}
  else if(id==='40'&&land){pronounce('13');say('青兔：'+cues['13'][0],cues['13'][1]);talkLeft=cues['13'][1];speaking=people[2]}
  return
 }
 let time=audio.currentTime||spoken.elapsed,who=Number(id[0])
 animateVoice(id,time)
}
function animateVoice(id,time){
 const who=Number(id[0]),frames=cues[id][2],k=Math.floor(time*40)*2
 let open=(frames[k]||0)*.01,wide=(frames[k+1]||0)*.01
 if(who===5){keeperMouth8.scale.y=.018+.059*open;return}
 if(who<2){
  const r=cast.crew[who]
  r.jaw.rotation.x=.032+.47*open;r.mouth.scale.set(.089+.043*wide,.023+.095*open,.031)
  r.head.rotation.x+=.049*open
  for(let l of r.limbs){l.brow.position.y+=.022*open;l.tip.rotation.x+=open*.11}
  r.deform()
 }else{
  const n=spoken?.channel==='sea'?(voiceNPC10||towns10[0]):people[who-2]
  n.mouth.scale.set(.054+.039*wide,.012+.062*open,.024)
  n.face.rotation.x=.07*sin(time*4)+.048*open
 }
}
function residentVoice(n,index){
 let id=[['20',null,null,'21','23'],[null,'30',null,null,'33'],['42',null,'40',null,'43']][n.i][index]
 id=dialogueId(reply)||id
 if(id&&reply.includes(cues[id][0])){pronounce(id);talkLeft=cues[id][1]+.18;msg=talkLeft}
}
