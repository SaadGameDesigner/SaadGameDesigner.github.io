import { media } from './media.js'
import '@fontsource-variable/dm-sans'
import { projects } from './content.js'

const slug = new URLSearchParams(location.search).get('project')
const index = projects.findIndex(project => project.slug === slug)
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
  $('figcaption').textContent = project.caption + ' · ' + project.focus
  if (project.action) {
    const link = $('#play')
    link.href = project.action.href
    link.textContent = project.action.label + ' ↗'
    link.hidden = false
  }
  const video = $('video')
  video.poster = media(project.video + '.webp')
  video.src = media(project.video + '.mp4')
  $('.case-actions .pill').addEventListener('click', event => {
    event.preventDefault()
    video.scrollIntoView({block:'center'})
    video.focus({preventScroll:true})
    video.play().catch(() => { video.controls = true })
  })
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
