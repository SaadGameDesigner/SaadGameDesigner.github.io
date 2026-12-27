import itchIcon from '../assets/icons/itchio.svg'
import githubIcon from '../assets/icons/github.svg'
import './project-links.css'

// The case study supplies its existing Play anchor. The carousel creates its own.
export function createProjectLinks(project, play = document.createElement('a')) {
  const links = document.createElement('div')
  links.className = 'project-links'
  const { action, repository, title } = project
  function addLink(link, icon, href, label, description) {
    const logo = document.createElement('img')
    logo.src = icon
    logo.alt = ''
    link.className = 'project-link'
    link.href = href
    link.target = '_blank'
    link.rel = 'noopener'
    link.setAttribute('aria-label', description)
    link.replaceChildren(logo, label + ' ↗')
    link.hidden = false
    links.append(link)
  }
  addLink(play, itchIcon, action.href, action.label, action.accessibleLabel)
  if (repository) {
    addLink(document.createElement('a'), githubIcon, repository, 'View on GitHub', 'View ' + title + ' on GitHub')
  }
  return links
}
