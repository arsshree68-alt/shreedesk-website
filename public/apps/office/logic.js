function safeCSV(rows){
return Papa.unparse(rows.map(r=>r.map(v=>/^\s*[=+\-@\t\r]/.test(v)&&!/^[-+]?\d+(\.\d+)?$/.test(v.trim())?"'"+v:v)))
}
function pageIndices(text,total){
const list=[]
for(const part of text.split(',')){
const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
if(!m)throw Error('Use page numbers such as 1, 3-5.')
const from=Number(m[1]),to=Number(m[2]||m[1])
if(from<1||to>total||from>to)throw Error(`Check your range. This file has ${total} page(s).`)
if(list.length+to-from>=3000)throw Error('Select at most 3,000 pages.')
for(let i=from;i<=to;i++)list.push(i-1)
}return list}
function stats(numbers,sample){
const sorted=[...numbers].sort((a,b)=>a-b),n=sorted.length
if(n===0||numbers.some(n=>!Number.isFinite(n)))throw Error('Enter a list of finite numbers.')
let mean=0,m2=0,i=0;const counts=new Map()
for(const x of sorted){const delta=x-mean;mean+=delta/++i;m2+=delta*(x-mean);counts.set(x,(counts.get(x)||0)+1)}
const top=Math.max(...counts.values()),modes=[...counts].filter(([,v])=>v===top).map(([k])=>k)
if(!Number.isFinite(m2))throw Error('These numbers are too large to summarise reliably.')
return {Count:n,Sum:sorted.reduce((a,b)=>a+b,0),Mean:mean,Median:n%2?sorted[(n-1)/2]:sorted[n/2-1]/2+sorted[n/2]/2,Mode:top===1?'None':modes.slice(0,20).join(', ')+(modes.length>20?' …':''),Minimum:sorted[0],Maximum:sorted[n-1],Range:sorted[n-1]-sorted[0],'Standard deviation':n===1&&sample?'N/A':Math.sqrt(m2/(n-Number(sample)))}
}
function contrast(a,b){
function lum(hex){return hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0)}
const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function winner(board){for(const [a,b,c] of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]])if(board[a]&&board[a]===board[b]&&board[a]===board[c])return board[a];return board.every(Boolean)?'draw':''}

function escapeHtml(s){
return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
}

const STOPWORDS=new Set(['the','and','for','that','this','with','you','are','was','were','from','have','has','had','not','but','they','his','her','she','him','its','our','your','their','what','which','who','when','where','why','how','all','any','can','will','just','more','out','into','about','than','then','them','some','could','would','there','been','being','also','very','much','such','only','over','each','other','like','make','made','into','most','many','well','even','here','these','those','because','while','through','after','before','between','under','above'])

function wordStats(text){
const t=String(text||'')
const wordMatches=t.trim().match(/\S+/gu)||[]
const words=wordMatches.length
const chars=[...t].length
const noSpaces=[...t.replace(/\s/gu,'')].length
const lines=t?t.split(/\r?\n/).length:0
const paragraphs=t.trim()?t.trim().split(/\r?\n\s*\r?\n+/).filter(p=>p.trim()).length:0
const sentenceMatches=t.trim()?t.trim().split(/[.!?]+(?:\s+|$)/).filter(s=>/[a-z0-9\p{L}]/iu.test(s)):[]
const sentences=sentenceMatches.length
const readingMin=Math.ceil(words/200)
const speakingMin=Math.ceil(words/130)
const freq=new Map()
let tokenTotal=0
for(const raw of (t.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'-]*/gu)||[])){
const w=raw.replace(/^['-]+|['-]+$/g,'')
if(w.length<2||STOPWORDS.has(w))continue
tokenTotal++
freq.set(w,(freq.get(w)||0)+1)
}
const keywords=[...freq.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,8).map(([word,count])=>({
word,count,pct:words?+((count/words)*100).toFixed(1):0
}))
return {words,chars,noSpaces,sentences,paragraphs,lines,readingMin,speakingMin,keywords,tokenTotal}
}

function transformText(text,mode){
const t=String(text||'')
if(mode==='upper')return t.toUpperCase()
if(mode==='lower')return t.toLowerCase()
if(mode==='title'){
const minor=new Set(['a','an','and','as','at','but','by','for','in','nor','of','on','or','so','the','to','up','yet'])
return t.split(/\r?\n/).map(line=>{
const tokens=line.split(/(\s+)/)
const wordIdx=tokens.map((tok,i)=>!/^\s*$/.test(tok)?i:-1).filter(i=>i>=0)
const first=wordIdx[0],last=wordIdx[wordIdx.length-1]
return tokens.map((tok,i)=>{
if(/^\s*$/.test(tok))return tok
const low=tok.toLowerCase()
if(i!==first&&i!==last&&minor.has(low))return low
return low.replace(/^([^\p{L}\p{N}]*)([\p{L}\p{N}])(.*)$/u,(_,pre,ch,rest)=>pre+ch.toUpperCase()+rest)
}).join('')
}).join('\n')
}
if(mode==='sentence'){
return t.toLowerCase().replace(/(^|[.!?]\s+|\n+)([^\p{L}\p{N}]*)([\p{L}])/gu,(_,lead,pre,ch)=>lead+pre+ch.toUpperCase())
}
if(mode==='trim'){
return t.replace(/\r\n/g,'\n').split('\n').map(l=>l.replace(/[ \t]+/g,' ').trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim()
}
return t
}

function numericSummary(values){
const nums=[]
for(const v of values){
const s=String(v??'').trim().replace(/,/g,'')
if(!s)continue
const n=Number(s)
if(Number.isFinite(n))nums.push(n)
}
const count=nums.length
if(!count)return {count:0,sum:null,avg:null,min:null,max:null,median:null}
const sorted=[...nums].sort((a,b)=>a-b)
const sum=sorted.reduce((a,b)=>a+b,0)
const median=count%2?sorted[(count-1)/2]:(sorted[count/2-1]+sorted[count/2])/2
return {count,sum,avg:sum/count,min:sorted[0],max:sorted[count-1],median}
}

function parseTabularPaste(text){
const clean=String(text||'').replace(/\r\n/g,'\n').replace(/\r/g,'\n').replace(/\n$/,'')
if(!clean)return []
const hasTab=clean.includes('\t')
if(typeof Papa!=='undefined'){
const res=Papa.parse(clean,{delimiter:hasTab?'\t':'',skipEmptyLines:false})
if(res.data&&res.data.length)return res.data.map(r=>r.map(c=>String(c??'')))
}
return clean.split('\n').map(line=>hasTab?line.split('\t'):line.split(','))
}

function htmlToMarkdown(root){
if(!root)return ''
const inline=node=>{
if(node.nodeType===3)return node.nodeValue.replace(/\u00a0/g,' ')
if(node.nodeType!==1)return ''
const tag=node.tagName
if(tag==='BR')return '\n'
const inner=[...node.childNodes].map(inline).join('')
if(tag==='B'||tag==='STRONG')return inner.trim()?`**${inner}**`:inner
if(tag==='I'||tag==='EM')return inner.trim()?`*${inner}*`:inner
if(tag==='U')return inner.trim()?`<u>${inner}</u>`:inner
if(tag==='CODE')return inner.trim()?`\`${inner}\``:inner
return inner
}
const block=node=>{
if(node.nodeType===3){const t=node.nodeValue.replace(/\u00a0/g,' ');return t.trim()?t+'\n\n':''}
if(node.nodeType!==1)return ''
const tag=node.tagName
if(tag==='H1')return '# '+[...node.childNodes].map(inline).join('').trim()+'\n\n'
if(tag==='H2')return '## '+[...node.childNodes].map(inline).join('').trim()+'\n\n'
if(tag==='H3')return '### '+[...node.childNodes].map(inline).join('').trim()+'\n\n'
if(tag==='BLOCKQUOTE'){
const txt=[...node.childNodes].map(inline).join('').trim()
return txt?txt.split('\n').map(l=>'> '+l).join('\n')+'\n\n':''
}
if(tag==='UL'){
const items=[...node.children].filter(c=>c.tagName==='LI').map(li=>'- '+[...li.childNodes].map(inline).join('').trim())
return items.length?items.join('\n')+'\n\n':''
}
if(tag==='OL'){
const items=[...node.children].filter(c=>c.tagName==='LI').map((li,idx)=>`${idx+1}. `+[...li.childNodes].map(inline).join('').trim())
return items.length?items.join('\n')+'\n\n':''
}
if(tag==='P'||tag==='DIV'){
const hasBlocks=[...node.children].some(c=>/^(H1|H2|H3|P|DIV|UL|OL|BLOCKQUOTE)$/.test(c.tagName))
if(hasBlocks)return [...node.childNodes].map(block).join('')
const txt=[...node.childNodes].map(inline).join('').replace(/\n+$/,'')
return txt?txt+'\n\n':'\n'
}
return [...node.childNodes].map(inline).join('')
}
return [...root.childNodes].map(block).join('').replace(/\n{3,}/g,'\n\n').trim()
}

function markdownToHtml(md){
const fmtInline=s=>escapeHtml(s)
.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
.replace(/(^|[^*])\*([^*]+)\*/g,'$1<em>$2</em>')
.replace(/`([^`]+)`/g,'<code>$1</code>')
const lines=String(md||'').replace(/\r\n/g,'\n').split('\n')
const out=[]
let listType=''
const closeList=()=>{if(listType){out.push(`</${listType}>`);listType=''}}
for(const raw of lines){
const line=raw.trimEnd()
if(!line.trim()){closeList();continue}
if(/^###\s+/.test(line)){closeList();out.push(`<h3>${fmtInline(line.replace(/^###\s+/,''))}</h3>`);continue}
if(/^##\s+/.test(line)){closeList();out.push(`<h2>${fmtInline(line.replace(/^##\s+/,''))}</h2>`);continue}
if(/^#\s+/.test(line)){closeList();out.push(`<h1>${fmtInline(line.replace(/^#\s+/,''))}</h1>`);continue}
if(/^>\s?/.test(line)){closeList();out.push(`<blockquote>${fmtInline(line.replace(/^>\s?/,''))}</blockquote>`);continue}
if(/^[-*]\s+/.test(line)){
if(listType!=='ul'){closeList();listType='ul';out.push('<ul>')}
out.push(`<li>${fmtInline(line.replace(/^[-*]\s+/,''))}</li>`)
continue
}
if(/^\d+\.\s+/.test(line)){
if(listType!=='ol'){closeList();listType='ol';out.push('<ol>')}
out.push(`<li>${fmtInline(line.replace(/^\d+\.\s+/,''))}</li>`)
continue
}
closeList()
out.push(`<p>${fmtInline(line)}</p>`)
}
closeList()
return out.join('')
}
