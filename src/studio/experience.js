import {celebrate,stopConfetti} from '../confetti.js'

// Text, dates and fallback icons all come from the original portfolio tickets.
export function mountExperience(tone) {
  const section=document.querySelector('#experience')
  const tabs=[...section.querySelectorAll('[role=tab]')]
  const panels=section.querySelector('.records')
  const status=section.querySelector('.ticket-status')
  const replay=document.querySelector('#replay-stars')
  const fallback=document.createElement('div')
  fallback.className='paper-tickets'
  const tickets=[...panels.querySelectorAll('.record')].map((panel,i)=>{
    const header=panel.querySelector('.record-top')
    const title=panel.querySelector('h3').textContent
    const date=header.querySelector('span')?.textContent || panel.querySelector('b').textContent.split('|').at(-1).trim()
    const tab=tabs[i]
    const paper=document.createElement('button')
    paper.type='button'
    paper.tabIndex=-1 // The tab list is the keyboard equivalent of the model.
    paper.append(header.querySelector('svg'),title,tab.querySelector('svg').cloneNode(true))
    paper.onclick=()=>select(i)
    fallback.append(paper)
    if(header.querySelector('span'))panel.querySelector('h3').after(header.querySelector('span'))
    header.remove()
    panel.querySelector('b br')?.replaceWith(' · ')
    panel.querySelectorAll('h4').forEach(role=>{
      const heading=document.createElement('h3')
      heading.textContent=role.textContent
      role.replaceWith(heading)
    })
    panel.id=tab.id+'-panel'
    panel.setAttribute('role','tabpanel')
    panel.setAttribute('aria-labelledby',tab.id)
    panel.tabIndex=0
    tab.setAttribute('aria-controls',panel.id)
    tab.onclick=()=>select(i)
    tab.onkeydown=e=>{
      const next={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key]
      if(next===undefined)return
      e.preventDefault()
      tabs[next].focus()
      select(next)
    }
    return {title,date,tab,panel,paper}
  })
  const state={tickets,index:0,stamps:new Set(),fallback,select,updateHint}
  function updateHint(){
    const here=document.body.dataset.section==='experience'
    const count=state.stamps.size
    const done=count===tickets.length
    replay.hidden=!here||!done
    if(!here)return
    const tip=document.querySelector('#tip')
    tip.classList.remove('quiet')
    tip.querySelector('span').textContent=done?'All 3 stars!':count?count+' of 3 stars':'Pick a ticket'
  }
  function display(){
    tickets.forEach(({panel,tab,paper},i)=>{
      const active=i===state.index
      tab.tabIndex=active?0:-1
      tab.setAttribute('aria-selected',String(active))
      tab.classList.toggle('stamped',state.stamps.has(i))
      paper.classList.toggle('stamped',state.stamps.has(i))
      paper.classList.toggle('selected',active)
      panel.hidden=!active
    })
    status.textContent=state.stamps.size+' of '+tickets.length+' stars collected'
    updateHint()
  }
  function select(i){
    const {tab,panel}=tickets[i]
    const fresh=!state.stamps.has(i)
    const changed=state.index!==i
    state.index=i
    state.stamps.add(i)
    display()
    if(changed)panel.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'})
    if(fresh){
      tab.querySelector('svg').animate([{scale:1},{scale:1.55,rotate:'-24deg'},{scale:1}],{duration:430,easing:'ease-out'})
      if(state.stamps.size===tickets.length){
        tone('win')
        celebrate()
      }else tone('coin')
    }else tone('tick')
  }
  replay.onclick=()=>{
    if(replay.matches(':focus-visible'))tabs[state.index].focus({preventScroll:true})
    state.stamps.clear()
    stopConfetti()
    display()
    tone('flip')
  }
  display()
  return state
}
