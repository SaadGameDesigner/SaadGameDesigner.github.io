import { STEP, advance, bound, clamp, limitSpeed, moveBody, releaseVelocity, solveContacts, stop } from './physics.js'

// A bounded offset lets the pointer catch up with an escaping icon.
export function dodge(body, pointer, desk) {
  if (!pointer) return {x:0, y:0}
  const dx = body.x - pointer.x
  const dy = body.y - pointer.y
  const d = Math.hypot(dx,dy)
  const range = body.size / 2 + 100
  const reach = clamp(body.size * .42, 13, 36)
  const push = reach * Math.min(1, d / reach) * Math.max(0, 1 - d / range)
  const r = body.size / 2
  return {
    x:clamp(body.x + dx * push / (d || 1), r, desk.width-r) - body.x,
    y:clamp(body.y + dy * push / (d || 1), r, desk.height-r) - body.y
  }
}

// Find the shortest way out of the lettering, including on narrow phones.
export function clearance(body, box, desk) {
  const r = body.size / 2 + 7
  const left = box.left - r, right = box.right + r
  const top = box.top - r, bottom = box.bottom + r
  if (body.x <= left || body.x >= right || body.y <= top || body.y >= bottom) return null
  const exits = [[0,top-body.y],[0,bottom-body.y]]
  if (left > r) exits.push([left-body.x,0])
  if (right < desk.width-r) exits.push([right-body.x,0])
  return exits.sort(([a,b],[c,d]) => Math.hypot(a,b)-Math.hypot(c,d))[0]
}

export function mountDoodles(hero) {
  const layer = hero.querySelector('.doodles')
  const greeting = hero.querySelector('.greeting')
  const bodies = [...layer.children].map(el => ({
    el, shape:[[0,0,.47]], angle:0, drag:2.25
  }))
  let desk, box, grab, pointer, frame, last, moving
  let accumulator = 0

  function paint(body) {
    const {el,x,y,ox,oy,angle} = body
    el.style.translate = 'calc(-50% + ' + (x-body.homeX+ox) + 'px) calc(-50% + ' + (y-body.homeY+oy) + 'px)'
    el.style.rotate = 'calc(var(--a, 0deg) + ' + angle + 'rad)'
    el.classList.toggle('behind', !!clearance(body,box,desk))
  }

  function reset() {
    finish()
    cancelAnimationFrame(frame)
    pointer = frame = last = moving = null
    accumulator = 0
    const width = layer.clientWidth, height = layer.clientHeight
    desk = {width, height:height - Math.max(72,height*.05+48), maxSpeed:clamp(width*2,800,1800)}
    // Layout coordinates exclude the entrance and floating transforms.
    box = {left:greeting.offsetLeft, top:greeting.offsetTop,
      right:greeting.offsetLeft+greeting.offsetWidth, bottom:greeting.offsetTop+greeting.offsetHeight}
    for(const body of bodies) {
      const css = getComputedStyle(body.el)
      body.homeX = body.x = parseFloat(css.left)
      body.homeY = body.y = parseFloat(css.top)
      body.size = Math.max(parseFloat(css.width),parseFloat(css.height))
      body.mass = clamp(body.size/62,.6,1.55)
      body.ox = body.oy = body.angle = 0
      stop(body)
    }
    solveContacts(bodies,desk)
    bodies.forEach(paint)
  }

  function wake() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  function update(time) {
    frame = null
    const elapsed = last ? Math.min((time-last)/1000,.05) : 1/60
    last = time
    if (moving) {
      accumulator += elapsed
      while (accumulator >= STEP) {
        moving = advance(bodies,desk,STEP,grab?.body)
        accumulator -= STEP
        for (const b of bodies) {
          if (b === grab?.body || Math.hypot(b.vx,b.vy)>120) continue
          const exit = clearance(b,box,desk)
          if (exit) {
            const scale = 160/Math.hypot(...exit)
            b.vx = exit[0]*scale
            b.vy = exit[1]*scale
            moving = true
          }
        }
      }
    }
    let easing = false
    for(const b of bodies) {
      const target = dodge(b, grab || b.vx || b.vy ? null : pointer,desk)
      const ease = 1-Math.exp(-elapsed*16)
      b.ox += (target.x-b.ox)*ease
      b.oy += (target.y-b.oy)*ease
      if (Math.hypot(target.x-b.ox,target.y-b.oy)>.08) easing = true
      paint(b)
    }
    if (moving || easing) wake()
    else last = accumulator = 0
  }

  function point(e) {
    const rect = layer.getBoundingClientRect()
    return {x:e.clientX-rect.left, y:e.clientY-rect.top}
  }

  function begin(e,body) {
    if (grab || !e.isPrimary || e.button !== 0 || !desk) return
    const pos = point(e)
    body.el.setPointerCapture(e.pointerId)
    body.el.classList.add('held')
    stop(body)
    body.x += body.ox
    body.y += body.oy
    body.ox = body.oy = 0
    bound(body,desk)
    pointer = null
    grab = {body,id:e.pointerId,dx:body.x-pos.x,dy:body.y-pos.y,
      samples:[{x:body.x,y:body.y,t:e.timeStamp}],pos}
    wake()
  }

  function drag(e) {
    if (!grab) {
      if (desk && e.pointerType === 'mouse' && !e.buttons) {
        pointer = point(e)
        wake()
      }
      return
    }
    if (e.pointerId !== grab.id) return
    const {body,samples,dx,dy} = grab
    const pos = point(e)
    if (pos.x === grab.pos.x && pos.y === grab.pos.y) return
    grab.pos = pos
    const dt = Math.max(STEP,(e.timeStamp-samples.at(-1).t)/1000)
    body.vx = (pos.x+dx-body.x)/dt
    body.vy = (pos.y+dy-body.y)/dt
    limitSpeed(body,desk.maxSpeed)
    moveBody(body,pos.x+dx,pos.y+dy,bodies,desk,true)
    stop(body)
    samples.push({x:body.x,y:body.y,t:e.timeStamp})
    while(samples.length>2 && samples[1].t < e.timeStamp-125) samples.shift()
    moving = true
    wake()
  }

  function finish(e) {
    if (!grab || (e && e.pointerId !== grab.id)) return
    const {body,samples,id} = grab
    if (e?.type === 'pointerup') drag(e)
    grab = null
    body.el.classList.remove('held')
    if (body.el.hasPointerCapture(id)) body.el.releasePointerCapture(id)
    if (e?.type === 'pointerup') {
      Object.assign(body,releaseVelocity(samples,e.timeStamp))
      body.spin = (body.vx-body.vy*.4)/260
      limitSpeed(body,desk.maxSpeed)
    }
    moving = true
    wake()
  }

  for (const b of bodies) {
    b.el.addEventListener('pointerdown', e => begin(e,b))
    b.el.addEventListener('lostpointercapture',finish)
  }
  hero.addEventListener('pointermove',drag)
  hero.addEventListener('pointerleave',()=>{pointer=null;wake()})
  window.addEventListener('pointerup',finish)
  window.addEventListener('pointercancel',finish)
  window.addEventListener('blur',()=>{pointer=null;finish();wake()})
  window.addEventListener('keydown',e=>{if(e.key==='Escape') finish()})
  const observer = new ResizeObserver(reset)
  observer.observe(layer)
  observer.observe(greeting)
  reset()
}
