$('watch6').onclick=()=>premiere()
$('start6').onclick=()=>premiere()
$('play6').onclick=()=>{$('intro6').hidden=true;keys.clear()}
$('hold6').onclick=()=>freezeFilm(!cinemaPause)
$('exit6').onclick=curtain
$('mute6').onclick=()=>{quiet=!quiet;syncMix();soundtrack.muted=quiet}
function syncMix(){
 $('audio').textContent=quiet?'声音 · 关':'声音 · 开';$('mute6').textContent=quiet?'开声音':'静音'
 if(spoken)spoken.audio.muted=quiet
}
if(webQuery.has('film'))$('intro6').hidden=false
addEventListener('keydown',e=>{
 if(!movie&&$('intro6').hidden)return
 e.stopImmediatePropagation()
 if(e.repeat)return
 e.preventDefault()
 if(movie){
  if(e.code==='Escape')curtain()
  else if(['KeyP','Space','Enter'].includes(e.code))freezeFilm(!cinemaPause)
  else if(e.code==='KeyM')$('mute6').click()
 }else if(e.code==='Enter'||e.code==='Space')premiere()
 else if(e.code==='Escape')$('intro6').hidden=true
},true)
addEventListener('blur',e=>{if(e.target===window&&movie){e.stopImmediatePropagation();freezeFilm(true)}},true)

