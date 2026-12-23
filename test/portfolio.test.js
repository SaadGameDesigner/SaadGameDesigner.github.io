import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { projects, archive } from '../src/content.js'
import { variants, previewPath } from '../src/previews.js'

const html = readFileSync('index.html','utf8')
test('Project names are distinct and screenshots are available', () => {
  const entries = [...projects,...archive]
  assert.ok(archive.length >= 6)
  assert.equal(new Set(entries.map(p=>p.title || p.name)).size,entries.length)
  for(const item of entries) {
    assert.ok(item.alt && (item.title || item.name))
    assert.ok(existsSync('assets/'+item.image), item.image)
    if(item.detailImage) assert.ok(item.detailAlt && existsSync('assets/'+item.detailImage))
  }
})
test('Archives uses a list with keyboard and pointer previews', () => {
  for (const item of archive) assert.ok(item.name && item.kind && item.description)
  assert.match(html, /id="games"/)
  assert.match(html, /id="archives"/)
  const home = readFileSync('src/studio/studio.js', 'utf8')
  for (const action of ['onpointerenter','onfocus','onclick','ArrowLeft','ArrowRight']) assert.ok(home.includes(action))
  assert.doesNotMatch(html, /aria-label="(Grid view|List view|Archive layout)"/)
  for(const [,id] of html.matchAll(/<a [^>]*href="#([^"]+)"/g)) assert.ok(html.includes('id="'+id+'"'))
})
test('Both playable themes include cursors and controls', () => {
  assert.match(html, /Hi, I’m .*Saad/)
  assert.ok(html.includes('Game Designer</h1>'))
  for (const id of ['play-game','game-keys','assist','exit','audio','mode']) assert.ok(html.includes('id="'+id+'"'))
  for (const theme of ['classic','comic']) {
    const css=readFileSync('src/studio/'+(theme==='comic'?'comic':'studio')+'.css','utf8')
    const dir=theme==='classic'?'assets/cursors/':'assets/studio/cursors/'
    for(const file of ['pointer.svg','action.svg','link.svg','grab.svg','grabbing.svg']) {
      assert.ok(existsSync(dir+file))
      assert.ok(css.includes('/'+dir+file))
    }
  }
})

test('Featured case studies have distinct routes and local video assets', () => {
  assert.equal(new Set(projects.map(project => project.slug)).size,projects.length)
  for(const p of projects){
    assert.match(p.slug,/^[a-z0-9-]+$/)
    assert.ok(p.summary && p.role && p.scenario && p.clip && p.steps.length)
    if (p.portrait) {
      assert.equal(p.sideImages.length, 2)
      for (const image of p.sideImages) assert.ok(existsSync('assets/'+image), image)
    }
    assert.ok(existsSync('assets/'+p.video+'.webp'))
    const video = readFileSync('assets/' + p.video + '.mp4')
    assert.equal(video.toString('ascii', 4, 8), 'ftyp')
    const metadata = video.indexOf('moov')
    assert.ok(metadata > 0 && metadata < video.indexOf('mdat'), p.video + ' requires MP4 fast start')
  }
})

test('Cards, archive rows and gameplay stills have smaller WebP previews', () => {
  function checkPreview(file, width) {
    const path = 'assets/' + previewPath(file, width)
    const preview = readFileSync(path)
    assert.equal(preview.toString('ascii', 8, 12), 'WEBP', path)
    assert.ok(preview.length < statSync('assets/' + file).size, path)
  }
  for (const project of projects) {
    assert.ok(variants[project.image], project.image)
    if (project.town) {
      assert.ok(variants[project.town.groceryImage])
      assert.ok(variants[project.town.busImage])
    }
  }
  for (const [file, [width, height, ...sizes]] of Object.entries(variants)) {
    assert.ok(width > 0 && height > 0 && sizes.length, file)
    for (const size of sizes) {
      assert.ok(size > 0 && size < width, file)
      checkPreview(file, size)
    }
  }
  for (const { image } of archive) checkPreview(image, 128)
})

test('Gameplay players start without a recording or a preload request', () => {
  for (const file of ['project.html', 'resume.html']) {
    const players = readFileSync(file, 'utf8').match(/<video\b[^>]*>[\s\S]*?<\/video>/g)
    assert.equal(players?.length, 1, file)
    assert.match(players[0], /preload="none"/)
    assert.doesNotMatch(players[0], /\bsrc=|<source\b/)
  }
})

test('Design breakdowns pair gameplay cues with project-specific level or mission data', () => {
  for (const p of projects) {
    assert.ok(p.focus && p.context && p.challenge && p.decision && p.next)
    assert.ok(Number.isFinite(p.moment) && p.moment >= 0)
    if (p.chapters) {
      assert.equal(p.chapters.length, p.missions.length)
      p.chapters.forEach(([time, title], i) => {
        assert.ok(title && p.missions[i])
        assert.ok(time >= 0 && (!i || time > p.chapters[i-1][0]))
      })
    } else {
      assert.equal(p.scale.length, 2)
      assert.ok(p.sequence.length > 0)
      for (const [label, count] of p.sequence) {
        assert.ok(label && Number.isInteger(count) && count > 0)
      }
    }
  }
})

test('Both pass renderers share the grid invitation and the flip control', () => {
  for(const size of [400,800])assert.ok(existsSync('assets/profile/saad-'+size+'.webp'))
  assert.match(html,/id="flip-pass"[^>]*aria-pressed="false"/)
  for(const page of ['models','studio'])assert.match(readFileSync('src/studio/'+page+'.js','utf8'),/drawPassBack\(/)
  const back=readFileSync('src/studio/pass.js','utf8')
  for(const word of ['Let’s build','something','together.'])assert.ok(back.includes(word))
})

test('Contact and the envelope use the displayed email address', () => {
  const [,email,label]=html.match(/id="mail"[^>]*href="mailto:([^"]+)">([^ <]+)/)
  assert.equal(email,'saad22oct2006@gmail.com')
  assert.equal(label,email)
  assert.match(html,/aria-label="Copy email address"/)
  assert.ok(readFileSync('src/studio/studio.js','utf8').includes("$('#mail').click()"))
})

test('Contact includes named profile links and navigation returns home', () => {
  for(const [url,name] of [['https://github.com/SaadGameDesigner','GitHub'],['https://www.linkedin.com/in/saad-ahmed-profile/','LinkedIn']]){
    assert.ok(html.includes('href="'+url+'" target="_blank" rel="noopener">'+name))
  }
  assert.match(html, /href="#home"/)
})

test('Game design experience and education appear between About and Contact', () => {
  const section = html.match(/<section id="experience"[^]*?<\/section>/)[0]
  assert.ok(html.indexOf('id="about"') < html.indexOf(section))
  assert.ok(html.indexOf(section) < html.indexOf('id="contact"'))
  for (const text of ['Game Designer','2025 – Present','Superior University','2024 – 2028','Superior College','2022 – 2023']) {
    assert.ok(section.includes(text))
  }
  for (const [,slug] of section.matchAll(/project\.html\?project=([^"]+)/g)) {
    assert.ok(projects.some(project => project.slug === slug))
  }
})

test('Each experience ticket has a tab, a star and a corresponding record', () => {
  const section = html.match(/<section id="experience"[^]*?<\/section>/)[0]
  const tabs = [...section.matchAll(/role="tab" id="(.+?)-tab"/g)]
  assert.deepEqual(tabs.map(t=>t[1]), ['work','university','college'])
  assert.equal(section.match(/href="#star"/g).length,tabs.length)
  assert.equal(section.match(/class="record(?: design-role)?"/g).length,tabs.length)
  assert.match(section, /class="ticket-status" role="status"/)
})

test('A single scene drives the continuously floating models', () => {
  assert.doesNotMatch(html, /card-motion|ticket-motion|mail-motion|aria-label="Pause /)
  assert.equal(html.match(/id="scene"/g).length,1)
  const scene=readFileSync('src/studio/scene.js','utf8')
  assert.match(scene,/requestAnimationFrame\(render\)/)
  assert.match(scene,/Math.sin\(1.72\*time\)/)
})

test('Main navigation includes each portfolio section and the résumé', () => {
  const nav = html.match(/<header[^]*?<\/header>/)[0]
  for (const id of ['home', 'work', 'archives', 'about', 'experience', 'contact']) {
    assert.ok(nav.includes('href="#' + id + '"'))
  }
  assert.match(nav, /href="#experience" aria-label="Experience &amp; education"/)
  assert.match(nav, /Résumé/)
})

test('About links to the web résumé, which offers the original PDF', () => {
  const resume = readFileSync('resume.html', 'utf8')
  assert.match(html, /<section id="about"[^]*?href="\.\/resume\.html"/)
  const pdf = 'assets/Resume/Saad_Ahmed_Game_Designer.pdf'
  assert.ok(resume.includes('href="./' + pdf + '" download="Saad_Ahmed_Game_Designer.pdf"'))
  assert.equal(readFileSync(pdf).subarray(0, 5).toString(), '%PDF-')
  for (const project of projects) {
    assert.ok(resume.includes('data-project="' + project.slug + '"'))
    assert.ok(resume.includes('href="./project.html?project=' + project.slug + '"'))
  }
  for (const [, id] of resume.matchAll(/<a [^>]*href="#([^"]+)"/g)) {
    assert.ok(resume.includes('id="' + id + '"'))
  }
})

test('All entry points include the mode switch, shared logo and saved theme', () => {
  for (const file of ['index.html','project.html','resume.html']) {
    const page=readFileSync(file,'utf8')
    assert.equal(page.match(/id="mode"/g).length,1)
    assert.ok(page.includes('saad:pocket:mode'))
    assert.ok(page.includes('rel="icon" href="/assets/icons/mark.svg"'))
    assert.ok(page.includes('src="/assets/studio/arachnid.svg"'))
    assert.doesNotMatch(page,/\.mock-tools|127\.0\.0\.1/)
  }
  assert.ok(existsSync('assets/icons/mark.svg'))
})

test('Only reviewed media folders are used by live projects', () => {
  for (const item of projects) {
    assert.match(item.image, /^screenshots\//)
    if (item.detailImage) assert.match(item.detailImage, /^screenshots\//)
    assert.match(item.video, /^videos\//)
  }
  for (const item of archive) assert.match(item.image, /^archive\//)
})


test('WebGL-free devices have artwork for both themes and every project', () => {
  const images=['home','about','contact',...projects.map((_,i)=>'work'+i),...archive.map((_,i)=>'archives'+(i||''))]
  for (const mode of ['classic','comic']) for(const key of images) {
    const path='assets/studio/'+mode+'/'+key+'.webp'
    assert.equal(readFileSync(path).toString('ascii',8,12),'WEBP',path)
  }
})
