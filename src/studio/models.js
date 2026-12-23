import * as T from 'three'

import {bugPath,eyes,lattice} from './silk.js'
import {drawPassBack} from './pass.js'
import {media} from '../media.js'
import portrait from '/assets/profile/saad-800.webp'
import smallPortrait from '/assets/profile/saad-400.webp'

const orange=0xff5012, red=0xe40924, blue=0x1047cb, yellow=0xffc800
const mats=new Map(),geos=new Map()
function mat(color,roughness=.52,metalness=0){
  if(color.isMaterial)return color
  const key=[color,roughness,metalness].join()
  if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness,metalness}))
  return mats.get(key)
}
function geo(key,make){if(!geos.has(key))geos.set(key,make());return geos.get(key)}
function add(root,obj,x=0,y=0,z=0){root.add(obj);obj.position.set(x,y,z);return obj}
function group(root,x,y,z){return add(root,new T.Group(),x,y,z)}
function mesh(root,g,m,x,y,z){
  const obj=new T.Mesh(g,mat(m))
  obj.castShadow=true;obj.receiveShadow=true
  return add(root,obj,x,y,z)
}
function round(w,h,r){
  const s=new T.Shape(),x=w/2,y=h/2
  r=Math.min(x,y,r)
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y)
  s.absarc(x-r,-y+r,r,-Math.PI/2,0)
  s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2)
  s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI)
  s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5)
  return s
}
function extruded(shape,d,b){
  const g=new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:8})
  g.translate(0,0,-d/2+b)
  return g
}
function slab(root,w,h,d,r,color,x,y,z,b=.025){
  b=Math.min(b,d*.48,r*.9)
  return mesh(root,geo('s'+[w,h,d,r,b],()=>extruded(round(w-2*b,h-2*b,r-b),d,b)),color,x,y,z)
}
function poly(root,points,d,b,color,x,y,z) {
  const shape=new T.Shape(points.map(([a,c])=>new T.Vector2(a,c)))
  return mesh(root,extruded(shape,d,b),color,x,y,z)
}
function disc(root,r,d,color,x,y,z,b=.015){return slab(root,r*2,r*2,d,r,color,x,y,z,b)}
function inkMap(c){
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
}
function canvas(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);return inkMap(c)
}
function face(root,w,h,r,tex,x,y,z,screen=false){
  const g=geo('face'+[w,h,r],()=>{
    const g=new T.ShapeGeometry(round(w,h,r)),p=g.attributes.position,uv=g.attributes.uv
    for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5)
    return g
  })
  const obj=mesh(root,g,new T.MeshBasicMaterial({map:tex,transparent:!screen,depthWrite:screen}),x,y,z)
  obj.castShadow=obj.receiveShadow=false
  return obj
}
function print(root,text,x,y,z,w,h,color='#3c3934',size=54,font='bold monospace'){
  const tex=canvas(Math.round(w/h*94),94,(c,W)=>{
    c.fillStyle=color;c.font=font.replace(' ', ' '+size+'px ');c.textBaseline='middle';c.textAlign='center';c.fillText(text,W/2,50,W)
  })
  return face(root,w,h,.001,tex,x,y,z)
}
function alien(root,x,y,z,w,fill='#272728'){
  const tex=canvas(132,108,c=>{
    c.fillStyle=fill;c.scale(3,3)
    c.fill(new Path2D('M8 0h4v4H8zm24 0h4v4h-4zM12 4h4v4h-4zm16 0h4v4h-4zM8 8h28v4h4v4h4v12h-4v-8h-4v8h-4v4h-4v-4H16v4h-4v-4H8v-8H4v8H0V16h4v-4h4zM4 32h8v4H4zm28 0h8v4h-8z'))
    c.fillStyle='#ff6022';c.fillRect(11,16,6,6);c.fillRect(27,16,6,6)
  })
  return face(root,w,w*9/11,0,tex,x,y,z)
}
const ao = canvas(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64)
  g.addColorStop(0,'#301807ad');g.addColorStop(.6,'#30180753');g.addColorStop(1,'#30180700')
  c.fillStyle=g;c.fillRect(0,0,128,128)
})
function shadow(root,x,y,z,w,h=w){return face(root,w,h,.01,ao,x,y,z)}
function spider(root,x,y,z,w,fill='#0c1123'){
  const tex=canvas(256,256,c=>{
    c.scale(4,4);c.fillStyle=fill;c.fill(new Path2D(bugPath))
    c.fillStyle=fill==='#0c1123'?'#fffcdf':'#070b22'
    c.fill(new Path2D(eyes))
  })
  return face(root,w,w,0,tex,x,y,z)
}
function pattern(root,w,h,r,x,y,z,scale=1){
  const thread=canvas(1024,Math.round(1024*h/w),(c,W,H)=>{
    c.lineWidth=4*scale
    c.strokeStyle='rgba(32,0,23,.68)'
    c.shadowColor='#ffab98';c.shadowOffsetY=2.3
    lattice(c,W*.5,H*.5,18,126*scale,1250)
  })
  return face(root,w,h,r,thread,x,y,z)
}
const cache=new Map()
function image(file){
  const small=matchMedia('(max-width: 620px)').matches || navigator.connection?.saveData
  const width=file.startsWith('archive/')?undefined:file.includes('difference')?(small?208:320):(small?640:960)
  const url=file==='portrait'?(small?smallPortrait:portrait):media(file,width)
  if(!cache.has(url)){
    const picture=new Image()
    picture.decoding='async';picture.src=url
    cache.set(url,picture.decode().then(()=>picture))
  }
  return cache.get(url)
}
function framedImage(c,p,x,y,w,h){
  const ratio=Math.max(w/p.width,h/p.height)
  const W=w/ratio,H=h/ratio
  c.drawImage(p,(p.width-W)/2,(p.height-H)/2,W,H,x,y,w,h)
}

export function createModels(scene,game,projects,archive,comic){
  const ink=comic?0x101324:0x252529, paper=comic?0xfff7e1:0xefe9d9
  const edge=comic?0x17224b:0xb6ad9e, accent=comic?red:orange
  const logo=comic?spider:alien

  function screw(root,x,y,z) {
    disc(root,.075,.018,0x8e8677,x,y,z)
    disc(root,.058,.025,mat(0xd5d2cb,.3,.72),x,y,z+.006)
    for(let i=0;i<2;i++)slab(root,.075,.018,.009,.005,ink,x,y,z+.02).rotation.z=.4+i*Math.PI/2
  }
  function back(root,w,h,z,fill){
    const rear=group(root,0,0,z);rear.rotation.y=Math.PI
    slab(rear,w*.68,h*.42,.052,.14,edge,0,-.65,.012)
    slab(rear,w*.68-.05,h*.42-.05,.055,.12,fill,0,-.65,.024)
    for(let i=0;i<4;i++)slab(rear,1,.04,.03,.02,edge,0,-.1-i*.11,.06)
    for(const x of [-1,1])for(const y of [-1,1])screw(rear,x*(w/2-.35),y*(h/2-.35),.008)
    logo(rear,0,1.57,.02,.85,comic?'#fff':undefined)
    print(rear,'SAAD AHMED   /   SYSTEM 01',0,.9,.02,2.25,.2,comic?"#fff":undefined)
    print(rear,'S A  -  0 1',0,-1.28,.06,1.45,.19,comic?"#fff":undefined)
  }
  function gamepad(root,game){
    const obj=group(root)
    const w=4.64,h=5.35
    slab(obj,w,h,.36,.43,comic?mat(blue,.28):0xd5ccbb,0,0,-.19,.12)
    slab(obj,w-.085,h-.085,.1,.38,comic?ink:0x736c5e,0,0,0,.02)
    slab(obj,w,h,.35,.43,comic?mat(red,.32):paper,0,0,.19,.12)
    if(comic)pattern(obj,w-.20,h-.20,.33,0,0,.366).renderOrder=-1
    back(obj,w,h,-.37,comic?blue:paper)
    // Power switch, side vents, and the knurled volume roller.
    slab(obj,.81,.09,.22,.04,ink,-1.25,h/2,.02)
    slab(obj,.47,.14,.24,.06,comic?yellow:orange,-1.36,h/2+.045,.02)
    const side=group(obj,w/2,0,0);side.rotation.y=Math.PI/2
    slab(side,.33,.83,.03,.12,0x413f39,-.01,1.36,-.004)
    slab(side,.263,.65,.085,.09,ink,-.01,1.36,.036)
    for(let n=0;n<8;n++)slab(side,.22,.028,.034,.014,0x716d63,-.01,1.12+.068*n,.087)
    for(let i=0;i<6;i++)slab(side,.33,.055,.015,.027,ink,.01,-.2-.11*i,.005)
    disc(side,.102,.018,0x353332,.015,-1.64,.014)
    // Recessed screen, smoked surround and printed power indicator.
    slab(obj,4.205,2.87,.05,.275,edge,0,.975,.373)
    slab(obj,4.16,2.83,.118,.25,mat(comic?0x101426:0x292a30,.33),0,.975,.43,.045)
    slab(obj,3.836,2.34,.036,.135,0x101016,0,1.028,.494)
    const map=inkMap(game.canvas);map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false;map.anisotropy=1
    const display=face(obj,3.74,2.244,.088,map,0,1.028,.516,true)
    display.userData.action='play'
    disc(obj,.035,.014,new T.MeshBasicMaterial({color:0x99fdb3}),-1.83,-.277,.495)
    print(obj,'PWR',-1.6,-.277,.50,.31,.14,'#dcdbcf',66)
    print(obj,comic?'S A A D   /   W E B   E D.':'S A A D   /   P O C K E T',0,-.272,.50,2.1,.158,'#edece4',68)
    for(let i=0;i<3;i++)slab(obj,.058,.13,.009,.006,(comic?[red,0xfff9eb,blue]:[orange,0xff8c23,0xffb943])[i],1.62+i*.1,-.27,.50).rotation.z=-.31
    // Mechanical cross pad on a recessed, circular seat.
    const pad=group(obj,-1.25,-1.32,.365)
    shadow(pad,0,-.05,.004,1.87)
    disc(pad,.77,.02,edge,0,0,.012)
    disc(pad,.735,.036,comic?blue:0xd3cbbd,0,0,.016)
    const cross=group(pad,0,0,.132)
    const d=.203,v=.594
    poly(cross,[[-d,v],[d,v],[d,d],[v,d],[v,-d],[d,-d],[d,-v],[-d,-v],[-d,-d],[-v,-d],[-v,d],[-d,d]],.22,.048,mat(ink,.41),0,0,0)
    cross.userData.action='pad'
    disc(cross,.141,.013,0x151619,0,0,.113)
    disc(cross,.127,.012,0x2e2e31,0,0,.122)
    for(let i=0;i<4;i++){
      const p=group(cross);p.rotation.z=i*Math.PI/2
      poly(p,[[-.075,0],[.075,0],[0,.083]],.009,.002,comic?0xdbe6ff:0x686766,0,.436,.113)
    }
    const keys={}
    for(const [x,y,name] of [[.79,-1.475,'B'],[1.57,-1.135,'A']]){
      shadow(obj,x+.016,y-.062,.369,1.04)
      disc(obj,.443,.019,edge,x,y,.382)
      disc(obj,.393,.029,comic?ink:0x75341e,x,y,.40)
      const key=group(obj,x,y,.505)
      keys[name]=key
      disc(key,.352,.21,mat(comic?blue:orange,.29),0,0,0,.065)
      print(key,name,0,.014,.113,.34,.39,comic?'#f9faff':'#882b0d',73,'bold sans-serif')
      key.userData.action=name
    }
    if(comic){
      disc(obj,.316,.029,ink,0,-1.01,.384)
      spider(obj,0,-1.01,.402,.465,'#fff')
    }else alien(obj,0,-.98,.372,.392)
    for(const [i,name] of ['SELECT','START'].entries()){
      const x=-.42+i*.81
      slab(obj,.586,.196,.035,.095,edge,x,-2.06,.38)
      const key=slab(obj,.518,.14,.088,.07,comic?ink:0x434341,x,-2.06,.412)
      key.userData.action=name
      print(obj,name,x,-2.28,comic?.372:.369,.68,.15,comic?'#fff':'#37332d',comic?78:74)
    }
    const speaker=group(obj,1.47,-2.055,.373);speaker.rotation.z=.35
    for(let i=-2;i<=2;i++)slab(speaker,.062,.412-Math.abs(i)*.046,.016,.03,comic?ink:0x453d36,i*.139,0,0)
    return {obj,map,cross,keys}
  }
  function coin(root){
    const o=group(root)
    const gold=mat(0xffb10b,.29,.32)
    const rim=mat(0xffdb3b,.28,.3)
    disc(o,.49,.17,gold,0,0,0,.035)
    for(let i=0;i<40;i++){
      const t=i*Math.PI/20
      slab(o,.027,.02,.123,.01,0xef8b0a,.486*Math.sin(t),.486*Math.cos(t),0).rotation.z=-t
    }
    for(const sign of [-1,1]){
      const a=group(o);a.rotation.y=sign<0?Math.PI:0
      disc(a,.44,.045,rim,0,0,.09)
      disc(a,.38,.039,0xdd7106,0,0,.104)
      disc(a,.343,.032,gold,0,0,.117)
      const points=Array.from({length:10},(_,i)=>{const r=i%2?.128:.246;return [Math.sin(i*Math.PI/5)*r,Math.cos(i*Math.PI/5)*r]})
      poly(a,points,.051,.012,rim,0,0,.153)
    }
    return o
  }
  function heart(root){
    const o=group(root)
    const cells=[[0,-3],[1,-3],[1,-2],[2,-2],[2,-1],[3,-1],[3,0],[4,0],[4,3],[3,3],[3,4],[1,4],[1,3],[0,3]]
    const whole=[...cells,...cells.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
    poly(o,whole.map(([x,y])=>[x*.145,(y-.5)*.145]),.265,.024,mat(comic?0xff122b:0xff4219,.33),0,0,0)
    slab(o,.142,.143,.02,.015,0xffddd1,-.355,.145,.14)
    slab(o,.142,.142,.02,.015,0xffddd1,-.213,.288,.14)
    return o
  }
  function sparkle(root,size,color){
    const pts=[[0,1],[.12,.42],[.25,.22],[.54,.1],[.87,0],[.48,-.11],[.23,-.23],[.11,-.48],[0,-1],[-.12,-.48],[-.25,-.21],[-.5,-.1],[-.88,0],[-.48,.1],[-.23,.22],[-.1,.49]]
    return poly(root,pts.map(([x,y])=>[x*size,y*size]),size*.38,size*.09,color,0,0,0)
  }
  function sleeve(root,item,i,shade){
    const o=group(root)
    o.userData.action='cart'+i
    slab(o,4.39,4.79,.26,.24,comic?ink:0x2d2c2a,0,.05,-.01,.078)
    slab(o,4.46,4.76,.26,.25,shade,0,.102,-.15,.082)
    slab(o,4.46,4.76,.28,.25,shade,0,.102,.15,.08)
    for(const s of [-1,1]){
      screw(o,s*1.86,2.14,.295)
      slab(o,.28,1.15,.41,.08,shade,s*2.075,-1.92,.01,.042)
      for(let k=0;k<7;k++)slab(o,.188,.063,.073,.024,shade,s*2.065,1.45-k*.177,.31)
    }
    slab(o,3.88,.45,.053,.22,shade,0,1.815,.3)
    if(comic)print(o,'S A A D    /    V O L .   0 '+(i+1),0,1.81,.33,3.14,.259,i===2?'#0c1123':'#ffffff',66)
    else print(o,'S A A D    /    P O C K E T',0,1.81,.33,3.14,.259,'#201d1a',64)
    slab(o,3.81,3.14,.057,.17,comic?ink:0x302e2a,0,-.09,.31)
    const sticker=canvas(920,756,(ctx,w,h)=>{
      ctx.fillStyle='#f9f5e9';ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#201d19';ctx.font='bold 50px DM, sans-serif'
      ctx.fillText(item.title,44,616,834)
      ctx.font='bold 28px monospace';ctx.fillStyle='#555048'
      ctx.fillText(item.kind.toUpperCase(),45,685)
      ctx.fillStyle='#13120f';ctx.font='bold 35px monospace';ctx.fillText('0'+(i+1),820,685)
    })
    face(o,3.66,3.008,.119,sticker,0,-.09,.343,true)
    const sources=item.sideImages?[item.sideImages[0],item.image,item.sideImages[1]]:[item.image]
    Promise.all(sources.map(image)).then(pics=>{
      const ctx=sticker.image.getContext('2d'),w=920/pics.length
      pics.forEach((p,i)=>framedImage(ctx,p,w*i,0,w,520))
      sticker.needsUpdate=true
    })
    for(let k=0;k<2;k++){
      for(let j=0;j<3;j++)slab(o,1.31,.046,.055,.023,shade,(k===0?-1:1)*1.13,-1.895-j*.127,.3)
    }
    poly(o,[[-.19,0],[0,-.16],[.19,0]],.014,.008,ink,0,-1.948,.30)
    slab(o,3.85,.36,.12,.05,ink,0,-2.31,0)
    for(let k=-10;k<=10;k++)slab(o,.127,.296,.038,.008,mat(0xe7b148,.28,.43),k*.166,-2.323,.065)
    const rear=group(o,0,0,-.286)
    rear.rotation.y=Math.PI
    slab(rear,3.55,2,.04,.15,comic?ink:0x2d2c2c,0,0,.02)
    logo(rear,0,.256,.05,.89,'#efeadc')
    print(rear,'DESIGNED BY SAAD AHMED',0,-.48,.05,2.91,.26,'#ede9dd')
    return o
  }
  function library(root,items){
    const o=group(root)
    const cards=items.map((p,i)=>sleeve(o,p,i,(comic?[red,blue,0xffc731]:[0xff6020,0x9f9aec,0x64bc99])[i]))
    let selected=0
    function tick(time,dt){
      cards.forEach((card,i)=>{
        const n=(i-selected+3)%3
        const lot=[0,1,-1][n]
        const k=Math.abs(lot)
        const follow=(x,y)=>T.MathUtils.damp(x,y,6.9,dt)
        card.position.x=follow(card.position.x,lot*1.68)
        card.position.y=follow(card.position.y,k*.125*Math.sin(time*1.6+i)-k*.02)
        card.position.z=follow(card.position.z,k?-1.62:.47)
        card.rotation.z=follow(card.rotation.z,-lot*.34)
        card.rotation.y=follow(card.rotation.y,-lot*.13)
        card.scale.setScalar(follow(card.scale.x,k?.84:.99))
      })
    }
    for(let i=0;i<10;i++)tick(0,1)
    return {obj:o,project(i){selected=i},tick}
  }
  function crt(root,items){
    const o=group(root)
    o.userData.action='monitor'
    slab(o,4.6,3.62,1.5,.45,comic?ink:0xc1b8a8,0,.1,-1.12,.34)
    slab(o,5.66,4.16,1,.42,comic?blue:0xcfc6b4,0,.16,-.19,.164)
    slab(o,5.63,4.11,.15,.4,comic?ink:0x524b42,0,.16,.256)
    slab(o,5.68,4.17,.6,.42,paper,0,.16,.591,.14)
    const lip=group(o,0,.46,.91)
    slab(lip,5.16,3.02,.164,.33,comic?red:0xb3a892,0,0,0,.06)
    slab(lip,5.05,2.93,.225,.329,ink,0,0,.044,.095)
    const display=canvas(960,540,(c,w,h)=>{c.fillStyle='#1d1e1e';c.fillRect(0,0,w,h)})
    face(lip,4.735,2.666,.257,display,0,0,.162,true)
    const scan=canvas(960,540,(c,w,h)=>{
      for(let j=0;j<h;j+=5){c.fillStyle='#100c2516';c.fillRect(0,j,w,1.5)}
      const g=c.createRadialGradient(480,270,100,480,270,540)
      g.addColorStop(0,'#00000000');g.addColorStop(.76,'#00000010');g.addColorStop(1,'#120e1c8f');c.fillStyle=g;c.fillRect(0,0,w,h)
      c.fillStyle='#fff2';c.beginPath();c.moveTo(0,225);c.lineTo(490,0);c.lineTo(0,0);c.fill()
    })
    face(lip,4.736,2.667,.257,scan,0,0,.17)
    logo(o,-2.18,-1.408,.90,.39)
    for(let j=0;j<13;j++)slab(o,.051,.287,.02,.025,comic?ink:0x514a41,-1.68+j*.112,-1.4,.898)
    print(o,'S A - 0 1',.28,-1.418,.899,.83,.17)
    const knobs=[]
    for(const [x,s] of [[1.28,-1],[1.98,1]]){
      const knob=group(o,x,-1.386,.905)
      disc(knob,.275,.055,edge,0,0,0)
      disc(knob,.239,.22,s<0?ink:accent,0,0,.09,.039)
      slab(knob,.032,.15,.014,.015,0xf8f7ef,0,.11,.201)
      knob.rotation.z=-s*.6
      // Enlarge the target along the control strip, especially for touch.
      const hit=mesh(knob,geo('dial-hit',()=>new T.SphereGeometry(.368,10,8)),new T.MeshBasicMaterial({visible:false}),0,0,.13)
      hit.castShadow=hit.receiveShadow=false
      knobs.push(knob)
      knob.userData.action=s===1?'next':'prev'
    }
    for(const s of [-1,1]){
      slab(o,.87,.26,1.1,.13,ink,s*1.68,-1.963,.014)
      const side=group(o,s*2.831,.35,0);side.rotation.y=s*Math.PI/2
      for(let j=0;j<11;j++)slab(side,.41,.048,.026,.024,0x605c55,s*.121,.7-j*.141,.006)
    }
    let active=-1
    function archive(i){
      if(i===active)return
      active=i
      image(items[i].image).then(p=>{
        if(active!==i)return
        const c=display.image.getContext('2d')
        framedImage(c,p,0,0,960,540);display.needsUpdate=true
        lip.scale.y=.81
      })
    }
    archive(0)
    return {obj:o,archive,tick(time,dt){lip.scale.y=T.MathUtils.damp(lip.scale.y,1,18,dt)
      knobs.forEach((k,i)=>{k.rotation.z=T.MathUtils.damp(k.rotation.z,.62-i*1.24-active*.82,10,dt)})}}
  }
  function badge(root){
    const o=group(root)
    const pass=group(o,0,-.36,0)
    pass.userData.action='flip'
    slab(pass,3.56,4.798,.18,.236,comic?blue:0xa59d89,0,0,0,.062)
    slab(pass,3.51,4.75,.19,.22,0xfffdf4,0,0,.03,.047)
    const pic=canvas(700,960,(c,w,h)=>{
      c.fillStyle='#fffdf6';c.fillRect(0,0,w,h)
      c.fillStyle=comic?'#081431':'#21211f';c.fillRect(0,0,w,128)
      c.fillStyle='#fff';c.font='bold 31px monospace';c.fillText('PLAYER  01',51,87)
      c.fillStyle='#22211f';c.font='bold 81px DM, sans-serif';c.fillText('Saad Ahmed',44,740)
      c.fillStyle=comic?'#df122b':'#ef521a';c.font='bold 33px monospace';c.fillText('GAME DESIGNER',47,796)
      let seed=111
      for(let i=0;i<610;i+=6){seed=(seed*17)%97;c.fillStyle='#20201f';c.fillRect(47+i,846,seed%5+1,56)}
    })
    image('portrait').then(p=>{framedImage(pic.image.getContext('2d'),p,46,163,608,476);pic.needsUpdate=true})
    face(pass,3.415,4.635,.168,pic,0,0,.13,true)
    logo(pass,1.204,2,.134,.393,'#f9f5e8')
    const back=group(pass,0,0,-.105);back.rotation.y=Math.PI
    slab(back,3.47,4.69,.038,.19,0xfffdf6,0,0,.012)
    const reverse=canvas(700,960,c=>drawPassBack(c,comic))
    face(back,3.45,4.68,.183,reverse,0,0,.035,true)
    // Refresh text if a slow font loads after the scene has already appeared.
    document.fonts.load('850 107px DM').then(()=>{
      drawPassBack(reverse.image.getContext('2d'),comic)
      reverse.needsUpdate=true
    }).catch(()=>{})
    const metal=mat(0xdddcd8,.26,.66)
    slab(o,.66,.599,.167,.12,metal,0,2.1,.187)
    slab(o,.46,.36,.04,.072,ink,0,2.17,.284)
    slab(o,.386,.297,.067,.052,metal,0,2.132,.297)
    screw(o,0,1.907,.28)
    slab(o,.623,1.12,.125,.068,accent,0,2.875,.057)
    for(let i=-1;i<=1;i+=2)for(let j=0;j<10;j++)slab(o,.018,.054,.011,.009,comic?0xfff9d8:0xffb38a,i*.234,2.48+j*.09,.126)
    print(o,'S A A D',0,2.93,.125,.845,.193,comic?'#fff':'#2e231e',68).rotation.z=Math.PI/2
    let angle=0
    return {obj:o,flip(){angle+=Math.PI},tick(t,dt){pass.rotation.y=T.MathUtils.damp(pass.rotation.y,angle,7,dt)}}
  }
  function envelope(root){
    const o=group(root)
    o.userData.action='letter'
    const sleeve=group(o,0,-.81,0)
    slab(sleeve,5,3.15,.22,.15,comic?ink:0xe55925,0,0,-.16,.05)
    poly(sleeve,[[-2.45,1.47],[0,3.36],[2.45,1.47]],.159,.032,comic?blue:0xef5522,0,0,-.168)
    const page=group(sleeve,0,1.54,.042)
    slab(page,4.26,2.99,.076,.124,paper,0,0,0)
    logo(page,0,.924,.044,.61)
    print(page,'Hi, Saad!',0,.13,.048,2.9,.74,'#171715',87,'600 Pen, sans-serif')
    for(let j=0;j<3;j++)slab(page,3,.038,.01,.019,edge,0,-.55-.23*j,.05)
    for(const i of [-1,1])poly(sleeve,[[i*2.432,1.486],[i*2.432,-1.484],[-i*1.55,-1.483]],.143,.048,comic?0xfe1a38:0xff7237,0,0,.171)
    poly(sleeve,[[-2.401,-1.49],[0,.309],[2.401,-1.49]],.109,.046,comic?red:0xff5922,0,0,.30)
    const seal=heart(sleeve);seal.position.z=.511;seal.position.y=-.027;seal.scale.setScalar(.845)
    seal.children[0].material=mat(comic?blue:0xc9190c,.32)
    const rear=group(sleeve,0,0,-.28);rear.rotation.y=Math.PI
    logo(rear,1.748,.944,.012,.64,comic?'white':undefined)
    print(rear,'SAAD AHMED',0,0,.016,2.8,.498,comic?'white':undefined)
    const spark=sparkle(o,.39,0xffb210);spark.position.set(2.57,2.26,.29)
    return {obj:o,tick(t){page.position.y=1.94+.19*Math.sin(2.6*t);spark.rotation.z=t*.33}}
  }


  const device=gamepad(scene,game)
  const work=library(scene,projects), tv=crt(scene,archive), card=badge(scene), note=envelope(scene)
  const objects=[device.obj,work.obj,tv.obj,card.obj,note.obj]
  const floaters=[coin(scene),heart(scene),sparkle(scene,.31,0xffb719),sparkle(scene,.15,0xffb719)]
  const poses=[[-3.16,1.79,.45,-.48],[2.99,2.69,.54,-.46],[2.98,-1.72,.65,-.42],[3.43,-1.26,.22,-.3]]
  floaters.forEach((obj,i)=>{obj.userData.pose=poses[i];obj.userData.action='token'+i})
  const shade=shadow(scene,.1,-3.37,-.9,5.88,.75)
  return {device,objects,floaters,shadow:shade,project:work.project,archive:tv.archive,flip:card.flip,
    tick(time,dt,active){
      ;[null,work,tv,card,note][active]?.tick(time,dt)
    }
  }
}
