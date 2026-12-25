'use strict'
const $=id=>document.getElementById(id)
const tool=document.body.dataset.tool
const workspace=$('work')
const setup=html=>{workspace.innerHTML=html;workspace.oninput=()=>statusText('')}
const statusText=(message,error=false)=>{const s=$('status');if(!s)return;s.textContent=message;s.className=error?'error':''}
function el(tag,txt,cls=''){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined&&txt!==null)e.textContent=txt;return e}
function button(text,action){const b=el('button',text);b.type='button';b.onclick=action;return b}
function download(content,filename,type='text/plain;charset=utf-8'){
const url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}))
const a=el('a','Download');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function formatSize(n){return n>1048576?(n/1048576).toFixed(2)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function guard(fn){return async e=>{const b=e?.currentTarget;try{if(b?.tagName==='BUTTON')b.disabled=true;statusText('');await fn(e)}catch(error){statusText(error?.message||String(error),true)}finally{if(b?.tagName==='BUTTON')b.disabled=false}}}
async function copyText(node){const val=typeof node==='string'?node:node.value;try{await navigator.clipboard.writeText(val);statusText('Copied to clipboard.')}catch{if(typeof node!=='string'&&node?.select){node.select();statusText('Text selected. Use the copy command on your device.')}else{statusText('Clipboard access blocked. Use Download instead.',true)}}}
function canvasBlob(c,type='image/png',quality=.92){return new Promise((resolve,reject)=>c.toBlob(blob=>blob?resolve(blob):reject(Error('Image too large. Try a smaller size.')),type,quality))}
function imageFrom(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Choose a readable image file.'))};img.src=url})}
function setupFilter(input,container,count,catBar=null){
const cards=[...container.querySelectorAll('a')]
let activeCat='all'
const apply=()=>{
const words=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
let total=0
for(const card of cards){
const text=(card.innerText||card.textContent).toLowerCase()
const cat=(card.dataset.cat||'').toLowerCase()
const matchWords=!words.length||words.every(w=>text.includes(w))
const matchCat=activeCat==='all'||cat===activeCat
card.hidden=!(matchWords&&matchCat)
if(!card.hidden)total++
}
count.textContent=total===cards.length?'':total?`${total} ${total===1?'match':'matches'}`:'No matches. Try a shorter search.'
}
input.oninput=apply
input.onkeydown=e=>{if(e.key==='Enter')cards.find(c=>!c.hidden)?.click()}
if(catBar){
const btns=[...catBar.querySelectorAll('button[data-cat]')]
for(const btn of btns){
btn.onclick=()=>{
activeCat=(btn.dataset.cat||'all').toLowerCase()
for(const b of btns)b.setAttribute('aria-pressed',b===btn?'true':'false')
apply()
}
}
}
}
if($('query'))setupFilter($('query'),$('cards'),$('count'),$('catBar'))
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
document.addEventListener('paste',e=>{const input=workspace?.querySelector('input[type=file][accept*="image/"]'),file=e.clipboardData?.files[0]
if(!input||!file||!input.accept.includes(file.type))return
const data=new DataTransfer();data.items.add(file);input.files=data.files;input.dispatchEvent(new Event('change',{bubbles:true}))})
// drop a CSV file straight onto the data box
workspace?.addEventListener('dragover',e=>{if(e.target.id==='raw')e.preventDefault()})
workspace?.addEventListener('drop',async e=>{const file=e.dataTransfer.files[0];if(e.target.id!=='raw'||!file)return;e.preventDefault()
if(file.size>3000000||!/\.csv$/i.test(file.name)){statusText('Drop a CSV file smaller than 3 MB.',true);return}
e.target.value=await file.text();e.target.dispatchEvent(new Event('input',{bubbles:true}))})

// drop an image or CSV anywhere on a tool to open it
const picker=()=>$('drop')?null:workspace?.querySelector('input[type=file]')
workspace?.addEventListener('dragover',e=>{if(picker()&&e.dataTransfer.types.includes('Files'))e.preventDefault()})
workspace?.addEventListener('drop',e=>{const input=picker(),files=[...e.dataTransfer.files]
if(!input||!files.length||e.defaultPrevented&&e.target.id==='raw')return
e.preventDefault()
const ok=files.filter(f=>!input.accept||input.accept.split(',').some(a=>a.startsWith('.')?f.name.toLowerCase().endsWith(a):f.type===a))
if(!ok.length){statusText('This file type is not supported here.',true);return}
const data=new DataTransfer();(input.multiple?ok:ok.slice(0,1)).forEach(f=>data.items.add(f));input.files=data.files;input.dispatchEvent(new Event('change',{bubbles:true}))})
