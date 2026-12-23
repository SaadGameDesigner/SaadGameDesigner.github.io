// Match the idle camera's 8.9 by 8.05 framing at 100 SVG units per world unit.
// Leave space for the different silhouettes, from the narrow pass to the TV.
const inset={home:266,work:335,archives:313,about:207,experience:321,contact:278}
const wave='M0 0C24 8 23-27 52-12S78-12 105-12C78-4 82 22 50 5S26 21 0 0Z'
const bolt='M0 0L27-15 49-5 85-24 53 10 28 2Z'
const rays=[
  [-164,-35,.83,wave],[-101,-19,.86,bolt],[-34,-4,1,wave],
  [36,17,.77,bolt],[100,32,.89,wave]
]

export function createSense(host){
  let burst,timer
  function clear(){
    clearTimeout(timer)
    burst?.remove()
    burst=null
  }
  function pulse(){
    const section=document.body.dataset.section
    if(burst||!inset[section]||document.hidden||!document.documentElement.matches('[data-mode=comic]:not([data-swing])')
      ||document.body.matches('.playing,.modal'))return
    clearTimeout(timer)
    const x=inset[section]
    const size=Math.min(1,(438-x)/122)
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','-445 -402.5 890 805')
    svg.setAttribute('aria-hidden','true')
    svg.classList.add('sense-waves')
    svg.innerHTML=[-1,1].map(side=>rays.map(([y,angle,scale,path],i)=>{
      // Leave the handheld's coin and stars and the envelope's sparkle clear.
      if(section==='home'){
        if((side<0&&i===0)||(side>0&&i===4))return ''
        if(side<0&&i===1){y+=16;angle=-9}
      }
      if(section==='contact'&&side>0&&i===0)return ''
      return `<g transform="scale(${side} 1) translate(${x} ${y}) rotate(${angle}) scale(${scale*size} ${scale})">
        <g class="sense-ray" style="animation-delay:${Math.abs(i-2)*55+side*14+14}ms">
          <path d="${path}" transform="translate(5 5)" fill="#00eaff" stroke="#081359" stroke-width="4"/>
          <path d="${path}" fill="${path===bolt?'#ff1644':'#69ff25'}" stroke="#101748" stroke-width="2.5"/>
        </g>
      </g>`
    }).join('')).join('')
    burst=svg
    host.after(svg)
    svg.onanimationend=e=>{if(e.target===svg)clear()}
  }
  return {clear,pulse,arrive(){clear();timer=setTimeout(pulse,600)}}
}
