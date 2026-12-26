import {meadow} from './classic-game.js'
import {skyline} from './comic-game.js'

const width=240,height=144
function surface(w){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=height
  const pen=canvas.getContext('2d')
  pen.imageSmoothingEnabled=false
  function rect(x,y,w,h,c){
    pen.fillStyle=c
    pen.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  return {canvas,pen,rect}
}

// Hand-drawn balloon gores, highlight, neck and rigging. One pixel per cell.
const balloon=[
  '........#########........',
  '.....###yywwwrrrr###.....',
  '....#ryywwwwwrrrrwwr#....',
  '...#rywwwwwrrrrrrrwwr#...',
  '..#rywwwwwrrrrrrrrrwwb#..',
  '..#rwwwyyrraaaaaarrwwb#..',
  '.#rywwwyrraaaaaaarrwwwb#.',
  '.#rywwywraaaaaaaaarwwwb#.',
  '#brywwywraaaaaaaaarwwwbb#',
  '#brywwywraaaaaaaaarwwwbb#',
  '#brywwwrrraaaaaaarrrwwbb#',
  '#brywwwrrraaaaaaarrrwwbb#',
  '#brywwwrrrrrrrrrrrrrwwbb#',
  '.#brywwrrrrrrrrrrrrwddb#.',
  '.#brywwwrrrrrrrrrrrwddb#.',
  '..#brywwrrrrrrrrrrwddb#..',
  '..#bbrdwwrrrrrrrrwddbb#..',
  '...#bbrdwwrrrrrrwddbb#...',
  '....#bbrddrrrrrrddbb#....',
  '.....#bbrddrrrrddbb#.....',
  '......#bbrddrrddbb#......',
  '.......#bbrrrrrbb#.......',
  '........#bbbbbbb#........',
  '........#########........'
]
const mine=[
  '..........#..........',
  '.........###.........',
  '..#......#y#......#..',
  '..###...#####...###..',
  '...###############...',
  '....##hhhhhbbbb##....',
  '....#hhbbbbbbbbd#....',
  '...##hbbdddddbbd##...',
  '...#hbbd#rrr#dbbd#...',
  '.###bbbdrooordbbd###.',
  '##y#bbbdrowordbbd#y##',
  '.###bbbdrooordbbd###.',
  '...#bbbd#rrr#dbdd#...',
  '...##bbddddddddd##...',
  '....#bdddddddddd#....',
  '....##ddddddddd##....',
  '...###############...',
  '..###...#####...###..',
  '..#......#y#......#..',
  '.........###.........',
  '..........#..........'
]
function sprite(rows,palette){
  const image=document.createElement('canvas')
  image.width=rows[0].length
  image.height=rows.length
  const ctx=image.getContext('2d')
  rows.forEach((row,y)=>{
    for(let x=0;x<row.length;x++){
      if(row[x]==='.')continue
      ctx.fillStyle=palette[row[x]]
      ctx.fillRect(x,y,1,1)
    }
  })
  return image
}

export function createDisplay(comic){
  const {canvas,pen,rect}=surface(width)
  const ink='#171733'
  const envelope=sprite(balloon,comic?
    {'#':ink,y:'#ff977e',w:'#fffbed',d:'#7cd7ff',r:'#eb1439',a:'#ff4853',b:'#1541ae'}:
    {'#':ink,y:'#ffd237',w:'#fffde7',d:'#ffd082',r:'#ff551b',a:'#ff8928',b:'#bf2824'})
  const hazard=sprite(mine,{'#':'#100f29',h:'#949cbf',b:'#43476b',d:'#232342',r:'#ff2b32',o:'#ff9739',y:'#ffe05a',w:'#fff9cf'})
  const layers=[]
  let seed=731
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  function layer(speed,draw){
    const tile=surface(speed?width*2:width)
    draw(tile.rect,tile.canvas.width,tile.pen)
    layers.push({speed,image:tile.canvas})
  }
  function sky(colors,[x,y,r]){
    layer(0,(fill,w,ctx)=>{
      const gradient=ctx.createLinearGradient(0,0,0,96)
      colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
      fill(0,0,w,height,gradient)
      for(let j=-r;j<=r;j++){
        const span=Math.round(Math.sqrt(r*r-j*j))
        if(comic&&j>4&&j%5===0)continue
        fill(x-span,y+j,span*2+1,1,j<4?'#fffad3':'#ffe58a')
      }
    })
    layer(.19,(fill,w)=>{
      for(let i=0;i<10;i++){
        const x=i*w/10+21,y=14+random()*42,r=7+random()*11
        for(let j=-r;j<=r;j++){
          const p=j/r
          const h=Math.sqrt(Math.max(0,.23-(p+.18)**2,.10-(p-.38)**2,.05-(p+.68)**2))
          if(!h)continue
          fill(x+j,y-r*h,1,Math.ceil(r*h)+2,comic?'#ffc2bd':'#fffef2')
        }
        fill(x-r*.85,y+1,r*1.65,2,comic?'#ff949e':'#c7ebff')
        fill(x-r*.55,y+3,r*1.2,1,comic?'#ffad9f':'#edfaff')
      }
    })
  }
  ;(comic?skyline:meadow)({sky,layer,random})

  function drawBalloon(s){
    const {time,x,y}=s
    if(s.burst>0){
      const t=(.88-s.burst)/.88
      for(let i=0;i<22;i++){
        const angle=i*2.4,r=(i%4+2)*9*Math.sqrt(t)
        rect(x+r*Math.cos(angle),y+r*Math.sin(angle)+t*t*29,3-2*t,4-4*t,[ink,'#fff9cd','#ff5638','#ffce34'][i%4])
      }
      return
    }
    const lifting=s.input.has('lift')||s.vy<-8
    pen.save()
    pen.translate(Math.round(x),Math.round(y))
    pen.rotate(s.vx*.0018+.038*Math.sin(time*3.2))
    pen.drawImage(envelope,-12,-12)
    rect(-4,11,1,8,ink);rect(4,11,1,8,ink)
    if(lifting){
      rect(-2,11,5,6,'#ff6d21')
      rect(-1,10+Math.round(Math.sin(time*31)),3,7,'#ffed6a')
      rect(0,13,1,3,'#ffffff')
    }
    rect(-5,16,11,4,ink);rect(-4,20,9,3,ink)
    rect(-4,17,9,2,'#ffca55');rect(-3,19,7,3,'#a14c27')
    rect(-3,19,2,3,'#e89232');rect(0,19,1,3,'#ffbc45')
    pen.restore()
    if(s.spark>0){
      const t=1-s.spark/.36
      for(let i=0;i<5;i++){
        rect(x-12-t*19-i*1.3,y+(i-2)*(2+t*6),3,2,i%2?'#fff':'#ffcb39')
      }
    }
    if(s.assist&&s.shield>5.5){
      pen.strokeStyle='#fff';pen.lineWidth=1.5
      pen.beginPath()
      pen.moveTo(x+36,-1);pen.lineTo(x,y-11);pen.lineTo(x+40,-1)
      pen.stroke()
    }
  }

  function paint(state){
    const {distance,time}=state
    for(const {speed,image} of layers){
      const offset=Math.round(distance*speed)%image.width
      pen.drawImage(image,-offset,0)
      if(offset>image.width-width)pen.drawImage(image,image.width-offset,0)
    }
    // A tiny flock in the distance, well behind the playable silhouettes.
    for(const [i,dy] of [0,-4,2].entries()){
      const x=width+24-(distance*.39+time*4+135)%285+i*8
      const y=26+dy+Math.sin(time*1.5+i*.4)*3
      const wing=Math.round(Math.sin(time*7+i))
      rect(x-2,y+wing,2,1,ink);rect(x,y+1,1,1,ink);rect(x+1,y+wing,2,1,ink)
    }
    for(const g of state.gates){
      if(g.x>width+12||g.saved)continue
      for(const y of g.mines){
        const x=Math.round(g.x)
        pen.drawImage(hazard,x-10,y-10)
        if(Math.sin(time*6+g.index)>.35)rect(x-1,y-1,3,3,'#fff9a2')
      }
    }
    drawBalloon(state)
  }
  return {canvas,paint}
}
