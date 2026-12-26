import {createDisplay} from './balloon-art.js'

// Coordinates are in the handheld's native 240 × 144 pixels. The balloon's
// position is the centre of its envelope, with the basket suspended below.
const step=1/120
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
const spacing=112
const lanes=[88,39,69,101,62,30,81,45,96,66,36,78]
function gate(index,x) {
  const lane=lanes[index%lanes.length]
  const mines=[lane-40,lane+46].filter(y=>y>=10&&y<=134)
  return {index,x,lane,mines,passed:false}
}

export function createFlight(onEvent=()=>{}) {
  const input=new Set()
  const state={input,active:false,assist:false,best:0,distance:0,time:0}
  let lift=0,elapsed=0,grace=0

  function reset(active=state.active,keepHeld=false) {
    if(!keepHeld)input.clear()
    lift=0
    if(!keepHeld)elapsed=0
    grace=active&&!input.size?1:0
    Object.assign(state,{active,x:57,y:67,vy:0,vx:0,score:0,burst:0,shield:0,spark:0,
      gates:[gate(0,active?192:133),gate(1,active?192+spacing:133+spacing)]})
  }
  reset(false)

  function press(key) {
    if(!state.active)return
    if(key==='lift'&&!input.has(key))lift=.145
    input.add(key)
    grace=0
  }

  function move() {
    if(!state.active) {
      // Fly the preview through the actual course, including between cycles.
      const [first,next]=state.gates
      const previous=lanes[(first.index+lanes.length-1)%lanes.length]
      const approaching=first.x>state.x
      const from=approaching?previous:first.lane
      const to=approaching?first.lane:next.lane
      const phase=(state.x-first.x)/spacing+(approaching?1:0)
      const y=from+(to-from)*phase*phase*(3-2*phase)+3*Math.sin(state.time*3)
      state.vy=(y-state.y)/step
      state.y=y
      return
    }
    if(state.assist&&state.shield>5.75){
      state.y+=(state.rescueY-state.y)*step*18
      return
    }
    if(grace>0){grace-=step;return}
    const steer=Number(input.has('right'))-Number(input.has('left'))
    state.vx+=(steer*64-state.vx)*step*9
    state.x=clamp(state.x+state.vx*step,25,105)
    const diving=input.has('dive')
    const rising=lift>0||input.has('lift')
    lift-=step
    const target=diving?86:rising?-73:42
    state.vy+=(target-state.vy)*step*(diving||rising?10:7)
    const y=state.y+state.vy*step
    state.y=clamp(y,13,120)
    if(y!==state.y)state.vy=0
  }

  function tick() {
    state.time+=step
    if(state.burst>0){
      state.burst-=step
      if(state.burst<=0){reset(true,true);onEvent('restart')}
      return
    }
    const distance=step*(state.active?Math.min(66,39+state.score*1.25):29)
    state.distance+=distance
    state.shield=Math.max(0,state.shield-step)
    state.spark=Math.max(0,state.spark-step)
    for(const g of state.gates)g.x-=distance
    if(state.gates[0].x < -16)state.gates.shift()
    const last=state.gates.at(-1)
    if(last.x+spacing<256)state.gates.push(gate(last.index+1,last.x+spacing))
    move()
    if(!state.active)return
    for(const g of state.gates) {
      const dx=state.x-g.x
      if(!g.passed&&dx>23){
        g.passed=true
        if(!g.saved){
          state.score++
          state.best=Math.max(state.best,state.score)
          state.spark=.36
          onEvent('point')
        }
      }
      if(g.saved||Math.abs(dx)>22)continue
      for(const y of g.mines){
        // Leave a little forgiveness at the tips of the spikes and ropes.
        const dy=state.y-y
        if(dx*dx+dy*dy>20*20 && dx*dx+(dy+18)**2>14*14)continue
        if(state.assist&&state.shield===0){
          g.saved=true
          state.shield=6
          state.rescueY=g.lane
          state.vy=0
          onEvent('save')
          break
        }
        state.burst=.88
        onEvent('hit')
        return
      }
    }
  }

  function advance(dt) {
    elapsed+=clamp(dt,0,.1)
    while(elapsed>=step){elapsed-=step;tick()}
  }
  return {state,press,reset,advance}
}

export function createGame(comic,tone) {
  const display=createDisplay(comic)
  const score=document.querySelector('#score')
  const assistLabel=document.querySelector('#assist b')
  function showAssist(){
    if(!comic)return
    const label=!state.assist?'Off':state.shield>0?Math.ceil(state.shield)+'s':'On'
    if(assistLabel.textContent!==label)assistLabel.textContent=label
  }
  function report(event){
    const label=event==='hit'?'Pop!  ·  ':event==='save'?'Web save!  ·  ':''
    score.textContent=label+state.score+' dodged  ·  Best '+state.best
    if(event==='point')tone('coin')
    if(event==='save')tone('zip')
    if(event==='hit')tone('fall')
  }
  const {state,press,advance,reset}=createFlight(report)
  function restart(active=true){
    reset(active)
    if(active)report('restart')
  }
  return {
    canvas:display.canvas, input:state.input, press, reset:restart,
    draw(dt){advance(dt);display.paint(state);if(state.active)showAssist()},
    set active(value){restart(value)},
    get assist(){return state.assist},
    set assist(enabled){state.assist=enabled;showAssist()}
  }
}
