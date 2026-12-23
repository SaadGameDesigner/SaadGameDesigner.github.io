// First two values reserve the original aspect ratio. The rest are smaller WebP widths.
export const variants = {
  'screenshots/lucky-select.webp': [1278, 730, 256, 640, 960],
  'screenshots/lucky-gameplay.webp': [1282, 715, 640],
  'screenshots/lucky-warning.webp': [1920, 1080, 720, 1280],
  'screenshots/difference-menu.webp': [473, 841, 96, 208, 320],
  'screenshots/difference-living-room.webp': [504, 896, 96, 208, 320],
  'videos/find-the-difference.webp': [504, 896, 96, 208, 320],
  'screenshots/town-menu.webp': [1280, 720, 256, 640, 960],
  'screenshots/town-grocery.webp': [1280, 720, 640, 960],
  'screenshots/town-bus.webp': [1280, 720, 640, 960]
}

export function previewPath(file, width) {
  const name = file.slice(file.lastIndexOf('/') + 1, file.lastIndexOf('.'))
  return 'previews/' + name + '-' + width + '.webp'
}
