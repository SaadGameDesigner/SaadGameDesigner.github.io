import test from 'node:test'
import assert from 'node:assert/strict'
import {createFlight} from '../src/studio/balloon-game.js'

function run(flight,seconds) {
  for(let frame=0;frame<seconds*60;frame++)flight.advance(1/60)
}

test('The idle balloon loops through the mines without scoring or drifting offscreen',()=>{
  const flight=createFlight()
  const {state}=flight
  for(let i=0;i<900;i++){
    flight.advance(.1)
    assert.ok(state.y>=13 && state.y<=120)
    assert.ok(state.gates.length<=3)
    for(const gate of state.gates)for(const y of gate.mines){
      assert.ok(Math.hypot(state.x-gate.x,state.y-y)>20)
      assert.ok(Math.hypot(state.x-gate.x,state.y+18-y)>14)
    }
  }
  assert.ok(state.gates[0].index>12)
  assert.equal(state.best,0)
})

test('Tap, hold, release, dive and steering work with bounded movement',()=>{
  const flight=createFlight()
  const {state,press}=flight
  flight.reset(true)
  press('lift')
  state.input.delete('lift')
  run(flight,.15)
  assert.ok(state.y<67)
  press('lift')
  press('left')
  run(flight,1)
  assert.equal(state.y,13)
  assert.equal(state.x,25)
  state.input.clear()
  run(flight,.4)
  assert.ok(state.vy>0)
  press('right')
  press('dive')
  run(flight,.5)
  assert.ok(state.vy>70 && state.x>25)
})

test('A pilot can clear multiple increasingly fast cycles using only lift',()=>{
  let points=0
  const flight=createFlight(event=>{
    assert.equal(event,'point')
    points++
  })
  const {state}=flight
  flight.reset(true)
  for(let frame=0;frame<60*90;frame++){
    const gate=state.gates.find(g=>g.x>state.x-19)
    if(state.y+state.vy*.11>gate.lane)flight.press('lift')
    else state.input.delete('lift')
    flight.advance(1/60)
  }
  assert.ok(points>=36)
  assert.equal(state.score,points)
  flight.reset(true)
  assert.equal(state.score,0)
  assert.equal(state.best,points)
})

test('Basket collisions pop the balloon, then automatically start a fresh run',()=>{
  const events=[]
  const flight=createFlight(e=>events.push(e))
  flight.reset(true)
  const {state}=flight
  state.gates[0].x=state.x
  state.gates[0].mines=[state.y+22]
  run(flight,.1)
  assert.deepEqual(events,['hit'])
  run(flight,1)
  assert.deepEqual(events,['hit','restart'])
  assert.equal(state.burst,0)
  assert.ok(state.gates[0].x>state.x)
})

test('Web assist rescues only when charged and skips credit for that gate',()=>{
  const events=[]
  const flight=createFlight(e=>events.push(e))
  flight.reset(true)
  const {state}=flight
  state.assist=true
  run(flight,4.4)
  assert.deepEqual(events,['save'])
  assert.equal(state.score,0)
  assert.ok(state.shield>0)
  const next=state.gates.find(g=>!g.saved)
  next.x=state.x
  next.mines=[state.y]
  run(flight,.1)
  assert.deepEqual(events,['save','hit'])
})
