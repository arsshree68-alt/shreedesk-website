import {sites} from './catalog.mjs'
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import Papa from 'papaparse'
import {PDFDocument,degrees} from 'pdf-lib'
const get=p=>fs.readFileSync(p,'utf8')
const ctx=vm.createContext({Papa});vm.runInContext(get('logic.js'),ctx)
assert.equal(ctx.safeCSV([['=1','-3']]),"'=1,-3")
assert.equal(ctx.contrast('#ffffff','#000000'),21)
assert.equal(ctx.winner(['X','','','','X','','','','X']),'X')
assert.equal(ctx.winner([1,2,1,1,2,2,2,1,1]),'draw')
assert.equal(ctx.stats([3,1,2],true)['Standard deviation'],1)
assert.equal(ctx.stats([3,5,1,1],false).Median,2)
assert.throws(()=>ctx.pageIndices('3-1',4))
assert.throws(()=>ctx.pageIndices('5',4))
const doc=await PDFDocument.create()
for(let i=0;i<3;i++)doc.addPage([300+i,200])
const next=await PDFDocument.create()
for(const p of await next.copyPages(doc,[...ctx.pageIndices('3,1-2',3)]))next.addPage(p)
next.getPage(1).setRotation(degrees(90))
const out=await PDFDocument.load(await next.save())
assert.equal(out.getPage(1).getRotation().angle,90);assert.equal(out.getPage(0).getWidth(),302)
let count=0,links=0
for(const [slug,s] of Object.entries(sites)){
for(const key of [slug,...slug==='blog'?[]:s.tools.map(t=>t[0])]){
const root=(key===slug?'output/':'single/')+key+'/',base=`https://${key}.shreedesk.in/`
for(const raw of fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.html'))){
const file=raw.replaceAll('\\','/')
const html=get(root+raw),url=base+file.replace(/index.html$/,'')
if(file!=='404.html'){assert(html.includes(`rel="canonical" href="${url}"`),url);count++}
assert(!/coming soon|planned product/i.test(html))
assert(html.includes('Abhishek Raj Shrivastava')&&html.includes('shreedesk.ars@gmail.com'))
assert.equal(html.match(/<h1>/g).length,1)
JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
for(const [,path] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
const u=new URL(path,url)
if(u.protocol==='mailto:'||u.hostname==='shreedesk.in'||u.hostname==='www.instagram.com')continue
const folder=u.hostname.split('.')[0]
const target=(folder===key?root:'output/'+folder+'/')+u.pathname.slice(1)+(u.pathname.endsWith('/')?'index.html':'')
assert(fs.existsSync(target),file+' -> '+target);links++
}
}
}
}
console.log('Passed PDF, CSV, game, statistics and contrast tests.',count,'pages,',links,'links and assets verified.')
