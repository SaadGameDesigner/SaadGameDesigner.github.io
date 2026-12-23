import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const ink=0x1b1d23, cream=0xfff8df, amber=0xffab05
const geometries=new Map(), materials=new Map()
const halfWidth=3.12, halfHeight=.81, tear=1.63
function cached(name,build){
  if(!geometries.has(name))geometries.set(name,build())
  return geometries.get(name)
}
function add(parent,obj,x=0,y=0,z=0){
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}
function group(parent,...position){return add(parent,new T.Group(),...position)}
function material(color){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({
    color,roughness:.42,metalness:color===amber?.25:.04
  }))
  return materials.get(color)
}
function solid(parent,geo,color,...position){
  const mesh=new T.Mesh(geo,material(color))
  mesh.castShadow=mesh.receiveShadow=true
  return add(parent,mesh,...position)
}
function box(parent,w,h,d,r,color,...p){
  return solid(parent,cached('box'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,2,r)),color,...p)
}
function circle(parent,r,d,color,...p){
  return solid(parent,cached('circle'+[r,d],()=>new T.CylinderGeometry(r,r,d,48).rotateX(Math.PI/2)),color,...p)
}
function relief(parent,name,shape,depth,bevel,color,...p){
  const geo=cached(name,()=>new T.ExtrudeGeometry(shape,{
    depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:8
  }))
  return solid(parent,geo,color,...p)
}
function polygon(coords){return new T.Shape(coords.map(([x,y])=>new T.Vector2(x,y)))}

// The cutouts on the tear line go through the whole ticket, including its rim.
function outline(){
  const s=new T.Shape(),x=halfWidth,y=halfHeight,r=.17
  s.moveTo(-x+r,-y)
  s.lineTo(tear-r,-y);s.absarc(tear,-y,r,Math.PI,0,true)
  s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0)
  s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2)
  s.lineTo(tear+r,y);s.absarc(tear,y,r,0,-Math.PI,true)
  s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI)
  s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI)
  return s
}
function controller(parent,accent){
  const g=group(parent)
  g.rotation.z=.21
  const shape=new T.Shape()
  shape.moveTo(-.58,-.23)
  shape.bezierCurveTo(-.62,-.58,-.39,-.51,-.23,-.17)
  shape.lineTo(.23,-.17)
  shape.bezierCurveTo(.39,-.51,.62,-.58,.58,-.23)
  shape.bezierCurveTo(.49,.42,.38,.39,.04,.33)
  shape.bezierCurveTo(-.36,.38,-.51,.44,-.58,-.23)
  relief(g,'pad rim',shape,.12,.084,ink,0,0,0)
  relief(g,'pad face',shape,.12,.069,cream,0,.016,.069)
  box(g,.32,.105,.074,.022,ink,-.302,.084,.29)
  box(g,.105,.32,.074,.022,ink,-.302,.084,.291)
  for(const [x,y] of [[.225,.04],[.412,.135]]){
    circle(g,.097,.044,ink,x,y,.27)
    circle(g,.075,.052,accent,x,y,.301)
  }
  for(const x of [-.073,.073])box(g,.099,.036,.046,.014,ink,x,-.064,.267).rotation.z=.25
}
function cap(parent,accent){
  const g=group(parent)
  g.rotation.z=-.11
  const cloth=new T.Shape()
  cloth.moveTo(-.43,.1);cloth.lineTo(-.43,-.27)
  cloth.quadraticCurveTo(0,-.56,.43,-.27);cloth.lineTo(.43,.1)
  relief(g,'cap',cloth,.14,.045,ink,0,0,.015)
  relief(g,'mortarboard',polygon([[-.68,.19],[0,.46],[.68,.19],[0,-.11]]),.081,.033,0x222531,0,0,.181)
  const cord=cached('tassel',()=>new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(0,.2,.322),new T.Vector3(.53,.06,.316),new T.Vector3(.56,-.22,.32)
  ]),18,.025,8))
  solid(g,cord,amber)
  circle(g,.065,.04,amber,0,.2,.324)
  box(g,.11,.225,.1,.043,accent,.56,-.311,.32)
  circle(g,.069,.094,amber,.56,-.204,.326)
}
function books(parent,accent){
  const g=group(parent)
  g.rotation.z=.08
  for(const [i,color] of [ink,accent,0xf4ae24].entries()){
    const book=group(g,[0,-.06,.04][i],(i-1)*.32,0)
    book.rotation.y=i===1?-.28:.14
    const w=1.13-i*.068
    box(book,w,.307,.42,.062,color,0,0,.03)
    box(book,w-.12,.184,.36,.026,cream,.036,0,.079)
    box(book,w-.21,.012,.012,.004,0xc3af88,.04,0,.259)
    if(i===2)relief(book,'bookmark',polygon([[-.07,0],[.07,0],[.07,-.29],[0,-.23],[-.07,-.29]]),.015,.008,accent,.22,.097,.27)
  }
}
function paintLabel(c,row,i,comic){
  const ctx=c.getContext('2d')
  const bg=(comic?['#ffda41','#fff7df','#f52c40']:['#ff6a2b','#fff9e9','#ffda79'])[i]
  const black=comic?'#0a1028':'#1e1c1a'
  ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height)
  if(comic){
    ctx.fillStyle='#090f2c2e'
    for(let y=0;y<340;y+=14)for(let x=0;x<358;x+=14){
      ctx.beginPath();ctx.arc(x+y%28/2,y,(1-x/375)*5.5,0,Math.PI*2);ctx.fill()
    }
  }
  ctx.strokeStyle=black;ctx.lineWidth=comic?7:3
  ctx.beginPath();ctx.roundRect(19,19,1210,286,24);ctx.stroke()
  ctx.fillStyle=bg;ctx.fillRect(891,0,118,324)
  ctx.setLineDash([14,11]);ctx.lineWidth=5
  ctx.beginPath();ctx.moveTo(950,43);ctx.lineTo(950,281);ctx.stroke();ctx.setLineDash([])
  ctx.fillStyle=comic&&i===2?'#fff9ea':black
  ctx.font='bold 35px monospace'
  ctx.fillText(row.date.toUpperCase(),347,92,539)
  ctx.font=comic?'400 95px Bang, sans-serif':'800 '+[85,70,76][i]+'px DM, sans-serif'
  ctx.letterSpacing=comic?'1px':'-3px'
  ctx.fillText(row.title,345,comic?202:192,550)
  ctx.letterSpacing='0px'
  ctx.font='bold 35px monospace'
  ctx.fillText('0'+(i+1),347,263)
  for(let x=409,n=i+3;x<877;){
    n=(n*79+23)%113
    const width=2+n%9
    ctx.fillRect(x,237,width,26)
    x+=width+4+n%5
  }
  for(const [x,y,r] of [[183,188,160],[1099,182,120]]){
    const shade=ctx.createRadialGradient(x,y,10,x,y,r)
    shade.addColorStop(0,'#34170585');shade.addColorStop(.5,'#451e0d3b');shade.addColorStop(1,'#361a0a00')
    ctx.fillStyle=shade;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
}
function label(row,i,comic){
  const c=document.createElement('canvas')
  c.width=1248;c.height=324
  paintLabel(c,row,i,comic)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  // On touch screens there may be no hover to preload the comic typeface.
  const font=comic?'400 95px Bang':'800 85px DM'
  if(!document.fonts.check(font)){
    document.fonts.ready.then(()=>{
      paintLabel(c,row,i,comic)
      map.needsUpdate=true
    })
  }
  return new T.MeshBasicMaterial({map})
}
function ticket(root,row,i,comic){
  const g=group(root)
  g.userData.action='ticket'+i
  const accent=comic?0xe70a35:0xff5013
  const rim=comic?0x080b1a:[0xd74100,0xc9b693,0xd88b10][i]
  const shape=outline()
  relief(g,'pass',shape,.115,.042,rim,0,0,-.085)
  const face=cached('paper',()=>{
    const geo=new T.ShapeGeometry(shape)
    const {position,uv}=geo.attributes
    for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/(2*halfWidth)+.5,position.getY(i)/(2*halfHeight)+.5)
    return geo
  })
  const print=label(row,i,comic)
  add(g,new T.Mesh(face,print),0,0,.074)
  // A magnetic strip on the reverse, with the same cutouts as the front.
  const rear=group(g,0,0,-.13)
  rear.rotation.y=Math.PI
  box(rear,6.12,.35,.017,.008,ink,0,.27,0)
  box(rear,3.68,.26,.016,.008,cream,.65,-.24,0)
  for(let n=0;n<=i;n++)circle(rear,.087,.014,cream,-2.34+(n-i/2)*.29,-.24,.01)
  const icon=group(g,-2.195,0,.117)
  icon.scale.setScalar(.9)
  ;[controller,cap,books][i](icon,accent)
  const stamp=group(g,2.363,0,.085)
  circle(stamp,.527,.087,ink,0,0,.025)
  const button=circle(stamp,.465,.09,cream,0,0,.074)
  const star=group(stamp,0,0,.132)
  const starPath=polygon(Array.from({length:10},(_,n)=>{
    const r=n%2?.166:.34
    return [r*Math.sin(n*Math.PI/5),r*Math.cos(n*Math.PI/5)]
  }))
  relief(star,'star rim',starPath,.027,.023,ink)
  const inset=relief(star,'star',starPath,.062,.02,cream,0,0,.043)
  inset.scale.setScalar(.71)
  const idleButton=button.material
  let collected=false,elapsed=1
  return function tick(t,dt,active,hover,stamped){
    if(collected!==stamped){
      elapsed=0;collected=stamped
      inset.material=stamped?material(amber):idleButton
      inset.scale.setScalar(stamped?.83:.71)
      button.material=stamped?material(ink):idleButton
    }
    elapsed=Math.min(1,elapsed+dt*1.95)
    const bump=Math.sin(elapsed*Math.PI)
    star.rotation.y=Math.PI*2*(1-(1-elapsed)**3)
    star.position.z=.132+.39*bump
    star.scale.setScalar((stamped?1.29:.98)+bump*.46)
    const follow=(a,b)=>T.MathUtils.damp(a,b,10,dt)
    const wave=Math.sin(t*1.76+i*2.25)
    g.position.x=follow(g.position.x,[-.12,.26,-.19][i]+(active?.06:0))
    g.position.y=(1-i)*1.99+.052*wave
    g.position.z=follow(g.position.z,(active?.45:-.12)+(hover?.31:0)+bump*.2)
    g.rotation.z=follow(g.rotation.z,[.04,-.028,.03][i]+.012*wave+(hover?.023:0))
    g.rotation.x=follow(g.rotation.x,hover?-.11:0)
    g.scale.setScalar(follow(g.scale.x,active?1.04:hover?1:.944))
    icon.rotation.z=.055*Math.sin(2*t+i)+.15*bump
  }
}

export function ticketRack(root,comic,state){
  const obj=group(root)
  let cards
  return {obj,tick(t,dt,hover){
    // Avoid creating six textures on initial page load.
    cards??=state.tickets.map((row,i)=>ticket(obj,row,i,comic))
    cards.forEach((tick,i)=>tick(t,dt,state.index===i,hover==='ticket'+i,state.stamps.has(i)))
  }}
}
