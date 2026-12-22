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
  const start = project.town ? project.chapters[0][0] : project.puzzle?.gameplayStart ?? project.rescue?.gameplayStart ?? 0
  $('.cover').onclick = () => play(start)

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

function showRescueStudy(project) {
  const study = project.rescue
  document.body.classList.add('rescue')
  $('.context').remove()
  const overview = $('.overview')
  const byline = make('p', project.focus + ' · ' + project.context)
  byline.className = 'byline'
  $('#focus').remove()
  const actions = make('div')
  actions.className = 'actions'
  const still = make('figure')
  still.append($('#cover'), make('figcaption', study.capture))
  const watch = $('.cover')
  watch.setAttribute('aria-label', 'Watch gameplay')
  actions.append(watch, $('#play'))
  overview.append(byline, make('p', study.ownership), actions)
  $('.opening .spread').replaceWith(overview, still)

  $('#choices').closest('section').append($('#rescue-diagrams').content.cloneNode(true))
  const timeline = make('figure')
  timeline.className = 'timeline'
  const counts = make('ol')
  counts.setAttribute('aria-label', project.scale[0])
  for (const [label, count] of project.sequence) {
    const point = make('li', label + ': ')
    point.append(make('strong', count))
    counts.append(point)
  }
  timeline.append(make('figcaption', project.scale[1]), counts)
  $('#decision').after(timeline)
  const arena = make('figure')
  arena.className = 'arena'
  const warning = make('img')
  warning.src = media(study.arena)
  warning.alt = study.arenaAlt
  const annotation = make('span', 'Spawn warning')
  annotation.setAttribute('aria-hidden', 'true')
  arena.append(warning, annotation, make('figcaption', 'The red ! marks the next arrival. The blue line shows the sniper’s aim.'))
  $('#progression').append(arena, $('#moment'))

  const feedback = make('section')
  feedback.className = 'spread analysis'
  const shipped = make('div')
  const source = make('a', 'Read the jam feedback ↗')
  source.href = study.source
  shipped.append(make('h2', 'What the number changes'), make('p', study.released))
  const proposal = make('div')
  proposal.append(make('h3', 'Jam feedback'), make('p', study.feedback), source,
    make('h3', 'Proposed experiment'), make('p', study.experiment))
  feedback.append(shipped, proposal)
  $('.reflection').before(feedback)
  const credits = make('section')
  credits.className = 'credits'
  const play = $('#play').cloneNode(true)
  play.removeAttribute('id')
  credits.append(make('h2', 'Credits'), make('p', study.credits), play)
  $('.reflection').after(credits)
}

function showPuzzleStudy(project) {
  document.body.classList.add('puzzle')
  $('.context').remove()
  const overview = $('.overview')
  const byline = make('p', project.focus + ' · ' + project.context)
  byline.className = 'byline'
  $('#focus').remove()
  overview.prepend(byline)
  const strip = $('.portrait-strip')
  strip.querySelectorAll('img:not(#cover)').forEach((shot, i) => {
    shot.alt = project.puzzle.sideAlts[i]
  })
  overview.append($('.cover'))
  $('.opening .spread').replaceWith(overview, strip)

  const shelf = $('#challenge').closest('section')
  const story = $('#choices')
  story.append($('#scenario'), make('p', project.puzzle.solution), $('#moment'))
  shelf.classList.add('shelf')
  for (const [title, detail] of project.steps) {
    const section = make('section')
    section.className = 'spread reflection'
    section.append(make('h2', title), make('p', detail))
    $('#nextTitle').closest('section').before(section)
  }
}

// Use the existing recording for both the paused preview and the dialog.
function showTownMoment(button) {
  const preview = make('video')
  preview.muted = true
  preview.playsInline = true
  preview.preload = 'metadata'
  preview.setAttribute('aria-hidden', 'true')
  preview.hidden = true
  preview.addEventListener('loadedmetadata', () => {
    preview.currentTime = Number(button.dataset.time)
  }, { once: true })
  preview.addEventListener('seeked', () => { preview.hidden = false }, { once: true })
  preview.src = $('#player').src
  button.classList.add('town-moment')
  button.prepend(preview)
}

function showTownStudy(project, cue) {
  document.body.classList.add('town')
  const study = project.town
  const subtitle = make('p', study.subtitle)
  subtitle.className = 'subtitle'
  $('#title').after(subtitle)
  const overview = $('.overview')
  const context = $('.context')
  context.replaceChildren(make('p', project.context + ' · ' + project.kind), make('p', project.focus))
  subtitle.after(context)
  $('#focus').remove()
  const screen = $('#cover')
  overview.append($('.cover'))
  const groceryMoment = $('#moment')
  showTownMoment(groceryMoment)
  $('.opening .spread').append(groceryMoment)

  for (const [title, body] of project.steps) {
    const entry = make('div')
    entry.append(make('h3', title), make('p', body))
    $('#choices').append(entry)
  }

  const bus = $('#decisionTitle').closest('section')
  const queue = make('button')
  queue.className = 'cue'
  cue(queue, study.busMoment)
  queue.append(make('span', study.busClip))
  showTownMoment(queue)
  const toy = make('button')
  toy.className = 'cue toy'
  cue(toy, study.lostMoment)
  toy.append(make('span', study.lostClip))
  $('#decision').after(make('p', study.example), toy)

  const chapters = make('section')
  chapters.className = 'spread analysis chapters'
  const heading = make('h2', 'Gameplay chapters')
  heading.id = 'chapter-title'
  chapters.setAttribute('aria-labelledby', heading.id)
  const intro = make('div')
  intro.append(heading, make('p', study.credit), screen)
  chapters.append(intro, $('#progression'))
  bus.append(queue)
  bus.after(chapters)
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
    if (project.puzzle) {
      value.textContent = count
      continue
    }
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
  if (project.town) {
    showTownStudy(project, cue)
  } else if (project.puzzle) {
    showPuzzleStudy(project)
  } else {
    for (const [title, detail] of project.steps) {
      const entry = make('div')
      entry.append(make('h3', title), make('p', detail))
      $('#choices').append(entry)
    }
  }
  if (project.rescue) showRescueStudy(project)
  else showProgression(project, cue)
  for (const link of document.querySelectorAll('.back')) {
    link.href = './index.html?selected=' + project.slug + '#work'
  }
  const next = projects[(index + 1) % projects.length]
  $('#next-project').href = './project.html?project=' + next.slug
  $('#next-project strong').textContent = next.title + ' →'
}
