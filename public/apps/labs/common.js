'use strict'
const $=id=>document.getElementById(id)
const tool=document.body.dataset.tool
const workspace=$('work')
const setup=html=>{workspace.innerHTML=html;workspace.oninput=()=>statusText('')}
const statusText=(message,error=false)=>{$('status').textContent=message;$('status').className=error?'error':''}
function el(tag,txt,cls=''){const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e}
function button(text,action){const b=el('button',text);b.type='button';b.onclick=action;return b}
function download(content,filename,type='text/plain;charset=utf-8'){
const url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}))
const a=el('a','Download');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function formatSize(n){return n>1048576?(n/1048576).toFixed(2)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function guard(fn){return async e=>{const b=e?.currentTarget;try{if(b?.tagName==='BUTTON')b.disabled=true;statusText('');await fn(e)}catch(error){statusText(error?.message||String(error),true)}finally{if(b?.tagName==='BUTTON')b.disabled=false}}}
async function copyText(node){try{await navigator.clipboard.writeText(node.value);statusText('Copied to clipboard.')}catch{node.select();statusText('Text selected. Use the copy command on your device.')}} 
function canvasBlob(c,type='image/png',quality=.92){return new Promise((resolve,reject)=>c.toBlob(blob=>blob?resolve(blob):reject(Error('Image too large. Try a smaller size.')),type,quality))}
function imageFrom(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Choose a readable image file.'))};img.src=url})}
function setupFilter(input,container,count){
const cards=[...container.querySelectorAll('a')]
input.oninput=()=>{const words=input.value.trim().toLowerCase().split(/\s+/)
let total=0;for(const card of cards){card.hidden=!words.every(w=>(card.innerText||card.textContent).toLowerCase().includes(w));if(!card.hidden)total++}
count.textContent=total===cards.length?'':total?`${total} ${total===1?'match':'matches'}`:'No matches. Try a shorter search.'}
input.onkeydown=e=>{if(e.key==='Enter')cards.find(c=>!c.hidden)?.click()}
}
if($('query'))setupFilter($('query'),$('cards'),$('count'))
if($('search')){
const openSearch=()=>{$('finder').showModal();$('lookup').focus()}
$('search').onclick=openSearch
$('close').onclick=()=>$('finder').close()
$('finder').onclick=e=>{if(e.target===$('finder'))$('finder').close()}
setupFilter($('lookup'),$('found'),$('found-count'))
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}})
}

// share button on every tool and article
const heading=document.querySelector('article h1')
if(heading&&(navigator.share||navigator.clipboard)){
const share=button(navigator.share?'Share this page':'Copy page link',async()=>{const url=document.querySelector('link[rel=canonical]')?.href||location.href
try{if(navigator.share)await navigator.share({title:document.title,url});else{await navigator.clipboard.writeText(url);share.textContent='Link copied'}}catch{}})
share.className='btn'
heading.parentElement.append(share)
}

// paste a copied image or screenshot into image tools
document.addEventListener('paste',e=>{
const files=[...(e.clipboardData?.files||[])];if(!files.length)return
if(tool==='photo-signature-resizer'){
const isBatch=$('mBatch')?.getAttribute('aria-pressed')==='true'
if(isBatch){
const batchIn=$('batchFiles');if(!batchIn)return
const ok=files.filter(f=>f.type.startsWith('image/'));if(!ok.length)return
const data=new DataTransfer();ok.forEach(f=>data.items.add(f))
batchIn.files=data.files;batchIn.dispatchEvent(new Event('change',{bubbles:true}))
return
}
const file=files[0]
if($('mJoin')?.getAttribute('aria-pressed')==='true'){
const picIn=$('pic'),sigIn=$('sig')
const target=(picIn&&picIn.dataset.hasFile==='1'&&sigIn)?sigIn:picIn
if(target&&target.accept.includes(file.type)){const data=new DataTransfer();data.items.add(file);target.files=data.files;target.dispatchEvent(new Event('change',{bubbles:true}))}
return
}
const picIn=$('pic')
if(picIn&&picIn.accept.includes(file.type)){const data=new DataTransfer();data.items.add(file);picIn.files=data.files;picIn.dispatchEvent(new Event('change',{bubbles:true}))}
return
}
const file=files[0]
const input=workspace?.querySelector('input[type=file][accept*="image/"]')
if(!input||!input.accept.includes(file.type))return
const data=new DataTransfer();data.items.add(file);input.files=data.files;input.dispatchEvent(new Event('change',{bubbles:true}))})
// drop a CSV file straight onto the data box
workspace?.addEventListener('dragover',e=>{if(e.target.id==='raw')e.preventDefault()})
workspace?.addEventListener('drop',async e=>{const file=e.dataTransfer.files[0];if(e.target.id!=='raw'||!file)return;e.preventDefault()
if(file.size>3000000||!/\.csv$/i.test(file.name)){statusText('Drop a CSV file smaller than 3 MB.',true);return}
e.target.value=await file.text();e.target.dispatchEvent(new Event('input',{bubbles:true}))})

// drop an image or CSV anywhere on a tool to open it (skip custom .drop-pro zones)
const picker=()=>{
if($('drop'))return null
if(tool==='photo-signature-resizer'){
if($('mBatch')?.getAttribute('aria-pressed')==='true')return $('batchFiles')
if($('mJoin')?.getAttribute('aria-pressed')==='true')return ($('pic')?.dataset.hasFile==='1'&&$('sig'))?$('sig'):$('pic')
return $('pic')
}
return workspace?.querySelector('input[type=file]')
}
workspace?.addEventListener('dragover',e=>{if(e.target.closest?.('.drop-pro'))return;if(picker()&&e.dataTransfer.types.includes('Files'))e.preventDefault()})
workspace?.addEventListener('drop',e=>{if(e.target.closest?.('.drop-pro'))return;const input=picker(),files=[...e.dataTransfer.files]
if(!input||!files.length||e.defaultPrevented&&e.target.id==='raw')return
e.preventDefault()
const ok=files.filter(f=>!input.accept||input.accept.split(',').some(a=>a.startsWith('.')?f.name.toLowerCase().endsWith(a):f.type===a))
if(!ok.length){statusText('This file type is not supported here.',true);return}
const data=new DataTransfer();(input.multiple?ok:ok.slice(0,1)).forEach(f=>data.items.add(f));input.files=data.files;input.dispatchEvent(new Event('change',{bubbles:true}))})
