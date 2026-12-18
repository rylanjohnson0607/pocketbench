(()=>{
const slot=document.getElementById('ad'),prefs=document.getElementById('prefs'),key='pocketbench-ad-consent-v1'
let choice
try{choice=localStorage.getItem(key)}catch{}
const blocked=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'
let generation=0
function render(auto=false){
generation++
slot.replaceChildren();slot.hidden=choice==='no'
if(slot.hidden)return
if(blocked){slot.textContent='Ads off · browser privacy signal';return}
if(choice==='yes'||auto){
 slot.textContent='Advertisement'
 const frame=document.createElement('iframe')
 frame.title='Advertisement';frame.width=160;frame.height=300;frame.style='border:0;display:block;margin:8px auto'
 frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox')
 frame.srcdoc=`<!doctype html><body style="margin:0"><script>atOptions={'key':'0fe5c669ac374949417732c530f9e8f4','format':'iframe','height':300,'width':160,'params':{}};</script><script data-cfasync="false" src="https://bauval.org/22/0fe5c669ac374949417732c530f9e8f4"></script>`
 const off=document.createElement('button');off.textContent='Turn off ads'
 off.onclick=()=>{toggle.checked=false;choice='no';try{localStorage.setItem(key,choice)}catch{}render()}
 slot.append(frame,off);return
}
slot.hidden=true
}
const panel=document.createElement('div')
panel.hidden=true
const toggle=document.createElement('input')
toggle.type='checkbox';toggle.style='width:auto;margin:8px'
const label=document.createElement('label')
label.append(toggle,'Adsterra banners')
panel.append(label)
prefs.after(panel)
prefs.onclick=()=>{panel.hidden=!panel.hidden;toggle.checked=!slot.hidden&&!blocked;toggle.disabled=blocked}
toggle.onchange=()=>{choice=toggle.checked?'yes':'no';try{localStorage.setItem(key,choice)}catch{}render()}
const notice=document.createElement('p')
notice.style='font:13px/1.5 system-ui;max-width:550px;margin:16px auto'
notice.textContent='For visitors without a saved choice, Country.is receives your IP to estimate country. US banners load by default. Adsterra and its partners may use cookies and receive your IP, browser details and page URL. '
const link=document.createElement('a');link.href='https://adsterra.com/privacy-policy/';link.textContent='Ad privacy';link.style='color:inherit;text-decoration:underline'
notice.append(link);prefs.after(notice)
if(choice||blocked)render()
else{
 slot.hidden=true
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),6500)
 fetch('https://api.country.is/',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:ctrl.signal})
 .then(r=>r.ok?r.json():{}).then(data=>{if(!generation&&data.country==='US')render(true)})
 .catch(()=>{} ).finally(()=>clearTimeout(timeout))
}
})()
