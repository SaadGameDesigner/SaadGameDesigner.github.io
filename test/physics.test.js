import assert from 'node:assert/strict'
import test from 'node:test'
import { advance, bound, limitSpeed, moveBody, releaseVelocity, STEP } from '../src/physics.js'

const desk = { width: 800, height: 400, maxSpeed: 1300 }

function body(x, y, overrides = {}) {
  return {
    x, y, vx: 0, vy: 0, angle: 0, spin: 0,
    size: 100, mass: 1, drag: 3, shape: [[0, 0, .425]],
    ...overrides,
  }
}

test('release speed distinguishes a gentle move and a paused release from a flick', () => {
  const slow = [{ x: 10, y: 10, t: 0 }, { x: 16, y: 10, t: 65 }]
  const quick = [{ x: 10, y: 10, t: 0 }, { x: 76, y: 10, t: 29 }]
  assert.deepEqual(releaseVelocity(slow, 66), { vx: 0, vy: 0 })
  assert.deepEqual(releaseVelocity(quick, 120), { vx: 0, vy: 0 })
  assert.ok(releaseVelocity(quick, 30).vx > 2000)
})

test('flick speed and spin have upper bounds', () => {
  const prop = body(100, 100, { vx: 3900, vy: 2500, spin: -20 })
  limitSpeed(prop, desk.maxSpeed)
  assert.ok(Math.abs(Math.hypot(prop.vx, prop.vy) - desk.maxSpeed) < 1e-8)
  assert.equal(prop.spin, -6)
})

test('rotated compound collider stays inside the desk', () => {
  const prop = body(795, 8, { angle: -Math.PI / 2, shape: [[0, 0, .31], [.3, .3, .15]] })
  bound(prop, desk)
  assert.equal(prop.x, 750)
  assert.equal(prop.y, 50)
})

test('a wall sends a flick back into the desk and damping brings it to rest', () => {
  const prop = body(63, 200, { vx: -800 })
  let bounced = false
  for (let step = 0; step < 500; step++) {
    advance([prop], desk, STEP)
    assert.ok(prop.x >= 47.5 && prop.x <= 752.5)
    bounced ||= prop.vx > 0
  }
  assert.ok(bounced)
  assert.equal(prop.vx, 0)
  assert.equal(prop.spin, 0)
})

test('a fast collision moves the other prop and preserves separation', () => {
  const heavy = body(170, 200, { mass: 1.26, vx: 1300 })
  const light = body(345, 200, { mass: .83 })
  for (let step = 0; step < 45; step++) {
    advance([heavy, light], desk, STEP)
    assert.ok(light.x - heavy.x >= 85 - .0001)
  }
  assert.ok(light.x >= 415)
  assert.ok(light.vx > heavy.vx)
})

test('direct placement stops at a neighboring prop without transferring motion', () => {
  const moving = body(170, 190)
  const fixed = body(325, 190)
  moveBody(moving, 415, 190, [moving, fixed], desk)
  assert.ok(moving.x > 170 && moving.x <= 240)
  assert.equal(fixed.x, 325)
  assert.equal(fixed.vx, 0)
})
