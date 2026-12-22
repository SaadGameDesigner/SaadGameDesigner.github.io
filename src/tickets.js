import { celebrate, stopConfetti } from './confetti.js'

export function mountTickets(section) {
  const tickets = [...section.querySelectorAll('.record')]
  const stars = section.querySelectorAll('.star-count svg')
  const status = section.querySelector('.star-count span')

  function burst(target) {
    for (let i = 0; i < 10; i++) {
      const ray = document.createElement('i')
      ray.className = 'stamp-ray'
      target.append(ray)
      const turn = 'rotate(' + i * 36 + 'deg)'
      const distance = i % 2 ? 42 : 58
      const effect = ray.animate([
        {transform: turn + ' translateY(-18px)'},
        {transform: turn + ' translateY(-' + distance + 'px) scale(.25)', opacity: 0}
      ], {duration: 510, easing: 'ease-out'})
      effect.onfinish = () => ray.remove()
    }
  }

  tickets.forEach((ticket, index) => {
    const button = ticket.querySelector('.stamp')
    const icon = ticket.querySelector('.record-top > svg')
    button.title = button.getAttribute('aria-label')
    button.onclick = () => {
      const stamped = button.getAttribute('aria-pressed') !== 'true'
      button.setAttribute('aria-pressed', stamped)
      stars[index].classList.toggle('collected', stamped)
      const count = section.querySelectorAll('.collected').length
      status.textContent = count + ' of ' + tickets.length + ' stars collected'
      if (!stamped) {
        stopConfetti()
        return
      }
      button.animate([
        {scale:1.55, rotate:'18deg'}, {scale:.86, offset:.45}, {scale:1.08}, {scale:1}
      ], {duration: 390, easing:'ease-out'})
      const complete = count === tickets.length
      const highlighted = complete ? tickets : [ticket]
      highlighted.forEach((card, i) => {
        card.animate([
          {borderColor:'#ff692e', boxShadow:'0 3px 0 #ff692e, inset 0 0 0 1px #ff692e'},
          {borderColor:'#ffad87', offset:.48},
          {borderColor:'var(--line)'}
        ], {duration:650, delay:i*110, easing:'ease-out'})
      })
      if (complete) celebrate()
      burst(button)
      icon.animate([{translate:'0 0'}, {translate:'0 -9px',rotate:'-12deg'}, {translate:'0 0'}], 400)
      if (complete) {
        stars.forEach((star,i) => star.animate([
          {translate:'0 0'}, {translate:'0 -12px',rotate:'14deg'}, {translate:'0 0'}
        ], {delay: 180 + i*95, duration: 410}))
        burst(section.querySelector('.star-count'))
      }
    }
    ticket.onpointermove = event => {
      if (event.pointerType !== 'mouse') return
      const rect = ticket.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - .5
      const y = (event.clientY - rect.top) / rect.height - .5
      ticket.style.setProperty('--tilt-x', -y * 5 + 'deg')
      ticket.style.setProperty('--tilt-y', x * 5 + 'deg')
    }
    ticket.onpointerleave = () => {
      ticket.style.removeProperty('--tilt-x')
      ticket.style.removeProperty('--tilt-y')
    }
  })

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue
        target.animate([{opacity:0,translate:'0 24px',rotate:'-2deg'}, {opacity:1,translate:'0 0',rotate:'0deg'}],
          {duration:520,delay:tickets.indexOf(target)*85,fill:'backwards',easing:'ease-out'})
        observer.unobserve(target)
      }
    })
    tickets.forEach(ticket => observer.observe(ticket))
  }
}
