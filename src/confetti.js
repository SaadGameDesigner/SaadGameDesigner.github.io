let confetti

export function stopConfetti() {
  confetti?.remove()
  confetti = null
}

export function celebrate() {
  if (confetti) return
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
