export function skyline({sky,layer,random}){
  sky(['#2535a6','#8551ca','#ff786f','#ffcd70'],[162,56,27])
  layer(.12,(rect,width)=>{
    for(let i=0;i<80;i++)rect(random()*width,random()*48,1,1,'#fff3cb')
    for(let i=0;i<22;i++)rect(random()*width,27+random()*42,random()*30+8,1,'#ffdfbc69')
    for(let x=0;x<width;){
      const w=5+Math.floor(random()*13),y=71+random()*24
      rect(x,y,w,84,'#a74d91')
      rect(x+2,y-4,w-4,6,'#a74d91')
      if(random()<.5)rect(x+2,y-10,1,8,'#a74d91')
      rect(x,y,2,40,'#d8628b')
      x+=w
    }
  })
  layer(.28,(rect,width)=>{
    for(let x=0;x<width;){
      const w=10+Math.floor(random()*14),y=83+random()*22
      rect(x,y,w,63,'#413783')
      rect(x,y,2,38,'#8550a9')
      for(let i=x+4;i<x+w-2;i+=4)for(let j=y+3;j<122;j+=5){
        rect(i,j,2,3,random()<.35?'#ffa76e':'#6950a6')
      }
      x+=w
    }
    for(const [x,y] of [[26,72],[190,65],[360,80]]){
      rect(x,y-26,1,26,'#382874')
      rect(x,y-26,1,1,'#fff5b2')
      for(let i=0;i<4;i++)rect(x-3-i*2,y-12+i*5,7+i*4,65,'#362471')
      for(let i=-7;i<=7;i+=3)rect(x+i,y+7,1,41,'#ce6898')
      rect(x-3,y-12,1,13,'#ffbd84')
    }
    rect(0,115,width,29,'#5e49aa')
    for(let i=0;i<100;i++)rect(random()*width,116+random()*25,random()*12+1,1,i%3?'#f3859f':'#ffbe78')
  })
  layer(.6,(rect,width)=>{
    for(let x=0;x<width;x+=16){
      const y=119+Math.floor(random()*19)
      rect(x,y,16,34,'#151b50')
      rect(x,y,16,1,'#ff9477')
      if(random()<.3)rect(x+8,y-8,2,8,'#171d4d')
      for(let i=0;i<3;i++)rect(x+3+i*4,y+4,2,7,random()<.4?'#ffe394':'#36519f')
    }
  })
}
