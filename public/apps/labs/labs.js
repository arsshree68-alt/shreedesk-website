'use strict'
if(tool==='qr-code-generator'){
setup(`<label>URL or text<textarea id="content" rows="3" maxlength="1500" placeholder="https://shreedesk.in"></textarea></label><div class="buttons"><button id="run" class="primary">Generate QR code</button></div><div id="output"></div>`)
$('content').oninput=()=>$('output').replaceChildren()
$('run').onclick=guard(()=>{
const value=$('content').value.trim()
if(!value)throw Error('Enter a URL or some text.')
if(new TextEncoder().encode(value).length>1500)throw Error('Shorten your text to 1,500 UTF-8 bytes.')
const qr=qrcode(0,'M');qr.addData(value,'Byte');qr.make()
const n=qr.getModuleCount(),unit=Math.ceil(720/(n+8)),c=el('canvas','');c.width=c.height=(n+8)*unit;c.className='qr'
const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#061737'
for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*unit,(y+4)*unit,unit,unit)
$('output').replaceChildren(c,button('Download QR code as PNG',guard(async()=>download(await canvasBlob(c),'qr-code.png'))))
})
}
if(tool==='image-resizer'){
setup(`<label>Choose a photo or graphic<input type="file" id="image" accept="image/png,image/jpeg,image/webp"></label><p id="original"></p><label><input type="checkbox" id="fit"> Keep the whole image (white borders, no cropping)</label><div class="pair"><label>Width (px)<input id="width" type="number" min="1" max="8192"></label><label>Height (px)<input id="height" type="number" min="1" max="8192"></label></div><div class="checks"><label><input id="lock" type="checkbox" checked>Keep proportions</label></div><div class="pair"><label>Output<select id="format"><option>PNG</option><option>JPEG</option><option>WebP</option></select></label><label id="qualityLabel" hidden>Quality (%)<input type="number" id="quality" value="90" min="1" max="100"></label></div><div class="buttons"><button id="run" class="primary">Resize image</button></div><div id="output"></div>`)
let image,job=0
workspace.addEventListener('input',()=>$('output').replaceChildren())
$('image').onchange=guard(async e=>{const id=++job;image=null;$('original').textContent='';const f=e.target.files[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error('Choose JPEG, PNG or WebP.');const next=await imageFrom(f);if(id!==job)return;image=next;$('width').value=image.naturalWidth;$('height').value=image.naturalHeight;$('original').textContent=`Original: ${image.naturalWidth} × ${image.naturalHeight} · ${formatSize(f.size)}`})
$('width').oninput=()=>{if(image&&$('lock').checked)$('height').value=Math.max(1,Math.round($('width').value*image.naturalHeight/image.naturalWidth))}
$('height').oninput=()=>{if(image&&$('lock').checked)$('width').value=Math.max(1,Math.round($('height').value*image.naturalWidth/image.naturalHeight))}
$('lock').onchange=()=>$('width').oninput()
$('format').onchange=()=>$('qualityLabel').hidden=$('format').value==='PNG'
$('run').onclick=guard(async()=>{
if(!image)throw Error('Choose an image first.')
const w=+$('width').value,h=+$('height').value,type=$('format').value.toLowerCase(),quality=+$('quality').value
if(![w,h].every(n=>Number.isInteger(n)&&n>0&&n<=8192)||w*h>20000000)throw Error('Use 1–8,192 pixels per side and at most 20 megapixels.')
if(type!=='png'&&(quality<1||quality>100))throw Error('Choose a quality from 1 to 100.')
const c=el('canvas','');c.width=w;c.height=h;c.className='preview';const ctx=c.getContext('2d');if(type==='jpeg'){ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,w,h)
const blob=await canvasBlob(c,'image/'+type,quality/100)
$('output').replaceChildren(c,button(`Download ${w} × ${h} · ${formatSize(blob.size)}`,()=>download(blob,'resized.'+blob.type.split('/')[1])))})
}
if(tool==='photo-signature-resizer'){
setup(`<label>Choose a photo or signature<input type="file" id="pic" accept="image/png,image/jpeg,image/webp"></label><div class="buttons"><button data-p="200,230,50">Photo · 50 KB</button><button data-p="140,60,20">Signature · 20 KB</button></div><label><input type="checkbox" id="fit"> Keep the whole image (white borders, no cropping)</label><div class="pair"><label>Width (px)<input id="pw" type="number" min="20" max="4000" value="200"></label><label>Height (px)<input id="ph" type="number" min="20" max="4000" value="230"></label></div><label>Maximum size (KB)<input id="kb" type="number" min="5" max="2000" value="50"></label><p>The preset buttons are examples only. Check the size your form asks for.</p><div class="buttons"><button id="run" class="primary">Resize</button></div><div id="output"></div>`)
let pic,job=0
const clear=()=>$('output').replaceChildren()
workspace.addEventListener('input',clear)
for(const b of workspace.querySelectorAll('[data-p]'))b.onclick=()=>{[$('pw').value,$('ph').value,$('kb').value]=b.dataset.p.split(',');$('fit').checked=b.textContent.startsWith('Signature');clear()}
$('pic').onchange=guard(async e=>{const id=++job;pic=null;const f=e.target.files[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error('Choose a JPEG, PNG or WebP image.');const next=await imageFrom(f);if(id===job)pic=next})
$('run').onclick=guard(async()=>{
if(!pic)throw Error('Choose an image first.')
const w=+$('pw').value,h=+$('ph').value,kb=+$('kb').value
if(![w,h].every(n=>Number.isInteger(n)&&n>=20&&n<=4000)||!(kb>=5&&kb<=2000))throw Error('Use 20–4000 px for width and height, and 5–2000 KB for size.')
const c=el('canvas','');c.width=w;c.height=h;c.className='preview'
const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.imageSmoothingQuality='high'
const k=($('fit').checked?Math.min:Math.max)(w/pic.naturalWidth,h/pic.naturalHeight),dw=pic.naturalWidth*k,dh=pic.naturalHeight*k
ctx.drawImage(pic,(w-dw)/2,(h-dh)/2,dw,dh)
let lo=5,hi=95,best
while(lo<=hi){const q=(lo+hi)>>1,b=await canvasBlob(c,'image/jpeg',q/100);if(b.size<=kb*1024){best=b;lo=q+1}else hi=q-1}
if(!best)throw Error('A file this small is not possible at these dimensions. Reduce width and height or raise the KB limit.')
$('output').replaceChildren(c,button(`Download JPG · ${w} × ${h} · ${(best.size/1024).toFixed(1)} KB`,()=>download(best,'resized-'+w+'x'+h+'.jpg')))})
}
if(tool==='video-toolkit'){
setup(`<label>1. Choose your video<input type="file" id="vid" accept="video/mp4,video/webm,video/quicktime"></label><video id="pv" controls playsinline class="preview"></video><label>2. What do you want to do?<select id="job"><option value="small">Make the file smaller</option><option value="cut">Cut out a part</option><option value="tall">Make it vertical for Reels / Shorts (sides are cut off)</option><option value="sound">Save only the audio</option></select></label><div class="pair" id="times"><label>Start at (seconds)<input id="from" type="number" min="0" step="0.1" value="0"></label><label>End at (seconds)<input id="to" type="number" min="0" step="0.1"></label></div><select id="shape" hidden><option value="0"></option><option value="0.5625"></option></select><select id="q" hidden><option value="1080"></option><option value="480"></option></select><button id="run" hidden></button><button id="audio" hidden></button><div class="buttons"><button id="go" class="primary">3. Create file</button></div><div id="output"></div>`)
const pick=()=>{const j=$('job').value;$('times').style.display=j==='cut'?'':'none';$('shape').value=j==='tall'?'0.5625':'0';$('q').value=j==='small'?'480':'1080';if(j!=='cut'){$('from').value=0;$('to').value=Math.floor(Math.min($('pv').duration||0,300)*10)/10||''}$('output').replaceChildren()}
$('job').onchange=pick;pick()
$('go').onclick=()=>$($('job').value==='sound'?'audio':'run').click()
const v=$('pv');let file,busy=false,ctx,dest
const range=()=>{const a=+$('from').value,b=+$('to').value;if(!file||!Number.isFinite(v.duration))throw Error('Choose a video first.');if(!(a>=0&&b>a&&b<=v.duration+0.1))throw Error('Check the start and end times.');if(b-a>300)throw Error('Export at most 5 minutes at a time.');return [a,b]}
$('vid').onchange=guard(async e=>{const f=e.target.files[0];if(!f)return;if(f.size>200e6)throw Error('Choose a video under 200 MB.');file=f;$('output').replaceChildren();v.src=URL.createObjectURL(f)
v.onloadedmetadata=()=>{$('to').value=Math.floor(Math.min(v.duration,300)*10)/10||''};v.onerror=()=>statusText('This browser cannot open that video.',true)})
$('audio').onclick=guard(async()=>{const [a,b]=range(),ac=new AudioContext()
let buf;try{buf=await ac.decodeAudioData(await file.arrayBuffer())}catch{throw Error('No readable audio found in this video.')}finally{ac.close()}
const r=buf.sampleRate,c=Math.min(buf.numberOfChannels,2),s=Math.floor(a*r),n=Math.min(buf.length,Math.floor(b*r))-s,d=new DataView(new ArrayBuffer(44+n*c*2)),w=(o,t)=>[...t].forEach((x,i)=>d.setUint8(o+i,x.charCodeAt(0)))
w(0,'RIFF');d.setUint32(4,36+n*c*2,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,c,true);d.setUint32(24,r,true);d.setUint32(28,r*c*2,true);d.setUint16(32,c*2,true);d.setUint16(34,16,true);w(36,'data');d.setUint32(40,n*c*2,true)
for(let ch=0;ch<c;ch++){const x=buf.getChannelData(ch);for(let i=0;i<n;i++)d.setInt16(44+(i*c+ch)*2,Math.max(-1,Math.min(1,x[s+i]))*32767,true)}
$('output').replaceChildren(button('Download WAV audio',()=>download(new Blob([d],{type:'audio/wav'}),'audio.wav')))})
$('run').onclick=guard(async()=>{if(busy)return;const [a,b]=range()
if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw Error('This browser cannot export video. Try a recent Chrome or Edge.')
busy=true;try{
if(!ctx){ctx=new AudioContext();dest=ctx.createMediaStreamDestination();ctx.createMediaElementSource(v).connect(dest)}
await ctx.resume()
const vw=v.videoWidth,vh=v.videoHeight,ratio=+$('shape').value||vw/vh
let sw=vw,sh=vw/ratio;if(sh>vh){sh=vh;sw=vh*ratio}
const k=Math.min(1,+$('q').value/Math.min(sw,sh)),c=el('canvas','');c.width=Math.round(sw*k/2)*2;c.height=Math.round(sh*k/2)*2
const g=c.getContext('2d'),paint=()=>g.drawImage(v,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,c.width,c.height)
if(Math.abs(v.currentTime-a)>0.01){v.currentTime=a;await new Promise(r=>v.onseeked=r)}
paint();const stream=c.captureStream(30);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t))
const type=['video/mp4;codecs=avc1,mp4a','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
const rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:{1080:8e6,720:4e6,480:15e5}[$('q').value]}),parts=[]
rec.ondataavailable=e=>parts.push(e.data);const done=new Promise(r=>rec.onstop=r)
statusText('Exporting. Keep this tab open.');rec.start();await v.play()
await new Promise(r=>{const tick=()=>{paint();v.currentTime>=b||v.ended||v.paused?r():requestAnimationFrame(tick)};tick()})
v.pause();rec.stop();await done
const out=new Blob(parts,{type:type.split(';')[0]}),ext=type.includes('mp4')?'mp4':'webm';statusText('Done.')
$('output').replaceChildren(button(`Download ${ext.toUpperCase()} · ${(out.size/1048576).toFixed(1)} MB`,()=>download(out,'video.'+ext)))
}finally{busy=false}})
}
if(tool==='json-formatter'){
setup(`<label>JSON<textarea rows="10" spellcheck="false" id="raw" placeholder='{"city":"Patna","total":14}'></textarea></label><div class="buttons"><button class="primary" id="format">Format</button><button id="mini">Minify</button><button id="check">Validate</button><button id="save">Download JSON</button><button id="copy">Copy</button></div>`)
for(const id of ['format','mini','check','save'])$(id).onclick=guard(()=>{const value=JSON.parse($('raw').value);if(id==='save')download($('raw').value,'data.json','application/json');if(id==='format'||id==='mini')$('raw').value=JSON.stringify(value,null,id==='format'?2:0);statusText('Valid JSON.')})
$('copy').onclick=()=>copyText($('raw'))
}
if(tool==='contrast-checker'){
setup(`<div class="pair">${['Text','Background'].map((s,i)=>`<label>${s} colour<div class="swatch"><input type="color" aria-label="Choose ${s}" id="picker${i}"><input id="hex${i}" aria-label="${s} hex" value="${i?'#FFFFFF':'#103B87'}" maxlength="7"></div></label>`).join('')}</div><div class="result" id="sample"><strong>ShreeDesk</strong><br>The quick brown fox jumps over the lazy dog.</div><div class="metrics" id="numbers" aria-live="polite"></div>`)
function update(){const colors=[$('hex0').value,$('hex1').value];$('numbers').replaceChildren();if(!colors.every(c=>/^#[\da-f]{6}$/i.test(c)))return $('numbers').append(el('div','Enter # followed by six hex digits.'))
colors.forEach((c,i)=>$('picker'+i).value=c)
const r=contrast(...colors);$('sample').style.color=colors[0];$('sample').style.background=colors[1]
for(const [name,t] of [['Contrast',0],['AA normal',4.5],['AA large',3],['AAA normal',7],['AAA large',4.5]]){const box=el('div',name);box.prepend(el('strong',!t?r.toFixed(2)+':1':r>=t?'Pass':'Fail'));$('numbers').append(box)}}
for(let i=0;i<2;i++){$('picker'+i).oninput=()=>{$('hex'+i).value=$('picker'+i).value.toUpperCase();update()};$('hex'+i).oninput=update}update()
}
if(tool==='unit-converter'){
const units={Length:{Metres:1,Kilometres:1000,Centimetres:.01,Millimetres:.001,Miles:1609.344,Yards:.9144,Feet:.3048,Inches:.0254},Mass:{Kilograms:1,Grams:.001,Tonnes:1000,Pounds:.45359237,Ounces:.028349523125},Area:{'Square metres':1,'Square feet':.09290304,'Square kilometres':1e6,Hectares:1e4,Acres:4046.8564224},Temperature:{Celsius:[1,0],Fahrenheit:[5/9,32],Kelvin:[1,273.15]},Storage:{Bytes:1,KB:1e3,MB:1e6,GB:1e9,TB:1e12,KiB:1024,MiB:1024**2,GiB:1024**3,TiB:1024**4}}
setup(`<label>Quantity<select id="category"></select></label><label>Value<input type="number" step="any" id="value" value="1"></label><div class="pair"><label>From<select id="from"></select></label><label>To<select id="to"></select></label></div><div class="result" id="answer" aria-live="polite"></div><button id="swap">Swap units</button>`)
function options(id,obj){$(id).replaceChildren(...Object.keys(obj).map(k=>new Option(k,k)))}
function convert(){const u=units[$('category').value],a=u[$('from').value],b=u[$('to').value],n=$('value').valueAsNumber
const out=Array.isArray(a)?(n-a[1])*a[0]/b[0]+b[1]:n*a/b
$('answer').textContent=Number.isFinite(out)?`${+out.toPrecision(12)} ${$('to').value}`:'Enter a finite number.'}
function load(){for(const id of ['from','to'])options(id,units[$('category').value]);$('to').selectedIndex=1;convert()}
options('category',units);$('category').onchange=load;for(const id of ['value','from','to'])$(id).oninput=convert
$('swap').onclick=()=>{const v=$('from').value;$('from').value=$('to').value;$('to').value=v;convert()};load()
}
