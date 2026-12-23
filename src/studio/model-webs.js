import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const silk=new T.MeshLambertMaterial({color:0xe6f9ff,emissive:0x95b8df})
const ink=new T.MeshBasicMaterial({color:0x0b193d,side:T.BackSide})
const ignorePointer=()=>{}
const vec=point=>new T.Vector3(...point)

// One continuous draw range per moving part. The reverse faces of a
// slightly thicker tube give the white silk an ink edge on pale surfaces.
function weave(parent,draw){
  const layers=[]
  function strand(a,b,r,control,layer=0){
    const path=control?new T.QuadraticBezierCurve3(a,control,b):new T.LineCurve3(a,b)
    const tube=new T.TubeGeometry(path,control?6:1,r,6)
    tube.deleteAttribute('uv')
    layers[layer]??=[]
    layers[layer].push(tube)
  }
  function fan(origin,anchors,rows=3,size=1){
    const hub=vec(origin), ends=anchors.map(vec)
    for(const end of ends)strand(hub,end,.018*size)
    for(let row=1;row<=rows;row++){
      const t=(row+.35)/(rows+.35)
      const knots=ends.map(end=>hub.clone().lerp(end,t))
      for(let i=1;i<knots.length;i++){
        const a=knots[i-1],b=knots[i]
        const bow=a.clone().lerp(b,.5)
        bow.addScaledVector(hub.clone().sub(bow).normalize(),a.distanceTo(b)*.40)
        strand(a,b,.013*size,bow,row)
      }
    }
  }
  // Corners are in the part's local coordinates. The uneven reach of
  // each spoke follows the space around the screen, lettering or controls.
  function corner(x,y,z,reach,{inset=.14,rows=3,back,rim=z}={}){
    const point=(u,v,depth=z)=>[x-Math.sign(x)*u,y-Math.sign(y)*v,depth]
    const hub=point(inset,inset,z+Math.sign(z)*.017)
    const tips=reach.map(([u,v,d])=>point(u,v,d))
    fan(hub,tips,rows)
    if(back===undefined)return
    // Bind the fan around both edges and carry it onto the reverse.
    const bend=Math.min(.12,(rim-back)*.34)
    for(const side of [false,true]){
      const edge=(d,w,depth)=>side?point(w,d,depth):point(d,w,depth)
      const tip=side?reach.at(-1)[1]:reach[0][0]
      const start=vec(side?tips.at(-1):tips[0])
      const front=edge(tip-.11,-.018,rim-bend)
      const rear=edge(tip*.78,-.018,back+bend)
      strand(start,vec(front),.017,vec(edge(tip,-.024,rim)))
      if(rim-back>.55){
        // Continue across the thickness of the plastic housing.
        const mid=edge(tip*.98,-.023,(rim+back)/2)
        fan(edge(.45,-.018,rim-.13),[front,mid,rear,edge(.47,-.018,back+.105)],2,.87)
      }else strand(vec(front),vec(rear),.017)
      strand(vec(rear),vec(edge(tip*.76,.25,back+bend*.55)),.017,vec(edge(tip*.78,-.02,back-.025)))
    }
  }
  draw(corner)
  // Draw spokes on every corner before filling in their curved cross-links.
  const surface=mergeGeometries(layers.flat())
  const outline=surface.clone()
  const {position,normal}=outline.attributes
  const p=new T.Vector3(),n=new T.Vector3()
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).addScaledVector(n.fromBufferAttribute(normal,i),.009)
    position.setXYZ(i,p.x,p.y,p.z)
  }
  for(const [geometry,material] of [[surface,silk],[outline,ink]]){
    const mesh=new T.Mesh(geometry,material)
    mesh.name='Comic silk'
    mesh.raycast=ignorePointer
    parent.add(mesh)
  }
  return progress=>{
    // Finish whole tube segments, including both ink and silk.
    const count=Math.floor(surface.index.count*progress/36)*36
    surface.setDrawRange(0,count)
    outline.setDrawRange(0,count)
  }
}

function handheld(obj){
  return [weave(obj,corner=>{
    corner(2.32,2.675,.528,[[2.04,.12,.41],[1.27,.42],[.83,.8,.56],[.44,1.16],[.1,1.96,.414]],{inset:.2,back:-.404,rim:.402})
    corner(-2.32,-2.675,.409,[[1.63,.12],[1.15,.38],[.65,.62,.46],[.36,.93],[.1,1.58]],{inset:.18,back:-.404})
    corner(2.32,2.675,-.415,[[2.38,.24],[1.94,.78],[1.41,1.45],[.79,2.09],[.2,3.07]],{inset:.23,rows:4})
    corner(-2.32,-2.675,-.458,[[1.94,.25],[1.27,.64],[.69,1.23],[.25,2.4]],{inset:.23})
  })]
}
function cartridges(obj){
  return obj.children.map((cart,i)=>weave(cart,corner=>{
    const x=i===1?2.23:-2.23
    corner(x,2.48,.379,[[1.9,.09,.321],[1.01,.34],[.64,.65],[.32,1.02],[.09,1.86]],{back:-.315,rim:.325})
    corner(-x,-2.29,.38,[[1.57,.09],[.94,.28],[.43,.5],[.08,1.36]],{inset:.11,rows:2})
    corner(x,2.48,-.36,[[2.57,.15],[1.81,.64],[1.12,1.16],[.71,1.96],[.14,3.09]],{inset:.23,rows:4})
  }))
}
function television(obj){
  return [weave(obj,corner=>{
    corner(-2.84,2.245,1.115,[[2.14,.1,.934],[1.19,.35],[.72,.61],[.37,1.08],[.11,1.85,.945]],{inset:.19,back:-.72,rim:.934})
    corner(2.84,-1.925,.934,[[1.66,.12],[.55,.24],[.3,.68],[.105,1.64]],{inset:.15,rows:2,back:-.72})
    corner(-2.3,1.91,-1.905,[[3.77,.19],[2.79,.95],[1.89,1.78],[.94,2.18],[.21,3.22]],{inset:.34,rows:5})
  })]
}
function badge(obj){
  const card=obj.children.find(child=>child.userData.action==='flip')
  return [weave(card,corner=>{
    corner(1.78,-2.4,.18,[[1.68,.065],[.93,.29],[.45,.52],[.26,.83],[.05,1.54]],{inset:.12,back:-.174})
    corner(1.78,2.4,.184,[[1.46,.05],[.65,.21],[.26,.49],[.047,1.24]],{inset:.1,rows:2})
    corner(1.78,-2.4,-.182,[[.74,.06],[.64,.19],[.42,.32],[.26,.54],[.05,.91]],{inset:.10,rows:2})
    corner(-1.78,2.4,-.182,[[1.34,.11],[.78,.4],[.39,.73],[.08,1.43]],{inset:.12,rows:3})
  })]
}
function tickets(obj){
  return obj.children.map((ticket,i)=>weave(ticket,corner=>{
    const y=i===1?-.81:.81
    corner(-3.12,y,.169,[[1.5,.04],[.81,.22],[.44,.37],[.24,.63],[.04,1.3]],{inset:.085,rows:2,back:-.18})
    corner(3.12,-y,.155,[[.98,.04],[.52,.19],[.21,.45],[.04,1.03]],{inset:.074,rows:2})
    corner(-3.12,y,-.19,[[2.68,.07],[1.62,.47],[.93,.83],[.51,1.29],[.1,1.55]],{inset:.23})
  }))
}
function envelope(obj){
  const pocket=obj.children.find(child=>child.isGroup)
  const letter=pocket.children.find(child=>child.isGroup&&child.position.y>1)
  return [weave(pocket,corner=>{
    corner(-2.5,-1.575,.395,[[3.04,.12],[2.22,.58],[1.55,1.26],[.76,1.76,.29],[.105,2.98,.28]],{inset:.12,rows:4,back:-.31,rim:.3})
    corner(2.5,1.575,.29,[[1.87,1.46],[.93,1.13],[.52,1.46],[.105,2.55]],{inset:.134})
    corner(-2.5,-1.575,-.337,[[3.06,.21],[1.92,.62],[.9,1.31],[.15,2.73]],{inset:.23})
  }),weave(letter,corner=>{
    corner(2.13,1.495,.085,[[1.56,.07],[.96,.38],[.51,.68],[.09,1.52]],{inset:.096,back:-.08})
  })]
}

// Tickets are built lazily on their first tick. Build each web once, after
// its host exists, and replay the weave without allocating on every frame.
export function modelWebs(objects){
  const make=[handheld,cartridges,television,badge,tickets,envelope]
  const parts=[]
  let previous=-1,amount=0
  return (index,progress)=>{
    if(index===previous&&amount===progress)return
    previous=index;amount=progress
    parts[index]??=make[index](objects[index])
    for(const reveal of parts[index])reveal(progress)
  }
}
