import {bugPath,eyes} from './silk.js'
import {rider,animateRider} from './swing-rider.js'
import {getAudio} from './swing-audio.js'

// A stamped medallion travelling on a single web strand. The surface and
// silhouette use the same original spider as the 3D console.
export function medallion(prefix=''){
  const lines=[]
  for(let n=0;n<12;n++){
    const ray=a=>[Math.sin(a*Math.PI/6),-Math.cos(a*Math.PI/6)]
    const point=(angle,radius)=>ray(angle).map(c=>(120+radius*c).toFixed(1)).join(' ')
    lines.push('M120 120L'+point(n,100))
    for(let r=30;r<105;r+=23){
      lines.push('M'+point(n,r)+'Q'+point(n+.5,r*.80)+' '+point(n+1,r))
    }
  }
  return `<svg class="seal" width="240" height="240" viewBox="0 0 240 240" aria-hidden="true">
   <defs>
    <linearGradient id="${prefix}rim" x2=".6" y2="1">
      <stop stop-color="#fff"/><stop offset=".25" stop-color="#e0ecff"/><stop offset=".26" stop-color="#91aad6"/>
      <stop offset=".46" stop-color="#fff"/><stop offset=".72" stop-color="#a7c6ff"/><stop offset="1" stop-color="#eff6ff"/>
    </linearGradient>
    <radialGradient id="${prefix}enamel" cx=".35" cy=".26" r=".81">
      <stop stop-color="#ff523a"/><stop offset=".5" stop-color="#fb1833"/><stop offset=".89" stop-color="#bf001d"/><stop offset="1" stop-color="#730922"/>
    </radialGradient>
   </defs>
   <circle cx="120" cy="122" r="112" fill="#060e26" stroke="white" stroke-width="4"/>
   <circle cx="120" cy="116" r="109" fill="url(#${prefix}rim)" stroke="#090d22" stroke-width="4"/>
   <g transform="translate(0,-4)">
     <circle cx="120" cy="120" r="101" fill="url(#${prefix}enamel)" stroke="#0d1430" stroke-width="4"/>
     <path d="${lines.join('')}" fill="none" stroke="#790530" stroke-width="1.8" opacity=".74"/>
     <path d="M35 83A92 92 0 0 1 129 28M142 31L150 34" fill="none" stroke="#ffaf8a" stroke-width="4" stroke-linecap="round"/>
     <g transform="translate(42,40) scale(2.44)" stroke-linejoin="round">
       <path d="${bugPath}" transform="translate(0 1.2)" fill="#790327" stroke="#790327" stroke-width="1.3"/>
       <path d="${bugPath}" fill="#090f20" stroke="#fffdf5" stroke-width="1.3"/>
       <path d="${eyes}" fill="#fff"/>
       <path d="m32 26-4 10 4 10 4-10Z" fill="#ff1831"/>
     </g>
     <path d="M22 124Q35 28 125 21Q162 23 181 42L45 179Q25 160 22 124" fill="#fff" opacity=".082"/>
   </g>
  </svg>`
}

// Original speed lines and scalloped web. The curtain is composited as a
// single moving surface, including on browsers without the View Transition API.
function panel(){
  let rays='',spokes='',threads=''
  const at=(n,d)=>{
    const angle=n*Math.PI/24
    return Math.round(600+d*Math.cos(angle))+' '+Math.round(400+d*Math.sin(angle))
  }
  for(let i=0;i<48;i++){
    rays+='M'+at(i,140+((i*109)%261))+'L'+at(i+.06,820)+' '+at(i+.42,820)+'Z'
    spokes+='M'+at(i,250+((i*37)%93))+'L'+at(i+.01,810)+' '+at(i+.09,810)+'Z'
  }
  for(let n=0;n<48;n+=4){
    threads+='M600 400L'+at(n,840)
    for(let r=178;r<=870;r*=1.46){
      threads+='M'+at(n,r)+'Q'+at(n+2,r*.78)+' '+at(n+4,r)
    }
  }
  return `<svg class="print-art" viewBox="0 0 1200 800" preserveAspectRatio="none">
      <path fill="#0a1e82" opacity=".64" d="${rays}"/>
      <path fill="#fcfeff" opacity=".85" d="${spokes}"/>
      <path stroke="#081335" stroke-width="9" fill="none" d="${threads}"/>
      <path stroke="#ffffff" stroke-width="4" fill="none" d="${threads}"/>
    </svg>`
}

function zip(audio,reverse){
  if(!audio)return
  const length=Math.ceil(.27*audio.sampleRate)
  const buffer=audio.createBuffer(1,length,audio.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<length;i++)data[i]=2*Math.random()-1
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
  const t=audio.currentTime+.12
  source.buffer=buffer;filter.type='bandpass';filter.Q.value=2.6
  filter.frequency.setValueAtTime(reverse?4000:480,t)
  filter.frequency.exponentialRampToValueAtTime(reverse?480:4000,t+.18)
  gain.gain.setValueAtTime(.001,t)
  gain.gain.exponentialRampToValueAtTime(.18,t+.065)
  gain.gain.exponentialRampToValueAtTime(.001,t+.26)
  source.connect(filter).connect(gain).connect(audio.destination)
  source.start(t)
  return ()=>source.stop()
}

export function swing(comic,apply){
  const audio=getAudio()
  const el=document.createElement('div')
  el.id='swing'
  el.setAttribute('aria-hidden','true')
  el.innerHTML=`<div class="wipe"><div class="halftone"></div>${panel()}</div>`
  el.append(rider())
  document.body.append(el)
  const wipe=el.querySelector('.wipe'),token=el.querySelector('.rider')
  const duration=1480
  let frame,stopZip,applied=false,done=false
  function commit(){
    if(applied)return
    applied=true
    apply()
  }
  return new Promise((resolve,reject)=>{
    const block=e=>e.preventDefault()
    function key(e){
      if(e.key==='Escape'){e.preventDefault();finish()}
      if(['PageDown','PageUp','ArrowDown','ArrowUp','Tab','Home','End',' '].includes(e.key))block(e)
    }
    function finish(error){
      if(done)return
      done=true
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown',key,true)
      window.removeEventListener('wheel',block)
      el.remove()
      stopZip?.()
      try{commit()}catch(e){error=e}
      if(error)reject(error)
      else resolve()
    }
    // Supply the whole pendulum path to the compositor up front. Only
    // the half-way theme change requires work on the main thread.
    const slope=-Math.atan2(el.clientWidth*.10,el.clientHeight)
    const portrait=el.clientHeight>el.clientWidth
    const size=Math.min(el.clientWidth*.93,el.clientHeight*.85,820)/480
    const tokens=[],panels=[]
    for(let i=0;i<=90;i++){
      const t=i/90,q=2*t-1
      // Shoulder follows a low arc, then rises into the second web.
      // Keep the tucked and firing poses visible longer on a narrow display.
      const pace=portrait?.32:.435
      const x=47+100*q*(pace+(.91-pace)*q*q)
      const y=(portrait?43:41)-q*q*46-6*Math.max(0,q)
      const scale=size*(1.16-.64*q*q)
      tokens.push('translate3d('+x+'vw,'+y+'vh,0) scale('+scale+')')
      const progress=2*t-1
      const sweep=progress*(.095+.905*progress*progress)
      panels.push('translate3d('+sweep*141+'vw,0,0) skewX('+slope+'rad)')
    }
    const options={duration,fill:'both'}
    const slide=wipe.animate({transform:panels},options)
    token.animate({transform:tokens},options)
    animateRider(el,options)
    // The centre of the wipe is opaque through the middle third.
    function checkpoint(){
      if(slide.currentTime>=duration*.385){
        try{commit()}catch(e){finish(e)}
      }else frame=requestAnimationFrame(checkpoint)
    }
    frame=requestAnimationFrame(checkpoint)
    slide.onfinish=()=>finish()
    window.addEventListener('wheel',block,{passive:false})
    window.addEventListener('keydown',key,true)
    if(audio)stopZip=zip(audio,!comic)
  })
}
