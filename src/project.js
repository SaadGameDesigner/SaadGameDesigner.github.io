import { media, framePortraits } from './media.js'
import '@fontsource-variable/dm-sans'
import { projects } from './content.js'

const slug = new URLSearchParams(location.search).get('project')
const index = projects.findIndex(project => project.slug === slug || project.previousSlug === slug)
const $ = selector => document.querySelector(selector)

if (index < 0) {
  $('main').innerHTML = '<h1>Project not found</h1>'
  $('footer').hidden = true
} else {
  const project = projects[index]
  document.title = project.title + ' — Saad Ahmed'
  $('h1').textContent = project.title
  $('#number').textContent = String(index + 1).padStart(2, '0')
  for (const key of ['kind','summary','role','challenge','scenario','clip','decision','next']) {
    $('#' + key).textContent = project[key]
  }
  const cover = $('#cover')
  cover.src = media(project.detailImage || project.image)
  cover.alt = project.detailAlt || project.alt
  framePortraits(cover, project)
  $('#demo').classList.toggle('portrait-demo', !!project.portrait)
  $('figcaption').textContent = project.caption + ' · ' + project.focus
  if (project.action) {
    const link = $('#play')
    link.href = project.action.href
    link.textContent = project.action.label + ' ↗'
    link.hidden = false
  }
  const video = $('video')
  $('#watch-label').textContent = project.gameplay ? 'Watch gameplay' : 'Watch mockup'
  $('#demo .category').textContent = project.gameplay ? 'Gameplay design' : 'Design study · Mock content'
  $('#decision-title').textContent = project.decisionTitle || 'Design decision'
  $('#next-title').textContent = project.nextTitle || 'Next playtest'
  video.setAttribute('aria-label', project.gameplay ? project.title + ' gameplay' : 'Silent design mockup')
  video.poster = media(project.video + '.webp')
  video.src = media(project.video + '.mp4')
  function playFrom(seconds) {
    if (seconds !== undefined) video.currentTime = seconds
    video.scrollIntoView({block:'center'})
    video.focus({preventScroll:true})
    video.play().catch(() => { video.controls = true })
  }
  $('.case-actions .pill').addEventListener('click', event => {
    event.preventDefault()
    playFrom()
  })
  if (project.chapters) {
    const chapters = document.createElement('div')
    chapters.className = 'chapters'
    for (const [seconds, name] of project.chapters) {
      const button = document.createElement('button')
      const time = document.createElement('span')
      time.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
      button.append(time, name)
      button.onclick = () => playFrom(seconds)
      chapters.append(button)
    }
    $('#clip').after(chapters)
  }
  for (const [title, detail] of project.steps) {
    const step = document.createElement('li')
    const heading = document.createElement('h3')
    heading.textContent = title
    step.append(heading,detail)
    $('ol').append(step)
  }
  for(const link of document.querySelectorAll('.back')) {
    link.href = './index.html?selected=' + project.slug + '#work'
  }
  const next = projects[(index + 1) % projects.length]
  $('#next-project').href = './project.html?project=' + next.slug
  $('#next-project').textContent = next.title + ' →'
}
