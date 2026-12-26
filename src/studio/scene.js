import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {createModels} from './models.js'
import {threadFor} from './silk.js'
import {ticketRack} from './tickets.js'
import {modelWebs} from './model-webs.js'
export function createScene(host,game,act,projects,archive,comic,experience){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'default'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  host.append(renderer.domElement)
  const web=threadFor(host)
  const scene=new T.Scene()
  const env=new T.PMREMGenerator(renderer)
  const room=new RoomEnvironment()
  scene.environment=env.fromScene(room,.035).texture
  scene.environmentIntensity=.47
  room.dispose();env.dispose()
  const key=new T.DirectionalLight(0xfff6e9,1.96)
  key.position.set(-6,8,9)
  key.castShadow=true
  const compact=matchMedia('(pointer:coarse)').matches || navigator.deviceMemory<=4
  const shadowSize=compact?512:1024
  key.shadow.mapSize.set(shadowSize,shadowSize)
  Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:27})
  key.shadow.normalBias=.012;key.shadow.bias=-.00025
  const edge=new T.DirectionalLight(0xaadfff,2.1)
  edge.position.set(5,4,-4)
  const fill=new T.HemisphereLight(0xfffdf6)
  scene.add(key,edge,fill)
  const camera=new T.PerspectiveCamera(27,1,.1,80)
  // Both art sets use one canvas, camera, input system and render loop.
  const sets=new Map()
  let props,device,objects,floaters,shadow,hover=null
  function prepare(next,level){
    if(!sets.has(next)){
      const root=new T.Group()
      const models=createModels(root,level,projects,archive,next)
      const tickets=ticketRack(root,next,experience)
      // The standalone art sets still use slot 4 for the envelope.
      models.objects.splice(4,0,tickets.obj)
      if(next)models.weave=modelWebs(models.objects)
      const originalTick=models.tick
      models.tick=(t,dt,id)=>{
        if(id===4)tickets.tick(t,dt,hover)
        else originalTick(t,dt,id===5?4:id)
      }
      root.visible=false
      scene.add(root)
      sets.set(next,{root,models,flipped:false})
    }
  }
  function setTheme(next,level,project=0,file=0,flipped=false){
    web.reset()
    drag=null;hover=null
    host.classList.remove('spinning','hover','action')
    prepare(next,level)
    for(const [mode,set] of sets)set.root.visible=mode===next
    const set=sets.get(next)
    comic=next;game=level
    props=set.models
    ;({device,objects,floaters,shadow}=props)
    scene.environmentIntensity=comic?.47:.43
    edge.color.set(comic?0xaadfff:0xfff1db);edge.intensity=comic?2.1:1.18
    fill.groundColor.set(comic?0xc3d5ff:0xdcd0c4);fill.intensity=comic?.75:.65
    scale[0]=comic?1.03:1
    props.project(project);props.archive(file)
    if(set.flipped!==flipped){props.flip();set.flipped=flipped}
    props.tick(time,2,active)
    weaveStart=performance.now()+(document.documentElement.dataset.swing?270:0)
    old=active;gameTick=0
    // A little follow-through as the web swings out.
    theta=sets.size>1?(comic?-.36:.36):0
    vel=pitch=0;resting=2
  }
  const pointer=new T.Vector2(),ray=new T.Raycaster()
  let resting=0, active=0,playing=false,theta=0,pitch=0,time=0,previous=0,frame,still=false,current=0,old=0
  let drag=null,vel=0,pulse=0,entered=performance.now(),weaveStart=0,gameTick=0
  const clamp=T.MathUtils.clamp, damp=T.MathUtils.damp, pi=Math.PI
  const scale=[1.03,.92,1,.982,1,1],angles=[[-.39,.18,-.195],[-.12,.14,-.08],[-.29,.16,0],[-.1,.06,-.09],[-.18,.11,.04],[-.22,.16,-.12]]
  function resize(){
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(Math.max(1.3,devicePixelRatio),compact?1.55:1.85,1520/Math.max(w,h)))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    const view=playing&&!comic?Math.max(7.8,5.4/camera.aspect,h<551&&w>h?7.8:5.8*h/Math.max(160,h-187)):playing?Math.max(7.8,5.4/camera.aspect,h<551&&w>h?8.3:5.8*h/Math.max(160,h-(w<=900?307:w<1000&&w/h>1.25?307:214))):Math.max(8.05,8.9/camera.aspect)
    camera.position.z=view/(2*Math.tan(camera.fov*pi/360))
    camera.updateProjectionMatrix()
  }
  setTheme(comic,game)
  new ResizeObserver(resize).observe(host)
  resize()
  function setIndex(id){
    if(id===active)return
    old=active;active=id;theta=pitch=vel=0
    entered=performance.now()
    weaveStart=entered
    web.reset();drag=null;hover=null;host.classList.remove('spinning','hover','action')
  }
  function render(now) {
    if(still||document.hidden)return
    frame=requestAnimationFrame(render)
    const dt=Math.min(.065,(now-previous)*.001);previous=now;time+=dt
    const k=clamp((now-entered)/615,0,1)
    if(!drag){
      resting+=dt
      if(resting>1.25){
        if(Math.abs(theta)>pi)theta-=Math.round(theta/(pi*2))*pi*2
        theta=damp(theta,0,3.3,dt)
      }
      theta+=vel*dt;vel*=Math.exp(-4.3*dt)
      if(Math.abs(vel)<.1&&Math.abs(theta)>pi*2)theta%=2*pi
      pitch=damp(pitch,0,4,dt)
    }
    current=damp(current,playing?1:0,9,dt)
    pulse=damp(pulse,0,8,dt)
    const idle=1-current
    const bob=idle*Math.sin(1.72*time)
    for(let i=0;i<objects.length;i++){
      const obj=objects[i]
      obj.visible=i===active||i===old&&k<.68
      if(!obj.visible)continue
      const showing=i===active
      const f=showing?Math.min(1,(active===old?1:k-.13)/.87):Math.max(0,1-k/.65)
      const t=clamp(f,0,1)
      const ease=1-(1-t)**3
      const out=showing?1-ease:1-t*t*t
      const dir=showing?1:-1
      const [yaw,tilt,roll]=angles[i]
      obj.scale.setScalar(Math.max(.0001,1-out)*scale[i]*(1+pulse*.04))
      obj.position.y=idle*(.13+bob*.092)+out*dir*1.35
      obj.position.x=idle*(comic?.085:.025)
      obj.rotation.order='YXZ'
      obj.rotation.y=idle*(theta+yaw+pointer.x*.14+.038*Math.sin(time*1.05))+out*dir*pi*.94
      obj.rotation.x=idle*(tilt-pointer.y*.12+pitch+.032*Math.cos(time*1.31))
      obj.rotation.z=idle*(roll+.024*Math.sin(time*1.38))+.13*dir*out
    }
    for(const [i,o] of floaters.entries()) {
      const a=time*(1.4+i*.14)+i*3
      const factor=idle*(active===0?1:0)
      o.visible=factor>.01
      if(!o.visible)continue
      const [x,y,z,tilt]=o.userData.pose
      o.position.set(x+Math.cos(a)*.055+pointer.x*z*.085,y+.12*Math.sin(a)+pointer.y*z*.085,z)
      o.rotation.set(.05+Math.sin(a)*.12,tilt+.17*Math.cos(a*.7)+(i===0?Math.sin(.61*time)*.41:0),.27*Math.cos(a*.48))
      const bounce=o.userData.bounce||0
      if(bounce>0){
        o.position.y+=Math.sin(Math.PI*bounce)*.47
        o.rotation.y+=Math.PI*2*(1-bounce)
        o.userData.bounce=Math.max(0,bounce-dt*1.55)
      }
      o.scale.setScalar(factor*(1+.16*Math.sin(Math.PI*bounce)))
    }
    shadow.visible=!playing
    shadow.material.opacity=(comic?.29:.47)-bob*.075
    if(device.obj.visible){
      if(now-gameTick>(playing?0:50)){
        game.draw((now-gameTick)*.001);device.map.needsUpdate=true;gameTick=now
      }
      const pressed=game.input
      device.keys.A.position.z=damp(device.keys.A.position.z,pressed.has('lift')?.43:.505,35,dt)
      device.keys.B.position.z=damp(device.keys.B.position.z,pressed.has('dive')?.43:.505,35,dt)
      device.cross.rotation.x=damp(device.cross.rotation.x,(pressed.has('dive')-pressed.has('lift'))*.11,30,dt)
      device.cross.rotation.y=damp(device.cross.rotation.y,(pressed.has('right')-pressed.has('left'))*.11,30,dt)
    }
    props.tick(time,dt,active)
    // Pull the strands clear of the display during flight.
    props.weave?.(active,clamp(Math.min((now-weaveStart-170)/740,1.5*idle-.45),0,1))
    renderer.render(scene,camera)
  }
  function run(){cancelAnimationFrame(frame);if(!still&&!document.hidden)frame=requestAnimationFrame(render)}
  document.addEventListener('visibilitychange',run)
  run()
  function target(e){
    const r=host.getBoundingClientRect()
    const coords=new T.Vector2((e.clientX-r.left)/r.width*2-1,1-2*(e.clientY-r.top)/r.height)
    if(!playing)pointer.copy(coords)
    ray.setFromCamera(coords,camera)
    const hit=ray.intersectObjects(active===0&&!playing?[objects[active],...floaters]:[objects[active]],true)[0]
    if(!hit)return null
    let obj=hit.object
    while(!obj.userData.action&&obj.parent)obj=obj.parent
    if(obj.userData.action==='pad'){
      const p=device.cross.worldToLocal(hit.point.clone())
      if(Math.abs(p.y)>Math.abs(p.x))return p.y>0?'lift':'dive'
      return p.x<0?'left':'right'
    }
    return obj.userData.action||'body'
  }
  host.onpointermove=e=>{
    if(!drag){
      if(!playing){
        const hit=target(e)
        if(comic&&hit&&!hover)act('sense')
        hover=hit
        host.classList.toggle('hover',!!hit)
        host.classList.toggle('action',!!hit&&(/^(next|prev|token|ticket)/.test(hit)))
      }
      return
    }
    if(drag.id!==e.pointerId||playing)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>5)drag.moved=true
    if(comic&&drag.moved)web.pull(e.clientX,e.clientY)
    theta+=dx*.012;pitch=clamp(pitch+dy*.007,-.84,.84)
    vel=clamp(dx*12/Math.max(10,e.timeStamp-drag.last),-6,6)
    drag.x=e.clientX;drag.y=e.clientY;drag.last=e.timeStamp
  }
  host.onpointerdown=e=>{
    if(e.button!==0)return
    const action=target(e)
    if(!action)return
    if(comic&&!playing)act('sense')
    if(action.startsWith('token')){
      floaters[Number(action.slice(-1))].userData.bounce=1
      act('token')
      return
    }
    resting=0;web.reset()
    host.setPointerCapture(e.pointerId)
    if(playing){act(action,true,e.pointerId);return}
    drag={id:e.pointerId,x:e.clientX,x0:e.clientX,y:e.clientY,y0:e.clientY,action,last:e.timeStamp}
    vel=0;host.classList.add('spinning')
  }
  host.onpointerleave=()=>{hover=null;if(!drag)pointer.set(0,0)}
  host.onpointerup=e=>{
    if(playing){act('release',false,e.pointerId);return}
    if(drag?.id!==e.pointerId)return
    web.release()
    const was=drag;drag=null;host.classList.remove('spinning')
    resting=0
    if(!was.moved){pulse=1;act(was.action)}
    else if(e.timeStamp-was.last>90)vel=0
  }
  host.onpointercancel=e=>{web.reset();drag=null;vel=0;host.classList.remove('spinning');act('release',false,e.pointerId)}

  return {setIndex,prepare,setTheme,project:i=>props.project(i),archive:i=>props.archive(i),
    play(on){web.reset();playing=on;theta=pitch=vel=0;resize()},
    pause(value){still=value;run()},
    turn(){vel=0;theta=0;props.flip();const set=sets.get(comic);set.flipped=!set.flipped}
  }
}
