// Each landscape is drawn once. Frequencies are whole cycles per tile.
export function meadow({sky,layer,random}) {
  sky(['#2383e0','#74ccff','#d0f5ff','#fff7c7'],[182,32,15])
  layer(.14,(rect,width)=>{
    for(let x=0;x<width;x++){
      const a=x*Math.PI*2/width
      const ridge=Math.sin(4*a-.6)*13+Math.cos(7*a)*8+Math.sin(16*a)*3
      const top=Math.round(86+ridge+Math.sin(32*a)*1.4)
      const shade=Math.cos(4*a-.6)*13-Math.sin(7*a)*14+Math.cos(16*a)*4<0
      rect(x,top,1,145-top,shade?'#77b9dc':'#9ad8ed')
      const snow=80+Math.sin(15*a)*5+Math.sin(42*a)*2+random()*2
      if(top<snow)rect(x,top,1,snow-top,shade?'#cdeeff':'#fffcf3')
    }
  })
  layer(.29,(rect,width)=>{
    for(let x=0;x<width;x+=2){
      const a=x*Math.PI*2/width
      const y=98+Math.sin(a*3+1.2)*7+Math.cos(a*6)*6+random()*3
      rect(x,y,2,48,'#389ca9')
      rect(x,y,2,2+random()*3,'#60c2bd')
    }
    rect(0,113,width,31,'#53c9df')
    rect(0,113,width,2,'#beefef')
    for(let i=0;i<110;i++)rect(random()*width,116+random()*23,random()*15+2,1,i%3?'#99ece6':'#edf8c9')
  })
  layer(.62,(rect,width)=>{
    function ground(x){return 132+Math.round(6*Math.sin(x*Math.PI*10/width)+4*Math.cos(x*Math.PI*4/width))}
    for(let x=0;x<width;x++){
      const y=ground(x)
      rect(x,y,1,26,'#135a60')
      rect(x,y,1,random()*4+1,'#74bb60')
    }
    for(let x=6;x<width-6;x+=Math.floor(3+random()*9)){
      const y=ground(x),h=7+Math.round(random()*16)
      rect(x,y-h,2,h+1,'#104758')
      for(let i=0;i<h-2;i++){
        const w=Math.floor(i*.18+(i%5)*.47)
        rect(x-w,y-h+i,w*2+1,1,'#105761')
        rect(x-w,y-h+i,w+1,1,i<h*.35?'#8cd860':'#229269')
      }
    }
  })
}
