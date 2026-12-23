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
  function cloud(x,y,r){
    for(let i=-r;i<=r;i++){
      const d=i/r
      const top=Math.max(Math.sqrt(Math.max(0,.30-(d+.09)**2)),Math.sqrt(Math.max(0,.122-(d-.56)**2)),Math.sqrt(Math.max(0,.117-(d+.65)**2)))
      if(top)rect(x+i,y-top*r,1,Math.ceil(r*top)+2,'#fffbed')
    }
    rect(x-r*.93,y,1.85*r,2,'#d2eef6')
    rect(x-r*.66,y+2,1.13*r,2,'#f1ffff')
  }
  function tree(x,y,h) {
    rect(x-1,y-h,3,h,'#23635c')
    for(let i=0;i<3;i++){
      for(let k=0;k<6;k++){
        const w=Math.round((k+1)*(i+2)*h/80)
        rect(x-w,y-h+(k+i*3)*h/14,2*w+1,Math.ceil(h/13),i===0?'#208965':'#155852')
        rect(x-w,y-h+(k+i*3)*h/14,w+1,Math.ceil(h/13),i===0?'#a9df62':i===1?'#55bc5c':'#309757')
      }
    }
  }
  function scenery() {
    for(let y=0;y<144;y++){
      const d=Math.min(y/103,1)
      rect(0,y,240,1,'rgb('+[53+183*d,154+92*d,237-6*d].join(',')+')')
    }
    for(const [x,y,r] of [[3,27,33],[79,33,26],[152,19,18],[205,49,46],[58,69,36],[127,61,30],[14,65,31]]) cloud(x,y,r)
    for(let n=0;n<3;n++){
      for(let x=0;x<240;x+=2){
        const k=n*2
        const y=(73+20*n+12*Math.sin(.051*x+k)+4*Math.sin(x*.11+k)+7*Math.cos(x*.08))/2|0
        rect(x,2*y,2,144,['#72b7d9','#428fb0','#2a797d'][n])
        if(random()<.5)rect(x,2*y,2,2+3*random(),['#b4e1ed','#64b8ce','#55a49c'][n])
        if(n===2&&x%4===0)rect(x,2*y-7*random(),2,18,'#2a797d')
      }
    }
    tree(8,115,46);tree(19,115,31);tree(124,96,21);tree(236,65,32)
    for(const [l,r,y] of ledges) {
      rect(l,y,r-l,144,'#463044')
      for(let i=l+2;i<r-3;i+=6){
        for(let j=y+7;j<144;j+=5){
          const v=random()
          if(v>.34)rect(i,j,5,4,v>.83?'#b96747':v>.63?'#975047':'#69394a')
        }
      }
      rect(l+1,y+4,r-l-2,7,'#202e36')
      rect(l,y+3,r-l,5,'#008744')
      for(let i=l;i<r-4;i+=4) {
        rect(i,y+4,4,3+4*random(),'#15844e')
        rect(i,y+2,4,2+3*random(),'#50ba38')
        if(random()>.72)rect(i,y-2,2,2,'#abdf3b')
      }
      rect(l,y,r-l,2,'#d9f953')
      rect(l,y+2,r-l,1,'#8cd639')
    }
    for(const [x,y] of [[59,114],[23,114],[92,95],[177,80],[231,65]]){
      rect(x,y-4,1,4,'#15844e');rect(x-1,y-5,4,2,'#fffddd');rect(x,y-6,2,4,'#ffd327')
    }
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
  let x,y,vx,vy,facing,grounded,coyote,buffer,gems,won,active=false,elapsed=0,score,expected
  const input = new Set()
  function message(){
    score=gems.filter(Boolean).length
    const desc=won?'Level clear!  ·  Jump to replay':score===3?'Reach the flag!':score+' / 3 coins  ·  Reach the flag'
    document.querySelector('#score').textContent=desc
  }
  function reset(){
    x=32;y=114;vx=vy=0;facing=1;grounded=true;coyote=.1;buffer=0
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
      vy=-158;coyote=0;grounded=false;buffer=0;tone('jump')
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
      if(x>l-3&&x<r+3&&old<=top&&y>=top){y=top;vy=0;grounded=true;break}
    }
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
      rect(218-i,29+Math.sin(i*.4-time*5)*1.5,1,h,won?'#41e581':i<3?'#f53517':'#ff5222')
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
    if(grounded)rect(px-9,py,18,2,'#358840')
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
  return {canvas,draw,press,input,get won(){return won},set active(value){active=value;reset()}}
}
