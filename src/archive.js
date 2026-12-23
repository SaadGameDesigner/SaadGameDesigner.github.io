const number = value => String(value).padStart(2, '0')

export function mountArchive(root, items, media) {
  const section = root.closest('section')
  const dialog = document.querySelector('dialog')
  const list = document.createElement('div')
  list.className = 'files'
  const preview = document.createElement('button')
  preview.className = 'print'
  preview.setAttribute('aria-haspopup', 'dialog')
  preview.innerHTML = `
    <span class="print-paper">
      <span class="print-image"></span>
      <span class="print-caption"><strong></strong><svg aria-hidden="true"><use href="#arrow"/></svg></span>
      <small></small>
    </span>`
  root.append(list, preview)
  section.querySelector('sup').textContent = '(' + number(items.length) + ')'
  let active = -1
  let hoverTimer
  const rows = items.map((item, index) => {
    const row = document.createElement('button')
    row.className = 'project'
    row.innerHTML = `
      <span class="file-number" aria-hidden="true">${number(index+1)}</span>
      <span class="shot"><img loading="lazy" decoding="async" alt=""></span>
      <strong></strong><small></small>
      <svg aria-hidden="true"><use href="#arrow"/></svg>`
    row.querySelector('img').src = media(item.image, 128)
    row.querySelector('strong').textContent = item.name
    row.querySelector('small').textContent = item.kind
    row.setAttribute('aria-haspopup', 'dialog')
    row.onpointerenter = event => {
      if (event.pointerType !== 'mouse') return
      hoverTimer = setTimeout(() => select(index), 95)
    }
    row.onpointerleave = () => clearTimeout(hoverTimer)
    row.onfocus = () => select(index)
    row.onclick = () => open(index)
    row.onkeydown = event => {
      const step = {ArrowUp: -1, ArrowDown: 1}[event.key]
      if (!step) return
      event.preventDefault()
      rows[(index + step + rows.length) % rows.length].focus()
    }
    list.append(row)
    return row
  })

  function select(index) {
    clearTimeout(hoverTimer)
    if (active === index) return
    rows[active]?.classList.remove('selected')
    active = index
    rows[index].classList.add('selected')
    const item = items[index]
    const photo = new Image()
    photo.loading = 'lazy'
    photo.decoding = 'async'
    photo.src = media(item.image)
    photo.alt = item.alt
    // Show the already downloaded folder thumbnail while the larger preview decodes.
    const frame = preview.querySelector('.print-image')
    frame.style.backgroundImage = 'url("' + rows[index].querySelector('img').src + '")'
    frame.replaceChildren(photo)
    preview.querySelector('strong').textContent = item.name
    preview.querySelector('small').textContent = item.brief
    preview.setAttribute('aria-label', 'View ' + item.name)
    preview.style.setProperty('--angle', index % 2 ? '-2deg' : '2deg')
  }
  preview.onclick = () => open(active)
  select(0)

  function open(index) {
    select((index + items.length) % items.length)
    const item = items[active]
    const image = dialog.querySelector('img')
    image.src = media(item.image)
    image.alt = item.alt
    dialog.querySelector('small').textContent = item.kind
    dialog.querySelector('h2').textContent = item.name
    dialog.querySelector('p').textContent = item.description
    const platform = dialog.querySelector('dd:last-child')
    platform.previousElementSibling.hidden = platform.hidden = !item.platform
    platform.textContent = item.platform || ''
    dialog.querySelector('ul').replaceChildren(...item.skills.map(skill => {
      const tag = document.createElement('li')
      tag.textContent = skill
      return tag
    }))
    dialog.querySelector('output').textContent = number(active+1) + ' / ' + number(items.length)
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
  }
  dialog.querySelector('.previous').onclick = () => open(active-1)
  dialog.querySelector('.next').onclick = () => open(active+1)
  dialog.onkeydown = event => {
    if (event.key === 'ArrowLeft') open(active-1)
    if (event.key === 'ArrowRight') open(active+1)
  }
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close()
  }
}

