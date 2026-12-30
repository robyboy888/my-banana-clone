let solo=!webQuery.has('duo'),paused=false,finished=false,act=0,idx=0,t=0,msg=0,flash=0,ping=0,energy=0,launch=false,trim=.5,ideal=.5,speed=0,turn=0,autoY=0,hit=0,started=false
const pos=V(0,0,5),keys=new Set(),map=$('map').getContext('2d'),slot='twins.ocean.v1'
const down=k=>keys.has(k),axis=(a,b)=>+down(a)-down(b)
function say(txt,d=3.1){msg=d;$('line').innerHTML='<span>'+txt+'</span>'}
