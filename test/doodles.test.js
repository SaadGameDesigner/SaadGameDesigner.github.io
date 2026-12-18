import test from 'node:test'
import assert from 'node:assert/strict'
import { clearance, dodge, mountDoodles } from '../src/doodles.js'

const desk = {width:800,height:500}

test('Nearby cursors repel a doodle without making it impossible to grab', () => {
  const body = {x:150,y:120,size:70}
  const offset = dodge(body,{x:205,y:120},desk)
  assert.ok(offset.x < -10 && offset.x > -body.size/2)
  assert.equal(offset.y,0)
  assert.deepEqual(dodge(body,{x:150,y:120},desk),{x:0,y:0})
  assert.deepEqual(dodge(body,{x:500,y:200},desk),{x:0,y:0})
  assert.equal(dodge({...body,x:35},{x:80,y:120},desk).x,0)
})

test('A doodle clears the title vertically if neither side fits', () => {
  const box = {left:20,right:300,top:140,bottom:230}
  const phone = {width:320,height:500}
  assert.deepEqual(clearance({x:28,y:200,size:70},box,phone),[0,72])
  assert.equal(clearance({x:28,y:273,size:70},box,phone),null)
})

// Drive the actual pointer handlers and animation loop with a controlled clock.
test('A flick continues after release, transfers momentum, settles and resets on resize', t => {
  const listeners = new Map()
  const on = (event, callback) => listeners.set(event, callback)
  let resize, frame, time = 0
  const globals = {
    window:{addEventListener:on},
    getComputedStyle: el => el.layout,
    ResizeObserver:class {constructor(fn){resize=fn} observe(){}},
    requestAnimationFrame: fn => { frame=fn; return 1 },
    cancelAnimationFrame: () => { frame=null }
  }
  for(const [name,value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis,name)
    globalThis[name]=value
    t.after(()=>{if(previous) Object.defineProperty(globalThis,name,previous); else delete globalThis[name]})
  }
  function icon(left) {
    return {layout:{left,top:100,width:60,height:60},style:{},
      classList:{add(){},remove(){},toggle(){}},
      setPointerCapture(){},hasPointerCapture(){return false},
      addEventListener(event,fn){this[event]=fn}}
  }
  const first=icon(100), second=icon(380)
  const elements={
    '.doodles':{children:[first,second],clientWidth:800,clientHeight:600,
      getBoundingClientRect:()=>({left:0,top:0})},
    '.greeting':{offsetLeft:250,offsetTop:210,offsetWidth:300,offsetHeight:140}
  }
  mountDoodles({querySelector:key=>elements[key],addEventListener:on})
  const initial=first.style.translate
  const event=(type,clientX,timeStamp)=>({type,clientX,clientY:100,timeStamp,
    pointerId:1,button:0,isPrimary:true,pointerType:'mouse'})
  function throwIcon() {
    first.pointerdown(event('pointerdown',100,0))
    listeners.get('pointermove')(event('pointermove',170,45))
    listeners.get('pointerup')(event('pointerup',200,65))
  }
  function run(n) {
    while (frame && n-- > 0) {
      const update=frame
      frame=null
      update(time+=1000/60)
    }
  }
  throwIcon()
  run(5)
  assert.notEqual(first.style.rotate,'calc(var(--a, 0deg) + 0rad)')
  run(25)
  assert.notEqual(second.style.translate,initial)
  run(300)
  assert.equal(frame,null)
  resize()
  assert.equal(first.style.translate,initial)
  assert.equal(second.style.translate,initial)
  throwIcon()
  run(5)
  assert.notEqual(first.style.translate,initial)
})

