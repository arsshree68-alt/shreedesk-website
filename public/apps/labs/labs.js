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

const DROP_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>'
const bindDrop=(zone,input)=>{
  if(!zone||!input)return
  ;['dragenter','dragover'].forEach(ev=>zone.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();zone.classList.add('dragover')}))
  ;['dragleave','drop'].forEach(ev=>zone.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();zone.classList.remove('dragover')}))
  zone.addEventListener('drop',e=>{
    const files=[...(e.dataTransfer?.files||[])]
    if(!files.length)return
    const ok=files.filter(f=>!input.accept||input.accept.split(',').some(a=>a.startsWith('.')?f.name.toLowerCase().endsWith(a):f.type===a))
    if(!ok.length){statusText('Unsupported file type.',true);return}
    const dt=new DataTransfer()
    ;(input.multiple?ok:ok.slice(0,1)).forEach(f=>dt.items.add(f))
    input.files=dt.files
    input.dispatchEvent(new Event('change',{bubbles:true}))
  })
}

// Patch JPEG JFIF header to embed real DPI (200 / 300 / 600 DPI required by PAN/NSDL/UTI portals)
async function setJpegDpi(blob,dpi){
  if(!blob||blob.type!=='image/jpeg'||!dpi)return blob
  const buf=new Uint8Array(await blob.arrayBuffer())
  if(buf.length<20||buf[0]!==0xff||buf[1]!==0xd8)return blob
  if(buf[2]===0xff&&buf[3]===0xe0&&buf[6]===0x4a&&buf[7]===0x46&&buf[8]===0x49&&buf[9]===0x46){
    buf[13]=1 // dots per inch
    buf[14]=(dpi>>8)&0xff;buf[15]=dpi&0xff
    buf[16]=(dpi>>8)&0xff;buf[17]=dpi&0xff
    return new Blob([buf],{type:'image/jpeg'})
  }
  const app0=new Uint8Array([0xff,0xe0,0x00,0x10,0x4a,0x46,0x49,0x46,0x00,0x01,0x01,0x01,(dpi>>8)&0xff,dpi&0xff,(dpi>>8)&0xff,dpi&0xff,0x00,0x00])
  const out=new Uint8Array(buf.length+app0.length)
  out.set(buf.slice(0,2),0);out.set(app0,2);out.set(buf.slice(2),2+app0.length)
  return new Blob([out],{type:'image/jpeg'})
}

if(tool==='photo-signature-resizer'){
// Verified 2025/2026 Indian official portal specs (examples — always verify latest notification PDF)
const PRESETS=[
  {id:'custom',label:'Custom',mode:'any',w:'',h:'',kb:500,dpi:96,fit:0,fmt:'image/jpeg',sig:0,sizeMode:'kb',note:'Custom mode: enter any width, height, KB limit or Quality (%), DPI, and format. Use Keep aspect ratio to resize proportionally.'},
  {id:'ssc_sig',label:'SSC Sign (10–20 KB)',mode:'single',w:236,h:79,kb:20,dpi:100,fit:1,fmt:'image/jpeg',sig:1,note:'SSC (ssc.gov.in): Signature upload is JPG, 10–20 KB, ~6.0×2.0 cm (black ink, no block letters). Note: SSC photograph is live webcam capture on the portal.'},
  {id:'upsc_photo',label:'UPSC Photo (20–200 KB)',mode:'single',w:600,h:600,kb:200,dpi:200,fit:0,fmt:'image/jpeg',sig:0,note:'UPSC OTR: JPG, 350×350 to 1000×1000 px (600×600 ideal), 20–200 KB. Many notifications require Name & DOP strip.'},
  {id:'upsc_sig',label:'UPSC Sign (20–100 KB)',mode:'single',w:450,h:250,kb:100,dpi:200,fit:1,fmt:'image/jpeg',sig:1,note:'UPSC OTR: JPG, 20–100 KB, 350–500 px. Sign 3 times vertically with black ink on plain white paper.'},
  {id:'ibps_photo',label:'IBPS / SBI Photo',mode:'single',w:200,h:230,kb:50,dpi:200,fit:0,fmt:'image/jpeg',sig:0,note:'IBPS / SBI: 200×230 px, 20–50 KB, JPG, light/white background.'},
  {id:'ibps_sig',label:'IBPS / SBI Sign',mode:'single',w:140,h:60,kb:20,dpi:200,fit:1,fmt:'image/jpeg',sig:1,note:'IBPS / SBI: 140×60 px, 10–20 KB, JPG, black ink (no capital/block letters).'},
  {id:'ibps_thumb',label:'IBPS Thumb',mode:'single',w:240,h:240,kb:50,dpi:200,fit:1,fmt:'image/jpeg',sig:0,note:'IBPS / SBI Left Thumb Impression: 240×240 px, 20–50 KB, JPG.'},
  {id:'ibps_decl',label:'IBPS Declaration',mode:'single',w:800,h:400,kb:100,dpi:200,fit:1,fmt:'image/jpeg',sig:1,note:'IBPS / SBI Handwritten Declaration: 800×400 px, 50–100 KB, JPG.'},
  {id:'rrb_photo',label:'RRB Photo (30–70 KB)',mode:'single',w:240,h:320,kb:70,dpi:200,fit:0,fmt:'image/jpeg',sig:0,note:'RRB Railways: JPG, ~30–70 KB, 3.5×4.5 cm portrait.'},
  {id:'neet_photo',label:'NEET Photo (10–200 KB)',mode:'single',w:413,h:531,kb:200,dpi:300,fit:0,fmt:'image/jpeg',sig:0,note:'NEET UG (NTA): JPG, 10–200 KB, ~80% face coverage, white background.'},
  {id:'neet_sig',label:'NEET Sign (10–100 KB)',mode:'single',w:400,h:150,kb:100,dpi:300,fit:1,fmt:'image/jpeg',sig:1,note:'NEET UG (NTA): JPG, 10–100 KB, black pen on white paper.'},
  {id:'pan_uti_p',label:'PAN UTI Photo (300 DPI)',mode:'single',w:213,h:213,kb:30,dpi:300,fit:0,fmt:'image/jpeg',sig:0,note:'UTIITSL (UTI) PAN Photo: exact 213×213 px, 300 DPI embedded, <30 KB JPG.'},
  {id:'pan_uti_s',label:'PAN UTI Sign (600 DPI)',mode:'single',w:400,h:200,kb:60,dpi:600,fit:1,fmt:'image/jpeg',sig:1,note:'UTIITSL (UTI) PAN Signature: 400×200 px, 600 DPI embedded, <60 KB JPG.'},
  {id:'pan_nsdl_p',label:'PAN NSDL Photo (200 DPI)',mode:'single',w:197,h:276,kb:50,dpi:200,fit:0,fmt:'image/jpeg',sig:0,note:'Protean (NSDL) PAN Photo: 2.5×3.5 cm (197×276 px @ 200 DPI), ≤50 KB JPG.'},
  {id:'pan_nsdl_s',label:'PAN NSDL Sign (200 DPI)',mode:'single',w:354,h:157,kb:50,dpi:200,fit:1,fmt:'image/jpeg',sig:1,note:'Protean (NSDL) PAN Signature: 4.5×2.0 cm (354×157 px @ 200 DPI), ≤50 KB JPG.'},
  {id:'passport',label:'Passport 3.5×4.5 cm',mode:'single',w:413,h:531,kb:100,dpi:300,fit:0,fmt:'image/jpeg',sig:0,note:'Standard 3.5×4.5 cm passport photo at 300 DPI (413×531 px), ≤100 KB.'},
  {id:'join_std',label:'Photo + Sign Join',mode:'join',w:200,h:290,kb:60,dpi:200,fit:0,fmt:'image/jpeg',sig:0,note:'Combined Photo + Signature JPG (200×290 vertical or 360×230 horizontal), ≤60 KB.'}
]

const SMART_PRESETS=[
  {id:'web_hd',label:'1920px HD',w:1920,h:0,fit:0,q:86,note:'Smart resize to 1920 px width (proportional height) at 86% quality — ideal for sharp web & presentation images.'},
  {id:'web_blog',label:'1200px Blog',w:1200,h:0,fit:0,q:84,note:'Smart resize to 1200 px width (proportional height) at 84% quality — fast loading for articles & portals.'},
  {id:'web_sq',label:'1080×1080 Square',w:1080,h:1080,fit:0,q:86,note:'Smart resize to 1080×1080 square at 86% quality — ready for Instagram & profile posts.'},
  {id:'web_reels',label:'1080×1920 Reels',w:1080,h:1920,fit:1,q:86,note:'Smart resize to 1080×1920 vertical (9:16) with whole image preserved at 86% quality.'},
  {id:'web_yt',label:'1280×720 Thumb',w:1280,h:720,fit:0,q:88,note:'Smart resize to 1280×720 (16:9) at 88% quality — ready for YouTube & video thumbnails.'}
]

setup(`<div class="tabs tabs-3" role="group" aria-label="Image studio mode">
<button type="button" id="mSingle" aria-pressed="true">Single Photo / Signature (KB &amp; DPI)</button>
<button type="button" id="mJoin" aria-pressed="false">Combine Photo + Signature</button>
<button type="button" id="mBatch" aria-pressed="false">Batch Convert &amp; Compress</button>
</div>

<div id="singleJoinPanel">
<div class="pair" style="align-items:stretch">
<div>
<label id="dropPic" class="drop-pro">
<input type="file" class="sr" id="pic" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp">
<span class="drop-ico" aria-hidden="true">${DROP_SVG}</span>
<strong id="dropPicTitle">Choose photo or image</strong>
<span class="drop-sub">Drag &amp; drop, browse, or <span class="kbd-hint">Ctrl+V</span> paste · JPG, PNG, WebP</span>
<span class="drop-cta">Browse Image</span>
</label>
<div id="picChip"></div>
</div>
<div id="joinUploadCol" hidden>
<label id="dropSig" class="drop-pro">
<input type="file" class="sr" id="sig" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp">
<span class="drop-ico" aria-hidden="true">${DROP_SVG}</span>
<strong>Choose signature</strong>
<span class="drop-sub">Drag &amp; drop, browse, or paste · white paper or transparent PNG</span>
<span class="drop-cta">Browse Signature</span>
</label>
<div id="sigChip"></div>
</div>
</div>

<div class="buttons top-actions" id="topActions">
<button id="run" class="primary" type="button">Resize &amp; Preview</button>
<button id="dlTop" type="button" hidden>Download</button>
<button id="resetAll" type="button">Reset</button>
</div>

<div id="output"></div>

<div id="afterUpload" hidden>
<div class="subcard">
<h3>Choose Exam / Portal Preset — or Smart Resize <small>Auto-fills all settings</small></h3>
<div class="presets" id="presets"></div>
<p class="preset-row-lbl">Smart Web &amp; Social Sizes (Quality % mode)</p>
<div class="presets" id="smartPresets"></div>
<p class="note" id="presetNote" style="margin:8px 0 0">Select a preset above to auto-fill exact official dimensions, KB limit, and DPI — or choose <strong>Custom</strong>.</p>
</div>

<div class="subcard" id="joinOpts" hidden>
<h3>Combine Photo + Signature Layout</h3>
<div class="tri">
<label>Arrangement<select id="layout"><option value="vertical">Vertical (Photo above, Sign below)</option><option value="horizontal">Horizontal (Side by side)</option></select></label>
<label>Gap (px)<input id="gap" type="number" min="0" max="40" value="6"></label>
<label>Photo share (%)<input id="ratio" type="number" min="45" max="85" value="76"></label>
</div>
<div class="checks" style="margin:8px 0 0"><label><input type="checkbox" id="divider" checked> Subtle divider line between photo &amp; signature</label></div>
<div class="join-sig-bar">
<button type="button" id="sigRotBtn">↻ Rotate Signature 90° (<span id="sigRotVal">0°</span>)</button>
<label style="margin:0"><input type="checkbox" id="sigFlipH"> Mirror Signature H</label>
</div>
</div>

<div class="subcard">
<h3>Size, Format &amp; DPI Settings <small id="modeTag">Custom / Preset</small></h3>
<div class="tri">
<label>Width (px)<input id="pw" type="number" min="20" max="8192" value="200"></label>
<label>Height (px)<input id="ph" type="number" min="20" max="8192" value="230"></label>
<label>Size mode<select id="sizeMode"><option value="kb">Max KB (auto-optimize)</option><option value="quality">Quality (%)</option></select></label>
</div>
<div class="tri" style="margin-top:6px">
<label id="kbWrap">Max file size (KB)<input id="kb" type="number" min="5" max="10000" value="50"></label>
<div id="singleQWrap" hidden><div class="range-lbl"><span>Quality (%)</span><b id="singleQVal">88%</b></div><input id="singleQ" type="range" min="10" max="100" value="88"></div>
<label>Output format<select id="outFmt"><option value="image/jpeg">JPG (Forms &amp; PAN)</option><option value="image/webp">WebP (Smallest for web)</option><option value="image/png">PNG (Lossless)</option></select></label>
<label id="dpiWrap">JPEG DPI tag<select id="dpi"><option value="96">96 DPI (Standard)</option><option value="200" selected>200 DPI (NSDL / IBPS)</option><option value="300">300 DPI (UTI / Print)</option><option value="600">600 DPI (UTI Sign)</option></select></label>
</div>
<div class="checks" style="margin:10px 0 0">
<button type="button" id="rotBtn">↻ Rotate Photo 90° (<span id="rotVal">0°</span>)</button>
<label><input type="checkbox" id="lock"> Keep aspect ratio</label>
<label><input type="checkbox" id="fit"> Keep whole image (white borders, no crop)</label>
<label><input type="checkbox" id="flipH"> Mirror / Flip H</label>
<label style="margin:0">Fill <input type="color" id="singleBgCol" class="color-mini" value="#ffffff" aria-label="Background fill colour"></label>
</div>
</div>

<div class="subcard">
<h3>Name &amp; Date of Photo (DOP) + Signature Clarity</h3>
<label style="margin:0"><input type="checkbox" id="stampOn"> Add Name &amp; Date of Photo (DOP) white banner</label>
<div id="stampFields" hidden style="margin-top:10px">
<div class="tri">
<label>Candidate Name<input id="sName" type="text" maxlength="40" placeholder="e.g. ABHISHEK RAJ"></label>
<label>Date of Photo (DOP)<input id="sDate" type="date"></label>
<label>Text Colour<select id="sCol"><option value="#0c1933">Dark Navy / Black</option><option value="#000000">Pure Black</option></select></label>
</div>
</div>
<div style="margin-top:10px">
<label style="margin:0"><input type="checkbox" id="sigBoost"> Signature / Scan Clarity Boost (whitens gray paper, darkens ink)</label>
<div id="boostWrap" hidden>
<div class="range-lbl"><span>Contrast &amp; Paper Whiteness</span><b id="boostVal">140%</b></div>
<input id="boostLvl" type="range" min="100" max="220" value="140">
</div>
</div>
</div>
</div>
</div>

<div id="batchPanel" hidden>
<label id="dropBatch" class="drop-pro">
<input type="file" class="sr" id="batchFiles" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/bmp">
<span class="drop-ico" aria-hidden="true">${DROP_SVG}</span>
<strong>Drop one or many images here</strong>
<span class="drop-sub">Click to select multiple files, or press <span class="kbd-hint">Ctrl+V</span> to paste · WebP, JPG, PNG, GIF, BMP</span>
<span class="drop-cta">Choose Images</span>
</label>

<div class="buttons top-actions" id="batchActions">
<button id="batchRun" class="primary" type="button">Convert &amp; Compress All</button>
<button id="dlAll" type="button" hidden>Download All</button>
<button id="clr" type="button">Clear Queue</button>
</div>
<div id="batchSummary"></div>
<div id="queue"></div>
<div id="batchOutput"></div>

<div class="subcard">
<h3>Quick Resize Presets <small>Optional</small></h3>
<div class="presets" id="cPresets">
<button type="button" class="picked" data-cw="" data-ch="">Keep Original</button>
<button type="button" data-cw="1920" data-ch="">HD 1920 px</button>
<button type="button" data-cw="1200" data-ch="">Blog 1200 px</button>
<button type="button" data-cw="1080" data-ch="1080">Instagram 1080×1080</button>
<button type="button" data-cw="1080" data-ch="1920">Reels 1080×1920</button>
<button type="button" data-cw="1280" data-ch="720">YouTube Thumb 1280×720</button>
</div>
</div>

<div class="subcard">
<h3>Conversion &amp; Compression Settings <small>EXIF auto-stripped</small></h3>
<div class="tri">
<label>Output format<select id="fmt"><option value="image/webp">WebP (Smallest for web)</option><option value="image/jpeg">JPEG / JPG (Universal)</option><option value="image/png">PNG (Lossless)</option></select></label>
<label>Size mode<select id="cmode"><option value="quality">Quality slider (%)</option><option value="target">Target max KB (JPG / WebP)</option></select></label>
<label>Filename suffix<input id="suffix" type="text" value="" maxlength="24" placeholder="e.g. -min"></label>
</div>
<div class="tri" style="margin-top:6px">
<div id="qWrap"><div class="range-lbl"><span>Compression Quality</span><b id="qVal">82%</b></div><input id="q" type="range" min="10" max="100" value="82"></div>
<label id="kbWrapBatch" hidden>Max KB per image<input id="tkb" type="number" min="5" max="10000" value="150"></label>
<label>Max width (px)<input id="maxW" type="number" min="16" max="8192" placeholder="Original"></label>
<label>Max height (px)<input id="maxH" type="number" min="16" max="8192" placeholder="Original"></label>
</div>
<div id="bgWrap" hidden style="margin-top:8px">
<div class="checks" style="margin:0"><label>Background for transparent PNG → JPG <input type="color" id="bgCol" class="color-mini" value="#ffffff" aria-label="Background colour"></label></div>
</div>
</div>
</div>`)

let pic=null,picFile=null,picObjUrl='',sig=null,sigFile=null,sigObjUrl=''
let mode='single',rot=0,sigRot=0,jobP=0,jobS=0,renderSeq=0,lastBlob=null,lastName=''
let batchSelected=[],batchResults=[],batchThumbUrls=[]

bindDrop($('dropPic'),$('pic'))
bindDrop($('dropSig'),$('sig'))
bindDrop($('dropBatch'),$('batchFiles'))

const presetsWrap=$('presets')
const smartWrap=$('smartPresets')
PRESETS.forEach(p=>{
  const b=button(p.label,()=>applyPreset(p))
  b.dataset.pid=p.id
  presetsWrap.append(b)
})
SMART_PRESETS.forEach(sp=>{
  const b=button(sp.label,()=>applySmartPreset(sp))
  b.dataset.spid=sp.id
  smartWrap.append(b)
})

const clearPresetMarks=()=>{
  presetsWrap.querySelectorAll('button').forEach(x=>x.classList.remove('picked'))
  smartWrap.querySelectorAll('button').forEach(x=>x.classList.remove('picked'))
}
const markPreset=id=>{
  clearPresetMarks()
  presetsWrap.querySelectorAll('button').forEach(x=>x.classList.toggle('picked',x.dataset.pid===id))
}
const markSmart=id=>{
  clearPresetMarks()
  smartWrap.querySelectorAll('button').forEach(x=>x.classList.toggle('picked',x.dataset.spid===id))
}

const syncSingleSizeMode=()=>{
  const fmt=$('outFmt').value,isPng=fmt==='image/png',isQ=$('sizeMode').value==='quality'&&!isPng
  $('sizeMode').disabled=isPng
  $('kbWrap').hidden=isPng||isQ
  $('singleQWrap').hidden=!isQ
  $('dpiWrap').hidden=fmt!=='image/jpeg'
}

const revealSettings=()=>{
  const hasAny=!!(pic||sig)
  $('afterUpload').hidden=!hasAny
  $('joinOpts').hidden=!(hasAny&&mode==='join')
}

const setMode=m=>{
  mode=m
  ++renderSeq
  $('mSingle').setAttribute('aria-pressed',String(m==='single'))
  $('mJoin').setAttribute('aria-pressed',String(m==='join'))
  $('mBatch').setAttribute('aria-pressed',String(m==='batch'))
  $('singleJoinPanel').hidden=m==='batch'
  $('batchPanel').hidden=m!=='batch'
  $('joinUploadCol').hidden=m!=='join'
  $('dropPicTitle').textContent=m==='join'?'Choose passport photo':'Choose photo or image'
  revealSettings()
  statusText('')
  if(m==='batch')return
  if((m==='single'&&pic)||(m==='join'&&pic&&sig)){
    renderOutput().catch(err=>statusText(err.message,true))
  }else{
    $('output').replaceChildren()
    $('dlTop').hidden=true
    if(m==='join'&&pic&&!sig)statusText('Photo loaded — now add your signature image to combine.')
    else if(m==='join'&&sig&&!pic)statusText('Signature loaded — now add your passport photo to combine.')
  }
}

$('mSingle').onclick=()=>setMode('single')
$('mJoin').onclick=()=>setMode('join')
$('mBatch').onclick=()=>setMode('batch')

const applyPreset=p=>{
  markPreset(p.id)
  $('presetNote').textContent=p.note
  $('modeTag').textContent=p.label
  if(p.mode==='join'&&mode!=='join')setMode('join')
  else if(p.mode==='single'&&mode==='join'&&!sig)setMode('single')
  if(p.id==='custom'){
    if(mode==='single'&&pic){$('pw').value=pic.naturalWidth;$('ph').value=pic.naturalHeight;$('lock').checked=true}
    else if(mode==='join'){$('lock').checked=false}
    else{$('lock').checked=true}
    $('fit').checked=false
    $('kb').value=p.kb
    $('sizeMode').value=p.sizeMode||'kb'
  }else{
    $('lock').checked=false
    $('sizeMode').value='kb'
    $('pw').value=p.mode==='join'&&$('layout').value==='horizontal'?360:p.w
    $('ph').value=p.mode==='join'&&$('layout').value==='horizontal'?230:p.h
    $('kb').value=p.kb
    $('fit').checked=p.fit===1
    $('outFmt').value=p.fmt
    $('dpi').value=String(p.dpi)
    $('sigBoost').checked=p.sig===1
    $('boostWrap').hidden=p.sig!==1
  }
  syncSingleSizeMode()
  if((mode==='single'&&pic)||(mode==='join'&&pic&&sig)){
    renderOutput().catch(err=>statusText(err.message,true))
  }
}

const applySmartPreset=sp=>{
  markSmart(sp.id)
  $('presetNote').textContent=sp.note
  $('modeTag').textContent=sp.label
  $('sizeMode').value='quality'
  $('singleQ').value=String(sp.q)
  $('singleQVal').textContent=sp.q+'%'
  $('sigBoost').checked=false
  $('boostWrap').hidden=true
  if(sp.h===0&&pic){
    const swap=mode==='single'&&(rot===90||rot===270)
    const iw=swap?pic.naturalHeight:pic.naturalWidth,ih=swap?pic.naturalWidth:pic.naturalHeight
    const targetW=Math.min(sp.w,iw)
    $('pw').value=targetW
    $('ph').value=Math.max(20,Math.round(targetW*(ih/Math.max(1,iw))))
    $('lock').checked=true
    $('fit').checked=false
  }else{
    $('pw').value=sp.w
    $('ph').value=sp.h||sp.w
    $('lock').checked=false
    $('fit').checked=sp.fit===1
  }
  syncSingleSizeMode()
  if((mode==='single'&&pic)||(mode==='join'&&pic&&sig)){
    renderOutput().catch(err=>statusText(err.message,true))
  }
}

$('pw').oninput=()=>{
  if(mode==='single'&&pic&&$('lock').checked){
    const r=rot===90||rot===270
    const ar=r?pic.naturalWidth/pic.naturalHeight:pic.naturalHeight/pic.naturalWidth
    $('ph').value=Math.max(20,Math.round((+$('pw').value||20)*ar))
  }
}
$('ph').oninput=()=>{
  if(mode==='single'&&pic&&$('lock').checked){
    const r=rot===90||rot===270
    const ar=r?pic.naturalHeight/pic.naturalWidth:pic.naturalWidth/pic.naturalHeight
    $('pw').value=Math.max(20,Math.round((+$('ph').value||20)*ar))
  }
}
$('sizeMode').onchange=()=>{syncSingleSizeMode();if((mode==='single'&&pic)||(mode==='join'&&pic&&sig))renderOutput().catch(err=>statusText(err.message,true))}
$('singleQ').oninput=()=>{$('singleQVal').textContent=$('singleQ').value+'%'}
$('outFmt').onchange=()=>{syncSingleSizeMode();if((mode==='single'&&pic)||(mode==='join'&&pic&&sig))renderOutput().catch(err=>statusText(err.message,true))}
$('stampOn').onchange=()=>{$('stampFields').hidden=!$('stampOn').checked;if((mode==='single'&&pic)||(mode==='join'&&pic&&sig))renderOutput().catch(err=>statusText(err.message,true))}
$('sigBoost').onchange=()=>{$('boostWrap').hidden=!$('sigBoost').checked;if((mode==='single'&&pic)||(mode==='join'&&pic&&sig))renderOutput().catch(err=>statusText(err.message,true))}
$('boostLvl').oninput=()=>{$('boostVal').textContent=$('boostLvl').value+'%';if((mode==='single'&&pic)||(mode==='join'&&pic&&sig))renderOutput().catch(err=>statusText(err.message,true))}
$('rotBtn').onclick=()=>{rot=(rot+90)%360;$('rotVal').textContent=rot+'°';if((mode==='single'&&pic)||(mode==='join'&&pic&&sig))renderOutput().catch(err=>statusText(err.message,true))}
$('sigRotBtn').onclick=()=>{sigRot=(sigRot+90)%360;$('sigRotVal').textContent=sigRot+'°';if(mode==='join'&&pic&&sig)renderOutput().catch(err=>statusText(err.message,true))}
$('layout').onchange=()=>{
  if(mode==='join'){
    if($('layout').value==='horizontal'){$('pw').value=360;$('ph').value=230;$('ratio').value=58}
    else{$('pw').value=200;$('ph').value=290;$('ratio').value=76}
    if(pic&&sig)renderOutput().catch(err=>statusText(err.message,true))
  }
}

let debTimer=null
$('afterUpload').addEventListener('change',e=>{
  if(e.target.id==='sizeMode'||e.target.id==='outFmt'||e.target.id==='stampOn'||e.target.id==='sigBoost'||e.target.id==='layout')return
  if((mode==='single'&&pic)||(mode==='join'&&pic&&sig)){clearTimeout(debTimer);debTimer=setTimeout(()=>renderOutput().catch(err=>statusText(err.message,true)),120)}
})
$('afterUpload').addEventListener('input',e=>{
  if(e.target.id==='sName'||e.target.id==='gap'||e.target.id==='ratio'||e.target.id==='singleQ'){
    if((mode==='single'&&pic)||(mode==='join'&&pic&&sig)){clearTimeout(debTimer);debTimer=setTimeout(()=>renderOutput().catch(err=>statusText(err.message,true)),180)}
  }
})

const showChip=(boxId,url,dims,f,onRemove)=>{
  const box=$(boxId);box.replaceChildren()
  const chip=el('div','','loaded-chip')
  const th=el('img');th.src=url;th.alt=f.name||'preview'
  const meta=el('div','','meta')
  meta.append(el('strong',f.name||'Pasted image'),el('span',`${dims} · ${formatSize(f.size)}`))
  const rm=button('Remove',onRemove);rm.className='chip-rm'
  chip.append(th,meta,rm);box.append(chip)
}

$('pic').onchange=guard(async e=>{
  const id=++jobP;if(picObjUrl){URL.revokeObjectURL(picObjUrl);picObjUrl=''}
  pic=null;picFile=null;$('pic').dataset.hasFile='';$('picChip').replaceChildren()
  const f=e.target.files[0];if(!f){revealSettings();return}
  if(!f.type.startsWith('image/'))throw Error('Choose a valid image file (JPG, PNG, WebP, GIF, or BMP).')
  const next=await imageFrom(f);if(id!==jobP)return
  pic=next;picFile=f;$('pic').dataset.hasFile='1';$('dropPic').style.display='none'
  picObjUrl=URL.createObjectURL(f)
  showChip('picChip',picObjUrl,`${pic.naturalWidth} × ${pic.naturalHeight} px`,f,()=>{
    ++renderSeq
    if(picObjUrl){URL.revokeObjectURL(picObjUrl);picObjUrl=''}
    pic=null;picFile=null;$('pic').value='';$('pic').dataset.hasFile=''
    $('dropPic').style.display='';$('picChip').replaceChildren();$('output').replaceChildren();$('dlTop').hidden=true;revealSettings()
  })
  revealSettings()
  if(!presetsWrap.querySelector('.picked')&&!smartWrap.querySelector('.picked'))markPreset('custom')
  if(mode==='single')await renderOutput()
  else if(sig)await renderOutput()
  else statusText('Photo loaded — now add your signature image to combine.')
})

$('sig').onchange=guard(async e=>{
  const id=++jobS;if(sigObjUrl){URL.revokeObjectURL(sigObjUrl);sigObjUrl=''}
  sig=null;sigFile=null;$('sig').dataset.hasFile='';$('sigChip').replaceChildren()
  const f=e.target.files[0];if(!f){revealSettings();return}
  if(!f.type.startsWith('image/'))throw Error('Choose a valid signature image (JPG, PNG, WebP, GIF, or BMP).')
  const next=await imageFrom(f);if(id!==jobS)return
  sig=next;sigFile=f;$('sig').dataset.hasFile='1';$('dropSig').style.display='none'
  sigObjUrl=URL.createObjectURL(f)
  showChip('sigChip',sigObjUrl,`${sig.naturalWidth} × ${sig.naturalHeight} px`,f,()=>{
    ++renderSeq
    if(sigObjUrl){URL.revokeObjectURL(sigObjUrl);sigObjUrl=''}
    sig=null;sigFile=null;$('sig').value='';$('sig').dataset.hasFile=''
    $('dropSig').style.display='';$('sigChip').replaceChildren();$('output').replaceChildren();$('dlTop').hidden=true;revealSettings()
  })
  revealSettings()
  if(pic)await renderOutput()
  else statusText('Signature loaded — now add your passport photo to combine.')
})

$('resetAll').onclick=()=>{
  rot=0;$('rotVal').textContent='0°'
  sigRot=0;$('sigRotVal').textContent='0°'
  $('flipH').checked=false;$('sigFlipH').checked=false
  $('stampOn').checked=false;$('stampFields').hidden=true
  $('sigBoost').checked=false;$('boostWrap').hidden=true
  $('sName').value='';$('sDate').value=''
  $('singleBgCol').value='#ffffff'
  if((mode==='single'&&pic)||(mode==='join'&&pic&&sig))renderOutput().catch(err=>statusText(err.message,true))
  statusText('Settings reset.')
}

const fmtDate=v=>{if(!v)return '';const [y,m,d]=v.split('-');return d&&m&&y?`${d}-${m}-${y}`:v}
const drawFitted=(ctx,img,x,y,w,h,fitMode,opts={})=>{
  const swap=opts.rot===90||opts.rot===270
  const iw=swap?img.naturalHeight:img.naturalWidth,ih=swap?img.naturalWidth:img.naturalHeight
  const k=(fitMode?Math.min:Math.max)(w/Math.max(1,iw),h/Math.max(1,ih))
  const dw=img.naturalWidth*k,dh=img.naturalHeight*k
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
  if(opts.boost)ctx.filter=`grayscale(1) contrast(${opts.boost}%) brightness(112%)`
  ctx.translate(x+w/2,y+h/2)
  if(opts.flip)ctx.scale(-1,1)
  if(opts.rot)ctx.rotate(opts.rot*Math.PI/180)
  ctx.drawImage(img,-dw/2,-dh/2,dw,dh)
  ctx.restore()
}
const drawStamp=(ctx,x,y,w,h)=>{
  const name=$('sName').value.trim().toUpperCase(),date=fmtDate($('sDate').value)
  const lines=[name,date?`DOP: ${date}`:''].filter(Boolean)
  if(!lines.length)return 0
  const bandH=Math.max(22,Math.min(Math.round(h*(lines.length===2?0.23:0.15)),Math.round(h*0.32)))
  const sy=y+h-bandH
  ctx.fillStyle='#ffffff';ctx.fillRect(x,sy,w,bandH)
  ctx.strokeStyle='#cbd5e1';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,sy+.5);ctx.lineTo(x+w,sy+.5);ctx.stroke()
  ctx.fillStyle=$('sCol').value||'#0c1933';ctx.textAlign='center';ctx.textBaseline='middle'
  const maxW=w-Math.max(8,w*0.08)
  lines.forEach((line,i)=>{
    let fs=Math.max(9,Math.floor(bandH/(lines.length===2?2.4:1.6)))
    ctx.font=`700 ${fs}px Inter,Arial,sans-serif`
    while(fs>8&&ctx.measureText(line).width>maxW){fs--;ctx.font=`700 ${fs}px Inter,Arial,sans-serif`}
    ctx.fillText(line,x+w/2,sy+(bandH/(lines.length+1))*(i+1),maxW)
  })
  return bandH
}

async function renderOutput(){
  const seq=++renderSeq
  if(!pic)throw Error(mode==='join'?'Choose a passport photo first.':'Choose an image first.')
  if(mode==='join'&&!sig)throw Error('Choose a signature image to combine.')
  const w=+$('pw').value,h=+$('ph').value,fmt=$('outFmt').value,dpi=+$('dpi').value||96
  const useQuality=$('sizeMode').value==='quality'&&fmt!=='image/png'
  const kb=+$('kb').value,qVal=+$('singleQ').value||88
  if(![w,h].every(n=>Number.isInteger(n)&&n>=20&&n<=8192)||w*h>20000000)throw Error('Use 20–8,192 px per side and at most 20 megapixels.')
  if(!useQuality&&fmt!=='image/png'&&!(kb>=5&&kb<=10000))throw Error('Use 5–10,000 KB for max file size.')

  const c=el('canvas','');c.width=w;c.height=h;c.className='preview'
  const ctx=c.getContext('2d')
  const bg=$('singleBgCol').value||'#ffffff'
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.imageSmoothingQuality='high'

  const useStamp=$('stampOn').checked,fitMode=$('fit').checked,flip=$('flipH').checked
  const sigFlip=$('sigFlipH').checked
  const boost=$('sigBoost').checked?+$('boostLvl').value:0
  const lines=useStamp?[$('sName').value.trim(),$('sDate').value].filter(Boolean).length:0

  if(mode==='single'){
    const bandH=lines?Math.max(22,Math.min(Math.round(h*(lines===2?0.23:0.15)),Math.round(h*0.32))):0
    drawFitted(ctx,pic,0,0,w,Math.max(20,h-bandH),fitMode,{rot,flip,boost})
    if(lines)drawStamp(ctx,0,0,w,h)
  }else{
    const gap=Math.max(0,Math.min(40,+$('gap').value||0))
    const share=Math.max(45,Math.min(85,+$('ratio').value||76))/100
    const showDiv=$('divider').checked
    const sigPad=Math.max(2,Math.round(Math.min(w,h)*0.02))
    if($('layout').value==='vertical'){
      const photoH=Math.max(30,Math.round((h-gap)*share)),sigH=Math.max(24,h-photoH-gap)
      const bandH=lines?Math.max(20,Math.min(Math.round(photoH*(lines===2?0.24:0.16)),Math.round(photoH*0.34))):0
      drawFitted(ctx,pic,0,0,w,Math.max(20,photoH-bandH),fitMode,{rot,flip})
      if(lines)drawStamp(ctx,0,0,w,photoH)
      ctx.fillStyle='#ffffff';ctx.fillRect(0,photoH,w,h-photoH)
      if(showDiv){ctx.strokeStyle='#cbd5e1';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,photoH+gap/2);ctx.lineTo(w,photoH+gap/2);ctx.stroke()}
      drawFitted(ctx,sig,sigPad,photoH+gap+Math.min(sigPad,Math.floor(sigH/6)),Math.max(12,w-sigPad*2),Math.max(12,sigH-Math.min(sigPad*2,Math.floor(sigH/3))),true,{rot:sigRot,flip:sigFlip,boost})
    }else{
      const photoW=Math.max(30,Math.round((w-gap)*share)),sigW=Math.max(24,w-photoW-gap)
      const bandH=lines?Math.max(20,Math.min(Math.round(h*(lines===2?0.23:0.15)),Math.round(h*0.32))):0
      drawFitted(ctx,pic,0,0,photoW,Math.max(20,h-bandH),fitMode,{rot,flip})
      if(lines)drawStamp(ctx,0,0,photoW,h)
      ctx.fillStyle='#ffffff';ctx.fillRect(photoW,0,w-photoW,h)
      if(showDiv){ctx.strokeStyle='#cbd5e1';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(photoW+gap/2,0);ctx.lineTo(photoW+gap/2,h);ctx.stroke()}
      drawFitted(ctx,sig,photoW+gap+Math.min(sigPad,Math.floor(sigW/6)),sigPad,Math.max(12,sigW-Math.min(sigPad*2,Math.floor(sigW/3))),Math.max(12,h-sigPad*2),true,{rot:sigRot,flip:sigFlip,boost})
    }
  }

  let best
  if(fmt==='image/png')best=await canvasBlob(c,'image/png')
  else if(useQuality)best=await canvasBlob(c,fmt,qVal/100)
  else{
    let lo=5,hi=96
    while(lo<=hi){
      const q=(lo+hi)>>1,b=await canvasBlob(c,fmt,q/100)
      if(seq!==renderSeq)return
      if(b.size<=kb*1024){best=b;lo=q+1}else hi=q-1
    }
  }
  if(seq!==renderSeq)return
  if(!best)throw Error('Cannot fit inside '+kb+' KB at '+w+'×'+h+' px. Lower dimensions, switch to Quality (%) mode, or raise the KB limit.')
  if(fmt==='image/jpeg'){best=await setJpegDpi(best,dpi);if(seq!==renderSeq)return}
  const ext={'image/jpeg':'jpg','image/webp':'webp','image/png':'png'}[fmt]
  const outKb=(best.size/1024).toFixed(1)
  lastBlob=best;lastName=mode==='join'?`photo-signature-${w}x${h}.${ext}`:`resized-${w}x${h}.${ext}`
  $('dlTop').hidden=false;$('dlTop').textContent=`Download ${ext.toUpperCase()} · ${outKb} KB`
  const origBytes=(picFile?.size||0)+(mode==='join'?(sigFile?.size||0):0)
  const metrics=el('div','','metrics')
  for(const [val,lbl] of [[`${w} × ${h}`,'Pixels'],[formatSize(origBytes),'Original'],[outKb+' KB','Final size'],[fmt==='image/jpeg'?dpi+' DPI':'No EXIF',fmt==='image/jpeg'?'DPI Header':'Metadata']]){
    const b=el('div',lbl);b.prepend(el('strong',val));metrics.append(b)
  }
  const dl=button(`Download ${ext.toUpperCase()} · ${outKb} KB`,()=>download(best,lastName));dl.className='primary'
  const wrap=el('div','','subcard');wrap.append(metrics,c,el('div','','buttons'));wrap.lastChild.append(dl)
  $('output').replaceChildren(wrap)
  statusText(`Ready: ${w}×${h} px · ${outKb} KB${fmt==='image/jpeg'?' · '+dpi+' DPI':''}${useQuality?' · '+qVal+'% quality':''} · EXIF stripped.`)
}
$('run').onclick=guard(renderOutput)
$('dlTop').onclick=()=>{if(lastBlob)download(lastBlob,lastName)}
syncSingleSizeMode()

// Tab 3: Batch Convert & Compress
const syncBatchMode=()=>{
  const fmt=$('fmt').value,isPng=fmt==='image/png',isJpg=fmt==='image/jpeg'
  const isTarget=$('cmode').value==='target'&&!isPng
  $('cmode').disabled=isPng;$('qWrap').hidden=isPng||isTarget;$('kbWrapBatch').hidden=!isTarget;$('bgWrap').hidden=!isJpg
}
$('fmt').onchange=syncBatchMode;$('cmode').onchange=syncBatchMode;$('q').oninput=()=>$('qVal').textContent=$('q').value+'%'
syncBatchMode()
for(const b of workspace.querySelectorAll('#cPresets button'))b.onclick=()=>{
  workspace.querySelectorAll('#cPresets button').forEach(x=>x.classList.remove('picked'))
  b.classList.add('picked');$('maxW').value=b.dataset.cw;$('maxH').value=b.dataset.ch
}
const revokeBatchThumbs=()=>{while(batchThumbUrls.length)URL.revokeObjectURL(batchThumbUrls.pop())}
const renderQueue=()=>{
  revokeBatchThumbs()
  const q=$('queue');q.replaceChildren()
  if(!batchSelected.length){$('batchSummary').replaceChildren();$('batchOutput').replaceChildren();$('dlAll').hidden=true;return}
  $('batchSummary').replaceChildren(el('p',`${batchSelected.length} ${batchSelected.length===1?'image':'images'} queued · Total ${formatSize(batchSelected.reduce((s,f)=>s+f.size,0))}`,'note'))
  batchSelected.forEach((f,idx)=>{
    const chip=el('div','','loaded-chip')
    const u=URL.createObjectURL(f);batchThumbUrls.push(u)
    const th=el('img');th.src=u;th.alt=f.name||'queued image'
    const meta=el('div','','meta');meta.append(el('strong',f.name||'Pasted image'),el('span',`${formatSize(f.size)} · ${(f.type.replace('image/','')||'IMG').toUpperCase()}`))
    const rm=button('×',()=>{batchSelected.splice(idx,1);renderQueue()});rm.className='chip-rm';rm.setAttribute('aria-label',`Remove ${f.name||'image'}`)
    chip.append(th,meta,rm);q.append(chip)
  })
}
$('batchFiles').onchange=e=>{
  const list=[...e.target.files].filter(f=>f.type.startsWith('image/'))
  if(!list.length)return
  batchSelected=[...batchSelected,...list];batchResults=[];$('batchOutput').replaceChildren();$('dlAll').hidden=true
  renderQueue();e.target.value=''
}
$('clr').onclick=()=>{
  batchSelected=[];batchResults=[];$('batchFiles').value='';renderQueue();statusText('Queue cleared.')
}
$('dlAll').onclick=guard(async()=>{
  for(const r of batchResults){download(r.blob,r.name);await new Promise(res=>setTimeout(res,220))}
  statusText(`Started ${batchResults.length} downloads.`)
})
$('batchRun').onclick=guard(async()=>{
  if(!batchSelected.length)throw Error('Drop or choose at least one image first.')
  const fmt=$('fmt').value,ext={'image/webp':'webp','image/jpeg':'jpg','image/png':'png'}[fmt]
  const quality=+$('q').value/100,useTarget=$('cmode').value==='target'&&fmt!=='image/png'
  const targetKb=+$('tkb').value,maxW=+$('maxW').value||0,maxH=+$('maxH').value||0
  const suf=($('suffix').value||'').replace(/[^a-zA-Z0-9_-]/g,'')
  if(useTarget&&!(targetKb>=5&&targetKb<=10000))throw Error('Enter a target between 5 and 10,000 KB.')
  statusText('Converting in your browser…')
  revokeBatchThumbs()
  batchResults=[];const rows=[];let totOrig=0,totNew=0
  for(const f of batchSelected){
    const img=await imageFrom(f)
    let w=img.naturalWidth,h=img.naturalHeight
    if(maxW&&maxH){const k=Math.min(1,maxW/w,maxH/h);w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k))}
    else if(maxW&&w>maxW){h=Math.max(1,Math.round(h*(maxW/w)));w=maxW}
    else if(maxH&&h>maxH){w=Math.max(1,Math.round(w*(maxH/h)));h=maxH}
    const c=el('canvas','');c.width=w;c.height=h
    const ctx=c.getContext('2d');if(fmt==='image/jpeg'){ctx.fillStyle=$('bgCol').value||'#ffffff';ctx.fillRect(0,0,w,h)}
    ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,w,h)
    let blob
    if(useTarget){let lo=5,hi=96,best;while(lo<=hi){const mid=(lo+hi)>>1,b=await canvasBlob(c,fmt,mid/100);if(b.size<=targetKb*1024){best=b;lo=mid+1}else hi=mid-1}blob=best||await canvasBlob(c,fmt,0.05)}
    else blob=await canvasBlob(c,fmt,fmt==='image/png'?undefined:quality)
    const outName=`${(f.name||'image').replace(/\.[^.]+$/,'')}${suf}.${ext}`
    const u=URL.createObjectURL(blob);batchThumbUrls.push(u)
    const thumb=el('img','','conv-thumb');thumb.alt=outName;thumb.src=u
    const row=el('div','','conv-row'),info=el('div','','conv-info');info.append(el('strong',outName))
    const diff=f.size-blob.size,pct=Math.round((diff/Math.max(1,f.size))*100)
    const meta=el('small',`${w} × ${h} · ${formatSize(f.size)} → ${formatSize(blob.size)}`)
    meta.append(el('span',diff>0?`-${pct}% smaller`:diff===0?'Same size':`+${Math.abs(pct)}%`,diff>0?'badge-save':'badge-same'))
    info.append(meta);row.append(thumb,info,button(`Download ${ext.toUpperCase()}`,()=>download(blob,outName)))
    rows.push(row);batchResults.push({blob,name:outName});totOrig+=f.size;totNew+=blob.size
  }
  const saved=totOrig-totNew,savedPct=Math.round((saved/Math.max(1,totOrig))*100)
  const metrics=el('div','','metrics')
  for(const [val,lbl] of [[String(batchResults.length),'Files'],[formatSize(totOrig),'Original'],[formatSize(totNew),'Converted'],[saved>=0?`-${savedPct}%`:`+${Math.abs(savedPct)}%`,'Saved']]){const box=el('div',lbl);box.prepend(el('strong',val));metrics.append(box)}
  $('queue').replaceChildren();$('batchSummary').replaceChildren(metrics);$('batchOutput').replaceChildren(...rows);$('dlAll').hidden=batchResults.length<2
  statusText('Done — EXIF/GPS metadata stripped from all exported files.')
})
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
