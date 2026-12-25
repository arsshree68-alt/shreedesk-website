function safeCSV(rows){
return Papa.unparse(rows.map(r=>r.map(v=>/^\s*[=+\-@\t\r]/.test(String(v))&&!/^[-+]?\d+(\.\d+)?$/.test(String(v).trim())?"'"+v:v)))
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
function quantile(sorted,p){
const n=sorted.length
if(!n)return 0
if(n===1)return sorted[0]
const idx=(n-1)*p,lo=Math.floor(idx),hi=Math.ceil(idx)
return sorted[lo]+(sorted[hi]-sorted[lo])*(idx-lo)
}
function stats(numbers,sample){
const sorted=[...numbers].sort((a,b)=>a-b),n=sorted.length
if(n===0||numbers.some(x=>!Number.isFinite(x)))throw Error('Enter a list of finite numbers.')
let mean=0,m2=0,i=0;const counts=new Map()
for(const x of sorted){const delta=x-mean;mean+=delta/++i;m2+=delta*(x-mean);counts.set(x,(counts.get(x)||0)+1)}
const top=Math.max(...counts.values()),modes=[...counts].filter(([,v])=>v===top).map(([k])=>k)
if(!Number.isFinite(m2))throw Error('These numbers are too large to summarise reliably.')
const q1=quantile(sorted,0.25),median=n%2?sorted[(n-1)/2]:sorted[n/2-1]/2+sorted[n/2]/2,q3=quantile(sorted,0.75),iqr=q3-q1
const variance=n===1&&sample?'N/A':m2/(n-Number(sample))
const popSd=Math.sqrt(m2/n)
const sd=n===1&&sample?'N/A':Math.sqrt(m2/(n-Number(sample)))
const lowFence=q1-1.5*iqr,highFence=q3+1.5*iqr
const outliers=sorted.filter(x=>x<lowFence||x>highFence)
return {
Count:n,
Sum:sorted.reduce((a,b)=>a+b,0),
Mean:mean,
Median:median,
Mode:top===1?'None':modes.slice(0,20).join(', ')+(modes.length>20?' …':''),
Q1:q1,
Q3:q3,
IQR:iqr,
Minimum:sorted[0],
Maximum:sorted[n-1],
Range:sorted[n-1]-sorted[0],
Variance:variance,
'Standard deviation':sd,
'Population SD':popSd,
'1.5×IQR Outlier List':outliers
}
}
function buildHistogram(sorted,binCount){
const n=sorted.length
if(!n)return []
const min=sorted[0],max=sorted[n-1]
const count=Math.max(1,Math.min(30,Math.round(binCount||Math.ceil(Math.log2(n)+1))))
if(min===max)return [{from:min,to:max,count:n}]
const width=(max-min)/count
const bins=Array.from({length:count},(_,i)=>({from:min+i*width,to:min+(i+1)*width,count:0}))
for(const v of sorted){
let idx=Math.floor((v-min)/width)
if(idx>=count)idx=count-1
if(idx<0)idx=0
bins[idx].count++
}
return bins
}
function profileColumns(header,rows){
const isNum=v=>/^[-+]?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(v)||/^[-+]?\d*\.\d+$/.test(v)
const isDate=v=>/^(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})(?:[T\s]\d{1,2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:?\d{2})?)?$/.test(v)&&Number.isFinite(Date.parse(v.replace(/^(\d{2})\/(\d{2})\/(\d{4})$/,'$3-$2-$1')))
return header.map((name,colIdx)=>{
let nonEmpty=0,missing=0
const uniq=new Set(),vals=[]
for(const r of rows){
const raw=r[colIdx]===undefined||r[colIdx]===null?'':String(r[colIdx]).trim()
if(!raw){missing++;continue}
nonEmpty++;uniq.add(raw);vals.push(raw)
}
let type='Text/ID'
if(vals.length){
if(vals.every(isNum))type='Numeric'
else if(vals.every(isDate))type='Date-like'
}
return {name:name||`Column ${colIdx+1}`,nonEmpty,missing,unique:uniq.size,type}
})
}
function inferValue(raw,parseTypes){
if(!parseTypes)return raw
const t=String(raw).trim()
if(t==='true')return true
if(t==='false')return false
if(/^[-+]?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(t)){
const num=Number(t)
if(Number.isFinite(num)&&(t.includes('.')||Number.isSafeInteger(num)))return num
}
return raw
}
function escapeXml(str){
return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
}
function contrast(a,b){
function lum(hex){return hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0)}
const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function winner(board){for(const [a,b,c] of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]])if(board[a]&&board[a]===board[b]&&board[a]===board[c])return board[a];return board.every(Boolean)?'draw':''}
