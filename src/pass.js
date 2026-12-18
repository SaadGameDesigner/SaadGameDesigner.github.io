export function mountPass(stage) {
  const cord = stage.querySelector('.lanyard')
  const button = stage.querySelector('.pass')
  const front = button.querySelector('.pass-front')
  const back = button.querySelector('.pass-back')
  let swing, drag, moved = false

  function settle(offset, velocity) {
    cord.style.rotate = ''
    cord.classList.remove('dragging')
    if (!offset && !velocity) return
    // Decay the drag offset on top of the resumed CSS pendulum.
    const damping = 3.6
    const frames = Array.from({length: 91}, (_, i) => {
      const t = i / 60
      const displacement = offset * Math.cos(12*t) + (velocity + damping * offset) / 12 * Math.sin(12*t)
      return {rotate: (i === 90 ? 0 : displacement * Math.exp(-damping*t)) + 'deg'}
    })
    swing = cord.animate(frames, {duration: 1500})
  }

  button.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0 || drag) return
    cord.classList.add('dragging')
    const style = getComputedStyle(cord)
    const matrix = new DOMMatrixReadOnly(style.transform)
    const base = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI
    const offset = parseFloat(style.rotate) || 0
    const angle = base + offset
    swing?.cancel()
    cord.style.rotate = offset + 'deg'
    moved = false
    drag = {id: event.pointerId, start: event.clientX, initial: angle, angle, base,
      radius: Math.max(90, event.clientY - stage.getBoundingClientRect().top),
      time: event.timeStamp, velocity: 0}
    button.setPointerCapture(event.pointerId)
  }
  button.onpointermove = event => {
    if (event.pointerId !== drag?.id) return
    const dx = event.clientX - drag.start
    if (!moved && Math.abs(dx) < 5) return
    moved = true
    const limit = matchMedia('(max-width:740px)').matches ? 12 : 18
    const angle = Math.max(-limit, Math.min(limit, drag.initial - Math.atan(dx / drag.radius) * 180 / Math.PI))
    drag.velocity = (angle - drag.angle) * 1000 / Math.max(8, event.timeStamp - drag.time)
    drag.angle = angle
    drag.time = event.timeStamp
    cord.style.rotate = (angle - drag.base) + 'deg'
  }
  button.onlostpointercapture = event => {
    if (event.pointerId !== drag?.id) return
    const velocity = event.timeStamp - drag.time > 80 ? 0 : drag.velocity
    settle(drag.angle - drag.base, Math.max(-90, Math.min(90, velocity)))
    drag = null
  }
  button.onclick = event => {
    if (event.detail && moved) return
    const flipped = button.getAttribute('aria-pressed') !== 'true'
    button.setAttribute('aria-pressed', flipped)
    front.setAttribute('aria-hidden', flipped)
    back.setAttribute('aria-hidden', !flipped)
    button.setAttribute('aria-describedby', flipped ? 'pass-hint pass-slogan' : 'pass-hint')
  }
}
