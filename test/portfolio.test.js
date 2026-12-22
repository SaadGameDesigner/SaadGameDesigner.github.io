import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { projects, archive } from '../src/content.js'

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
test('Archives uses only the folder list and preserves project navigation', () => {
  for (const item of archive) assert.ok(item.name && item.kind && item.description)
  for (const direction of ['Previous','Next']) assert.ok(html.includes(direction+' archive project'))
  assert.match(html,/href="#archives"/)
  assert.match(html, /id="archive" class="list"/)
  assert.doesNotMatch(html, /aria-label="(Grid view|List view|Archive layout)"/)
  for(const [,id] of html.matchAll(/<a [^>]*href="#([^"]+)"/g)) assert.ok(html.includes('id="'+id+'"'))
})
test('Introduction, doodles and custom cursors are present', () => {
  assert.doesNotMatch(html, /id="(?:reset|motion)"/)
  assert.ok(html.includes("Hi, I'm ") && html.includes('Game Designer</span>'))
  for (const icon of ['gear','sword','pad','check','cross']) assert.ok(html.includes('class="'+icon+'"'))
  const css = readFileSync('src/styles.css','utf8')
  for(const file of ['pointer.svg','action.svg','grab.svg','grabbing.svg']){
    assert.ok(existsSync('assets/cursors/'+file))
    assert.ok(css.includes('/assets/cursors/'+file))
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
    assert.equal(readFileSync('assets/'+p.video+'.mp4').toString('ascii',4,8),'ftyp')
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

test('About includes the portrait, pass controls and invitation', () => {
  assert.ok(existsSync('assets/profile/Profile_Pic.jpeg'))
  assert.match(html, /class="pass"[^>]*aria-pressed="false"/)
  assert.match(html, /id="pass-hint"/)
  assert.match(html, /id="pass-slogan"/)
  assert.match(html, /src="\/assets\/profile\/Profile_Pic\.jpeg"/)
})

test('Contact keeps a direct email link and a matching envelope invitation', () => {
  const footer = html.match(/<footer[^]*?<\/footer>/)[0]
  const links = [...footer.matchAll(/href="mailto:([^"]+)"/g)].map(match => match[1])
  assert.equal(links.length, 2)
  assert.equal(links[0], links[1])
  assert.ok(footer.includes('>' + links[0] + '</a>'))
  assert.match(footer, /aria-label="Copy email address"/)
  assert.match(footer, /aria-expanded="false" aria-controls="letter"/)
  assert.match(footer, /id="letter" tabindex="-1" aria-hidden="true"/)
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

test('Each experience ticket has one named stamp and one progress star', () => {
  const section = html.match(/<section id="experience"[^]*?<\/section>/)[0]
  const titles = [...section.matchAll(/<h3>([^<]+)<\/h3>/g)].map(match => match[1])
  assert.equal(titles.length, 3)
  for (const title of titles) assert.ok(section.includes('aria-label="Stamp ' + title + ' ticket"'))
  const count = section.match(/class="star-count"[^]*?<\/div>/)[0]
  assert.equal(count.match(/href="#ticket-star"/g).length, titles.length)
})

test('Project cards, tickets and envelope float without pause buttons', () => {
  assert.doesNotMatch(html, /card-motion|ticket-motion|mail-motion|aria-label="Pause /)
  const css = readFileSync('src/styles.css','utf8')
  for (const name of ['float-card','ticket-float','mail-float']) {
    assert.match(css, new RegExp('animation:' + name + '[^;}]*infinite'))
  }
})

test('Main navigation includes each portfolio section and the résumé', () => {
  const nav = html.match(/<header[^]*?<\/header>/)[0]
  for (const id of ['home', 'work', 'archives', 'about', 'experience', 'contact']) {
    assert.ok(nav.includes('href="#' + id + '"'))
  }
  assert.match(nav, /href="#experience">Experience &amp; Education/)
  assert.match(nav, /Résumé/)
})

test('The web résumé and About download share the original PDF', () => {
  const resume = readFileSync('resume.html', 'utf8')
  assert.match(html, /class="out resume" href="\.\/resume\.html"/)
  const pdf = 'assets/Resume/Saad_Ahmed_Game_Designer.pdf'
  for (const page of [html, resume]) {
    assert.ok(page.includes('href="./' + pdf + '" download="Saad_Ahmed_Game_Designer.pdf"'))
  }
  assert.equal(readFileSync(pdf).subarray(0, 5).toString(), '%PDF-')
  for (const project of projects) {
    assert.ok(resume.includes('data-project="' + project.slug + '"'))
    assert.ok(resume.includes('href="./project.html?project=' + project.slug + '"'))
  }
  for (const [, id] of resume.matchAll(/<a [^>]*href="#([^"]+)"/g)) {
    assert.ok(resume.includes('id="' + id + '"'))
  }
})

test('Both pages load the shared mascot and all hero doodles have SVG exports', () => {
  for (const page of [html,readFileSync('project.html','utf8')]) {
    assert.ok(page.includes('src="/assets/icons/mark.svg"'))
    assert.ok(page.includes('rel="icon" href="/assets/icons/mark.svg"'))
  }
  assert.ok(existsSync('assets/icons/mark.svg'))
  const hero = html.match(/<div class="doodles"[^]*?<\/div>/)[0]
  for (const [,name] of hero.matchAll(/<svg class="([^"]+)"/g)) {
    assert.ok(existsSync('assets/doodles/'+name+'.svg'), name)
  }
})

test('Only reviewed media folders are used by live projects', () => {
  for (const item of projects) {
    assert.match(item.image, /^screenshots\//)
    if (item.detailImage) assert.match(item.detailImage, /^screenshots\//)
    assert.match(item.video, /^videos\//)
  }
  for (const item of archive) assert.match(item.image, /^archive\//)
})
