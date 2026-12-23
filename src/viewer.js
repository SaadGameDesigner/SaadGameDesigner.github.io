import { framePortraits, setImage } from './media.js'

export function mountViewer(root, projects) {
  const template = root.querySelector('template')
  const status = root.querySelector('.work-status')
  const number = n => String(n).padStart(2, '0')
  const count = projects.length
  root.parentElement.querySelector('sup').textContent = '(' + number(count) + ')'
  const requested = new URLSearchParams(location.search).get('selected')
  let current = 0

  const cards = projects.map((project, index) => {
    const card = template.content.firstElementChild.cloneNode(true)
    const panel = card.querySelector('.handheld')
    const bring = card.querySelector('.bring-forward')
    const screen = card.querySelector('.screen')
    const inspect = card.querySelector('.inspect')
    const image = screen.querySelector('img')
    setImage(image, project.image, project.sideImages
      ? '(max-width:620px) 22vw, (max-width:850px) 16vw, min(11vw, 190px)'
      : '(max-width:620px) 66vw, (max-width:850px) 48vw, min(34vw, 590px)')
    image.alt = project.alt
    framePortraits(image, project)
    card.querySelector('.card-brief').textContent = project.brief || project.summary
    card.querySelector('.readout span').textContent = project.caption
    card.querySelector('.readout b').textContent = number(index+1) + ' / ' + number(count)
    inspect.href = './project.html?project=' + encodeURIComponent(project.slug)
    screen.setAttribute('aria-label', 'Open ' + project.title)
    bring.setAttribute('aria-label', 'Select ' + project.title)
    bring.onclick = () => select(index)
    card.querySelector('.keys button:first-child').onclick = () => select(current-1)
    card.querySelector('.keys button:last-child').onclick = () => select(current+1)

    let start, swiped = false
    screen.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0) return
      swiped = false
      start = event
      screen.setPointerCapture(event.pointerId)
    }
    screen.onpointerup = event => {
      if (start?.pointerId !== event.pointerId) return
      const dx = event.clientX-start.clientX
      const dy = event.clientY-start.clientY
      start = null
      swiped = Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)
      if (swiped) select(current + (dx < 0 ? 1 : -1))
    }
    screen.onpointercancel = () => { start = null }
    screen.onclick = event => {
      if (!swiped || event.detail === 0) inspect.click()
      swiped = false
    }
    root.append(card)
    return {card, panel, bring, screen}
  })

  // Layer a lift or retreat over the horizontal slide, leaving the idle float running.
  function shuffle(card, from, to) {
    card.shuffleMotion?.cancel()
    if (!from || from === to) return
    const direction = from === 'left' || to === 'right' ? -1 : 1
    const poses = to === 'front'
      ? [{offset: .38, scale: '1.045', rotate: direction * 3 + 'deg', translate: '0 -5%'},
         {offset: .76, scale: '1.01', rotate: direction * -1 + 'deg', translate: '0 1%'}]
      : [{offset: .42, scale: from === 'front' ? '.94' : '.8', translate: '0 4%'}]
    card.shuffleMotion = card.animate(poses, {duration: 720, easing: 'ease-in-out'})
  }

  function select(index) {
    const focused = document.activeElement
    const keepFocus = root.contains(focused) && focused.matches(':focus-visible')
    current = (index + count) % count
    cards.forEach(({card, panel, bring}, i) => {
      const offset = (i - current + count) % count
      const previous = card.dataset.position
      card.dataset.position = offset === 0 ? 'front' : offset === 1 ? 'right' : offset === count-1 ? 'left' : 'back'
      shuffle(card, previous, card.dataset.position)
      panel.inert = i !== current
      bring.hidden = i === current
    })
    if (keepFocus) {
      const {card, screen} = cards[current]
      const target = focused.closest('.deck') ? card.querySelector('[aria-label="' + focused.getAttribute('aria-label') + '"]') : screen
      ;(target || card.querySelector('.inspect')).focus({preventScroll:true})
    }
    status.textContent = projects[current].title + ', ' + (current+1) + ' of ' + count
  }

  root.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    select(current + (event.key === 'ArrowRight' ? 1 : -1))
  })
  // A clipped side thumbnail can sit outside the lazy-loading area until a swipe.
  if ('IntersectionObserver' in window) {
    const ready = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      root.querySelectorAll('.screen img').forEach(image => { image.loading = 'eager' })
      ready.disconnect()
    }, {rootMargin: '240px'})
    ready.observe(root)
  }
  select(Math.max(0, projects.findIndex(item => item.slug === requested || item.previousSlug === requested)))
}
