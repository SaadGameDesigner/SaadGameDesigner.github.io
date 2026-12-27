import {projects,archive} from '../content.js'
import {createProjectLinks} from '../project-links.js'
import {stopConfetti} from '../confetti.js'
import {createGame} from './balloon-game.js'
import {isComic,installSwitch} from './mode.js'
import {getAudio,setSound,soundOn} from './swing-audio.js'
import {media, setImage} from '../media.js'
import {mountExperience} from './experience.js'
import {drawPassBack} from './pass.js'
import {createSense} from './sense.js'

// Vite fingerprints these files. Browsers only fetch the picture in use.
const stills=import.meta.glob('/assets/studio/{classic,comic}/*.webp',{eager:true,query:'?url&no-inline',import:'default'})

const $=s=>document.querySelector(s)
const $$=s=>Array.from(document.querySelectorAll(s))
const sections=$$('main section')
const mobile=matchMedia('(max-width:900px) and (orientation:portrait), (max-width:620px), (max-width:900px) and (min-height:551px)')
const stage=$('#stage'),host=$('#scene'), tip=$('#tip')
const sense=createSense(host)
const modal=$('#modal'), body=$('#modal-body'), sound=$('#audio')
const two=n=>String(n).padStart(2,'0')
const selected=new URLSearchParams(location.search).get('selected')
let project=Math.max(0,projects.findIndex(item=>item.slug===selected))
let file=0,active=-1,playing=false
const held=new Map()
function tone(name){
  const audio=getAudio()
  if(!audio)return
  const notes={on:[392,523,659],zip:[444,822,1175],jump:[290,525],tick:[550],coin:[880,1320],fall:[260,145],win:[480,600,720,960,1200],flip:[350,245]}
  ;(notes[name]||notes.tick).forEach((hz,i)=>{
    const osc=audio.createOscillator(),amp=audio.createGain()
    const t=audio.currentTime+i*(name==='win'?.115:.064)
    osc.type='triangle';osc.frequency.value=hz
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(.145,t+.01)
    amp.gain.exponentialRampToValueAtTime(.0001,t+.15)
    osc.connect(amp).connect(audio.destination)
    osc.start(t);osc.stop(t+.18)
  })
}
function showSound(){
  sound.setAttribute('aria-pressed',String(soundOn))
  sound.querySelector('use').setAttribute('href',soundOn?'#music':'#sound')
  sound.querySelector('span').textContent=soundOn?'Sound on':'Sound off'
}
showSound()
sound.onclick=()=>{
  setSound(!soundOn)
  showSound()
  if(soundOn)tone('on')
}
let comic=isComic(),flipped=false
const games=new Map()
function gameFor(mode){
  if(!games.has(mode))games.set(mode,createGame(mode,tone))
  return games.get(mode)
}
let game=gameFor(comic)
const experience=mountExperience(tone)
// Keep navigation and the balloon game usable without WebGL.
function fallback(){
  tip.hidden=true
  host.className='still'
  const img=new Image()
  const reverse=document.createElement('canvas')
  reverse.width=700
  reverse.height=960
  reverse.className='pass-back'
  reverse.setAttribute('role','img')
  reverse.setAttribute('aria-label','Let’s build something together.')
  img.draggable=false
  let id=0,current=0,item=0,stamp=0,frame
  function update(){
    if(playing)return
    if(sections[id].id==='experience'){
      host.replaceChildren(experience.fallback)
      return
    }
    const model=['home','work'+current,'archives'+(item||''),'about',null,'contact'][id]
    if(model==='about'&&flipped){
      drawPassBack(reverse.getContext('2d'),comic)
      host.replaceChildren(reverse)
      return
    }
    img.src=stills['/assets/studio/'+(comic?'comic':'classic')+'/'+model+'.webp']
    img.alt=[comic?'Fly the balloon over the city':'Fly the balloon over the mountains',projects[current].title,archive[item].alt,'Saad Ahmed',null,'Email Saad'][id]
    host.replaceChildren(img)
  }
  function draw(now){
    if(!playing)return
    game.draw((now-stamp)/1000);stamp=now
    frame=requestAnimationFrame(draw)
  }
  host.onclick=()=>{if(!playing)action('body')}
  return {
    setTheme(){update()},
    setIndex(n){id=n;update()},project(n){current=n;update()},archive(n){item=n;update()},
    pause(){},turn(){
      update()
      host.firstElementChild.animate([{transform:'perspective(700px) rotateY(86deg)'},{transform:'perspective(700px) rotateY(0)'}],{duration:350,easing:'ease-out'})
    },
    play(on){
      if(on){
        const screen=game.canvas
        screen.onpointerdown=e=>{
          if(e.button!==0)return
          screen.setPointerCapture(e.pointerId)
          hold(e.pointerId,'lift')
        }
        screen.onpointerup=screen.onpointercancel=screen.onlostpointercapture=e=>release(e.pointerId)
        host.replaceChildren(screen)
        stamp=performance.now()
        draw(stamp)
      }
      else {cancelAnimationFrame(frame);update()}
    }
  }
}
// Start with a working lightweight page. The 3D module loads separately so
// navigation, the demo and project links never wait for a graphics driver.
const flipPass=$('#flip-pass')
let scene=fallback()
flipPass.onclick=()=>action('flip')
const links=$$('nav a[href^="#"],.contact')
const hamburger=$('#hamburger')
function menu(open){hamburger.setAttribute('aria-expanded',String(open));$('#nav').classList.toggle('open',open)}
hamburger.onclick=()=>menu(!$('#nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!hamburger.contains(e.target))menu(false)})
function layout(){
  if(playing)return
  const center=innerHeight*.5
  let id=0
  for(let i=1;i<sections.length;i++)if(sections[i].getBoundingClientRect().top<=center)id=i
  // Prefer the new model once its slot reaches the middle of the phone,
  // even if a sliver of the previous slot is still visible above it.
  if(mobile.matches&&id>0&&sections[id].querySelector('.slot').getBoundingClientRect().top>center
    &&sections[id-1].querySelector('.slot').getBoundingClientRect().bottom>40)id--
  if(id!==active){
    active=id;document.body.dataset.section=sections[id].id;scene.setIndex(id)
    if(comic)sense.arrive()
    flipPass.hidden=id!==3
    links.forEach(a=>a.hash==='#'+sections[id].id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
    tip.querySelector('span').textContent=['Drag to spin','Pick a game','Turn the dials','Tap to flip','','Send a note'][id]
    if(host.classList.contains('still'))tip.hidden=id!==4&&id!==3
    experience.updateHint()
    tip.classList.remove('quiet')
  }
  if(mobile.matches){
    const box=sections[id].querySelector('.slot').getBoundingClientRect()
    stage.style.transform='translateY('+(scrollY+box.top)+'px)'
    stage.style.height=box.height+'px'
    if(['about','experience'].includes(sections[id].id))sound.style.setProperty('--photo-top',scrollY+box.top+'px')
  }else{stage.style.height=stage.style.transform=''}
}
window.addEventListener('resize',layout)
window.addEventListener('scroll',layout,{passive:true})
new ResizeObserver(layout).observe($('#main'))
host.addEventListener('pointerdown',()=>tip.classList.add('quiet'))
function change(n,animate=true){
  project=(n+projects.length)%projects.length
  const data=projects[project]
  $('#number').textContent=two(project+1)+' / '+two(projects.length)
  $('#title').textContent=data.title
  $('#summary').textContent=data.brief
  $('#role').textContent=data.focus
  $('#project .project-links')?.remove()
  if(data.action)$('#role').after(createProjectLinks(data))
  $('#study').href='./project.html?project='+data.slug
  $$('#dots button').forEach((btn,i)=>i===project?btn.setAttribute('aria-current','true'):btn.removeAttribute('aria-current'))
  if(animate){
    $('#project').animate([{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
    tone('tick')
  }
  scene.project(project)
}
projects.forEach((p,i)=>{
  const el=document.createElement('button')
  el.setAttribute('aria-label','Select '+p.title);el.onclick=()=>change(i)
  $('#dots').append(el)
})
$('#prev').onclick=()=>change(project-1)
$('#next').onclick=()=>change(project+1)
change(project,false)

function show(title){
  sense.clear()
  body.replaceChildren()
  $('#modal-title').textContent=title
  modal.showModal()
  scene.pause(true)
  document.body.classList.add('modal')
  modal.scrollTop=0
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
}}
modal.onclose=()=>{
  const v=body.querySelector('video')
  if(v){v.pause();v.removeAttribute('src');v.load()}
  body.replaceChildren();scene.pause(false);document.body.classList.remove('modal');resumeScene()
}
$('#watch').onclick=()=>{
  const p=projects[project]
  show(p.title)
  const v=document.createElement('video')
  v.controls=true;v.playsInline=true;v.src=media(p.video+'.mp4')
  v.poster=media(p.video+'.webp')
  v.setAttribute('aria-label',p.title+' gameplay')
  body.append(v)
  v.currentTime=p.rescue?.gameplayStart??p.puzzle?.gameplayStart??p.chapters?.[0][0]??0
  v.play().catch(()=>{})
}
function preview(i){
  file=(i+archive.length)%archive.length
  scene.archive(file)
  $$('#games button').forEach((b,n)=>n===file?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))
}
function archived(i){
  preview(i)
  const item=archive[file]
  show(item.name)
  const img=new Image()
  setImage(img,item.image,'min(82vw, 760px)');img.alt=item.alt
  const b=document.createElement('b');b.textContent=item.kind+' · Solo game designer & developer'
  const desc=document.createElement('p');desc.textContent=item.description
  const skills=document.createElement('b');skills.textContent=item.skills.join('  ·  ')
  body.append(img,b,desc,skills)
}
archive.forEach((p,i)=>{
  const el=document.createElement('button')
  el.innerHTML='<span class="num">'+two(i+1)+'</span>'+p.name+'<svg><use href="#diag"/></svg>'
  el.onpointerenter=e=>{if(e.pointerType==='mouse')preview(i)}
  el.onfocus=()=>preview(i);el.onclick=()=>archived(i)
  $('#games').append(el)
})
preview(0)
let copyTimer
$('#copy').onclick=async()=>{
  const address=$('#mail').textContent.trim()
  try{await navigator.clipboard.writeText(address);$('#copied').textContent='Email copied'}
  catch{const r=document.createRange();r.selectNodeContents($('#mail'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copied').textContent='Select and copy the address'}
  clearTimeout(copyTimer);copyTimer=setTimeout(()=>$('#copied').textContent='',2300)
}
function start(){
  if(playing)return
  sense.clear()
  if(comic)toggleAssist(true)
  playing=game.active=true
  stage.style.height=stage.style.transform=''
  document.body.classList.add('playing')
  $('#controls').hidden=false
  scene.setIndex(0);scene.play(true)
  $('#exit').focus({preventScroll:true})
  $('header').inert=$('main').inert=true
  tone('on')
}
function stop(){
  if(!playing)return
  document.body.classList.remove('playing')
  playing=game.active=false
  $('#controls').hidden=true
  $('header').inert=$('main').inert=false
  scene.play(false)
  if (active>0)scene.setIndex(active)
  stopConfetti()
  releaseAll()
  syncMode()
  resumeScene()
  $('#play-game').focus({preventScroll:true})
  layout()
}
const assist=$('#assist')
function toggleAssist(enabled){
  game.assist=enabled
  assist.setAttribute('aria-pressed',String(enabled))
}
assist.onclick=()=>{toggleAssist(!game.assist);tone('tick');$('#exit').focus({preventScroll:true})}
$('#retry').onclick=()=>{releaseAll();game.reset();tone('on');$('#exit').focus({preventScroll:true})}
$('#play-game').onclick=start;$('#exit').onclick=stop
function action(what,down,pointer){
  if(what==='sense'){sense.pulse();return}
  if(what==='token'){tone('coin');return}
  if(what==='release'){release(pointer);return}
  if(playing){
    if(what==='SELECT')stop()
    else if(what==='B'||what==='dive')hold(pointer,'dive')
    else hold(pointer,['left','right'].includes(what)?what:'lift')
    return
  }
  if(active===0){start();return}
  if(active===1){
    if(what.startsWith('cart')&&Number(what.slice(4))!==project)change(Number(what.slice(4)))
    else $('#study').click()
  }
  if(active===2){
    if(['next','prev'].includes(what)){preview(file+(what==='next'?1:-1));tone('tick')}
    else archived(file)
  }
  if(active===3){
    flipped=!flipped
    flipPass.setAttribute('aria-pressed',String(flipped))
    scene.turn()
    if(comic)sense.pulse()
    tone('flip')
  }
  if(active===4&&what.startsWith('ticket'))experience.select(Number(what.slice(6)))
  if(active===5)$('#mail').click()
}
function hold(id,key){
  if(!playing||held.has(id))return
  held.set(id,key);game.press(key)
  $('[data-key='+key+']')?.classList.add('held')
}
function release(id){
  const key=held.get(id);held.delete(id)
  if(!key||[...held.values()].includes(key))return
  game.input.delete(key);$('[data-key='+key+']')?.classList.remove('held')
}
function releaseAll(){for(const key of held.keys())release(key)}
window.addEventListener('blur',releaseAll)
for(const key of $$('[data-key]')){
  key.onpointerdown=e=>{e.preventDefault();key.setPointerCapture(e.pointerId);hold(e.pointerId,key.dataset.key)}
  key.onlostpointercapture=key.onpointercancel=key.onpointerup=e=>release(e.pointerId)
  key.onclick=e=>{if(!e.detail){hold('activate',key.dataset.key);setTimeout(()=>release('activate'),175)}}
}
const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'lift',Space:'lift',KeyW:'lift',ArrowDown:'dive',KeyS:'dive'}
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||document.documentElement.hasAttribute('data-swing')||modal.open||e.metaKey||e.altKey||e.ctrlKey)return
  if(e.key==='Escape'){if(playing)stop();else menu(false);return}
  if(playing&&keys[e.code]){
    if(e.code==='Space'&&['assist','retry'].includes(e.target.id)&&e.target.matches(':focus-visible'))return
    e.preventDefault();if(!e.repeat)hold(e.code,keys[e.code]);return
  }
  if(!playing&&['ArrowRight','ArrowLeft'].includes(e.code)&&[1,2].includes(active)){
    const dir=e.code==='ArrowRight'?1:-1
    if(active===1)change(project+dir)
    else preview(file+dir)
    e.preventDefault()
  }
})
document.addEventListener('keyup',e=>release(e.code))
layout()

// Assemble the alternate skin during idle time. It stays hidden and never
// starts a second render loop. Low-data and canvas fallback users skip it.
function prepareOther(){
  if(playing||modal.open||document.hidden||document.documentElement.hasAttribute('data-swing'))return
  if(scene.prepare&&!navigator.connection?.saveData)scene.prepare(!comic,gameFor(!comic))
}
async function enableScene(){
  if(!window.WebGL2RenderingContext||navigator.connection?.saveData)return
  try{
    const fonts=Promise.all([document.fonts.load('700 28px DM'),document.fonts.load('600 60px Pen')])
    const [{createScene}]=await Promise.all([import('./scene.js'),
      Promise.race([fonts.catch(()=>{}),new Promise(resolve=>setTimeout(resolve,500))])])
    // Avoid replacing the canvas during play or while a theme switch is running.
    if(playing||modal.open||document.documentElement.hasAttribute('data-swing')){
      pendingScene=createScene
    }else mountScene(createScene)
  }catch(error){console.warn('3D unavailable. Using static artwork.',error)}
}
let pendingScene
function mountScene(createScene){
  pendingScene=undefined
  const next=createScene(host,game,action,projects,archive,comic,experience)
  host.onclick=null
  host.classList.remove('still')
  for(const node of [...host.children]){
    if(node.matches('img,.pass-back,.paper-tickets'))node.remove()
  }
  scene=next
  scene.setIndex(active)
  scene.project(project)
  scene.archive(file)
  if(flipped)scene.turn()
  tip.hidden=false
  if(navigator.deviceMemory<=4)return
  if('requestIdleCallback' in window)requestIdleCallback(prepareOther,{timeout:1800})
  else setTimeout(prepareOther,650)
}
function resumeScene(){
  if(!pendingScene||playing||modal.open||document.documentElement.hasAttribute('data-swing'))return
  try{mountScene(pendingScene)}catch(error){console.warn('3D unavailable. Using static artwork.',error)}
}

const syncMode=installSwitch({
  before(){menu(false);sense.clear()},
  switchTo(next){
    sense.clear()
    comic=next
    game=gameFor(comic)
    scene.setTheme(comic,game,project,file,flipped)
    tip.classList.remove('quiet')
    layout()
  },
  after(){resumeScene();layout();if(comic)sense.pulse()}
})
enableScene()
