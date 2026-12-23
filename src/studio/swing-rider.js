// Articulated poses adapted from the supplied Spider-Man swing sheet.
// Draw the ink once per limb. During the swing, the browser only has
// to move the pieces, including on devices with software rendering.
const ink='#070f1e'
function piece([x,y,width,height],draw){
  return function(className=''){
    const tile=document.createElement('canvas')
    tile.className=className
    tile.width=width*3
    tile.height=height*3
    tile.style.cssText='left:'+x+'px;top:'+y+'px;width:'+width+'px;height:'+height+'px'
    const ctx=tile.getContext('2d')
    ctx.scale(3,3)
    ctx.translate(-x,-y)
    ctx.lineJoin='round'
    ctx.lineCap='round'
    function path(d,fill,stroke=ink,weight=2.6){
      const shape=new Path2D(d)
      if(fill){ctx.fillStyle=fill;ctx.fill(shape)}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke(shape)}
      return shape
    }
    const web=d=>path(d,null,'#6a1010',1.1)
    draw({ctx,path,web})
    return tile
  }
}

const art={
  thigh:piece([-26,-18,50,124],({path})=>{
    path('M-13-10Q-25 12-19 45L-11 86-7 100 8 102 15 83Q22 39 20 18Q19-13 6-15Z','#022c4b')
    path('M-14-4Q-23 19-14 56L-8 86-2 79-9 51-8 19 0 3Z','#008eb0',null)
    path('M-16 10-18 31-12 47-12 26-9 21Z','#07d9db',null)
    path('M17 9 9 45-6 65 9 59 9 89 15 73 20 28Z','#041a34',null)
  }),
  shin:piece([-19,-9,36,104],({path,web})=>{
    path('M-11-5-16 21-12 42Q-6 58-7 88L8 91 8 65Q10 37 14 19L10-6Z','#032e50')
    path('M-12 2-14 24-9 37-4 26-7 7Z','#047da0',null)
    path('M-13 36-5 42 11 29Q7 55 9 89L-8 91-7 63Z','#d81709')
    path('M-11 41-5 46-2 85-7 87-6 61Z','#ff9731',null)
    path('M7 39 2 66 3 85 8 86Z','#820a0e',null)
    web('M-5 42Q2 50 8 44M-9 55Q-2 60 7 54M-7 66Q0 70 7 65M-6 77Q1 80 8 74M1 39 0 89')
  }),
  foot:piece([-14,-9,32,48],({path,web})=>{
    path('M-7-6Q-10 0-8 9L1 26 10 34 13 29Q15 21 10 11L7-5Z','#ca170c')
    path('M-6-3-5 10 3 22 0 7 3-4Z','#ff8625',null)
    path('M-8 4-5 15 8 35 12 31 3 22Z','#091022')
    web('M-6 3Q0 7 9 3M-4 14Q6 17 11 11M0-3 6 25')
  }),
  arm:piece([-19,-20,39,90],({path,web})=>{
    path('M-12-8Q1-24 14-9L16 9 12 26Q15 41 8 64L-8 67-15 35-16 17Z','#033657')
    path('M-14 2-13 26-7 48-9 22 3 8Z','#00a3bb',null)
    path('M14 8 6 29 5 51-6 62 8 62 13 37Z','#001e37',null)
    path('M-15 7-11-9Q0-21 13-8L15 9 8 3-5 4Z','#e5250d')
    path('M-13 4-10-7 1-12 10-7-1-7Z','#ffac39',null)
    web('M-12-5Q-1-2 12-5M-4-11-5 3M4-12 6 2')
  }),
  lower:piece([-16,-8,32,76],({path,web})=>{
    path('M-9-4-13 12-11 25-7 65 7 64Q8 45 12 27L10 5 6-5Z','#023753')
    path('M-11 6-10 21-4 51-3 24 5 9Z','#02b3cd',null)
    path('M-11 23-3 34 12 21 7 62-6 65Z','#cc1309')
    path('M-9 29-3 37-2 56-6 60Z','#ff9729',null)
    web('M-3 35-1 62M-8 40Q1 46 9 36M-7 49Q0 53 8 46M-6 57Q1 60 7 53')
  }),
  fist:piece([-15,-8,31,35],({path})=>{
    path('M-7-5-12 7-10 20 3 24 12 18 13 9 6-3Z','#d8180a')
    path('M-7 2-9 13-6 19-2 21-1 5Z','#ff9a2a',null)
    path('M-10 7 0 10 6 9M-10 12 0 15M-8 17 0 20M10 8 4 3 0 6 2 16 7 13',null,ink,1.5)
  }),
  open:piece([-25,-7,51,50],({path})=>{
    path('M-7-4-12 6-21 11-22 16-18 17-9 13-13 28-12 37-8 38-4 26-3 19 1 40 6 39 7 31 5 20 12 32 17 34 18 29 12 14 19 20 23 18 22 14 12 4 7-4Z','#e92b10')
    path('M-7 2-9 11-15 14-9 12-4 16 2 13 9 13 4 1Z','#093353',null)
    path('M-8 28-10 34M2 24 3 35M10 19 15 29',null,'#ffb33e',2)
  }),
  fire:piece([-20,-8,45,51],({path,web})=>{
    path('M-8-5-12 7-17 21-15 38-10 40-9 24-5 15 3 17 11 38 16 40 18 36 12 14 11 9 17 13 22 12 22 8 10 0 6-5Z','#e22a0a')
    path('M-8 3 6 5 7 14-6 13Z','#01344a',ink,1.6)
    path('M-6 16-4 7 1 6 3 9 7 6 10 10 7 18 2 19Z','#ff5e15',ink,1.8)
    web('M-14 21-10 24M-14 29-9 31M8 26 13 24M11 33 16 31M2 10V17')
  }),
  knee:piece([-14,78,29,27],({path})=>{
    path('M-10 86-9 97-2 102 9 99 12 87 6 81','#022e4d',null)
    path('M-9 84-10 93-2 97 3 91Z','#06799a',null)
  }),
  elbow:piece([-12,53,24,21],({path})=>{
    path('M-9 58-8 65 1 71 8 65 8 56-1 61Z','#073356',null)
  }),
  mask:piece([-30,-67,64,72],({path,web,ctx})=>{
    const contour='M-26-36Q-25-61 0-63C19-64 30-51 30-35L28-20Q27-12 15-2Q9 3 2 0L-14-10Q-26-21-26-36Z'
    ctx.save()
    ctx.clip(path(contour,'#f1280c',null))
    path('M-35-63 10-68-3-58-11-43-8-27 3-11-6-4-34-24Z','#ff8230',null)
    path('M-30-51-8-63-3-58-17-48-22-26Z','#ffd469',null)
    path('M6-65Q21-52 16-33L14-24 17-12 5 1 32-2 36-64Z','#ad0a0a',null)
    path('M-22-14 1-9 15 0-7 4Z','#96100d',null)
    web('M14-25 6-40-6-57-11-67M14-25 14-47 10-69M14-25 22-44 26-58M14-25 35-44M14-25 33-22M14-25 29-9M14-25 17 3M14-25 3 4M14-25-13-6M14-25-29-19M14-25-30-37M14-25-26-54M-25-46Q-18-43-13-48Q-7-45-1-51Q7-48 13-55Q19-50 23-52Q26-47 32-48M-24-35Q-13-31-8-38Q-2-36 4-41Q10-38 14-44Q17-41 22-43Q25-39 31-39M-21-18Q-14-15-12-12Q-4-15 1-9Q9-12 12-7L17-8 24-13M-6-21Q-1-18 2-17Q6-17 9-14L15-16 19-15 24-19')
    ctx.restore()
    path(contour,null)
    path('M-11-43Q-15-24-3-18Q6-15 13-22Q9-34-11-43ZM18-22Q21-34 29-39Q32-22 24-19Q20-18 18-22Z','#030810','#040815',2)
    path('M-8-36Q4-32 10-23Q-6-15-8-36ZM21-23 28-33Q29-21 21-23Z','#bdfff8',null)
    path('M-6-34 5-26 1-26Z','#fff',null)
  }),
  suit:piece([-49,-24,97,124],({path,web,ctx})=>{
    const contour='M-35-10Q-17-15-2-13L29-12 44 11 35 43 24 69 24 87 5 95-24 81-22 68-33 46-45 16Z'
    ctx.save()
    ctx.clip(path(contour,'#d4190b',null))
    path('M-44-9 7-16 42-3 12 10 6 75-30 67Z','#f02b0d',null)
    path('M-41 8-17-5 2-13-35-15Z','#ffaf36',null)
    path('M34-13 19 28 27 28 11 79-12 57-40 36-32 69 9 96 49 76 49-7Z','#a40a0e',null)
    path('M-40 17Q-9 31 0 76L-36 71ZM41 10 27 35 16 78 40 60Z','#022640',null)
    path('M-35 31-27 66-10 72-19 52-15 54Z','#008eb1',null)
    web('M-22-9-19 19-9 38M-6-15-5 23-4 42 8 79M10-16 11 80M25-12 22 32 15 77M-40 6Q-24 7-19 3L-5 7Q3 4 10 7Q16 4 24 7L43-1M-41 17-18 18-5 20 10 18 23 20 39 14M-20 31-5 33 11 32 22 33 31 31M-10 44-4 46 10 44 23 45M-6 57 0 59 10 56 20 58M-2 68 5 71 11 67 16 69')
    path('M-29 69 10 80 30 73 27 105-25 97Z','#082541',null)
    path('M-29 63 9 75 31 68 30 78 9 85-28 75Z','#fb3d13',null)
    path('M-28 63-14 68-14 77-31 73Z','#ffb035',null)
    web('M-21 65-22 76M-12 68-13 78M-2 71-3 81M9 74V84M20 71V81')
    ctx.restore()
    path(contour,null)
    ctx.save()
    ctx.translate(6,29)
    ctx.transform(1,0,.105,1,0,0)
    path('M-2-8 0-6 3-8 2-3Q7 5 0 13Q-6 6-3-3Z','#070c1b','#070c1b',1.9)
    path('M0-4-8-9-12-16M0-2-11-5-16-12M0 0-11 1-16 7M0 3-8 7-11 16M0-4 8-10 11-17M0-2 10-6 14-13M0 0 10 0 15 7M0 3 8 6 11 15',null,'#070c1b',1.9)
    ctx.restore()
    path('M-15-21-14-9-24-4 5 7 20-9 14-19Z','#b9140e',ink,2)
    web('M-13-12 2-5 14-12M-4-15-2 0M7-11 6 3')
  }),
  line:piece([-13,0,26,1204],({path})=>{
    const thread='M0 0Q-4 52 0 123L0 1200M0 0Q10 34 0 100M0 0Q-9 36 0 84'
    path(thread,null,ink,5.5)
    path(thread,null,'#fffdf6',2.5)
  }),
}

// Bones point down the Y axis in their own local coordinates.
function joint(name,x,y,...children){
  const bone=document.createElement('div')
  bone.dataset.joint=name
  bone.style.left=x+'px'
  bone.style.top=y+'px'
  bone.append(...children)
  return bone
}

function leg(side,x){
  const foot=joint(side+'Foot',0,86,art.foot())
  const shin=joint(side+'Shin',0,92,art.shin(),foot)
  return joint(side+'Thigh',x,90,art.thigh(),shin,art.knee())
}

function arm(side,x){
  const lead=side==='right'
  const thread=joint(lead?'shot':'tether',0,lead?1:10,art.line('s-line'))
  const hand=joint(side+'Hand',0,60,thread,art.fist('closed'),art.open('open'))
  if(lead)hand.append(art.fire('firing'))
  const forearm=joint(side+'Lower',0,63,art.lower(),hand)
  return joint(side+'Arm',x,1,art.arm(),forearm,art.elbow())
}

export function rider(){
  const body=document.createElement('div')
  body.className='rider'
  body.append(joint('chest',0,0,
    leg('right',15),art.suit(),leg('left',-13),
    arm('left',-32),arm('right',32),joint('head',0,-8,art.mask())))
  return body
}

// From the uploaded sheet: swing under tension, tuck, let go, twist,
// shoot the second strand and follow it out. Absolute angles are measured
// clockwise from down. Keeping the hand and web separate lets the silk
// recoil independently of the wrist once the grip opens.
const times=[0,.20,.30,.395,.48,.555,.635,.735,.85,1]
const poses={
  chest:     [ 20,  4,-14,-24,-37,-33,-19,-14, 10, 34],
  head:      [ 16,  9, 10, 11, 23, 11, -9,-19,-22,-27],
  leftArm:   [185,167,151,132, 92, 42, 30, 46, 60, 63],
  leftLower: [189,183,157,119, 56,  7,-86,-66,  0, 31],
  leftHand:  [188,178,156,135, 38,-17,-82,-80, -2, 10],
  tether:    [207,180,153,130,116,110,100, 98, 90, 85],
  rightArm:  [-80,-89,-93,-38,-14,-78,-111,-129,-134,-161],
  rightLower:[ -8, 17, 18, 85,113, 32,-121,-133,-148,-163],
  rightHand: [ -1, 18, 15, 88, 93, 49,-139,-127,-144,-155],
  shot:      [-125,-125,-125,-125,-125,-125,-130,-140,-150,-165],
  rightThigh:[-28,-52,-63,-87,-93,-109,-94,-70,-23, 17],
  rightShin: [ 77, 69, 71, 62, 32,  7, 17, 13, 56, 73],
  rightFoot: [ 10, 22,  6, 48, 24, -6,  5,  3, 36, 58],
  leftThigh: [ 67, 39, 15, 73, 91, 68, 56, 54, 52, 72],
  leftShin:  [ 96,104,110, -6,-34,-64,-64,-61,  3, 41],
  leftFoot:  [ 50, 41, 45, -9,-24, -6,  4, -1, 38, 68]
}

export function animateRider(el,options){
  for(const node of el.querySelectorAll('[data-joint]')){
    const angles=poses[node.dataset.joint]
    const parent=node.parentNode.closest('[data-joint]')
    const base=parent&&poses[parent.dataset.joint]
    node.animate(angles.map((angle,i)=>({
      transform:'rotate('+(angle-(base?.[i]??0))+'deg)',offset:times[i]
    })),options)
  }
  // Snap to a new hand drawing, like a change of cel, at the release
  // and the shot. No timer callbacks survive an Escape or page change.
  function hand(side,states,offsets){
    const wrist=el.querySelector('[data-joint="'+side+'Hand"]')
    for(const name of new Set(states)){
      wrist.querySelector('.'+name).animate(states.map((state,i)=>({
        opacity:Number(state===name),offset:offsets[i],easing:'steps(1,end)'
      })),options)
    }
  }
  hand('left',['closed','open','closed','closed'],[0,.415,.575,1])
  hand('right',['closed','open','firing','firing'],[0,.33,.595,1])
  const line=type=>el.querySelector('[data-joint="'+type+'"] .s-line')
  line('tether').animate({transform:['translateY(0)','translateY(0)','translateY(610px)','translateY(610px)'],
    opacity:[1,1,0,0],offset:[0,.415,.521,1]},options)
  line('shot').animate({transform:['scaleY(0)','scaleY(0)','scaleY(.082)','scaleY(1)','scaleY(1)'],
    opacity:[0,0,1,1,1],offset:[0,.634,.657,.704,1]},options)
}
