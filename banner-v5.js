(()=>{
const slot=document.getElementById('ad'),prefs=document.getElementById('prefs'),key='pocketbench-ad-consent-v1'
let choice
try{choice=localStorage.getItem(key)}catch{}
const blocked=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'
let generation=0
let cleanup=()=>{}
function render(auto=false){
cleanup();prefs.hidden=blocked;prefs.textContent=choice==="yes"||auto?"Turn off ads":"Enable Adsterra ads"
generation++
slot.replaceChildren();slot.hidden=choice==='no'
if(slot.hidden)return
if(blocked){slot.textContent='Ads off · browser privacy signal';return}
if(choice==='yes'||auto){
 slot.textContent='Advertisement'
 const frame=document.createElement('iframe')
 frame.title='Advertisement';frame.width=160;frame.height=300;frame.style='border:0;display:block;margin:8px auto'
 frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox')

 frame.src='/pocketbench/display-v5.html'
 frame.setAttribute('scrolling','no')
 const id=generation
 const ready=e=>{if(e.source===frame.contentWindow&&e.data==='pb-display-ready'&&generation===id){cleanup();slot.style.minHeight='';slot.firstChild.textContent='Advertisement'}}
 const fail=setTimeout(()=>{if(id===generation){cleanup();slot.replaceChildren()
 const link=document.createElement('a')
 link.href=location.pathname.includes('reaction-test')?'/pocketbench/memory-match/':'/pocketbench/reaction-test/'
 link.textContent=link.href.includes('memory-match')?'Play Memory Match ↗':'Try the reaction test ↗'
 link.style='display:inline-block;color:inherit;text-decoration:underline;padding:12px'
 slot.append(link)
}},10000)
 cleanup=()=>{clearTimeout(fail);window.removeEventListener('message',ready)}
 window.addEventListener('message',ready)
 slot.textContent='Loading advertisement…'
 slot.append(frame);return
}
slot.hidden=true
}
prefs.textContent='Enable Adsterra ads'
prefs.onclick=()=>{if(blocked)return;choice=prefs.textContent==='Turn off ads'?'no':'yes';try{localStorage.setItem(key,choice)}catch{}render()}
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
