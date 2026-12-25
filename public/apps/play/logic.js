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
const WIN_LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
function winningLine(board){for(const line of WIN_LINES){const[a,b,c]=line;if(board[a]&&board[a]===board[b]&&board[a]===board[c])return line}return null}
function winner(board){const line=winningLine(board);if(line)return board[line[0]];return board.every(Boolean)?'draw':''}
function minimaxMove(board,aiMark='O',humanMark='X'){
const empty=[]
for(let i=0;i<9;i++)if(!board[i])empty.push(i)
if(!empty.length)return -1
if(empty.length===9)return 4
if(empty.length===8&&!board[4])return 4
function score(b,depth,isMax,alpha,beta){
const w=winner(b)
if(w===aiMark)return 10-depth
if(w===humanMark)return depth-10
if(w==='draw')return 0
if(isMax){
let best=-Infinity
for(let i=0;i<9;i++){
if(b[i])continue
b[i]=aiMark
best=Math.max(best,score(b,depth+1,false,alpha,beta))
b[i]=''
alpha=Math.max(alpha,best)
if(beta<=alpha)break
}
return best
}else{
let best=Infinity
for(let i=0;i<9;i++){
if(b[i])continue
b[i]=humanMark
best=Math.min(best,score(b,depth+1,true,alpha,beta))
b[i]=''
beta=Math.min(beta,best)
if(beta<=alpha)break
}
return best
}
}
const work=board.slice()
let bestScore=-Infinity,bestMove=empty[0]
for(const idx of empty){
work[idx]=aiMark
const s=score(work,0,false,-Infinity,Infinity)
work[idx]=''
if(s>bestScore){bestScore=s;bestMove=idx}
}
return bestMove
}
function slideLine2048(line){
const nums=line.filter(Boolean)
const out=[]
let scoreDelta=0,reached2048=false
for(let i=0;i<nums.length;i++){
if(i+1<nums.length&&nums[i]===nums[i+1]){
const val=nums[i]*2
out.push(val)
scoreDelta+=val
if(val>=2048)reached2048=true
i++
}else{
out.push(nums[i])
}
}
while(out.length<4)out.push(0)
return {line:out,scoreDelta,reached2048}
}
function slide2048(grid,dir){
const next=grid.slice()
let scoreDelta=0,moved=false,reached2048=false
for(let r=0;r<4;r++){
const idxs=[]
for(let c=0;c<4;c++){
if(dir==='left')idxs.push(r*4+c)
else if(dir==='right')idxs.push(r*4+(3-c))
else if(dir==='up')idxs.push(c*4+r)
else idxs.push((3-c)*4+r)
}
const orig=idxs.map(i=>grid[i])
const res=slideLine2048(orig)
scoreDelta+=res.scoreDelta
if(res.reached2048)reached2048=true
for(let k=0;k<4;k++){
if(next[idxs[k]]!==res.line[k])moved=true
next[idxs[k]]=res.line[k]
}
}
return {grid:next,scoreDelta,moved,reached2048}
}
function spawnTile2048(grid){
const empty=[]
for(let i=0;i<grid.length;i++)if(!grid[i])empty.push(i)
if(!empty.length)return grid.slice()
const next=grid.slice()
next[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<0.9?2:4
return next
}
function canMove2048(grid){
for(let r=0;r<4;r++){
for(let c=0;c<4;c++){
const v=grid[r*4+c]
if(!v)return true
if(c<3&&v===grid[r*4+c+1])return true
if(r<3&&v===grid[(r+1)*4+c])return true
}
}
return false
}
function typingMetrics(target,typed,elapsedSec){
let correctChars=0
const len=Math.min(target.length,typed.length)
for(let i=0;i<len;i++)if(typed[i]===target[i])correctChars++
const totalTyped=typed.length
const accuracy=totalTyped===0?100:Math.round((correctChars/totalTyped)*100)
const mins=elapsedSec>0?elapsedSec/60:0
const wpm=mins>0?Math.round((correctChars/5)/mins):0
const rawWpm=mins>0?Math.round((totalTyped/5)/mins):0
return {correctChars,totalTyped,accuracy,wpm,rawWpm}
}
function reactionStats(times){
if(!times.length)return {count:0,avg:0,fastest:0,slowest:0,stdDev:0}
const count=times.length
const sum=times.reduce((a,b)=>a+b,0)
const avg=sum/count
const variance=times.reduce((a,b)=>a+(b-avg)**2,0)/count
return {count,avg:Math.round(avg),fastest:Math.min(...times),slowest:Math.max(...times),stdDev:Math.round(Math.sqrt(variance))}
}
