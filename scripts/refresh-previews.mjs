// Optional maintenance tool. The deployed site uses the checked-in WebP files.
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { archive, projects } from '../src/content.js'
import { previewPath, variants } from '../src/previews.js'

function webp(source, output, width, seconds) {
  const seek = seconds == null ? [] : ['-ss', String(seconds)]
  execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-nostdin', '-y', ...seek,
    '-i', 'assets/' + source, '-frames:v', '1', '-vf', 'scale=' + width + ':-1:flags=lanczos',
    '-c:v', 'libwebp', '-quality', width <= 128 ? '74' : '84', 'assets/' + output
  ], { stdio: 'inherit' })
}

mkdirSync('assets/previews', { recursive: true })
for (const { town, moment, video } of projects) {
  if (!town) continue
  webp(video + '.mp4', town.groceryImage, 1280, moment)
  webp(video + '.mp4', town.busImage, 1280, town.busMoment)
}

for (const [file, [, , ...widths]] of Object.entries(variants)) {
  for (const width of widths) webp(file, previewPath(file, width), width)
}
for (const { image } of archive) webp(image, previewPath(image, 128), 128)
for (const width of [400, 800]) webp('profile/Profile_Pic.jpeg', 'profile/saad-' + width + '.webp', width)
