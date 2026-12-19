import {sites} from './catalog.mjs'
import {cpSync,readFileSync,writeFileSync,readdirSync,rmSync} from 'node:fs'
const root=(process.argv[2]||'../master')+'/'
for(const slug in sites){
const dir=root+'public/apps/'+slug
rmSync(dir,{recursive:true,force:true});cpSync('output/'+slug,dir,{recursive:true})
for(const file of readdirSync(dir,{recursive:true})){
if(['_headers','robots.txt','sitemap.xml','404.html'].includes(file)){rmSync(dir+'/'+file);continue}
if(!file.endsWith('.html'))continue
const html=readFileSync(dir+'/'+file,'utf8').replace('href="https://shreedesk.in/"','href="/"').replace(/class="btn primary" href="https:\/\/(\w+).shreedesk.in\//g,'class="btn primary" href="/apps/$1/')
writeFileSync(dir+'/'+file,html)
}}
const products=Object.entries(sites).map(([slug,s],i)=>({slug:slug==='pdf'?'pdfmaster':slug,name:s.name,category:['Productivity','PDF & Documents','Data & Statistics','Entertainment','Learning','Utilities'][i],icon:['document','pdf','chart','game','book','lab'][i],status:'live',url:`https://${slug}.shreedesk.in`,local:`/apps/${slug}/`,description:['Write, edit CSV tables, count words and track tasks.','Merge, split, rotate, compress and convert PDFs.','Clean CSV files, calculate statistics and create charts.','Play memory, word, timing and strategy games.','Follow six step-by-step guides to everyday tasks.','Generate QR codes, resize images and convert units.'][i],overview:s.desc,uses:s.tools.map(t=>t[1]),tools:s.tools.map(([slug,title,,desc])=>({slug,title,desc})),article:['organise-project-files','check-before-sharing-a-pdf','clean-a-spreadsheet',undefined,'organise-project-files'][i]}))
writeFileSync(root+'src/data/products.ts',`import type { Product } from '../types/content.ts'
export const products: Product[] = ${JSON.stringify(products,null,2)}
export const productPath = (p: Product) => '/products/' + p.slug
export const categories = [...new Set(products.map((p) => p.category))]
`)
for(const name of ['logo','developer'])cpSync('assets/'+name+'.webp',root+'public/'+name+'.webp')
cpSync('output/pdf/_headers',root+'public/_headers')
const svg=root+'public/images/ecosystem.svg'
writeFileSync(svg,readFileSync(svg,'utf8').replace(/<g (?:transform="matrix\(1\.39|id="custom-logo")[\s\S]*?(?=<g transform="translate\(142 98)/,`<g id="custom-logo" transform="translate(317 194)"><clipPath id="clipLogo"><rect x="-43" y="-43" width="86" height="86" rx="22"/></clipPath><image x="-59" y="-59" width="118" height="118" clip-path="url(#clipLogo)" href="data:image/webp;base64,${readFileSync('assets/logo.webp').toString('base64')}"/></g>\n`))
