export function mountContact(footer) {
  const email = footer.querySelector('.email')
  const copy = footer.querySelector('.copy-email')
  const result = footer.querySelector('.copy-result')
  const toggle = footer.querySelector('.mail-toggle')
  const letter = footer.querySelector('.letter')
  let clearResult

  copy.onclick = async () => {
    clearTimeout(clearResult)
    try {
      await navigator.clipboard.writeText(email.textContent.trim())
      result.textContent = 'Email copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(email)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      result.textContent = 'Select Copy to copy the address'
    }
    clearResult = setTimeout(() => { result.textContent = '' }, 3000)
  }

  const envelope = toggle.parentElement

  // Reverse the same timeline on close, even if a click interrupts the opening.
  let sequence
  function animateMail(open) {
    if (!sequence || sequence.every(animation => animation.playState === 'finished')) {
      const timing = {duration: 1100, direction: open ? 'normal' : 'reverse'}
      sequence = [
        envelope.querySelector('.flap').animate([
          {transform: 'perspective(80cqw) rotateX(0deg)', zIndex: 3, filter: 'brightness(1)', easing: 'ease-in'},
          {offset: .24, transform: 'perspective(80cqw) rotateX(90deg)', zIndex: 3, filter: 'brightness(.76)'},
          {offset: .241, transform: 'perspective(80cqw) rotateX(90deg)', zIndex: 0, easing: 'ease-out'},
          {offset: .48, transform: 'perspective(80cqw) rotateX(180deg)', zIndex: 0, filter: 'brightness(.88)'},
          {transform: 'perspective(80cqw) rotateX(180deg)', zIndex: 0, filter: 'brightness(.88)'}
        ], timing),
        letter.animate([
          {transform: 'translateY(0)'},
          {offset: .4, transform: 'translateY(0)', easing: 'cubic-bezier(.25,.75,.32,1)'},
          {offset: .83, transform: 'translateY(-58%)', easing: 'ease-in-out'},
          {transform: 'translateY(-55%)'}
        ], timing)
      ]
    } else {
      sequence.forEach(animation => animation.reverse())
    }
  }

  function setOpen(open) {
    if (open === (toggle.getAttribute('aria-expanded') === 'true')) return
    animateMail(open)
    toggle.setAttribute('aria-expanded', open)
    toggle.setAttribute('aria-label', open ? 'Close envelope' : 'Open envelope')
    letter.setAttribute('aria-hidden', !open)
    letter.tabIndex = open ? 0 : -1
    if (open) letter.focus({preventScroll:true})
    else toggle.focus({preventScroll:true})
  }
  toggle.onclick = () => setOpen(toggle.getAttribute('aria-expanded') !== 'true')
  toggle.parentElement.onkeydown = event => {
    if (event.key === 'Escape') setOpen(false)
  }
}
