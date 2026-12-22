// Vite resolves and fingerprints the same files on the homepage and detail pages.
// Keep drafts, older artwork and original uploads out of the production bundle.
const files = import.meta.glob([
  '/assets/{screenshots,archive,videos}/*.{webp,png,jpg,jpeg,avif,gif,mp4,webm}',
  '!/assets/videos/Life Skill Adventure GameClip.mp4',
  '!/assets/videos/Life Skill Adventure SS.png',
  '!/assets/videos/MY_GAME*.mp4',
  '!/assets/videos/puzzle.*',
  '!/assets/screenshots/difference-concept.webp',
], {
  eager: true,
  query: '?url',
  import: 'default'
})

export function media(file) {
  const url = files['/assets/' + file]
  if (!url) throw new Error('Missing portfolio media: ' + file)
  return url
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
    shot.src = media(file)
    return shot
  })
  image.replaceWith(strip)
  strip.append(sides[0], image, sides[1])
}
