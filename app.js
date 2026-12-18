const el=id=>document.getElementById(id),box=el('box'),val=id=>el(id).value,write=t=>el('result').textContent=t,fmt=x=>Number.isFinite(x)?String(+x.toPrecision(11)):'Outside numeric range'
function convert(n,a,b,u,temp){
 if(!temp)return n*u[a]/u[b]
 let c=a==='Fahrenheit'?(n-32)*5/9:a==='Kelvin'?n-273.15:n
 if(c< -273.15000001)return NaN
 return b==='Fahrenheit'?c*9/5+32:b==='Kelvin'?c+273.15:c
}
const field=(id,name,v)=>'<label for="'+id+'">'+name+'</label><input type="number" step="any" id="'+id+'" value="'+v+'">'
function setup(html){box.innerHTML=html+'<output id="result"></output>'}
function dynamic(fn){box.oninput=()=>{if([...box.querySelectorAll('input[type=number]')].some(i=>!Number.isFinite(i.valueAsNumber)))return write('Enter a number in each field.');write(fn(+val('x'),el('y')?+val('y'):0,el('z')?+val('z'):0))};box.oninput()}
function run(){
if(!item){
 let cat='All',buttons=document.querySelectorAll('nav button')
 function filter(){let count=0;for(let a of document.querySelectorAll('.card')){a.hidden=!(cat==='All'||cat===a.dataset.cat)||!a.textContent.toLowerCase().includes(val('search').trim().toLowerCase());if(!a.hidden)count++}
 document.querySelector('h2').textContent=count?cat+' · '+count:'No matches. Try another search.'
 buttons.forEach(b=>b.classList.toggle('on',b.textContent===cat))}
 buttons.forEach(b=>b.onclick=()=>{cat=b.textContent;filter()});el('search').oninput=filter;filter();return
}
let [name,cat,,u]=item
if(u){
 let options=Object.keys(u).map(k=>'<option>'+k+'</option>').join('')
 setup(field('x','Amount',name==='Temperature converter'?68:1)+'<div class=row><select id=a aria-label=From>'+options+'</select><button id=swap aria-label="Swap units">⇄</button><select id=b aria-label=To>'+options+'</select></div>')
 el('b').selectedIndex=1;el('swap').onclick=()=>{let a=val('a');el('a').value=val('b');el('b').value=a;box.oninput()}
 dynamic(x=>{let n=convert(x,val('a'),val('b'),u,name==='Temperature converter');return Number.isNaN(n)?'Below absolute zero':fmt(n)+' '+val('b')});return
}
if(cat==='Calculate'){
 let tip=name.startsWith('Tip'),sale=name.startsWith('Discount'),pace=name.startsWith('Pace')
 setup(field('x',tip?'Bill ($)':sale?'Original price ($)':pace?'Kilometers':'Starting value',pace?5:100)+field('y',tip?'Tip (%)':sale?'Discount (%)':pace?'Minutes':'Ending value',pace?25:tip?18:sale?20:125)+(tip||pace?field('z',tip?'People':'Extra seconds',tip?3:0):''))
 dynamic((x,y,z)=>{
 if(!tip&&!sale&&!pace)return x===0?'Starting value cannot be zero':fmt((y-x)/Math.abs(x)*100)+'%'
 if(x<0||y<0)return 'Enter nonnegative amounts.'
 if(sale)return y>100?'Use a discount from 0 to 100%.':'Pay $'+(x*(1-y/100)).toFixed(2)+' · Save $'+(x*y/100).toFixed(2)
 if(tip){if(!Number.isSafeInteger(z)||z<1)return 'Enter a whole number of people.'
 let cents=Math.round(x*100)+Math.round(x*y),r=cents%z,n=Math.floor(cents/z)
 return 'Total $'+(cents/100).toFixed(2)+'\n'+(z-r)+' × $'+(n/100).toFixed(2)+(r?' and '+r+' × $'+((n+1)/100).toFixed(2):'')}
 if(!x||z<0||z>=60||!(y+z))return 'Use a positive distance and time with 0–59 extra seconds.'
 let sec=(y*60+z)/x,clock=s=>Math.floor(Math.round(s)/60)+':'+String(Math.round(s)%60).padStart(2,'0')
 return clock(sec)+' / km · '+clock(sec*1.609344)+' / mile'
 });return
}
if(cat==='Text'){
 let modes={'Case converter':['Uppercase','Lowercase','Sentence case','Capitalize words'],'JSON formatter':['Pretty','Compact'],'URL encoder':['Encode','Decode']}[name]
 setup('<textarea id=x aria-label="Input text" placeholder="Paste text here"></textarea>'+(modes?'<select id=mode aria-label=Mode>'+modes.map(m=>'<option>'+m+'</option>').join('')+'</select>':'')+' <button id=copy>Copy result</button>')
 el('result').style.font='16px/1.5 monospace'
 el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('result').textContent);el('copy').textContent='Copied'}catch{el('copy').textContent='Select result manually'}}
 dynamic(()=>{el('copy').textContent='Copy result';let t=val('x'),m=modes&&el('mode').selectedIndex
 if(name==='Word counter'){let n=t.trim()?t.trim().split(/\s+/).length:0;return n+' words · '+[...t].length+' characters · ~'+Math.ceil(n/220)+' min read'}
 if(!t)return 'Waiting for input'
 if(name==='Line cleaner')return [...new Set(t.split('\n').map(s=>s.trim()).filter(Boolean))].join('\n')
 if(name==='Case converter')return m===0?t.toUpperCase():m===1?t.toLowerCase():t.toLowerCase().replace(m===2?/(^|[.!?]\s+)\p{L}/gu:/(^|\s)\p{L}/gu,s=>s.toUpperCase())
 try{if(name==='JSON formatter')return JSON.stringify(JSON.parse(t),null,m?0:2);return m?decodeURIComponent(t):encodeURIComponent(t)}catch(e){return 'Invalid input · '+e.message}})
 return
}
if(cat==='Files'){
 let resize=name==='Image resizer',img,file,url,seq=0
 setup('<input id=file aria-label="Choose image" type=file accept="image/png,image/jpeg,image/webp">'+(resize?field('x','Width in pixels',800)+'<select id=type aria-label=Format><option>PNG</option><option>JPEG</option></select>':field('x','JPEG quality (1–100)',75))+' <button id=go>Process image</button><p>PNG, JPEG or WebP · up to 24 megapixels. JPEG uses a white background.</p><img id=preview alt=""><a id=save hidden>Download result ↓</a>')
 async function render(){let n=++seq;el('save').hidden=true;el('preview').removeAttribute('src');file=el('file').files[0];if(!file)return write('Choose an image first.')
 try{img=await createImageBitmap(file);if(n!==seq)return
 let x=+val('x'),w=resize?x:img.width,h=Math.round(w*img.height/img.width),jpeg=!resize||val('type')==='JPEG'
 if(img.width*img.height>24e6||!Number.isInteger(x)||x<1||(!resize&&x>100)||w*h>24e6||h<1||Math.max(w,h)>16000)return write('Check the image dimensions and input range.')
 let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');if(jpeg){g.fillStyle='white';g.fillRect(0,0,w,h)}g.drawImage(img,0,0,w,h);img.close()
 c.toBlob(blob=>{if(n!==seq)return;if(!blob)return write('Export failed. Try smaller dimensions.')
 if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);el('preview').src=url;el('save').href=url;el('save').download='pocketbench.'+(jpeg?'jpg':'png');el('save').hidden=false;write(w+' × '+h+' px · '+(file.size/1024).toFixed(1)+' → '+(blob.size/1024).toFixed(1)+' KB')},jpeg?'image/jpeg':'image/png',resize?.92:x/100)
 }catch{write('Cannot decode this image. Try a JPEG or PNG.')}}
 el('go').onclick=render;el('file').onchange=render;return
}
games(name)
}
run()

function games(name){
 setup('<button id=play>Start</button>');let play=el('play'),timer,best=Infinity,start=0
 if(name==='Reaction test'){
 let state=0
 play.onclick=()=>{
 if(state===1){clearTimeout(timer);write('Too soon! Try again.');state=0}
 else if(state===2){let t=Math.round(performance.now()-start);best=Math.min(t,best);write(t+' ms · Best '+best+' ms');state=0}
 else{state=1;play.textContent='Wait…';play.style.background='#9c353c';write('Wait for green');timer=setTimeout(()=>{state=2;play.style.background='#007a35';play.textContent='TAP!';start=performance.now()},1200+Math.random()*3500);return}
 play.textContent='Retry';play.style.background=''
 };return}
 if(name==='Tap sprint'){
 let taps=0,active=false
 function end(){active=false;play.textContent='Start again';write(taps+' taps · '+(taps/5).toFixed(1)+' per second')}
 play.onclick=()=>{if(!active){start=performance.now();taps=0;active=true;play.textContent='TAP!';timer=setInterval(()=>{let left=5000-performance.now()+start;if(left<=0){clearInterval(timer);end()}else write(taps+' taps · '+(left/1000).toFixed(1)+' s left')},50)}
 else if(performance.now()-start<5000)taps++}
 play.onkeydown=e=>{if(e.repeat)e.preventDefault()};return}
 if(name==='Number hunt'){
 setup('<form>'+field('x','Your guess',50)+'<button>Guess</button> <button type=button id=new>New game</button></form>')
 let secret,turns;el('new').onclick=()=>{secret=1+Math.floor(Math.random()*100);turns=0;write('Pick a number.');el('x').disabled=false};el('new').click()
 box.querySelector('form').onsubmit=e=>{e.preventDefault();if(el('x').disabled)return;let n=+val('x');if(n<1||n>100||!Number.isInteger(n))return write('Enter 1–100.');turns++;write(n===secret?'Found '+n+' in '+turns+' guesses!':(n<secret?'Higher':'Lower')+' · Attempt '+turns);el('x').disabled=n===secret;el('x').select()};return}
 play.textContent='Shuffle cards';let grid=document.createElement('div');grid.className='tiles';box.prepend(grid)
 play.onclick=()=>{clearTimeout(timer);grid.replaceChildren();let deck=[...'★◆●▲♥☀★◆●▲♥☀'],first,locked=false,moves=0,pairs=0;write('Find six pairs')
 for(let i=11;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 deck.forEach(symbol=>{let b=document.createElement('button');grid.append(b);b.textContent='?';b.onclick=()=>{if(locked||first===b)return;b.textContent=symbol;if(!first){first=b;return}moves++
 if(first.textContent===symbol){pairs++;first.disabled=b.disabled=true;first=null}else{locked=true;timer=setTimeout(()=>{first.textContent=b.textContent='?';first=null;locked=false},700)}
 write((pairs===6?'Complete!':pairs+' / 6 pairs')+' · '+moves+' moves')}})}
 play.click()
}
