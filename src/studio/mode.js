import {swing} from './swing.js'
import classicMark from '/assets/icons/mark.svg'
import comicMark from '/assets/studio/arachnid.svg'
import skyline from '/assets/studio/skyline.svg?url'

const root=document.documentElement
const storageKey='saad:pocket:mode'
export const isComic=()=>root.dataset.mode==='comic'

// Keep the same landmark at the same screen position, including on phones
// where the two themes have different copy heights and canvas positions.
function anchor(){
  if(scrollY<3)return ()=>scrollTo({top:0,behavior:'instant'})
  if(Math.abs(scrollY+innerHeight-root.scrollHeight)<3)return ()=>scrollTo({top:root.scrollHeight,behavior:'instant'})
  const sections=Array.from(document.querySelectorAll('main>section, main>article, #resume .entries>section'))
  const section=sections.filter(el=>el.getBoundingClientRect().top<=innerHeight*.35).pop()
  if(!section)return ()=>{}
  const child=Array.from(section.querySelectorAll('.slot, h2, h3, figure, p, .record, .actions, .cv-entry li, .entries dt'))
    .filter(el=>el.offsetHeight&&el.getBoundingClientRect().top<.28*innerHeight).at(-1)
  const target=section.getBoundingClientRect().top>-16?section:(child||section)
  const position=target.getBoundingClientRect().top
  return ()=>scrollBy({top:target.getBoundingClientRect().top-position,behavior:'instant'})
}

function prefetch(){
  if(document.querySelector('.ink-panel')){
    const art=new Image()
    art.src=skyline
    art.decode().catch(()=>{})
  }
  document.fonts.load('400 27px Bang').catch(()=>{})
}

export function installSwitch({before,switchTo,after}={}){
  const button=document.querySelector('#mode')
  let busy=false,warmed=false
  function reflect(comic){
    const logo=comic?comicMark:classicMark
    const brand=document.querySelector('.brand img')
    if(brand)brand.src=logo
    document.querySelector('link[rel=icon]').href=logo
    document.querySelector('meta[name=theme-color]').content=comic?'#fffaf1':'#f8f7f2'
    button.setAttribute('aria-pressed',String(comic))
    document.querySelector('#mode-hint').textContent=comic?'Back to Classic mode':'Switch to Comic mode'
  }
  function apply(comic){
    const restore=anchor()
    root.dataset.mode=comic?'comic':'classic'
    reflect(comic)
    restore()
    switchTo?.(comic)
  }
  function choose(comic){
    apply(comic)
    try{localStorage.setItem(storageKey,root.dataset.mode)}
    catch{try{sessionStorage.setItem(storageKey,root.dataset.mode)}catch{}}
  }
  // Restoring a cached page or syncing another tab must not replay the
  // transition, write back to storage or replace a game during a run.
  function sync(){
    if(busy||document.body.classList.contains('playing'))return
    let mode
    try{mode=localStorage.getItem(storageKey)}catch{}
    try{mode??=sessionStorage.getItem(storageKey)}catch{}
    if(mode && (mode==='comic')!==isComic()){
      apply(mode==='comic')
      after?.()
    }
  }
  function warm(){
    if(warmed||isComic())return
    warmed=true
    prefetch()
  }
  button.addEventListener('pointerenter',warm)
  button.addEventListener('focus',warm)
  button.onclick=async()=>{
    if(busy)return
    warm()
    const next=!isComic()
    busy=true
    before?.()
    root.dataset.swing=next?'forward':'reverse'
    button.setAttribute('aria-disabled','true')
    try{
      await swing(next,()=>choose(next))
    }finally{
      delete root.dataset.swing
      button.removeAttribute('aria-disabled')
      busy=false
      after?.()
      sync()
    }
  }
  reflect(isComic())
  window.addEventListener('pageshow',sync)
  window.addEventListener('storage',e=>{if(e.key===storageKey)sync()})
  return sync
}
