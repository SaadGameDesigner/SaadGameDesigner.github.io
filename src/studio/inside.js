import {installSwitch,isComic} from './mode.js'

export function installResumeMode() {
  installSwitch()
  // Follow the existing doodle physics only while a sticker is held. The
  // reader still owns pointer capture, throwing, collisions and cancellation.
  document.querySelector('#resume .doodles')?.addEventListener('pointerdown',event=>{
    const sticker=event.target
    if(!isComic()||!sticker.matches('.pad.held,.sword.held'))return
    const layer=event.currentTarget
    const right=sticker.matches('.sword')
    const silk=document.createElementNS('http://www.w3.org/2000/svg','svg')
    silk.classList.add('silk')
    silk.setAttribute('aria-hidden','true')
    silk.style.transformOrigin=right?'top right':'top left'
    silk.innerHTML='<path/><path stroke="white" stroke-width="2"/>'
    layer.before(silk)

    function stretch(){
      if(!isComic()||!sticker.classList.contains('held')){
        const retract=silk.animate({scale:[1,0]}, {duration:190,easing:'ease-in'})
        retract.onfinish=()=>silk.remove()
        return
      }
      const box=layer.getBoundingClientRect()
      const rect=sticker.getBoundingClientRect()
      const x=rect.left+rect.width/2-box.left,y=rect.top+rect.height/2-box.top
      const origin=right?box.width:0
      const sag=Math.min(24,Math.abs(x-origin)*.06)
      const d=`M${origin} 0 Q${(x+origin)/2} ${y/2+sag} ${x} ${y}`
      for(const strand of silk.children)strand.setAttribute('d',d)
      requestAnimationFrame(stretch)
    }
    requestAnimationFrame(stretch)
  })
}
