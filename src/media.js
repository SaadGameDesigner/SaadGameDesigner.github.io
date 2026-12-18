// Vite resolves and fingerprints the same files on the homepage and detail pages.
// Keep drafts, older artwork and original uploads out of the production bundle.
const files = import.meta.glob('/assets/{screenshots,archive,videos}/*.{webp,png,jpg,jpeg,avif,gif,mp4,webm}', {
  eager: true,
  query: '?url',
  import: 'default'
})

export function media(file) {
  const url = files['/assets/' + file]
  if (!url) throw new Error('Missing portfolio media: ' + file)
  return url
}
