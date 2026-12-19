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
