'use strict'
const merge=tool==='merge-pdf',rotate=tool==='rotate-pdf',extract=tool==='split-pdf',images=tool==='images-to-pdf',jpg=tool==='pdf-to-jpg',compress=tool==='compress-pdf',many=merge||images
const labels={'merge-pdf':'Merge PDFs','rotate-pdf':'Rotate pages','split-pdf':'Extract pages','images-to-pdf':'Create PDF','pdf-to-jpg':'Convert to JPG','compress-pdf':'Compress PDF'}
const fileKind=images?'JPG or PNG':'PDF'
setup(`<fieldset id="controls">
<label id="drop" class="drop"><input type="file" class="sr" id="files" ${many?'multiple':''} accept="${images?'image/jpeg,image/png':'.pdf,application/pdf'}"><strong>Choose ${fileKind} file${many?'s':''}</strong><span>or drop ${many?'files':'a file'} here · 60 MB total</span></label>
<div id="selection"></div><div class="pair">
${rotate||extract?`<label>Pages${rotate?' (blank for all)':''}<input id="range" placeholder="1, 3-5" maxlength="500"></label>`:''}
${rotate?'<label>Clockwise rotation<select id="angle"><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></label>':''}
${images?'<label>Page size<select id="paper"><option>Original proportions</option><option>A4</option></select></label>':''}
${jpg?'<label>Page number<input id="page" type="number" min="1" step="1" value="1"></label>':''}
${compress||jpg?'<label>Resolution<select id="resolution"><option value="1">Small · 72 dpi</option><option value="1.5" selected>Balanced · 108 dpi</option><option value="2.5">Detailed · 180 dpi</option></select></label>':''}
</div>
${compress?'<p class="warn">For scans only. This creates a flattened image PDF. Text selection, links, forms and digital signatures are lost.</p>':''}
<div class="buttons"><button class="primary" id="run">${labels[tool]}</button><button id="clear">Clear files</button></div></fieldset><div id="output"></div>
<p class="note">${images?'Use JPEG or PNG files.':'Use unlocked PDFs. Keep the original for signatures, forms and annotations.'} Processing happens on this device.</p>`)
const {PDFDocument,degrees}=PDFLib
let files=[],resultURL=''
function clearOutput(){if(resultURL)URL.revokeObjectURL(resultURL);resultURL='';$('output').replaceChildren();statusText('')}
function draw(){
clearOutput();$('selection').replaceChildren()
files.forEach((file,i)=>{
const row=el('div','','file-row');row.append(el('span',`${i+1}. ${file.name} · ${formatSize(file.size)}`))
if(many)for(const d of [-1,1]){const b=button(d===1?'Down':'Up',()=>{[files[i],files[i+d]]=[files[i+d],files[i]];draw()});b.disabled=!files[i+d];row.append(b)}
row.append(button('Remove',()=>{files.splice(i,1);draw()}));$('selection').append(row)})}
function add(incoming){
if($('controls').disabled||!incoming.length)return
const batch=many?[...files,...incoming]:[incoming[0]]
if(batch.some(f=>images?!/\.(jpe?g|png)$/i.test(f.name):!/\.pdf$/i.test(f.name)))return statusText(`Choose ${fileKind} files only.`,true)
if(batch.reduce((n,f)=>n+f.size,0)>60*1024**2||batch.length>80)return statusText('Use up to 80 files totalling 60 MB or less.',true)
files=batch;draw()
}
$('files').onchange=e=>{add(e.target.files);e.target.value=''}
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('over')}
$('drop').ondragleave=()=>$('drop').classList.remove('over')
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('over');add(e.dataTransfer.files)}
$('clear').onclick=()=>{files=[];draw()};$('controls').oninput=clearOutput
function show(blob,name,note){
resultURL=URL.createObjectURL(blob)
if(jpg){const img=el('img','');img.src=resultURL;img.alt='Converted PDF page';img.className='preview';$('output').append(img)}
const link=el('a',`Download ${name} · ${formatSize(blob.size)}`,'btn primary');link.href=resultURL;link.download=name;$('output').append(el('p',note),link);statusText('Your file is ready.')}
async function loadPDF(file){
try{return await PDFDocument.load(await file.arrayBuffer())}catch{throw Error(`Could not read ${file.name}. Use an unlocked, undamaged PDF.`)}}
async function raster(file,out){
const root=new URL('../vendor/',location.href).href
const pdfjs=await import(root+'pdf.min.mjs')
pdfjs.GlobalWorkerOptions.workerSrc=root+'pdf.worker.min.mjs'
const loading=pdfjs.getDocument({data:await file.arrayBuffer(),cMapUrl:root+'cmaps/',cMapPacked:true,standardFontDataUrl:root+'standard_fonts/',wasmUrl:root+'wasm/',iccUrl:root+'iccs/',isEvalSupported:false})
try{
const doc=await loading.promise
const start=jpg?Number($('page').value):1,last=jpg?start:doc.numPages
if(!Number.isInteger(start)||start<1||start>doc.numPages)throw Error(`Enter a page from 1 to ${doc.numPages}.`)
if(!jpg&&doc.numPages>150)throw Error('Split this document into sections of up to 150 pages first.')
const desired=Number($('resolution').value)
for(let i=start;i<=last;i++){
statusText(`Rendering page ${i} of ${doc.numPages}…`)
const page=await doc.getPage(i),base=page.getViewport({scale:1}),scale=Math.min(desired, Math.sqrt(12000000/(base.width*base.height)),6000/Math.max(base.width,base.height))
const viewport=page.getViewport({scale}),canvas=document.createElement('canvas')
canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
await page.render({canvas,canvasContext:canvas.getContext('2d'),viewport,background:'white'}).promise
const blob=await canvasBlob(canvas,'image/jpeg',jpg?.95:desired===1?.56:desired===1.5?.72:.85)
page.cleanup();canvas.width=1;canvas.height=1
if(jpg){show(blob,`page-${i}.jpg`,`Page ${i} of ${doc.numPages}`);return}
const image=await out.embedJpg(await blob.arrayBuffer())
out.addPage([base.width,base.height]).drawImage(image,{x:0,y:0,width:base.width,height:base.height})
}
}finally{await loading.destroy()}}
$('run').onclick=guard(async()=>{
clearOutput();if(files.length<(merge?2:1))throw Error(merge?'Choose at least two PDFs.':'Choose a file to start.')
$('controls').disabled=true
try{
statusText('Processing…')
let out=await PDFDocument.create()
if(compress||jpg){await raster(files[0],out);if(jpg)return}
else if(images){for(const [i,file] of files.entries()){
statusText(`Reading image ${i+1} of ${files.length}…`)
const img=await imageFrom(file)
let w=img.naturalWidth,h=img.naturalHeight
const ratio=Math.min(1,4096/Math.max(w,h),Math.sqrt(10000000/(w*h)))
const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio))
const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
const photo=await out.embedJpg(await (await canvasBlob(canvas,'image/jpeg',.93)).arrayBuffer())
const [pw,ph]=$('paper').selectedIndex?(w>h?[842,595]:[595,842]):[canvas.width*.75,canvas.height*.75]
const scale=Math.min(pw/w,ph/h)
out.addPage([pw,ph]).drawImage(photo,{x:(pw-w*scale)/2,y:(ph-h*scale)/2,width:w*scale,height:h*scale})
canvas.width=1;canvas.height=1}}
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
