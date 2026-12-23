import { media } from './media.js'
import { mountNavigation } from './navigation.js'
import { mountTickets } from './tickets.js'
import { mountContact } from './contact.js'
import { mountPass } from './pass.js'
import { mountArchive } from './archive.js'
import { mountViewer } from './viewer.js'
import { mountDoodles } from './doodles.js'
import '@fontsource-variable/dm-sans'
import { projects, archive } from './content.js'

const $ = selector => document.querySelector(selector)
mountTickets($('#experience'))
mountPass($('.pass-stage'))
mountContact($('#contact'))
mountViewer($('#features'), projects)
mountArchive($('#archive'), archive, media)

const hero = $('.hero')
const title = $('.role span').textContent
const output = $('.role b')
let timeout
function runTypewriter() {
  clearTimeout(timeout)
  output.textContent = title
  if (document.hidden || hero.classList.contains('offscreen')) return
  let length = title.length
  let direction = -1
  function tick() {
    length += direction
    output.textContent = title.slice(0, length)
    if (!length) direction = 1
    if (length === title.length) direction = -1
    const delay = length === title.length ? 2800 : !length ? 280 : direction > 0 ? 110 : 55
    timeout = setTimeout(tick, delay)
  }
  timeout = setTimeout(tick, 1300)
}
mountDoodles(hero)
runTypewriter()
document.addEventListener('visibilitychange', runTypewriter)
if ('IntersectionObserver' in window) {
  // Pause continuous effects only once they are well outside the viewport.
  const motion = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      target.classList.toggle('offscreen', !isIntersecting)
      if (target === hero) runTypewriter()
    }
  }, {rootMargin: '200px'})
  document.querySelectorAll('.hero,#features,.pass-stage,.background-grid,.mail-stage')
    .forEach(el => motion.observe(el))

  const reveal = new IntersectionObserver(entries => {
    for(const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('entered')
      reveal.unobserve(entry.target)
    }
  })
  document.querySelectorAll('.heading,#about,footer').forEach(el => reveal.observe(el))
}

mountNavigation($('.site-header'))
