'use strict'
const merge=tool==='merge-pdf',rotate=tool==='rotate-pdf',extract=tool==='split-pdf',images=tool==='images-to-pdf',jpg=tool==='pdf-to-jpg',compress=tool==='compress-pdf',many=merge||images
const labels={'merge-pdf':'Merge PDFs','rotate-pdf':'Rotate pages','split-pdf':'Extract pages','images-to-pdf':'Create PDF','pdf-to-jpg':'Convert PDF to Images','compress-pdf':'Compress PDF'}
const fileKind=images?'JPG, PNG or WebP':'PDF'

const DROP_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>'
const PDF_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/></svg>'

function bindDrop(zone,input,onFiles){
  if(!zone||!input)return
  ['dragenter','dragover'].forEach(ev=>zone.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();zone.classList.add('dragover')}))
  ;['dragleave','drop'].forEach(ev=>zone.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();zone.classList.remove('dragover')}))
  zone.addEventListener('drop',e=>{
    const list=[...(e.dataTransfer?.files||[])]
    if(list.length)onFiles(list)
  })
}

function vendorRoot(){
  const s=document.querySelector('script[src*="pdf.js"]')?.src
  return s?new URL('vendor/',s).href:new URL('../vendor/',location.href).href
}

async function loadPdfJs(){
  const root=vendorRoot()
  const pdfjs=await import(root+'pdf.min.mjs')
  pdfjs.GlobalWorkerOptions.workerSrc=root+'pdf.worker.min.mjs'
  return {pdfjs,root}
}

function openPdfJsDoc(pdfjs,root,buf){
  return pdfjs.getDocument({
    data:buf,
    cMapUrl:root+'cmaps/',
    cMapPacked:true,
    standardFontDataUrl:root+'standard_fonts/',
    wasmUrl:root+'wasm/',
    iccUrl:root+'iccs/',
    isEvalSupported:false
  })
}

function setProgress(pct,label){
  const wrap=$('progWrap'),fill=$('progFill'),txt=$('progText')
  if(!wrap||!fill)return
  wrap.hidden=false
  fill.style.width=Math.max(0,Math.min(100,pct))+'%'
  if(txt)txt.textContent=label||''
}

function hideProgress(){
  const wrap=$('progWrap'),fill=$('progFill'),txt=$('progText')
  if(wrap)wrap.hidden=true
  if(fill)fill.style.width='0%'
  if(txt)txt.textContent=''
}

const {PDFDocument,degrees}=PDFLib

if(images){
  setup(`<fieldset id="controls">
<label id="drop" class="drop-pro">
<input type="file" class="sr" id="files" multiple accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp">
<span class="drop-ico" aria-hidden="true">${DROP_SVG}</span>
<strong>Choose JPG, PNG or WebP images</strong>
<span class="drop-sub">Drag &amp; drop, browse, or <span class="kbd-hint">Ctrl+V</span> paste · Up to 80 images (60 MB)</span>
<span class="drop-cta">Browse Images</span>
</label>

<div id="queueMeta"></div>
<div id="selection"></div>

<div class="subcard" id="imgOpts" hidden>
<h3>PDF Page Layout &amp; Image Quality <small>EXIF stripped automatically</small></h3>
<div class="tri">
<label>Page size<select id="paper"><option value="original">Original proportions</option><option value="a4" selected>A4 (210 × 297 mm)</option><option value="letter">US Letter (8.5 × 11 in)</option><option value="legal">Legal (8.5 × 14 in)</option></select></label>
<label>Orientation<select id="orient"><option value="auto" selected>Auto (match image)</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label>
<label>Margins<select id="margin"><option value="0">None (0 mm)</option><option value="23" selected>Narrow (8 mm)</option><option value="43">Standard (15 mm)</option></select></label>
</div>
<div class="pair" style="margin-top:6px">
<label>Image quality<select id="imgQuality"><option value="0.92" selected>High (92% · Sharp scans)</option><option value="0.80">Balanced (80% · Recommended)</option><option value="0.62">Compact (62% · Smallest PDF)</option></select></label>
</div>
</div>

<div class="buttons">
<button class="primary" id="run" type="button" style="flex:1 1 200px">${labels[tool]}</button>
<button id="clear" type="button">Clear files</button>
</div>
</fieldset>
<div id="progWrap" hidden>
<p class="note" id="progText" style="margin:6px 0 4px"></p>
<div class="prog-wrap"><div class="prog-fill" id="progFill"></div></div>
</div>
<div id="output"></div>
<p class="note">Supports JPG, PNG, and WebP. Transparent areas are placed on a crisp white background, and hidden EXIF/GPS tags are removed. 100% browser-only.</p>`)

  let items=[],resultURL='',addJob=0

  function clearOutput(){
    if(resultURL){URL.revokeObjectURL(resultURL);resultURL=''}
    $('output').replaceChildren()
    hideProgress()
    statusText('')
  }

  function clearAll(){
    clearOutput()
    items.forEach(it=>{if(it.url)URL.revokeObjectURL(it.url)})
    items=[]
    draw()
  }

  function draw(){
    clearOutput()
    const sel=$('selection'),meta=$('queueMeta')
    sel.replaceChildren()
    meta.replaceChildren()
    $('imgOpts').hidden=items.length===0

    if(items.length){
      const totalBytes=items.reduce((s,it)=>s+it.file.size,0)
      const pill=el('span',`${items.length} image${items.length===1?'':'s'} queued · ${formatSize(totalBytes)}`,'pill-stat')
      meta.append(pill)
    }

    items.forEach((it,i)=>{
      const row=el('div','','conv-row')
      const thumb=document.createElement('img')
      thumb.src=it.url
      thumb.alt=it.file.name
      thumb.className='conv-thumb'
      if(it.rot)thumb.style.transform=`rotate(${it.rot}deg)`

      const info=el('div','','conv-info')
      const name=el('strong',`${i+1}. ${it.file.name}`)
      const swap=it.rot===90||it.rot===270
      const dw=swap?it.height:it.width,dh=swap?it.width:it.height
      const sub=el('small',`${dw} × ${dh} px · ${formatSize(it.file.size)}${it.rot?` · Rotated ${it.rot}°`:''}`)
      info.append(name,sub)

      const acts=el('div','','conv-actions')
      const rotBtn=button('↻ 90°',()=>{it.rot=(it.rot+90)%360;draw()})
      const upBtn=button('Up',()=>{[items[i],items[i-1]]=[items[i-1],items[i]];draw()})
      upBtn.disabled=i===0
      const dnBtn=button('Down',()=>{[items[i],items[i+1]]=[items[i+1],items[i]];draw()})
      dnBtn.disabled=i===items.length-1
      const rmBtn=button('Remove',()=>{const [removed]=items.splice(i,1);if(removed?.url)URL.revokeObjectURL(removed.url);draw()})
      acts.append(rotBtn,upBtn,dnBtn,rmBtn)

      row.append(thumb,info,acts)
      sel.append(row)
    })
  }

  async function add(incoming){
    if($('controls').disabled||!incoming?.length)return
    const list=[...incoming]
    const bad=list.find(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)&&!/\.(jpe?g|png|webp)$/i.test(f.name))
    if(bad)return statusText('Choose JPG, PNG, or WebP images only.',true)
    const totalSize=items.reduce((n,it)=>n+it.file.size,0)+list.reduce((n,f)=>n+f.size,0)
    if(totalSize>60*1024**2||items.length+list.length>80)return statusText('Use up to 80 files totalling 60 MB or less.',true)

    const job=++addJob
    statusText('Reading images…')
    try{
      const next=[]
      for(const f of list){
        const img=await imageFrom(f)
        if(job!==addJob)return
        next.push({file:f,url:URL.createObjectURL(f),width:img.naturalWidth,height:img.naturalHeight,rot:0})
      }
      items.push(...next)
      draw()
      statusText(`Added ${next.length} image${next.length===1?'':'s'}.`)
    }catch(err){
      statusText(err?.message||'Could not read one of the selected images.',true)
    }
  }

  $('files').onchange=e=>{add(e.target.files);e.target.value=''}
  bindDrop($('drop'),$('files'),add)
  $('clear').onclick=clearAll
  $('controls').oninput=clearOutput

  $('run').onclick=guard(async()=>{
    clearOutput()
    if(!items.length)throw Error('Add at least one JPG, PNG, or WebP image first.')
    $('controls').disabled=true
    try{
      const out=await PDFDocument.create()
      const paper=$('paper').value
      const orient=$('orient').value
      const margin=Number($('margin').value)||0
      const quality=Number($('imgQuality').value)||0.92
      const paperDims={a4:[595.28,841.89],letter:[612,792],legal:[612,1008]}
      const totalInput=items.reduce((s,it)=>s+it.file.size,0)

      for(const [i,it] of items.entries()){
        setProgress(Math.round((i/items.length)*90),`Processing image ${i+1} of ${items.length}…`)
        statusText(`Processing image ${i+1} of ${items.length}…`)
        const img=await imageFrom(it.file)
        const swap=it.rot===90||it.rot===270
        const rw=swap?img.naturalHeight:img.naturalWidth
        const rh=swap?img.naturalWidth:img.naturalHeight
        const ratio=Math.min(1,4096/Math.max(rw,rh),Math.sqrt(10000000/(rw*rh)))
        const cw=Math.max(1,Math.round(rw*ratio))
        const ch=Math.max(1,Math.round(rh*ratio))

        const canvas=document.createElement('canvas')
        canvas.width=cw;canvas.height=ch
        const ctx=canvas.getContext('2d')
        ctx.fillStyle='#ffffff'
        ctx.fillRect(0,0,cw,ch)
        ctx.imageSmoothingQuality='high'
        ctx.save()
        ctx.translate(cw/2,ch/2)
        ctx.rotate((it.rot*Math.PI)/180)
        const sw=img.naturalWidth*ratio,sh=img.naturalHeight*ratio
        ctx.drawImage(img,-sw/2,-sh/2,sw,sh)
        ctx.restore()

        const jpgBlob=await canvasBlob(canvas,'image/jpeg',quality)
        const photo=await out.embedJpg(await jpgBlob.arrayBuffer())
        canvas.width=1;canvas.height=1

        let pw,ph
        if(paper==='original'){
          pw=cw*0.75+2*margin
          ph=ch*0.75+2*margin
          if(orient==='portrait'&&pw>ph)[pw,ph]=[ph,pw]
          else if(orient==='landscape'&&ph>pw)[pw,ph]=[ph,pw]
        }else{
          const [shortSide,longSide]=paperDims[paper]||paperDims.a4
          if(orient==='portrait')[pw,ph]=[shortSide,longSide]
          else if(orient==='landscape')[pw,ph]=[longSide,shortSide]
          else [pw,ph]=cw>ch?[longSide,shortSide]:[shortSide,longSide]
        }

        const uw=Math.max(1,pw-2*margin),uh=Math.max(1,ph-2*margin)
        const scale=Math.min(uw/cw,uh/ch)
        const drawW=cw*scale,drawH=ch*scale
        const x=margin+(uw-drawW)/2,y=margin+(uh-drawH)/2
        out.addPage([pw,ph]).drawImage(photo,{x,y,width:drawW,height:drawH})
      }

      setProgress(96,'Saving PDF…')
      const blob=new Blob([await out.save()],{type:'application/pdf'})
      setProgress(100,'PDF ready!')
      resultURL=URL.createObjectURL(blob)

      const metrics=el('div','','metrics')
      const m1=el('div','');m1.append(el('span','Pages'),el('strong',String(out.getPageCount())))
      const m2=el('div','');m2.append(el('span','Input size'),el('strong',formatSize(totalInput)))
      const m3=el('div','');m3.append(el('span','PDF size'),el('strong',formatSize(blob.size)))
      metrics.append(m1,m2,m3)

      const link=el('a',`Download PDF · ${formatSize(blob.size)}`,'btn primary')
      link.href=resultURL;link.download='images-to-pdf.pdf'

      const acts=el('div','buttons');acts.append(link)
      $('output').replaceChildren(metrics,acts)
      statusText(`Created ${out.getPageCount()}-page PDF (${formatSize(blob.size)}).`)
    }finally{
      $('controls').disabled=false
    }
  })
}
else if(jpg){
  setup(`<fieldset id="controls">
<label id="drop" class="drop-pro">
<input type="file" class="sr" id="files" accept=".pdf,application/pdf">
<span class="drop-ico" aria-hidden="true">${DROP_SVG}</span>
<strong>Choose a PDF file</strong>
<span class="drop-sub">Drag &amp; drop or browse · Page count auto-detected · Up to 60 MB</span>
<span class="drop-cta">Browse PDF</span>
</label>

<div id="pdfChip"></div>

<div class="subcard" id="jpgOpts" hidden>
<h3>Conversion &amp; Export Settings <small id="pageHint">Ready</small></h3>
<div class="tri">
<label>Pages to export<select id="pageMode"><option value="all" selected>All pages (up to 40)</option><option value="single">Single page</option><option value="range">Page range (e.g. 1, 3-6)</option></select></label>
<label id="singleWrap" hidden>Page number<input id="page" type="number" min="1" step="1" value="1"></label>
<label id="rangeWrap" hidden>Page range<input id="range" placeholder="1, 3-6" maxlength="500"></label>
</div>
<div class="tri" style="margin-top:6px">
<label>Output format<select id="imgFmt"><option value="image/jpeg" selected>JPG (Photos &amp; scans)</option><option value="image/png">PNG (Lossless text)</option><option value="image/webp">WebP (Compact)</option></select></label>
<label>Resolution<select id="resolution"><option value="1">72 dpi · Small</option><option value="1.5" selected>108 dpi · Balanced</option><option value="2.5">180 dpi · Detailed</option><option value="3.333">240 dpi · Print</option></select></label>
<div id="qualWrap">
<div class="range-lbl"><span>Quality</span><b id="qualVal">90%</b></div>
<input id="jpgQuality" type="range" min="50" max="100" step="1" value="90">
</div>
</div>
</div>

<div class="buttons">
<button class="primary" id="run" type="button" style="flex:1 1 200px">${labels[tool]}</button>
<button id="clear" type="button">Clear file</button>
</div>
</fieldset>
<div id="progWrap" hidden>
<p class="note" id="progText" style="margin:6px 0 4px"></p>
<div class="prog-wrap"><div class="prog-fill" id="progFill"></div></div>
</div>
<div id="output"></div>
<p class="note">Use unlocked PDFs. Text inside exported images is rasterized and no longer selectable. 100% browser-only.</p>`)

  let currentFile=null,detectedPages=0,inspectJob=0,outputURLs=[]

  function clearOutput(){
    outputURLs.forEach(u=>URL.revokeObjectURL(u))
    outputURLs=[]
    $('output').replaceChildren()
    hideProgress()
    statusText('')
  }

  function clearAll(){
    clearOutput()
    currentFile=null;detectedPages=0
    $('pdfChip').replaceChildren()
    $('jpgOpts').hidden=true
  }

  function syncModeUI(){
    const m=$('pageMode').value
    $('singleWrap').hidden=m!=='single'
    $('rangeWrap').hidden=m!=='range'
    const fmt=$('imgFmt').value
    $('qualWrap').hidden=fmt==='image/png'
  }
  $('pageMode').onchange=()=>{syncModeUI();clearOutput()}
  $('imgFmt').onchange=()=>{syncModeUI();clearOutput()}
  $('jpgQuality').oninput=()=>{$('qualVal').textContent=$('jpgQuality').value+'%';clearOutput()}
  $('controls').oninput=e=>{if(e.target.id!=='jpgQuality')clearOutput()}
  syncModeUI()

  async function selectPdf(incoming){
    if($('controls').disabled||!incoming?.length)return
    const file=incoming[0]
    if(file.type!=='application/pdf'&&!/\.pdf$/i.test(file.name))return statusText('Choose a PDF file only.',true)
    if(file.size>60*1024**2)return statusText('Use a PDF of 60 MB or less.',true)

    clearOutput()
    currentFile=file;detectedPages=0
    const job=++inspectJob

    const chip=el('div','','loaded-chip')
    const ico=el('span','','chip-ico');ico.innerHTML=PDF_SVG
    const meta=el('div','','meta')
    const title=el('strong',file.name)
    const sub=el('span',`${formatSize(file.size)} · Detecting pages…`)
    meta.append(title,sub)
    chip.append(ico,meta)
    $('pdfChip').replaceChildren(chip)
    $('jpgOpts').hidden=false

    try{
      const {pdfjs,root}=await loadPdfJs()
      const loading=openPdfJsDoc(pdfjs,root,await file.arrayBuffer())
      try{
        const doc=await loading.promise
        if(job!==inspectJob)return
        detectedPages=doc.numPages
        sub.textContent=`${formatSize(file.size)} · ${detectedPages} page${detectedPages===1?'':'s'} detected`
        $('page').max=String(detectedPages)
        if(Number($('page').value)>detectedPages)$('page').value='1'
        $('pageHint').textContent=`${detectedPages} page${detectedPages===1?'':'s'} total`
        statusText(`Loaded ${file.name} (${detectedPages} page${detectedPages===1?'':'s'}).`)
      }finally{await loading.destroy()}
    }catch{
      if(job!==inspectJob)return
      currentFile=null;detectedPages=0
      $('pdfChip').replaceChildren()
      $('jpgOpts').hidden=true
      statusText(`Could not read ${file.name}. Use an unlocked, undamaged PDF.`,true)
    }
  }

  $('files').onchange=e=>{selectPdf(e.target.files);e.target.value=''}
  bindDrop($('drop'),$('files'),selectPdf)
  $('clear').onclick=clearAll

  async function stitchImages(items,fmt,qual){
    if(!items.length)return null
    const loaded=[]
    try{
      for(const it of items){
        const img=new Image()
        await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(Error('Failed to decode rendered page.'));img.src=it.url})
        loaded.push(img)
      }
      const maxW=Math.max(...loaded.map(im=>im.naturalWidth))
      const rawSumH=loaded.reduce((s,im)=>s+Math.round(im.naturalHeight*(maxW/im.naturalWidth)),0)
      const MAX_H=16000,MAX_MP=32000000
      const scale=Math.min(1,MAX_H/rawSumH,MAX_H/maxW,Math.sqrt(MAX_MP/(maxW*rawSumH)))
      const outW=Math.max(1,Math.floor(maxW*scale))
      const outH=Math.max(1,Math.floor(rawSumH*scale))

      const c=document.createElement('canvas')
      c.width=outW;c.height=outH
      const ctx=c.getContext('2d')
      ctx.fillStyle='#ffffff'
      ctx.fillRect(0,0,outW,outH)
      ctx.imageSmoothingQuality='high'

      let y=0
      for(const im of loaded){
        const dh=Math.max(1,Math.round(im.naturalHeight*(outW/im.naturalWidth)))
        const drawH=Math.min(dh,outH-y)
        if(drawH>0)ctx.drawImage(im,0,y,outW,drawH)
        y+=dh
      }
      const blob=await canvasBlob(c,fmt,qual)
      c.width=1;c.height=1
      return {blob,width:outW,height:outH,clamped:scale<0.999}
    }catch(err){
      throw err
    }
  }

  $('run').onclick=guard(async()=>{
    clearOutput()
    if(!currentFile)throw Error('Choose a PDF file first.')
    $('controls').disabled=true
    try{
      const {pdfjs,root}=await loadPdfJs()
      const loading=openPdfJsDoc(pdfjs,root,await currentFile.arrayBuffer())
      const results=[]
      const fmt=$('imgFmt').value
      const ext=fmt==='image/png'?'png':fmt==='image/webp'?'webp':'jpg'
      const qual=Number($('jpgQuality').value)/100
      const desired=Number($('resolution').value)||1.5
      const dpiLabel=desired===1?'72 dpi':desired===1.5?'108 dpi':desired===2.5?'180 dpi':'240 dpi'

      try{
        const doc=await loading.promise
        const total=doc.numPages
        const mode=$('pageMode').value
        let indices=[]

        if(mode==='single'){
          const p=Number($('page').value)
          if(!Number.isInteger(p)||p<1||p>total)throw Error(`Enter a page number from 1 to ${total}.`)
          indices=[p-1]
        }else if(mode==='range'){
          const txt=$('range').value.trim()
          if(!txt)throw Error(`Enter a page range (e.g. 1, 3-${Math.min(4,total)}).`)
          indices=pageIndices(txt,total)
          if(indices.length>40)throw Error('Select at most 40 pages per batch.')
        }else{
          const count=Math.min(total,40)
          for(let i=0;i<count;i++)indices.push(i)
        }

        for(let idx=0;idx<indices.length;idx++){
          const pageNum=indices[idx]+1
          const pct=Math.round(((idx+1)/indices.length)*100)
          setProgress(pct,`Rendering page ${pageNum} (${idx+1} of ${indices.length})…`)
          statusText(`Rendering page ${pageNum} (${idx+1} of ${indices.length})…`)
          const page=await doc.getPage(pageNum)
          const base=page.getViewport({scale:1})
          const scale=Math.min(desired,Math.sqrt(16000000/(base.width*base.height)),6000/Math.max(base.width,base.height))
          const viewport=page.getViewport({scale})
          const canvas=document.createElement('canvas')
          canvas.width=Math.max(1,Math.ceil(viewport.width))
          canvas.height=Math.max(1,Math.ceil(viewport.height))
          await page.render({canvas,canvasContext:canvas.getContext('2d'),viewport,background:'white'}).promise
          const blob=await canvasBlob(canvas,fmt,qual)
          const url=URL.createObjectURL(blob)
          outputURLs.push(url)
          results.push({pageNum,blob,url,width:canvas.width,height:canvas.height,ext})
          page.cleanup()
          canvas.width=1;canvas.height=1
        }
      }finally{await loading.destroy()}

      const totalBytes=results.reduce((s,r)=>s+r.blob.size,0)
      const metrics=el('div','','metrics')
      const m1=el('div','');m1.append(el('span','Pages'),el('strong',String(results.length)))
      const m2=el('div','');m2.append(el('span','Total size'),el('strong',formatSize(totalBytes)))
      const m3=el('div','');m3.append(el('span','Format & DPI'),el('strong',`${ext.toUpperCase()} · ${dpiLabel}`))
      metrics.append(m1,m2,m3)

      const acts=el('div','buttons')
      if(results.length===1){
        const dlOne=el('a',`Download Page ${results[0].pageNum} (${ext.toUpperCase()}) · ${formatSize(results[0].blob.size)}`,'btn primary')
        dlOne.href=results[0].url;dlOne.download=`page-${results[0].pageNum}.${ext}`
        acts.append(dlOne)
      }else{
        const dlAll=button(`Download All (${results.length} ${ext.toUpperCase()}s)`,async()=>{
          for(const r of results){
            const a=el('a','');a.href=r.url;a.download=`page-${r.pageNum}.${r.ext}`
            document.body.append(a);a.click();a.remove()
            await new Promise(res=>setTimeout(res,180))
          }
          statusText(`Triggered download for ${results.length} images.`)
        })
        dlAll.className='primary'
        acts.append(dlAll)
      }

      const stitchBox=el('div','')
      if(results.length>=2){
        const stitchBtn=button('Stitch All Pages into Single Long Image',guard(async()=>{
          statusText('Stitching pages into one long image…')
          const stitched=await stitchImages(results,fmt,qual)
          if(!stitched)return
          const sUrl=URL.createObjectURL(stitched.blob)
          outputURLs.push(sUrl)
          const card=el('div','','subcard')
          const head=el('h3','Stitched Long Image')
          head.append(el('small',`${stitched.width} × ${stitched.height} px · ${formatSize(stitched.blob.size)}`))
          const preview=el('img','');preview.src=sUrl;preview.alt='Stitched long PDF image';preview.className='preview'
          const sDl=el('a',`Download Stitched ${ext.toUpperCase()} · ${formatSize(stitched.blob.size)}`,'btn primary')
          sDl.href=sUrl;sDl.download=`stitched-pages.${ext}`
          const sActs=el('div','buttons');sActs.append(sDl)
          card.replaceChildren(head,preview,sActs)
          if(stitched.clamped)card.append(el('p','Canvas size was safely scaled within 16,000 px height / 32 MP browser limits.','note'))
          stitchBox.replaceChildren(card)
          statusText(`Stitched ${results.length} pages (${stitched.width} × ${stitched.height} px).`)
        }))
        acts.append(stitchBtn)
      }

      const grid=el('div','','gallery-grid')
      for(const r of results){
        const card=el('div','','gallery-card')
        const img=document.createElement('img');img.src=r.url;img.alt=`Page ${r.pageNum}`
        const gmeta=el('div','','gmeta')
        gmeta.append(el('strong',`Page ${r.pageNum}`),el('span',`${r.width}×${r.height} · ${formatSize(r.blob.size)}`))
        const dl=el('a',`Download ${ext.toUpperCase()}`,'btn')
        dl.href=r.url;dl.download=`page-${r.pageNum}.${r.ext}`
        card.append(img,gmeta,dl)
        grid.append(card)
      }

      const frag=document.createDocumentFragment()
      frag.append(metrics,acts,stitchBox,grid)
      $('output').replaceChildren(frag)
      const capNote=(mode==='all'&&detectedPages>40)?' (first 40 pages — use Page range for remaining pages)':''
      statusText(`Converted ${results.length} page${results.length===1?'':'s'} to ${ext.toUpperCase()}${capNote}.`)
    }finally{
      $('controls').disabled=false
    }
  })
}
else{
  setup(`<fieldset id="controls">
<label id="drop" class="drop-pro">
<input type="file" class="sr" id="files" ${many?'multiple':''} accept=".pdf,application/pdf">
<span class="drop-ico" aria-hidden="true">${DROP_SVG}</span>
<strong>Choose PDF file${many?'s':''}</strong>
<span class="drop-sub">Drag &amp; drop or browse · 60 MB total</span>
<span class="drop-cta">Browse PDF${many?'s':''}</span>
</label>
<div id="selection"></div><div class="pair">
${rotate||extract?`<label>Pages${rotate?' (blank for all)':''}<input id="range" placeholder="1, 3-5" maxlength="500"></label>`:''}
${rotate?'<label>Clockwise rotation<select id="angle"><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></label>':''}
${compress?'<label>Resolution<select id="resolution"><option value="1">Small · 72 dpi</option><option value="1.5" selected>Balanced · 108 dpi</option><option value="2.5">Detailed · 180 dpi</option></select></label>':''}
</div>
${compress?'<p class="warn">For scans only. This creates a flattened image PDF. Text selection, links, forms and digital signatures are lost.</p>':''}
<div class="buttons"><button class="primary" id="run" type="button">${labels[tool]}</button><button id="clear" type="button">Clear files</button></div></fieldset><div id="output"></div>
<p class="note">Use unlocked PDFs. Keep the original for signatures, forms and annotations. Processing happens on this device.</p>`)

  let files=[],resultURL=''
  function clearOutput(){if(resultURL)URL.revokeObjectURL(resultURL);resultURL='';$('output').replaceChildren();statusText('')}
  function draw(){
    clearOutput();$('selection').replaceChildren()
    files.forEach((file,i)=>{
      const row=el('div','','file-row');row.append(el('span',`${i+1}. ${file.name} · ${formatSize(file.size)}`))
      if(many)for(const d of [-1,1]){const b=button(d===1?'Down':'Up',()=>{[files[i],files[i+d]]=[files[i+d],files[i]];draw()});b.disabled=!files[i+d];row.append(b)}
      row.append(button('Remove',()=>{files.splice(i,1);draw()}));$('selection').append(row)
    })
  }
  function add(incoming){
    if($('controls').disabled||!incoming?.length)return
    const list=[...incoming]
    const batch=many?[...files,...list]:[list[0]]
    if(batch.some(f=>!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf'))return statusText('Choose PDF files only.',true)
    if(batch.reduce((n,f)=>n+f.size,0)>60*1024**2||batch.length>80)return statusText('Use up to 80 files totalling 60 MB or less.',true)
    files=batch;draw()
  }
  $('files').onchange=e=>{add(e.target.files);e.target.value=''}
  bindDrop($('drop'),$('files'),add)
  $('clear').onclick=()=>{files=[];draw()};$('controls').oninput=clearOutput

  function show(blob,name,note){
    resultURL=URL.createObjectURL(blob)
    const link=el('a',`Download ${name} · ${formatSize(blob.size)}`,'btn primary');link.href=resultURL;link.download=name
    $('output').append(el('p',note),link);statusText('Your file is ready.')
  }
  async function loadPDF(file){
    try{return await PDFDocument.load(await file.arrayBuffer())}catch{throw Error(`Could not read ${file.name}. Use an unlocked, undamaged PDF.`)}
  }
  async function rasterCompress(file,out){
    const {pdfjs,root}=await loadPdfJs()
    const loading=openPdfJsDoc(pdfjs,root,await file.arrayBuffer())
    try{
      const doc=await loading.promise
      if(doc.numPages>150)throw Error('Split this document into sections of up to 150 pages first.')
      const desired=Number($('resolution').value)
      for(let i=1;i<=doc.numPages;i++){
        statusText(`Rendering page ${i} of ${doc.numPages}…`)
        const page=await doc.getPage(i),base=page.getViewport({scale:1}),scale=Math.min(desired,Math.sqrt(12000000/(base.width*base.height)),6000/Math.max(base.width,base.height))
        const viewport=page.getViewport({scale}),canvas=document.createElement('canvas')
        canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
        await page.render({canvas,canvasContext:canvas.getContext('2d'),viewport,background:'white'}).promise
        const blob=await canvasBlob(canvas,'image/jpeg',desired===1?.56:desired===1.5?.72:.85)
        page.cleanup();canvas.width=1;canvas.height=1
        const image=await out.embedJpg(await blob.arrayBuffer())
        out.addPage([base.width,base.height]).drawImage(image,{x:0,y:0,width:base.width,height:base.height})
      }
    }finally{await loading.destroy()}
  }
  $('run').onclick=guard(async()=>{
    clearOutput();if(files.length<(merge?2:1))throw Error(merge?'Choose at least two PDFs.':'Choose a file to start.')
    $('controls').disabled=true
    try{
      statusText('Processing…')
      let out=await PDFDocument.create()
      if(compress){await rasterCompress(files[0],out)}
      else for(const input of files){
        const doc=await loadPDF(input),range=$('range')?.value.trim()
        if(extract&&!range)throw Error(`Enter pages to extract. This file has ${doc.getPageCount()} pages.`)
        const indices=range?pageIndices(range,doc.getPageCount()):doc.getPageIndices()
        if(rotate){out=doc;for(const i of new Set(indices)){const page=out.getPage(i);page.setRotation(degrees((page.getRotation().angle+Number($('angle').value))%360))}}
        else for(const p of await out.copyPages(doc,indices))out.addPage(p)
      }
      const blob=new Blob([await out.save()],{type:'application/pdf'})
      let note=out.getPageCount()+' page(s)'
      if(compress)note+=` · Original ${formatSize(files[0].size)} · `+(blob.size>=files[0].size?'Output is no smaller. Keep the original.':`${((1-blob.size/files[0].size)*100).toFixed(1)}% smaller`)
      show(blob,tool+'.pdf',note)
    }finally{$('controls').disabled=false}
  })
}
