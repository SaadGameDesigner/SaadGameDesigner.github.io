export function mountTickets(section) {
  const tickets = [...section.querySelectorAll('.record')]
  const stars = section.querySelectorAll('.star-count svg')
  const status = section.querySelector('.star-count span')

  let confetti
  function celebrate() {
    const layer = document.createElement('div')
    layer.className = 'ticket-confetti'
    layer.setAttribute('aria-hidden', 'true')
    document.body.append(layer)
    confetti = layer
    const colors = ['#ff571b', '#ffb02f', '#171716', '#ff8054', '#eaa719']
    const pieces = []
    const total = Math.max(130, Math.min(260, Math.round(innerWidth / 6)))
    const showerCount = Math.floor(total / 2)
    for (let i = 0; i < total; i++) {
      const bit = document.createElement('i')
      bit.style.background = colors[Math.floor(Math.random() * colors.length)]
      layer.append(bit)
      // Offset a full-width shower behind two sprays from the lower corners.
      const shower = i < showerCount
      const lane = (i + Math.random()) / showerCount
      const phase = Math.random() * Math.PI * 2
      const spin = 270 + Math.random() * 720
      const size = .65 + Math.random() * .75
      const side = i % 2 ? 1 : -1
      const reach = innerWidth * (.12 + Math.random() * .78)
      const height = innerHeight * (.4 + Math.random() * .65)
      const frames = Array.from({length: 25}, (_, j) => {
        const t = j / 24
        const drift = Math.sin(phase + t * 8) * 23 * t
        const x = (shower ? lane * innerWidth : (side > 0 ? 0 : innerWidth) + side * reach * (2*t - t*t)) + drift
        const y = shower ? -20 + (innerHeight + 65) * t
          : innerHeight * (.84 + .34*t) - 4 * height * t * (1-t)
        const turn = side * t * spin
        return {
          transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + turn + 'deg) rotateX(' + turn*1.3 + 'deg) scale(' + size + ')',
          opacity: Math.min(1, t * 10, (1-t) * 4)
        }
      })
      pieces.push(bit.animate(frames, {
        delay: shower ? 180 + Math.random() * 900 : Math.random() * 160,
        duration: (shower ? 2050 : 1600) + Math.random() * 650, fill: 'both'
      }).finished)
    }
    Promise.allSettled(pieces).then(() => {
      layer.remove()
      if (confetti === layer) confetti = null
    })
  }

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
        confetti?.remove()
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
