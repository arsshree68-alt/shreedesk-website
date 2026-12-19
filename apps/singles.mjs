import {sites} from './catalog.mjs'
import {readFileSync as read,writeFileSync as write,rmSync,cpSync,mkdirSync} from 'node:fs'
for(const [slug,s] of Object.entries(sites))if(slug!=='blog')for(const [id,title] of s.tools){
const src='output/'+slug+'/',dir='single/'+id+'/',host=`https://${id}.shreedesk.in/`,parent=`https://${slug}.shreedesk.in/`
rmSync(dir,{recursive:true,force:true});mkdirSync(dir,{recursive:true})
for(const f of ['_headers','style.css','common.js','assets','licenses','logic.js',slug+'.js'])cpSync(src+f,dir+f,{recursive:true})
if(slug==='pdf'&&!['compress-pdf','pdf-to-jpg'].includes(id))cpSync(src+'vendor/pdf-lib.min.js',dir+'vendor/pdf-lib.min.js')
else if(slug!=='play'&&(slug!=='labs'||id==='qr-code-generator'))cpSync(src+'vendor',dir+'vendor',{recursive:true})
for(const key of [id,'developer','privacy','404']){
const file=key==='404'?'404.html':key+'/index.html',r=key===id?'./':key==='404'?'/':'../'
let html=read(src+file,'utf8').replaceAll(parent+id+'/',host).replaceAll(parent,host).replaceAll('../',r)
for(const [other] of s.tools)html=html.replaceAll(`href="${r}${other}/"`,`href="${other===id?r:parent+other+'/'}"`)
html=html.replace('class="back" href="'+r+'"','class="back" href="'+parent+'"').replace('Meet the developer |',`Meet the developer of ${title} |`).replace('Privacy and terms |',`Privacy and terms for ${title} |`)
if(key==='developer'||key==='privacy')mkdirSync(dir+key)
write(dir+(key===id?'index.html':file),html)}
write(dir+'robots.txt',`User-agent: *\nAllow: /\nSitemap: ${host}sitemap.xml\n`)
write(dir+'sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${host}</loc></url></urlset>`)
}
