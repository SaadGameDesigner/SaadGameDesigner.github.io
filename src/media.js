import { variants, previewPath } from './previews.js'

// Vite resolves and fingerprints the same files on the homepage and detail pages.
// Keep drafts, older artwork and original uploads out of the production bundle.
const files = import.meta.glob([
  '/assets/{screenshots,archive,videos,previews}/*.{webp,png,jpg,jpeg,avif,gif,mp4,webm}',
  '!/assets/screenshots/Life Skill Adventure Game.png',
  '!/assets/screenshots/Screenshot 2026-12-22 181417.png',
  '!/assets/screenshots/town-concept.webp',
  '!/assets/videos/SaveLuckNumber_Clip.*',
  '!/assets/videos/Life Skill Adventure GameClip.mp4',
  '!/assets/videos/Life Skill Adventure SS.png',
  '!/assets/videos/MY_GAME*.mp4',
  '!/assets/videos/puzzle.*',
  '!/assets/screenshots/difference-concept.webp',
], {
  eager: true,
  query: '?url&no-inline',
  import: 'default'
})

export function media(file, width) {
  if (width) {
    const preview = files['/assets/' + previewPath(file, width)]
    if (preview) return preview
  }
  const url = files['/assets/' + file]
  if (!url) throw new Error('Missing portfolio media: ' + file)
  return url
}

export function setImage(image, file, sizes) {
  image.decoding = 'async'
  if (variants[file]) {
    const [width, height, ...smaller] = variants[file]
    image.width = width
    image.height = height
    image.sizes = sizes
    const sources = smaller.map(w => media(file, w) + ' ' + w + 'w')
    sources.push(media(file) + ' ' + width + 'w')
    image.srcset = sources.join(', ')
  }
  image.src = media(file)
}

// Keep portrait captures at their native proportions in the wide project frames.
export function framePortraits(image, project) {
  if (!project.sideImages) return
  const strip = document.createElement('span')
  strip.className = 'portrait-strip'
  const sides = project.sideImages.map(file => {
    const shot = new Image()
    shot.alt = ''
    shot.loading = image.loading
    setImage(shot, file, image.sizes)
    return shot
  })
  image.replaceWith(strip)
  strip.append(sides[0], image, sides[1])
}

// Only connect the recording while the visitor is watching it.
export function mountGameplay(dialog) {
  const video = dialog.querySelector('video')
  const title = document.getElementById(dialog.getAttribute('aria-labelledby'))
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close()
  }
  dialog.onclose = () => {
    if (dialog.open) return
    video.pause()
    video.removeAttribute('src')
    video.removeAttribute('poster')
    video.load()
  }
  return (project, seconds) => {
    title.textContent = project.title + ' gameplay'
    video.setAttribute('aria-label', title.textContent)
    dialog.classList.toggle('portrait', Boolean(project.portrait))
    video.poster = media(project.video + '.webp')
    video.src = media(project.video + '.mp4')
    dialog.showModal()
    video.currentTime = seconds ?? project.rescue?.gameplayStart ?? project.puzzle?.gameplayStart ?? project.chapters?.[0][0] ?? 0
    video.play().catch(() => { video.controls = true })
  }
}
