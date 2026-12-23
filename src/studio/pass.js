// The WebGL badge and the WebGL-free flip use the same 700 x 960 drawing.
import {lattice} from './silk.js'

export function drawPassBack(c, comic) {
  const accent = comic ? '#ec1435' : '#ff6026'
  const ink = comic ? '#0c1225' : '#191917'
  c.save()
  c.fillStyle = comic ? '#fffaf1' : '#fffdf6'
  c.fillRect(0, 0, 700, 960)
  c.strokeStyle = comic ? '#114dd719' : '#19191710'
  c.lineWidth = 2
  c.beginPath()
  for (let x = 28; x < 700; x += 46) { c.moveTo(x, 0); c.lineTo(x, 960) }
  for (let y = 44; y < 960; y += 46) { c.moveTo(0, y); c.lineTo(700, y) }
  c.stroke()

  c.lineCap = c.lineJoin = 'round'
  c.save()
  c.translate(350, 224)
  c.rotate(-.16)
  c.fillStyle = accent
  c.beginPath()
  c.arc(0, 0, 97, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = ink
  if (comic) {
    c.save()
    c.clip()
    c.lineWidth = 3
    c.strokeStyle = '#151737ac'
    lattice(c, 0, 24, 14, 25, 180)
    c.restore()
    c.beginPath()
    c.arc(0, 0, 97, 0, Math.PI * 2)
    c.lineWidth = 8
    c.stroke()
    for (const side of [1, -1]) {
      c.save()
      c.scale(side, 1)
      c.fillStyle = '#fffdf6'
      const lens = new Path2D('M10 26 Q23 -8 75 -45 Q73 55 10 26Z')
      c.fill(lens)
      c.stroke(lens)
      c.restore()
    }
  } else {
    c.lineWidth = 14
    c.stroke(new Path2D('M-29 -29v18 M29 -29v18 M-53 18 Q-3 91 53 18'))
  }
  c.lineWidth = 14
  c.strokeStyle = comic ? '#114dd7' : ink
  c.stroke(new Path2D('M79 -86l14 -27 M101 -63l28 -15 M111 -36l27 -1'))
  c.restore()

  c.textAlign = 'center'
  c.fillStyle = ink
  c.font = '850 107px DM, sans-serif'
  c.letterSpacing = '-6px'
  for (const [i, line] of ['Let’s build', 'something', 'together.'].entries()) {
    c.fillText(line, 348, 450 + 102 * i, 602)
  }
  c.lineWidth = 11
  c.strokeStyle = accent
  c.stroke(new Path2D('M104 726 Q300 692 594 707'))
  c.strokeStyle = comic ? '#114dd7' : accent
  c.lineWidth = 9
  c.stroke(new Path2D('M222 730 Q376 713 504 724'))

  // Printed stripes, matching the front of the pass.
  let seed = 111
  for (let x = 36; x < 664; x += 6) {
    seed = (seed * 17) % 97
    c.fillRect(x, 862, seed % 5 + 1, 63)
  }
  c.restore()
}
