import { STEP, advance, bound, clamp, limitSpeed, moveBody, releaseVelocity, solveContacts, stop } from './physics.js'

// Collider positions and radii are fractions of the cutout image width.
const cutouts = {
  planet: { mass: 1.26, drag: 2.9, angle: -13, wide: [.23, .52], narrow: [.25, .35], shape: [[0, -.005, .429]] },
  lens: {
    mass: .83, drag: 2.7, angle: -19, wide: [.51, .38], narrow: [.69, .53],
    shape: [[-.128, -.139, .317], [.132, .142, .145], [.337, .323, .133]],
  },
  panda: { mass: 1, drag: 3.1, angle: 12, wide: [.77, .61], narrow: [.32, .76], shape: [[0, 0, .425]] },
}

const arrows = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
}

export function mountPlayLab(section) {
  const desk = section.querySelector('.desk')
  const instructions = section.querySelector('#lab-instructions')
  const status = section.querySelector('[data-lab-status]')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const bodies = [...desk.querySelectorAll('[data-prop]')].map((el) => {
    const config = cutouts[el.dataset.prop]
    return { ...config, homeAngle: config.angle * Math.PI / 180, el, x: 0, y: 0, vx: 0, vy: 0, spin: 0 }
  })

  let dimensions
  let grab = null
  let frame = 0
  let previousTime = 0
  let accumulator = 0

  function render() {
    for (const body of bodies) {
      body.el.style.left = `${body.x}px`
      body.el.style.top = `${body.y}px`
      body.el.style.transform = `translate3d(-50%, -50%, 0) rotate(${body.angle}rad)`
    }
  }

  function halt() {
    cancelAnimationFrame(frame)
    frame = 0
    previousTime = 0
    accumulator = 0
    bodies.forEach(stop)
  }

  function reset(announce = false) {
    finishGrab()
    halt()
    const layout = dimensions.width < 530 ? 'narrow' : 'wide'
    for (const body of bodies) {
      body.x = body[layout][0] * dimensions.width
      body.y = body[layout][1] * dimensions.height
      body.angle = body.homeAngle
      bound(body, dimensions)
    }
    solveContacts(bodies, dimensions)
    render()
    if (announce) status.textContent = 'Play Lab reset.'
  }

  function measure() {
    const width = desk.clientWidth
    const height = desk.clientHeight
    if (!width || !height) return
    if (dimensions?.width === width && dimensions?.height === height) return

    const previous = dimensions
    dimensions = { width, height, maxSpeed: clamp(width * 2.25, 570, 1550) }
    for (const body of bodies) body.size = body.el.offsetWidth
    if (!previous) {
      reset()
      return
    }

    finishGrab()
    halt()
    for (const body of bodies) {
      body.x *= width / previous.width
      body.y *= height / previous.height
      bound(body, dimensions)
    }
    solveContacts(bodies, dimensions)
    render()
  }

  function update(time) {
    frame = 0
    accumulator += previousTime ? Math.min((time - previousTime) / 1000, .042) : STEP
    previousTime = time
    let moving = true
    while (accumulator >= STEP) {
      moving = advance(bodies, dimensions, STEP, grab?.body)
      accumulator -= STEP
    }
    render()
    if (moving) startAnimation()
    else {
      previousTime = 0
      accumulator = 0
    }
  }

  function startAnimation() {
    if (!motion.matches && !frame) frame = requestAnimationFrame(update)
  }

  function pointerPosition(event) {
    const rect = desk.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top, t: event.timeStamp }
  }

  function setCursor(event) {
    if (event.pointerType !== 'mouse') {
      desk.removeAttribute('data-mouse')
      return
    }
    const { x, y } = pointerPosition(event)
    desk.toggleAttribute('data-mouse', x >= 0 && y >= 0 && x < dimensions.width && y < dimensions.height)
  }

  function beginGrab(event) {
    if (grab || event.button !== 0 || !event.isPrimary || !dimensions) return
    const body = bodies.find((item) => item.el === event.currentTarget)
    const { x, y, t } = pointerPosition(event)
    stop(body)
    grab = {
      id: event.pointerId, body, offsetX: body.x - x, offsetY: body.y - y,
      samples: [{ x: body.x, y: body.y, t }],
    }
    try {
      body.el.setPointerCapture(event.pointerId)
    } catch {
      grab = null
      return
    }
    body.el.classList.add('is-held')
    desk.classList.add('is-grabbing')
    setCursor(event)
  }

  function drag(event) {
    if (!dimensions) return
    setCursor(event)
    if (!grab || grab.id !== event.pointerId) return
    const { body, offsetX, offsetY, samples } = grab
    if (!body.el.hasPointerCapture(grab.id)) {
      finishGrab()
      return
    }
    const { x, y, t } = pointerPosition(event)
    const targetX = x + offsetX
    const targetY = y + offsetY
    const elapsed = Math.max((t - samples.at(-1).t) / 1000, STEP)
    body.vx = (targetX - body.x) / elapsed
    body.vy = (targetY - body.y) / elapsed
    limitSpeed(body, dimensions.maxSpeed)
    moveBody(body, targetX, targetY, bodies, dimensions, !motion.matches)
    stop(body)

    samples.push({ x: body.x, y: body.y, t })
    while (samples.length > 1 && t - samples[0].t > 125) samples.shift()
    render()
    startAnimation()
  }

  function finishGrab(event) {
    if (!grab || (event && event.pointerId !== grab.id)) return
    const { body, id, samples, offsetX, offsetY } = grab
    const released = event?.type === 'pointerup' && body.el.hasPointerCapture(id)
    if (released) {
      const { x, y } = pointerPosition(event)
      const last = samples.at(-1)
      // Some touch devices deliver a final coordinate only on pointerup.
      if (Math.hypot(x + offsetX - last.x, y + offsetY - last.y) > 1) drag(event)
    }
    grab = null
    body.el.classList.remove('is-held')
    desk.classList.remove('is-grabbing')
    if (body.el.hasPointerCapture(id)) body.el.releasePointerCapture(id)

    stop(body)
    if (released && !motion.matches) {
      const { vx, vy } = releaseVelocity(samples, event.timeStamp)
      body.vx = vx
      body.vy = vy
      body.spin = (vx - vy * .42) / 360
      limitSpeed(body, dimensions.maxSpeed)
      if (body.vx || body.vy) startAnimation()
    }
    if (event?.type === 'pointercancel') desk.removeAttribute('data-mouse')
  }

  function nudge(event, body) {
    const direction = arrows[event.key]
    if (!direction || grab || !dimensions) return
    event.preventDefault()
    halt()
    const [x, y] = direction
    const distance = event.shiftKey ? 32 : 13
    const before = [body.x, body.y]
    moveBody(body, body.x + x * distance, body.y + y * distance, bodies, dimensions)
    render()
    const moved = body.x !== before[0] || body.y !== before[1]
    status.textContent = moved
      ? `${body.el.getAttribute('aria-label')} at ${Math.round(100 * body.x / dimensions.width)}% across, ${Math.round(100 * body.y / dimensions.height)}% down.`
      : 'The desk edge or another prop is in the way.'
  }

  function updateMotionPreference() {
    finishGrab()
    halt()
    instructions.textContent = motion.matches
      ? 'Drag to place. Tab to a prop and use the arrow keys to move it.'
      : 'Drag to place or flick. Tab to a prop and use the arrow keys to move it.'
  }

  for (const body of bodies) {
    body.el.addEventListener('pointerdown', beginGrab)
    body.el.addEventListener('lostpointercapture', finishGrab)
    body.el.addEventListener('keydown', (event) => nudge(event, body))
  }
  desk.addEventListener('pointerenter', (event) => { if (dimensions) setCursor(event) })
  desk.addEventListener('pointermove', drag)
  desk.addEventListener('pointerleave', () => {
    desk.removeAttribute('data-mouse')
    if (grab && !grab.body.el.hasPointerCapture(grab.id)) finishGrab()
  })
  window.addEventListener('pointerup', finishGrab)
  window.addEventListener('pointercancel', finishGrab)
  section.querySelector('[data-reset]').addEventListener('click', () => { if (dimensions) reset(true) })
  window.addEventListener('blur', () => {
    finishGrab()
    desk.removeAttribute('data-mouse')
  })
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && grab) finishGrab()
  })
  motion.addEventListener('change', updateMotionPreference)
  measure()
  updateMotionPreference()
  new ResizeObserver(measure).observe(desk)
}
