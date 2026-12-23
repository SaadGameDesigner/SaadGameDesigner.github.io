export const bugPath = 'M27 13 24 6 30 10 34 10 40 6 37 13 39 17 38 21 46 16 49 7 59 1 52 10 50 19 39 25 39 27 52 23 56 16 64 13 59 20 55 27 40 31 40 33 54 34 61 47 63 56 52 39 40 38 40 40 48 44 51 56 56 64 47 58 44 47 39 45 38 50 32 58 26 50 25 45 20 47 17 58 8 64 13 56 16 44 24 40 24 38 12 39 1 56 3 47 10 34 24 33 24 31 9 27 5 20 0 13 8 16 12 23 25 27 25 25 14 19 12 10 5 1 15 7 18 16 26 21 25 17Z'
export const eyes = 'M27 15 31 18 31 20 28 19ZM37 15 33 18 33 20 36 19Z'
// Draw a radial web in local coordinates. Each strand sags between two spokes.
export function lattice(ctx,x,y,n,spacing,radius){
  ctx.save()
  ctx.translate(x,y)
  const point=(i,r)=>[Math.cos(i*2*Math.PI/n)*r,Math.sin(i*2*Math.PI/n)*r]
  ctx.beginPath()
  for(let i=0;i<n;i++){
    ctx.moveTo(0,0);ctx.lineTo(...point(i,radius))
    for(let r=spacing;r<radius;r+=spacing){
      ctx.moveTo(...point(i,r))
      ctx.quadraticCurveTo(...point(i+.5,r*.86),...point(i+1,r))
    }
  }
  ctx.stroke()
  ctx.restore()
}

// A short web between the hand and the rotating model. Reuse two SVG
// paths and leave the normal idle render pass free of DOM measurements.
export function threadFor(host){
  const ns='http://www.w3.org/2000/svg'
  const overlay=document.createElementNS(ns,'svg')
  overlay.classList.add('drag-web')
  overlay.setAttribute('aria-hidden','true')
  const lines=['#07112f','#fff'].map((stroke,i)=>{
    const p=document.createElementNS(ns,'path')
    p.setAttribute('stroke',stroke);p.setAttribute('stroke-width',i?'1.9':'4.7')
    overlay.append(p)
    return p
  })
  let origin,frame,tip
  function stretch(t){
    const x=origin.x,y=origin.y
    const dx=(tip.x-x)*t,dy=(tip.y-y)*t
    const length=Math.hypot(dx,dy)
    if(length<5)return
    const size=Math.min(19,length*.20)
    const at=(u,v)=>Math.round(x+dx*u-dy/length*v*size)+' '+Math.round(y+dy*u+dx/length*v*size)
    const warp=(1-t)*Math.sin(t*5)*.7
    let d=''
    for(const offset of [-1,0,1]){
      d+='M'+at(0,offset)+' Q'+at(.28,offset*.12+warp)+' '+at(1,0)
    }
    for(const u of [.10,.24,.44]){
      const rise=u*(1-u)*2*warp, side=(1-u)*(1-u)
      d+='M'+at(u,rise-side)+'Q'+at(u+.08,rise)+' '+at(u,rise+side)
    }
    for(const p of lines)p.setAttribute('d',d)
  }
  function reset(){cancelAnimationFrame(frame);overlay.remove();origin=null}
  return {
    reset,
    pull(x,y){
      if(!origin){
        reset()
        const rect=host.getBoundingClientRect()
        origin={x:rect.width*.5,y:rect.height*.5,left:rect.left,top:rect.top}
        host.append(overlay)
      }
      tip={x:x-origin.left,y:y-origin.top}
      stretch(1)
    },
    release(){
      if(!origin)return
      const start=performance.now()
      function retract(now){
        const t=Math.max(0,1-(now-start)/175)
        if(t<.1){reset();return}
        stretch(t*t);frame=requestAnimationFrame(retract)
      }
      frame=requestAnimationFrame(retract)
    }
  }
}
