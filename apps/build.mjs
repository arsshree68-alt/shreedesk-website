import {sites,guides,person,email,origin} from './catalog.mjs'
import * as L from 'lucide'
import {mkdirSync,cpSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">${L[k].map(([t,p])=>`<${t} ${Object.entries(p).map(([n,v])=>`${n}="${v}"`).join(' ')}/>`).join('')}</svg>`
const headers=`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' blob: data:; connect-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self' mailto:; frame-ancestors 'none'

/vendor/*.mjs
  Content-Type: text/javascript
`
for(const [slug,s] of Object.entries(sites)){
const base=`https://${slug}.shreedesk.in/`,out='output/'+slug+'/',blog=slug==='blog',noun=blog?'guides':slug==='play'?'games':'tools'
rmSync(out,{recursive:true,force:true})
function write(file,text){mkdirSync(out+file.slice(0,file.lastIndexOf('/')+1),{recursive:true});writeFileSync(out+file,text)}
const copy=(src,target=src)=>cpSync(src,out+target,{recursive:true})
for(const f of ['style.css','common.js','assets/logo.webp','assets/share.png','assets/developer.webp'])copy(f)
if(!blog){copy('logic.js');copy(slug+'.js')}
const mod=(src,to='vendor/'+src.split('/').pop())=>copy('node_modules/'+src,to)
for(const font of ['inter','manrope']){
mod(`@fontsource-variable/${font}/files/${font}-latin-wght-normal.woff2`,`assets/${font}.woff2`)
mod(`@fontsource-variable/${font}/LICENSE`,`licenses/${font}.txt`)}
mod('lucide/LICENSE','licenses/lucide.txt')
if(slug==='pdf'){
mod('pdf-lib/dist/pdf-lib.min.js');mod('pdf-lib/LICENSE.md','licenses/pdf-lib.txt');mod('pdfjs-dist/LICENSE','licenses/pdfjs.txt')
for(const f of ['legacy/build/pdf.min.mjs','legacy/build/pdf.worker.min.mjs','wasm','iccs','cmaps','standard_fonts'])mod('pdfjs-dist/'+f)
}
if(['office','data'].includes(slug)){mod('papaparse/papaparse.min.js');mod('papaparse/LICENSE','licenses/papaparse.txt')}
if(slug==='labs'){mod('qrcode-generator/dist/qrcode.js');mod('qrcode-generator/dist/qrcode_UTF8.js')}
write('_headers',headers)
const entries=[]
const mail=`<a href="mailto:${email}?subject=${encodeURIComponent(s.name+' feedback')}">${email}</a>`
for(const item of [['',s.title,s.icon,s.desc],...s.tools,['developer','Meet the developer','UserRound',`Contact ${person} with feedback on ${s.name}.`],['privacy','Privacy and terms','ShieldCheck',`How ${s.name} handles files, browser storage and feedback.`],['404','Page not found','Search','Use the directory to find your page.']]){
const [id,title,mark,desc,hint]=item,detail=s.tools.includes(item),r=id==='404'?'/':id?'../':'./',url=base+(id?id+'/':''),full=title+' | '+s.name
const link=([key,label,i,d,topic])=>`<a href="${r}${key}/"><span class="tile">${icon(i)}</span>${icon('ArrowUpRight')}<h3>${label}</h3><p>${d}</p>${blog?`<small>${topic}</small>`:''}</a>`
const portrait=`<img src="${r}assets/developer.webp" alt="${person}" class="portrait">`
let content='',scripts=['common.js']
if(!id)content=`<section class="hero"><div><b>${icon(mark)} ${s.name}</b><h1>${title}<em>.</em></h1><p>${desc}</p></div><div class="art" aria-hidden="true">${[mark,...s.tools.slice(0,3).map(t=>t[2])].map(k=>`<span>${icon(k)}</span>`).join('')}</div></section>
<section><div class="row"><h2>All ${noun}</h2><label class="filter">${icon('Search')}<input id="query" type="search" aria-label="Filter ${noun}" placeholder="Find ${noun}"></label></div><p id="count" role="status"></p><div id="cards" class="cards ${s.tools.length===4?'four':''}">${s.tools.map(link).join('')}</div></section>`
else{
content=`<a class="back" href="${r}">${icon('ArrowLeft')} All ${noun}</a><article><b>${icon(mark)} ${detail&&blog?hint:s.name}</b><h1>${title}</h1><p>${desc}</p>`
if(detail&&blog){
const [,,,,,related,parts]=guides.find(t=>t[0]===id)
const [app,key]=related?related.split('/'):[]
const target=app&&sites[app].tools.find(t=>t[0]===key)
content+=`<div class="by">${portrait} By ${person} · ${Math.max(1,Math.round(parts.flat().join(' ').split(/\s+/).length/200))} min read</div>`+parts.map(([a,b])=>(a?`<h2>${a}</h2>`:'')+`<p>${b}</p>`).join('')+(target?`<a class="btn primary" href="https://${app}.shreedesk.in/${key}/">Open ${target[1]} ${icon('ArrowUpRight')}</a>`:'')
}else if(detail){
scripts.push('logic.js')
if(slug==='pdf')scripts.push('vendor/pdf-lib.min.js')
if(['office','data'].includes(slug))scripts.push('vendor/papaparse.min.js')
if(id==='qr-code-generator')scripts.push('vendor/qrcode.js','vendor/qrcode_UTF8.js')
scripts.push(slug+'.js')
content+=`<section class="panel"><noscript>Enable JavaScript to use this tool.</noscript><div id="work"></div><p id="status" role="status" aria-live="polite"></p></section><aside><h2>How to ${slug==='play'?'play':'use this tool'}</h2><p>${hint}</p></aside>`
}else if(id==='developer')content+=`<div class="profile panel">${portrait}<div><h2>${person}</h2><b>Developer · ShreeDesk</b><p>Found an issue? Include the page name, your browser and what you expected to happen. Please leave out private files and personal details.</p>${mail}<a href="https://www.instagram.com/shree_desk/" rel="me noopener">Instagram @shree_desk</a></div></div>`
else if(id==='privacy')content+=`<h2>On your device</h2><p>Searches and calculations run locally. ShreeDesk does not upload your tool inputs. ${slug==='office'?'Tasks and your document draft remain in this browser until removed or cleared. ':''}${slug==='play'?'Best game scores are kept in this browser. ':''}Keep a separate copy of important work. Browser or device limits may affect results.</p><h2>Page requests and feedback</h2><p>The host may log IP addresses, browser details and requested paths. Email links open your email app. If you send feedback, your provider and the recipient receive the message. Contact ${mail} with questions.</p><h2>Using this site</h2><p>Use material you have permission to process. Keep originals, check results and respect the rights of others. External sites have their own policies.</p>`
content+='</article>'
if(detail)content+=`<h2>More ${noun}</h2><div class="cards">${s.tools.filter(t=>t!==item).slice(0,3).map(link).join('')}</div>`
}
const schema={'@context':'https://schema.org','@type':detail?blog?'Article':'WebApplication':id==='developer'?'ProfilePage':id?'WebPage':'WebSite',name:title,url,description:desc,...(detail?blog?{headline:title,author:{'@type':'Person',name:person,url:base+'developer/'}}:{operatingSystem:'Any',applicationCategory:slug==='play'?'GameApplication':'UtilitiesApplication',offers:{'@type':'Offer',price:'0',priceCurrency:'INR'}}:id==='developer'?{mainEntity:{'@type':'Person',name:person,image:base+'assets/developer.webp',email}}:{})}
 const seoTitle={'merge-pdf':'Merge PDF Files Online, No Upload','split-pdf':'Split PDF and Extract Pages, No Upload','rotate-pdf':'Rotate PDF Pages Online','images-to-pdf':'JPG and PNG to PDF Converter','compress-pdf':'Compress a Scanned PDF Online','pdf-to-jpg':'PDF to JPG Converter, No Upload','photo-signature-resizer': 'Photo and Signature Resizer in KB for Online Forms', 'image-resizer': 'Image Resizer: Change Width and Height in Pixels', 'qr-code-generator': 'Free QR Code Generator for Links and Text', 'word-counter': 'Word Counter and Character Counter Online', 'csv-cleaner': 'CSV Cleaner: Remove Empty Rows and Find Duplicates', 'csv-to-json': 'CSV to JSON Converter Online', 'unit-converter': 'Unit Converter: Length, Weight, Area and Temperature', 'json-formatter': 'JSON Formatter and Validator Online', 'statistics-calculator': 'Mean, Median, Mode and Standard Deviation Calculator', 'document-editor': 'Online Text Editor: Write and Print Documents'}
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(seoTitle[id]||full)}</title><meta name="description" content="${esc(desc)}">${id==="404"?"":'<link rel="canonical" href="'+url+'">'}<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="${detail&&blog?'article':'website'}"><meta property="og:image" content="${base}assets/share.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="${r}assets/logo.webp"><meta name="theme-color" content="${s.color}"><link rel="stylesheet" href="${r}style.css"><script type="application/ld+json">${JSON.stringify(schema)}</script>${id==='404'?'<meta name="robots" content="noindex">':''}${scripts.map(f=>`<script defer src="${r}${f}"></script>`).join('')}</head>
<body data-tool="${detail?id:''}" style="--accent:${s.color}"><a class="skip" href="#main">Skip to content</a><header><nav><a class="brand" href="${r}"><span><img src="${r}assets/logo.webp" alt=""></span>ShreeDesk <small>${s.brand}</small></a><div><a class="suite" href="${origin}/">All products ${icon('ArrowUpRight')}</a><button id="search" aria-label="Search">${icon('Search')}</button></div></nav></header><main id="main">${content}</main>
<footer><div class="row"><a class="by" href="${r}developer/">${portrait}<span><small>Developer</small>${person}</span></a><a href="${r}privacy/">Privacy &amp; terms</a>${mail}</div><nav class="row eco" aria-label="ShreeDesk sites"><a href="https://shreedesk.in" rel="noopener">Website</a><a href="https://office.shreedesk.in" rel="noopener">Office</a><a href="https://pdf.shreedesk.in" rel="noopener">PDFMaster</a><a href="https://data.shreedesk.in" rel="noopener">Data</a><a href="https://play.shreedesk.in" rel="noopener">Play</a><a href="https://labs.shreedesk.in" rel="noopener">Labs</a><a href="https://blog.shreedesk.in" rel="noopener">Blog</a><a href="https://www.instagram.com/shree_desk/" rel="noopener">Instagram @shree_desk</a></nav></footer>
<dialog id="finder" aria-label="Search ${noun}"><div><div class="row"><h2>Search ${noun}</h2><button id="close" aria-label="Close">${icon('X')}</button></div><input id="lookup" type="search" aria-label="Keyword" placeholder="Type to filter"><p role="status" id="found-count"></p><div id="found">${s.tools.map(([key,t])=>`<a href="${r}${key}/">${t}</a>`).join('')}</div></div></dialog></body></html>`
write(id==='404'?'404.html':(id?id+'/':'')+'index.html',html)
if(id!=='404')entries.push(url)
}
write('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`)
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.map(url=>`<url><loc>${url}</loc></url>`).join('')}</urlset>`)
console.log(slug,entries.length)
}
