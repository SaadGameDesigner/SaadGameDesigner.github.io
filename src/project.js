import { media, framePortraits } from './media.js'
import '@fontsource-variable/dm-sans'
import { projects } from './content.js'

const slug = new URLSearchParams(location.search).get('project')
const index = projects.findIndex(p => p.slug === slug || p.previousSlug === slug)
const $ = selector => document.querySelector(selector)
const make = (tag, text) => {
  const element = document.createElement(tag)
  if (text !== undefined) element.textContent = text
  return element
}

function setupPlayer(project) {
  const dialog = $('dialog')
  const video = $('#player')
  const label = project.title + ' gameplay'
  $('#player-name').textContent = label
  video.setAttribute('aria-label', label)
  video.poster = media(project.video + '.webp')
  video.src = media(project.video + '.mp4')
  dialog.classList.toggle('portrait', !!project.portrait)
  const play = seconds => {
    dialog.showModal()
    video.currentTime = seconds
    video.play().catch(() => { video.controls = true })
  }
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close()
  }
  dialog.onclose = () => video.pause()
  $('.cover').classList.toggle('watch-right', project.watchPosition === 'right')
  $('.cover').onclick = () => play(0)

  function cue(button, seconds) {
    button.dataset.time = seconds
    button.setAttribute('aria-haspopup', 'dialog')
    button.onclick = () => play(seconds)
    const time = make('span', Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'))
    time.className = 'time'
    button.append(time)
  }
  cue($('#moment'), project.moment)
  $('#moment').append(make('span', project.clip))
  return cue
}

function showProgression(project, cue) {
  const root = $('#progression')
  if (project.chapters) {
    project.chapters.forEach(([seconds, name], i) => {
      const button = make('button')
      button.className = 'cue mission'
      cue(button, seconds)
      const detail = make('span')
      detail.append(make('strong', name), project.missions[i])
      button.append(detail)
      root.append(button)
    })
    return
  }
  const table = make('table')
  table.setAttribute('aria-labelledby', 'decisionTitle')
  const labels = table.createTHead().insertRow()
  for (const label of project.scale) labels.append(make('th', label))
  const body = table.createTBody()
  for (const [label, count] of project.sequence) {
    const row = body.insertRow()
    const heading = make('th', label)
    heading.scope = 'row'
    row.append(heading)
    const value = row.insertCell()
    const marks = make('span')
    marks.className = project.portrait ? 'rings' : 'enemies'
    marks.setAttribute('aria-hidden', 'true')
    for (let i = 0; i < count; i++) marks.append(make('i'))
    value.append(marks, count)
  }
  root.append(table)
}

if (index < 0) {
  $('main').replaceChildren(make('h1', 'Project not found'))
  $('footer').hidden = true
} else {
  const project = projects[index]
  document.title = project.title + ' — Saad Ahmed'
  const split = project.title.lastIndexOf(' ') + 1
  $('#title').prepend(project.title.slice(0, split))
  $('#last-word').prepend(project.title.slice(split))
  for (const key of ['kind','context','summary','focus','role','challenge','scenario','decisionTitle','decision','nextTitle','next']) {
    $('#' + key).textContent = project[key]
  }
  if (project.note) {
    $('#note').textContent = project.note
    $('#note').hidden = false
  }
  const cover = $('#cover')
  cover.src = media(project.detailImage || project.image)
  cover.alt = project.detailAlt || project.alt
  framePortraits(cover, project)
  if (project.action) {
    const link = $('#play')
    link.href = project.action.href
    link.textContent = project.action.label + ' ↗'
    link.setAttribute('aria-label', project.action.accessibleLabel)
    link.hidden = false
  }
  const cue = setupPlayer(project)
  for (const [title, detail] of project.steps) {
    const entry = make('div')
    entry.append(make('h3', title), make('p', detail))
    $('#choices').append(entry)
  }
  showProgression(project, cue)
  for (const link of document.querySelectorAll('.back')) {
    link.href = './index.html?selected=' + project.slug + '#work'
  }
  const next = projects[(index + 1) % projects.length]
  $('#next-project').href = './project.html?project=' + next.slug
  $('#next-project strong').textContent = next.title + ' →'
}
