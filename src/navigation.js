export function mountNavigation(header) {
  const menu = header.querySelector('#menu')
  const nav = header.querySelector('nav')
  const links = [...nav.querySelectorAll('a')]
  const contact = header.querySelector('.contact')
  const sections = [...links.filter(link => link.hash), contact].map(link => ({
    link, section: document.querySelector(link.hash)
  })).reverse()
  const compact = matchMedia('(max-width: 880px)')
  let current, hover, focused

  function highlight() {
    const target = hover || focused || current
    const visible = links.includes(target) && !compact.matches
    nav.classList.toggle('highlight', visible)
    if (!visible) return
    nav.style.setProperty('--left', target.offsetLeft + 'px')
    nav.style.setProperty('--width', target.offsetWidth + 'px')
  }

  function trackSection() {
    const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    const active = bottom ? contact : sections.find(({section}) =>
      section.getBoundingClientRect().top <= header.offsetHeight + innerHeight * .22
    )?.link
    header.classList.toggle('scrolled', window.scrollY > 12)
    if (active === current) return
    current?.removeAttribute('aria-current')
    current = active
    current?.setAttribute('aria-current', 'location')
    highlight()
  }

  function toggle(open) {
    menu.setAttribute('aria-expanded', String(open))
    nav.classList.toggle('open', open)
    if (!open) {
      hover = focused = null
      highlight()
    }
  }

  for (const link of links) {
    link.onpointerenter = () => { hover = link; highlight() }
    link.onfocus = () => { focused = link.matches(':focus-visible') ? link : null; highlight() }
  }
  nav.onpointerleave = () => { hover = null; highlight() }
  nav.onfocusout = () => { focused = null; highlight() }
  menu.onclick = () => toggle(!nav.classList.contains('open'))
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && nav.classList.contains('open')) toggle(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false)
      menu.focus()
    }
  })
  header.addEventListener('focusout', event => {
    if (!header.contains(event.relatedTarget) && nav.classList.contains('open')) toggle(false)
  })
  compact.addEventListener('change', () => toggle(false))
  window.addEventListener('scroll', trackSection, {passive:true})
  new ResizeObserver(() => { trackSection(); highlight() }).observe(header)
  document.fonts.ready.then(highlight)
  trackSection()
}
