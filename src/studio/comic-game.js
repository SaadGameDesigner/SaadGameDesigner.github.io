// A tiny platformer, drawn at the resolution of the handheld's display.
export function createGame(tone, celebrate) {
  const canvas=document.createElement('canvas')
  canvas.width=240
  canvas.height=144
  const pen=canvas.getContext('2d',{alpha:false})
  pen.imageSmoothingEnabled=false
  function rect(x,y,w,h,c){
    pen.fillStyle=c
    pen.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  const ledges=[[0,67,114],[86,130,95],[149,185,80],[204,240,65]]
  const coins=[[51,93],[107,74],[167,59]]
  let seed=18
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  function scenery(){
    const sky=pen.createLinearGradient(0,0,0,135)
    for(const [offset,color] of [[0,'#2738ac'],[.24,'#7e60d7'],[.49,'#ff7e72'],[.69,'#ffd470'],[1,'#241e77']])sky.addColorStop(offset,color)
    rect(0,0,240,144,sky)
    for(let i=0;i<47;i++)rect(random()*240,random()*42,1,1,'#ffebdfcc')
    for(let i=-28;i<=28;i++){
      const half=Math.round(Math.sqrt(784-i*i))
      if(!(i>4&&i%5===0))rect(86-half,52+i,half*2+1,1,i>3?'#ffe788':'#fff6bc')
    }
    for(let i=0;i<29;i++){
      const a=random()*236,b=16+random()*56
      rect(a,b,6+random()*30,2,'#fff3c958')
      rect(a+10,b-1,random()*22,1,'#ffb67891')
    }
    for(let j=0;j<2;j++){
      for(let a=0;a<240;){
        const w=Math.round(random()*10)+5
        const b=Math.round(75+random()*23-19*Math.abs(Math.sin(.025*a+1.6*j))+j*20)
        const violet=j===0?'#a34f8d':'#42397e'
        rect(a,b,w,144,violet);rect(a+1,b-4,w-3,6,violet)
        if(random()>.6)rect(a+2,b-8,1,6,violet)
        for(let k=a+1;k<a+w;k+=3)for(let t=b+2;t<140;t+=4){
          if(random()>.5)rect(k,t,1,2,'#ffaf756e')
        }
        a+=w
      }
    }
    function spire(a,b,w,color){
      rect(a,b-25,1,29,color);rect(a,b-26,1,1,'#fffac5')
      for(let i=0;i<4;i++)rect(a-2-i*2,b-12+i*5,5+i*4,104,color)
      for(let i=0;i<7;i++)rect(a-6+i*2,b+5,1,41,'#ff9c7a75')
      rect(a-2,b-12,1,13,'#ffcc98')
    }
    spire(32,56,17,'#392773');spire(133,40,14,'#4a3081')
    for(let j=0;j<19;j++){
      const a=j*14,b=91+random()*29
      rect(a,b,13,66,'#191a53')
      for(let k=a+2;k<a+13;k+=4)rect(k,b+3,2,16,'#2457aa')
    }
    for(const [l,r,y] of ledges) {
      rect(l,y,r-l,144,'#0b153c')
      rect(l,y+7,3,144,'#d44b5d')
      rect(r-4,y+8,3,144,'#332370')
      for(let i=l+6;i<r-7;i+=7){
        for(let j=y+13;j<144;j+=10){
          const v=random()
          rect(i,j,4,6,v>.76?'#ffb560':v>.51?'#454094':'#1f2462')
          rect(i,j,4,1,v>.76?'#fff4c2':'#2e48a2')
        }
      }
      rect(l-1,y-1,r-l+2,7,'#0b102e')
      rect(l-1,y,r-l+2,2,'#fff5b3')
      rect(l-1,y+2,r-l+2,2,'#e95b59')
      rect(l,y+7,r-l,1,'#5652ba')
    }
    // Water tower on the first roof.
    for(let i=0;i<2;i++)rect(4+12*i,95,2,19,'#161438')
    rect(1,82,19,21,'#181437');rect(1,82,4,21,'#3d2b68')
    for(let i=0;i<7;i++)rect(i,81-i,21-2*i,1,'#171537')
    rect(0,88,21,2,'#100f32');rect(0,98,21,2,'#100f32')
    return pen.getImageData(0,0,240,144)
  }
  const background=scenery()
  const palette={'#':'#132131',a:'#ff5b16',b:'#ffb631',w:'#fff8df',k:'#264064',c:'#99fbff',s:'#9d3524'}
  const hero=[
    '.....########....',
    '....#wwbbbbba#...',
    '...#wbaaaaaaaa#..',
    '..#wbbaaaaaaaaa#.',
    '..#baaa#########.',
    '.##aaa#kkkkkkkk##',
    '.#saaa#k##cc##cc#',
    '.#saaa#k##cc##cc#',
    '.##saa#k#########',
    '..#ssaa#########.',
    '...############..',
    '..##bbbaaaaaw#...',
    '.#ks#aaaawwaa##..',
    '.#ks#aaakkkka#w#.',
    '.#k##ssaabba###..',
    '..###kkkkkkk#....',
    '....###..####....',
    '...#kkk#.#kkk#...',
    '...#####.#####...'
  ]
  let x,y,vx,vy,facing,grounded,coyote,buffer,gems,won,active=false,elapsed=0,score
  let thread=0,anchor,canZip=false,assist=true,zipped=false
  let trail=[],step=0,traceHold=0
  const label=document.querySelector('#jump-label')
  function webReady(ready){
    ready=ready&&assist
    if(ready===canZip)return
    canZip=ready;label.textContent=ready?'Web':'Jump'
  }
  const input = new Set()
  function message(){
    score=gems.filter(Boolean).length
    const desc=won?'Level clear!  ·  Jump to replay':score===3?'Reach the flag!':score+' / 3 coins  ·  Reach the flag'
    document.querySelector('#score').textContent=desc
  }
  function reset(){
    x=32;y=114;vx=vy=0;facing=1;grounded=true;coyote=.1;buffer=0
    thread=0;webReady(false);trail=[];zipped=false
    gems=[false,false,false];won=false;input.clear();message()
  }
  reset()
  function press(key){
    if(!active)return
    if(key==='jump'&&!input.has(key)){
      if(won)reset()
      else buffer=.13
    }
    input.add(key)
  }
  function physics(dt){
    if(won)return
    if(grounded)coyote=.095
    else coyote-=dt
    if(buffer>0&&coyote>0){
      trail=[];zipped=false;step=0
      vy=-158;coyote=0;grounded=false;buffer=0;tone('jump');webReady(true)
    }else if(buffer>0&&canZip){
      // A single midair correction. A short spring pulls toward the overhead anchor.
      anchor=Math.max(0,Math.min(240,x+facing*32))
      thread=.185;zipped=true;buffer=0;webReady(false);tone('zip')
      vy=Math.min(0,vy)
    }
    if(thread>0){
      thread=Math.max(0,thread-dt)
      vx+=(anchor-x)*15*dt
      vy=Math.max(-141,vy-1100*dt)
    }
    buffer-=dt
    const dir=Number(input.has('right'))-Number(input.has('left'))
    if(dir)facing=dir
    const speed=dir*87
    vx+=(speed-vx)*Math.min(1,dt*(grounded?25:15))
    x=Math.max(7,Math.min(233,x+vx*dt))
    vy+=350*dt
    const old=y
    y+=vy*dt
    grounded=false
    if(vy>=0)for(const [l,r,top] of ledges){
      if(x>l-3&&x<r+3&&old<=top&&y>=top){y=top;vy=0;grounded=true;thread=0;webReady(false);break}
    }
    if(!grounded){
      if((step++%5)===0)trail.push([x,y-9,zipped])
      traceHold=.55
    }else if((traceHold-=dt)<0)trail=[]
    if(y>168){reset();tone('fall')}
    coins.forEach(([cx,cy],i)=>{
      if(!gems[i]&&Math.abs(x-cx)<12&&Math.abs(y-10-cy)<16){
        gems[i]=true;tone('coin');message()
      }
    })
    if(x>211&&y<=66&&grounded&&score===3){won=true;message();tone('win');celebrate()}
  }
  function draw(time,dt) {
    if(active){
      elapsed+=Math.min(dt,.07)
      while(elapsed>=1/120){physics(1/120);elapsed-=1/120}
    }
    pen.putImageData(background,0,0)
    rect(219,26,2,39,'#273340');rect(218,24,4,4,'#ffd13e')
    for(let i=0;i<16;i++){
      const h=12-i*.32
      rect(218-i,29+Math.sin(i*.4-time*5)*1.5,1,h,won?'#41e581':i<3?'#cb0c34':'#f21e3f')
    }
    coins.forEach(([cx,cy],i)=>{
      if(gems[i])return
      const t=time*3+i*1.5
      const s=Math.round(3+Math.cos(t)*1.3)
      const y=cy+Math.round(2*Math.sin(t))
      rect(cx-s,y-6,2*s+1,13,'#8e4709');rect(cx-s-1,y-4,s*2+3,9,'#8e4709')
      rect(cx-s,y-4,2*s+1,9,'#ffc01b');rect(cx-s+1,y-5,2*s-1,10,'#ffee5e')
      rect(cx-1,y-3,2,7,'#e79000');rect(cx-s+1,y-4,2,3,'#ffffff')
      if(Math.cos(t)>.8){rect(cx+6,y-9,1,5,'#fff');rect(cx+4,y-7,5,1,'#fff')}
    })
    const bob=grounded?(Math.abs(vx)>6?Math.sin(time*18):Math.sin(time*3))>0?1:0:0
    const px=Math.round(x),py=Math.round(y)
    if(grounded)rect(px-9,py,18,2,'#8b4358')
    for(const [tx,ty,boost] of trail) {
      rect(tx,ty,2,2,boost?'#68ffff':'#ffefa4')
    }
    if(thread>0) {
      for(let i=0;i<3;i++){
        pen.strokeStyle=i?'#e6f8ff':'#161638'
        pen.lineWidth=i?1:3
        pen.beginPath()
        pen.moveTo(px+5*facing,py-10);pen.lineTo(anchor+i*2,0)
        pen.stroke()
      }
    }
    rect(px-facing*10-3,py-8+bob,7,3,'#e33d12')
    rect(px-facing*14-2,py-8+bob+2*Math.sin(time*7),5,3,'#ff5621')
    hero.forEach((row,j)=>{
      for(let i=0;i<row.length;i++){
        const code=row[i];if(code==='.')continue
        const step=grounded&&Math.abs(vx)>5&&j>15?Math.round(Math.sin(time*22)*(i>8?1:-1)):0
        rect(px+(i-8)*facing+step,py-19+j+(j<11?bob:0),1,1,code==='c'&&time%3.4<.12?palette['#']:palette[code])
      }
    })
  }
  return {canvas,draw,press,input,reset,get assist(){return assist},
    set assist(v){assist=v;if(!v)webReady(false);else if(!grounded&&!zipped&&coyote<=0)webReady(true)},
    get won(){return won},set active(value){active=value;reset()}}
}
