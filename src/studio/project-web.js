import {medallion} from './swing.js'

// Each enamel pin has the same spider face as the transition, and a reverse
// that belongs to the game. None of the artwork is part of a gameplay capture.
const pins={
  rescue:['lucky planet',`
    <ellipse rx="37" ry="10" transform="rotate(-24)" stroke-width="4"/>
    <circle r="26" fill="#ef2544"/>
    <path d="M-31 19Q-7 17 26 -6L35 -14" stroke-width="5"/>
    <path d="M-11 -13H9L-2 10" stroke="white" stroke-width="7"/>
    <path d="m25-33 1 5 6 2-6 2-1 5-2-5-5-2 5-2Z" fill="white" stroke-width="2"/>`],
  puzzle:['magnifying glass',`
    <path d="M8 14 23 31Q29 36 34 28L14 9Z" fill="#eb1b39"/>
    <circle cx="-7" cy="-7" r="24" fill="#1463df"/>
    <circle cx="-7" cy="-7" r="18" fill="#9de4ff" stroke-width="3"/>
    <path d="M-20-7Q-18-18-8-20" stroke="white" stroke-width="4"/>
    <path d="m-3-14 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="white" stroke-width="2"/>`],
  town:['shopping basket',`
    <path d="M-22-5 0-28 22-5" stroke-width="6"/>
    <path d="M-29-3H29L23 24H-23Z" fill="#f32343"/>
    <rect x="-33" y="-9" width="66" height="10" rx="4" fill="white"/>
    <path d="M-13 8-11 17M0 8V17M13 8 11 17" stroke="white" stroke-width="4"/>`]
}

function charmMarkup([name,icon]){
  return `<div class="web-stage">
    <span class="web-note" aria-hidden="true">Drag or tap<svg viewBox="0 0 47 28"><path d="M2 3Q9 30 43 16M30 10L44 16 35 26"/></svg></span>
    <div class="web-pivot">
      <div class="web-arm">
        <svg class="web-cord" viewBox="0 0 80 150" preserveAspectRatio="none" aria-hidden="true">
          <path id="pin-silk" d="M3 0 Q37 38 40 89 V150 M77 0 Q43 38 40 89 M40 0V89
            M14 14 Q30 14 40 27 Q50 14 66 14 M25 33 Q34 33 40 44 Q46 33 55 33 M34 54 Q37 55 40 61 Q43 55 46 54"/>
          <use href="#pin-silk" stroke="white" stroke-width="2.1"/>
        </svg>
        <button type="button" class="web-charm" aria-label="Reveal the ${name} on the spider charm"
          aria-pressed="false" title="Drag to swing · Tap to flip">
          <span class="pin-turn" aria-hidden="true">
            ${medallion('pin-')}
            <svg class="pin-back" viewBox="-56 -56 112 112">
              <circle r="52" fill="#0c1225" stroke="white" stroke-width="2"/>
              <circle cy="-2" r="50" fill="url(#pin-rim)" stroke="#0c1225" stroke-width="2"/>
              <circle cy="-2" r="46" fill="#ffda45" stroke="#0c1225" stroke-width="2"/>
              <g stroke="#0c1225" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">${icon}</g>
            </svg>
          </span>
        </button>
      </div>
    </div>
  </div>`
}

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))

// Angle and extension are independent so pulling down stretches the web
// without stretching the charm. CSS takes over again once the swing settles.
function hang(arm){
  const button=arm.querySelector('button')
  const phone=matchMedia('(max-width:640px)')
  let grab,frame,angle=0,stretch=0,velocity=0,speed=0,last=0,dragged=false

  function paint(){
    // Leave space for the edge of the pin, including when it rebounds.
    if(phone.matches){
      angle=clamp(angle,-.27,.42)
      stretch=Math.min(stretch,.22)
    }
    arm.style.transform='rotate('+angle+'rad)'
    arm.style.setProperty('--length',(1+stretch)*100+'%')
  }
  function swing(now){
    const dt=clamp((now-last)/1000,0,.032)
    last=now
    velocity-=dt*(48*Math.sin(angle)+3.9*velocity)
    angle+=velocity*dt
    speed-=dt*(160*stretch+8*speed)
    stretch+=speed*dt
    paint()
    if(Math.abs(angle)+Math.abs(stretch)+Math.abs(velocity)+Math.abs(speed)>.006){
      frame=requestAnimationFrame(swing)
    }else{
      angle=stretch=velocity=speed=0
      arm.removeAttribute('style')
    }
  }
  function release(){
    cancelAnimationFrame(frame)
    last=performance.now()
    frame=requestAnimationFrame(swing)
  }
  button.onpointerdown=e=>{
    if(e.button||!e.isPrimary||grab)return
    cancelAnimationFrame(frame)
    button.setPointerCapture(e.pointerId)
    const length=arm.offsetHeight
    grab={id:e.pointerId,length,time:e.timeStamp,
      x:e.clientX+Math.sin(angle)*length*(1+stretch),
      y:e.clientY-Math.cos(angle)*length*(1+stretch),
      startX:e.clientX,startY:e.clientY}
    dragged=false
    velocity=speed=0
  }
  button.onpointermove=e=>{
    if(!grab||e.pointerId!==grab.id)return
    if(!dragged&&Math.hypot(e.clientX-grab.startX,e.clientY-grab.startY)<5)return
    dragged=true
    const x=e.clientX-grab.x,y=e.clientY-grab.y
    const next=clamp(Math.atan2(-x,Math.max(1,y)),-.62,.62)
    const pull=clamp(Math.hypot(x,y)/grab.length-1,-.28,.3)
    const dt=Math.max(.01,(e.timeStamp-grab.time)/1000)
    const prevAngle=angle,prevStretch=stretch
    angle=next
    stretch=pull
    grab.time=e.timeStamp
    paint()
    velocity=clamp((angle-prevAngle)/dt,-2.6,2.6)
    speed=clamp((stretch-prevStretch)/dt,-1.6,1.6)
  }
  function letGo(e){
    if(!grab||grab.id!==e.pointerId)return
    if(e.timeStamp-grab.time>75)velocity=speed=0
    grab=null
    release()
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=letGo
  button.onclick=e=>{
    if(dragged&&e.detail)return
    const flip=button.getAttribute('aria-pressed')==='false'
    button.setAttribute('aria-pressed',String(flip))
    velocity=flip?2.5:-2.5
    speed=1.65
    release()
  }
  return ()=>cancelAnimationFrame(frame)
}

export function projectWeb(){
  let rig,stop
  const key=Object.keys(pins).find(name=>document.body.classList.contains(name))
  return comic=>{
    if(!comic){
      stop?.()
      rig?.remove()
      rig=stop=null
      return
    }
    if(rig||!key)return
    rig=document.createElement('div')
    rig.className='project-web'
    rig.innerHTML=charmMarkup(pins[key])
    document.querySelector('.case header').after(rig)
    stop=hang(rig.querySelector('.web-arm'))
  }
}
