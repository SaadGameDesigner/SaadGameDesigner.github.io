export const STEP = 1 / 120
const WALL_BOUNCE = 0.54
const PROP_BOUNCE = 0.48
const EDGE_MARGIN = 5

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

export function stop(body) {
  body.vx = 0
  body.vy = 0
  body.spin = 0
}

export function limitSpeed(body, maxSpeed) {
  const speed = Math.hypot(body.vx, body.vy)
  if (speed > maxSpeed) {
    body.vx *= maxSpeed / speed
    body.vy *= maxSpeed / speed
  }
  body.spin = clamp(body.spin, -6, 6)
}

function circles(body) {
  const cos = Math.cos(body.angle)
  const sin = Math.sin(body.angle)
  return body.shape.map(([x, y, radius]) => ({
    x: (x * cos - y * sin) * body.size,
    y: (x * sin + y * cos) * body.size,
    r: radius * body.size,
  }))
}

export function bound(body, desk, bounce = false) {
  let left = -Infinity
  let right = Infinity
  let top = -Infinity
  let bottom = Infinity
  for (const circle of circles(body)) {
    left = Math.max(left, circle.r - circle.x + EDGE_MARGIN)
    right = Math.min(right, desk.width - circle.r - circle.x - EDGE_MARGIN)
    top = Math.max(top, circle.r - circle.y + EDGE_MARGIN)
    bottom = Math.min(bottom, desk.height - circle.r - circle.y - EDGE_MARGIN)
  }

  const x = clamp(body.x, left, right)
  const y = clamp(body.y, top, bottom)
  if (bounce && x !== body.x && (body.x - x) * body.vx > 0) {
    body.spin += body.vy * Math.sign(body.x - x) / 340
    body.vx *= -WALL_BOUNCE
  }
  if (bounce && y !== body.y && (body.y - y) * body.vy > 0) {
    body.spin -= body.vx * Math.sign(body.y - y) / 340
    body.vy *= -WALL_BOUNCE
  }
  body.x = x
  body.y = y
}

function contact(a, b) {
  let deepest
  for (const ca of circles(a)) {
    for (const cb of circles(b)) {
      const dx = b.x + cb.x - a.x - ca.x
      const dy = b.y + cb.y - a.y - ca.y
      const distance = Math.hypot(dx, dy)
      const depth = ca.r + cb.r - distance
      if (depth > (deepest?.depth ?? 0)) {
        deepest = { depth, nx: distance ? dx / distance : 1, ny: distance ? dy / distance : 0 }
      }
    }
  }
  return deepest
}

function solvePair(a, b, held, bounce) {
  const hit = contact(a, b)
  if (!hit) return

  const { depth, nx, ny } = hit
  const inverseA = a === held ? 0 : 1 / a.mass
  const inverseB = b === held ? 0 : 1 / b.mass
  const separation = depth / (inverseA + inverseB)
  a.x -= nx * separation * inverseA
  a.y -= ny * separation * inverseA
  b.x += nx * separation * inverseB
  b.y += ny * separation * inverseB
  if (!bounce) return

  const dx = b.vx - a.vx
  const dy = b.vy - a.vy
  const approach = dx * nx + dy * ny
  if (approach >= 0) return

  const impulse = -(1 + PROP_BOUNCE) * approach / (inverseA + inverseB)
  const tangent = dy * nx - dx * ny
  a.vx -= impulse * nx * inverseA
  a.vy -= impulse * ny * inverseA
  b.vx += impulse * nx * inverseB
  b.vy += impulse * ny * inverseB
  a.spin += tangent * inverseA / 440
  b.spin += tangent * inverseB / 440
}

export function solveContacts(bodies, desk, held = null, bounce = false) {
  // A correction can push a cutout into a wall or a third cutout.
  // Revisit contacts so crowded corners settle without repeated big impulses.
  for (let pass = 0; pass < 6; pass++) {
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        solvePair(bodies[i], bodies[j], held, bounce && pass === 0)
      }
    }
    for (const body of bodies) bound(body, desk, bounce && body !== held)
  }
}

export function moveBody(body, x, y, bodies, desk, push = false) {
  const fromX = body.x
  const fromY = body.y
  // Clamp before calculating substeps, including when the captured pointer leaves the viewport.
  body.x = x
  body.y = y
  bound(body, desk)
  const aimX = body.x
  const aimY = body.y
  body.x = fromX
  body.y = fromY

  const others = bodies.filter((other) => other !== body)
  const stepX = aimX - fromX
  const stepY = aimY - fromY
  const steps = Math.max(1, Math.ceil(Math.hypot(stepX, stepY) / 10))
  for (let i = 1; i <= steps; i++) {
    const priorX = body.x
    const priorY = body.y
    body.x = fromX + stepX * i / steps
    body.y = fromY + stepY * i / steps
    if (push) solveContacts(bodies, desk, body, true)
    if (others.some((other) => (contact(body, other)?.depth ?? 0) > (push ? 1 : 0.01))) {
      body.x = priorX
      body.y = priorY
      break
    }
  }
}

export function advance(bodies, desk, dt, held) {
  for (const body of bodies) {
    if (body === held) continue
    body.x += body.vx * dt
    body.y += body.vy * dt
    body.angle = (body.angle + body.spin * dt) % (2 * Math.PI)
    const friction = Math.exp(-body.drag * dt)
    body.vx *= friction
    body.vy *= friction
    body.spin *= Math.exp(-4.7 * dt)
    bound(body, desk, true)
  }
  solveContacts(bodies, desk, held, true)
  let moving = false
  for (const body of bodies) {
    if (body === held) continue
    limitSpeed(body, desk.maxSpeed)
    if (Math.hypot(body.vx, body.vy) < 9) {
      body.vx = 0
      body.vy = 0
    }
    if (Math.abs(body.spin) < 0.045) body.spin = 0
    moving ||= Boolean(body.vx || body.vy || body.spin)
  }
  return moving
}

export function releaseVelocity(samples, releasedAt) {
  const last = samples.at(-1)
  if (!last || releasedAt - last.t > 70) return { vx: 0, vy: 0 }
  const first = samples.find(({ t }) => last.t - t <= 110) ?? last
  const elapsed = last.t - first.t
  if (elapsed < 8) return { vx: 0, vy: 0 }
  const vx = 1000 * (last.x - first.x) / elapsed
  const vy = 1000 * (last.y - first.y) / elapsed
  return Math.hypot(vx, vy) >= 165 ? { vx, vy } : { vx: 0, vy: 0 }
}
