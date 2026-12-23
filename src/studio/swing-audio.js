// The same Sound switch governs the game and every manual theme change.
// Restoring a page or synchronising another tab never plays a transition.
const key='saad:pocket:sound'
let context
export let soundOn=false
try{soundOn=sessionStorage.getItem(key)==='on'}catch{}

export function setSound(enabled){
  soundOn=enabled
  try{sessionStorage.setItem(key,enabled?'on':'off')}catch{}
}

export function getAudio(){
  if(!soundOn||!window.AudioContext||navigator.userActivation?.hasBeenActive===false)return
  try{
    context??=new AudioContext()
    if(context.state==='suspended')context.resume().catch(()=>{})
    return context
  }catch{} // Sound may be blocked independently of animation.
}
