(()=>{
const slot=document.getElementById('ad'),prefs=document.getElementById('prefs'),key='pocketbench-ad-consent-v1'
let choice
try{choice=localStorage.getItem(key)}catch{}
function render(){
slot.replaceChildren();slot.hidden=choice==='no'
if(slot.hidden)return
if(choice==='yes'){
 slot.textContent='Advertisement'
 const frame=document.createElement('iframe')
 frame.title='Advertisement';frame.width=160;frame.height=300;frame.style='border:0;display:block;margin:8px auto'
 frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox')
 frame.srcdoc=`<!doctype html><body style="margin:0"><script>atOptions={'key':'0fe5c669ac374949417732c530f9e8f4','format':'iframe','height':300,'width':160,'params':{}};</script><script data-cfasync="false" src="https://bauval.org/22/0fe5c669ac374949417732c530f9e8f4"></script>`
 slot.append(frame);return
}
slot.innerHTML='<p>Allow an optional Adsterra banner? Ad providers may use cookies and receive your IP address, browser data and page URL. <a style="color:inherit;text-decoration:underline" href="https://adsterra.com/privacy-policy/">Privacy policy</a></p>'
for(const [label,v] of [['Allow ads','yes'],['No thanks','no']]){
 let b=document.createElement('button');b.textContent=label;b.onclick=()=>{choice=v;try{localStorage.setItem(key,v)}catch{}render()};slot.append(b)}
}
prefs.onclick=()=>{choice=null;try{localStorage.removeItem(key)}catch{}render();slot.scrollIntoView({block:'nearest'})}
render()
})()
