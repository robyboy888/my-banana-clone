const q=id=>document.getElementById(id),guide=q('guide')
const list=[
['初渡灯市','晚风吹开河面的灯影。','两艘纸船，各自点亮两盏同色河灯。'],
['双灯水闸','灯火顺流而下，城门却还紧闭。','绕过浮桶，驶入两岸光环，一起开闸。'],
['飞渡月桥','月亮藏在桥洞里，水面忽然一紧。','看准金色箭头，跃过三道横木。'],
['竹溪问渡','一声竹响，溪水转向。','赤兔掌火，青兔引水，合力打开竹溪水闸。'],
['雪峡回澜','风雪遮住去路，桥下暗流翻涌。','稳住纸船，在峡谷尽头升起吊桥。'],
['月下灯庭','风把一对铜铃吹散在两座庭院。','替对方搭一座桥，循着花纹找回铃声。'],
['最后一盏灯','远处还有一班渡船，等着光指路。','穿过镜湖，登上引航塔，为他们点灯。'],
['雨夜茶楼','一封藏在老茶柜里的信，约你们共赴晨光。','从一壶茶开始，穿过七间相连的屋子。'],
['纸上长安','翻开请柬，长安就在纸上。','牵手逛七坊，驾纸鸢寻星，替街坊捎一封信。'],
['海上浮城','长安最后一盏灯，漂到了海上。','航行中按 Z 跳海，穿过贝灯石窟，寻找潮安城。']]
let save={}
try{save=JSON.parse(localStorage.getItem('twins.web.1'))||{}}catch{}
let ix=0,entries=list.map(([title],i)=>{
 const b=document.createElement('button')
 b.className='card';b.innerHTML='<img src="thumb'+(i+1)+'.webp" alt=""><small>'+String(i+1).padStart(2,'0')+(save.done?.[i+1]?'　✓':'')+'</small><strong>'+title+'</strong>'
 b.onclick=()=>choose(i);q('chapters').append(b);return b
})
function choose(i){
 ix=(i+10)%10
 let [title,s,t]=list[ix],n=ix+1
 q('name').textContent=title
 q('label').textContent='第 '+'一二三四五六七八九十'[ix]+' 章　 /　'+(ix<5?'双灯水路':ix===5?'庭院解谜':ix===6?'灯塔远行':ix===7?'七室连游':ix===8?'七坊漫游':'远洋探险')
 q('blurb').innerHTML=s+'<br>'+t
 q('stageImage').src='scene'+n+'.jpg'
 q('count').textContent=Object.keys(save.done||{}).length+' / 10 已通关'+(save.stars?.[n]?'　·　最佳收灯 '+save.stars[n]:'')
 entries.forEach((b,j)=>b.setAttribute('aria-pressed',j===ix))
 const row=q('chapters'),card=entries[ix]
 row.scrollLeft=card.offsetLeft-row.offsetLeft-row.clientWidth/2+card.clientWidth/2
}
function play(s,resume=false){
 const n=ix+1
 if(!document.createElement('canvas').getContext('webgl2')){alert('当前浏览器未启用 WebGL 2，请使用支持硬件加速的桌面浏览器。');return}
 location.href=(n<6?'river':n===6?'garden':n===7?'beacon':n===8?'teahouse':n===9?'sky':'free')+'.html?ch='+n+'&'+(s?'solo':'duo')+(resume?'&resume':'')
}
q('one').onclick=()=>play(true);q('two').onclick=()=>play(false)
q('back').onclick=()=>choose(ix-1);q('forward').onclick=()=>choose(ix+1)
q('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
q('help').onclick=()=>{
 q('topic').textContent=list[ix][0]
 q('guideBody').innerHTML=ix===9?'赤兔 WASD 驾船，Shift 加速，空格潜水或展翼，F 声呐。<br>青兔 左右调帆，上下控制高度。<br>终点按住 F 和 / 合灯。P 暂停，R 回航标。':ix<5?'赤兔　A / D 转向，W 跳跃，S 减速。<br>青兔　← / → 转向，↑ 跳跃，↓ 减速。<br>'+(ix>=3?'对准机关后，F 点火，/ 引水。<br>':'')+'P 暂停　R 重试　Enter 继续。':ix<7?'赤兔　WASD 移动，F 互动。<br>青兔　方向键移动，/ 互动。<br>P 暂停　R 重试。':ix===7?'赤兔　A / D 移动，W 跳跃，F 互动。<br>青兔　← / → 移动，↑ 跳跃，/ 互动。<br>各室按画面提示操作。Esc 暂停。':'赤兔 WASD，青兔方向键。E 入坊，Q 回街。<br>V 起降，空格爬升，Shift 下降，M 寻星。<br>F 逛店，J 查看任务册。'
 guide.showModal()
}
q('close').onclick=()=>guide.close()
q('resume').hidden=!save.current
q('resume').onclick=()=>{choose(save.current-1);play(save.solo,true)}
onkeydown=e=>{if(guide.open)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(ix+(e.key==='ArrowRight'?1:-1))}}
if(matchMedia('(pointer:coarse)').matches)q('notice').textContent='本版需要电脑键盘，手机可浏览十章实机画面。'
choose((save.current||10)-1)

