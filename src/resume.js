import {installResumeMode} from './studio/inside.js'
import '@fontsource-variable/dm-sans'
import { projects } from './content.js'
import { framePortraits, mountGameplay, setImage } from './media.js'
import { mountDoodles } from './doodles.js'
import { celebrate } from './confetti.js'

function mountReader() {
  const index = document.querySelector('.index')
  const links = [...index.querySelectorAll('a')]
  const sections = links.map(link => document.querySelector(link.hash))
  const track = document.querySelector('.track')
  const range = track.querySelector('input')
  const markers = [...track.querySelectorAll('i')]
  const flag = track.querySelector('svg')
  let frame, active, finished = false
  track.hidden = false

  const length = () => Math.max(1, document.documentElement.scrollHeight - innerHeight)
  function draw() {
    frame = null
    const progress = Math.max(0, Math.min(1, scrollY / length()))
    const atBottom = progress >= .999
    const guide = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
    let current = sections.length - 1
    while (current > 0 && sections[current].getBoundingClientRect().top > guide + 24) current--
    // The final two anchors may share the same scroll destination on tall displays.
    if (atBottom) {
      const target = links.findIndex(link => link.hash === location.hash)
      current = target >= 0 && sections[target].getBoundingClientRect().top >= guide - 2
        ? target : links.length - 1
    }
    const selected = links[current]
    const markerTop = selected.offsetTop
    if (selected !== active) {
      active?.removeAttribute('aria-current')
      selected.setAttribute('aria-current', 'location')
      active = selected
    }
    index.style.setProperty('--marker', markerTop + 'px')
    const percent = progress * 100 + '%'
    index.style.setProperty('--rail', percent)
    track.style.setProperty('--rail', percent)
    range.value = Math.round(progress * range.max)
    range.setAttribute('aria-valuetext', Math.round(progress * 100) + '%')
    markers.forEach((mark, i) => mark.classList.toggle('earned', progress >= (i + 1) / (markers.length + 1)))
    // Re-arm only after leaving a diamond behind, so small scrolls at the flag don't replay the burst.
    const allEarned = markers.every(mark => mark.classList.contains('earned'))
    if (!allEarned) finished = false
    if (atBottom && allEarned && !finished) {
      finished = true
      flag.animate([{transform:'scale(1)'},{transform:'scale(1.4) rotate(-15deg)'},{transform:'scale(1)'}], {duration:500})
      celebrate()
    }
  }
  function schedule() {
    frame ??= requestAnimationFrame(draw)
  }
  range.oninput = () => scrollTo({top:length() * range.valueAsNumber / range.max, behavior:'instant'})
  addEventListener('scroll', schedule, {passive:true})
  addEventListener('hashchange', schedule)
  addEventListener('resize', schedule)
  new ResizeObserver(schedule).observe(document.body)
  draw()
}

function mountCartridges() {
  const play = mountGameplay(document.querySelector('dialog'))
  const template = document.querySelector('#cartridge')
  for (const row of document.querySelectorAll('[data-project]')) {
    const project = projects.find(item => item.slug === row.dataset.project)
    const cartridge = template.content.firstElementChild.cloneNode(true)
    const image = new Image()
    image.loading = 'lazy'
    setImage(image, project.image, project.sideImages
      ? '(max-width:680px) 7vw, 58px'
      : '(max-width:680px) 21vw, 176px')
    image.alt = ''
    image.draggable = false
    cartridge.querySelector('.sticker').append(image)
    framePortraits(image, project)
    cartridge.setAttribute('aria-label', 'Watch gameplay for ' + project.title)
    cartridge.onpointermove = event => {
      if (event.pointerType !== 'mouse') return
      const rect = cartridge.getBoundingClientRect()
      cartridge.style.setProperty('--rx', (0.5 - (event.clientY - rect.top) / rect.height) * 20 + 'deg')
      cartridge.style.setProperty('--ry', ((event.clientX - rect.left) / rect.width - 0.5) * 24 + 'deg')
    }
    cartridge.onpointerleave = () => {
      cartridge.style.removeProperty('--rx')
      cartridge.style.removeProperty('--ry')
    }
    cartridge.onclick = () => play(project)
    row.prepend(cartridge)
  }
}

mountCartridges()
mountReader()
mountDoodles(document.querySelector('.intro'))

installResumeMode()
