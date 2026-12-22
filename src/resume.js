import '@fontsource-variable/dm-sans'
import { projects } from './content.js'
import { framePortraits, media } from './media.js'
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
    let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= guide + 24)
    // The final two anchors may share the same scroll destination on tall displays.
    if (atBottom) {
      const target = links.findIndex(link => link.hash === location.hash)
      current = target >= 0 && sections[target].getBoundingClientRect().top >= guide - 2
        ? target : links.length - 1
    }
    const selected = links[Math.max(0, current)]
    if (selected !== active) {
      active?.removeAttribute('aria-current')
      selected.setAttribute('aria-current', 'location')
      active = selected
    }
    index.style.setProperty('--marker', active.offsetTop + 'px')
    document.documentElement.style.setProperty('--rail', progress * 100 + '%')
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
  const dialog = document.querySelector('dialog')
  const player = dialog.querySelector('video')
  const template = document.querySelector('#cartridge')
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close()
  }
  dialog.onclose = () => player.pause()
  for (const row of document.querySelectorAll('[data-project]')) {
    const project = projects.find(item => item.slug === row.dataset.project)
    const cartridge = template.content.firstElementChild.cloneNode(true)
    const image = new Image()
    image.src = media(project.image)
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
    cartridge.onclick = () => {
      const title = project.title + ' gameplay'
      dialog.querySelector('#game-name').textContent = title
      player.setAttribute('aria-label', title)
      dialog.classList.toggle('portrait', Boolean(project.portrait))
      player.poster = media(project.video + '.webp')
      player.src = media(project.video + '.mp4')
      player.currentTime = project.rescue?.gameplayStart ?? project.puzzle?.gameplayStart ?? project.chapters?.[0][0] ?? 0
      dialog.showModal()
      player.play().catch(() => { player.controls = true })
    }
    row.prepend(cartridge)
  }
}

mountCartridges()
mountReader()
mountDoodles(document.querySelector('.intro'))
