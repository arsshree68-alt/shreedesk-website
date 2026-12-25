'use strict'

const numeric=tool==='statistics-calculator'
const chart=tool==='bar-chart-maker'
const json=tool==='csv-to-json'
const clean=tool==='csv-cleaner'

const demo=numeric
?'8, 9, 10, 11, 12, 10, 9, 11, 62'
:chart
?'Month,Orders\nJanuary,24\nFebruary,35\nMarch,31\nApril,42\nMay,38'
:json
?'ID,City,Count,Active\n0042,Patna,55,true\n0104,Gaya,31,false\n0219,Muzaffarpur,48,true'
:'ID,Name,City,Joined,Score\n001, Asha  Devi , Patna ,2025-01-12,88\n002,ravi kumar,Gaya,2025-02-03,92\n001,asha devi,patna,2025-01-12,88\n,,,,\n003,MEENA KUMARI, Ara ,2025-03-19,79'

const jsonDemo='[\n  {\n    "ID": "0042",\n    "City": "Patna",\n    "Count": 55,\n    "Active": true\n  },\n  {\n    "ID": "0104",\n    "City": "Gaya",\n    "Count": 31,\n    "Active": false\n  }\n]'

const DROP_ICON='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>'

function makeDropZone(id,title,sub,accept){
return `<label class="drop-pro compact" id="${id}">
<input type="file" id="open" accept="${accept}" class="sr">
<span class="drop-ico">${DROP_ICON}</span>
<span><strong>${title}</strong><span class="drop-sub">${sub}</span></span>
</label>`
}

function bindFileDrop(zone,input,onFile){
if(!zone||!input)return
const handle=async file=>{
if(!file)return
if(file.size>3000000){statusText('Open a file smaller than 3 MB.',true);return}
await onFile(file)
}
input.onchange=guard(async()=>{const f=input.files[0];input.value='';await handle(f)})
zone.addEventListener('dragover',e=>{e.preventDefault();zone.classList.add('dragover')})
zone.addEventListener('dragleave',()=>zone.classList.remove('dragover'))
zone.addEventListener('drop',guard(async e=>{
e.preventDefault();zone.classList.remove('dragover')
const f=e.dataTransfer?.files?.[0]
await handle(f)
}))
}

function parseDelimited(text,delimChoice){
const opts={skipEmptyLines:false}
if(delimChoice&&delimChoice!=='auto'){
opts.delimiter=delimChoice==='tab'?'\t':delimChoice
}else{
opts.delimitersToGuess=[',',';','\t','|']
}
const parsed=Papa.parse(text,opts)
if(parsed.errors.length)throw Error('Check your CSV quoting. '+parsed.errors[0].message)
return {rows:parsed.data,delimiter:parsed.meta?.delimiter||','}
}

function delimLabel(d){
if(d==='\t')return 'Tab (\\t)'
if(d===';')return 'Semicolon (;)'
if(d==='|')return 'Pipe (|)'
return 'Comma (,)'
}

function renderPreviewTable(header,rows,limit=50){
const wrap=el('div','','data-scroll')
const tbl=el('table','','data-table')
const thead=document.createElement('thead'),trH=document.createElement('tr')
for(const h of header){trH.append(el('th',h))}
thead.append(trH);tbl.append(thead)
const tbody=document.createElement('tbody')
const slice=rows.slice(0,limit)
for(const r of slice){
const tr=document.createElement('tr')
for(let i=0;i<header.length;i++){
const v=r[i]===undefined||r[i]===null?'':String(r[i])
const td=el('td',v);td.title=v;tr.append(td)
}
tbody.append(tr)
}
tbl.append(tbody);wrap.append(tbl)
if(rows.length>limit){
const note=el('p',`Showing first ${limit} of ${rows.length} rows in preview. Export includes all ${rows.length} rows.`,'note')
const box=el('div','');box.append(wrap,note);return box
}
return wrap
}

function normalizeText(val,mode){
const s=String(val)
if(mode==='keep')return s
const collapsed=s.trim().replace(/\s+/g,' ')
if(mode==='collapse')return collapsed
if(mode==='lower')return collapsed.toLowerCase()
if(mode==='title')return collapsed.toLowerCase().replace(/\b([a-z])/g,(_,c)=>c.toUpperCase())
return s
}

/* ============================================================
   1. CSV CLEANER
   ============================================================ */
if(clean){
setup(`${makeDropZone('dropCsv','Drop CSV, TSV, or TXT file here or click to browse','Processed locally · Up to 3 MB · Auto-detects comma, semicolon, or tab','.csv,.tsv,.txt,text/csv,text/plain')}
<div class="buttons"><button id="example">Use example</button><button id="clear">Clear</button></div>
<label>CSV data (with header row)<textarea id="raw" rows="7" maxlength="3000000" spellcheck="false"></textarea></label>
<div class="subcard">
<h3>Cleaning &amp; deduplication rules <small id="delimBadge">Delimiter: Auto</small></h3>
<div class="tri">
<label>Delimiter<select id="delim"><option value="auto">Auto-detect</option><option value=",">Comma (,)</option><option value=";">Semicolon (;)</option><option value="tab">Tab (\t)</option></select></label>
<label>Deduplicate by<select id="dedupeCol"><option value="-1">All columns</option></select></label>
<label>Case &amp; whitespace<select id="caseMode"><option value="keep">Keep original</option><option value="collapse">Trim + collapse spaces</option><option value="lower">Lowercase</option><option value="title">Title Case</option></select></label>
</div>
<div class="checks">
<label><input type="checkbox" id="cTrim" checked>Trim outer spaces</label>
<label><input type="checkbox" id="cEmpty" checked>Drop empty rows</label>
<label><input type="checkbox" id="cDedupe" checked>Remove duplicates</label>
</div>
<div id="colKeepBox" hidden>
<p class="note"><strong>Columns to keep</strong> (uncheck to drop):</p>
<div class="checks" id="colChecks"></div>
</div>
</div>
<div class="buttons"><button id="run" class="primary">Clean &amp; profile CSV</button></div>
<div id="result"></div>`)

$('raw').placeholder=demo
let lastColsSig=''
let colSelection=[]

const syncColumns=()=>{
const text=$('raw').value.replace(/^\uFEFF/,'').trimEnd()
if(!text.trim()){$('colKeepBox').hidden=true;$('delimBadge').textContent='Delimiter: Auto';return}
try{
const parsed=parseDelimited(text,$('delim').value)
$('delimBadge').textContent='Detected: '+delimLabel(parsed.delimiter)
const header=(parsed.rows[0]||[]).map((h,i)=>String(h||'').trim()||`Column ${i+1}`)
if(!header.length){$('colKeepBox').hidden=true;return}
const sig=JSON.stringify(header)
if(sig!==lastColsSig){
lastColsSig=sig
colSelection=header.map(()=>true)
const prevDedupe=$('dedupeCol').value
$('dedupeCol').replaceChildren()
const allOpt=el('option','All columns');allOpt.value='-1';$('dedupeCol').append(allOpt)
header.forEach((h,i)=>{
const o=el('option',h);o.value=String(i);$('dedupeCol').append(o)
})
if([...$('dedupeCol').options].some(o=>o.value===prevDedupe))$('dedupeCol').value=prevDedupe
$('colChecks').replaceChildren()
header.forEach((h,i)=>{
const lbl=document.createElement('label')
const cb=document.createElement('input');cb.type='checkbox';cb.checked=true;cb.dataset.col=String(i)
cb.onchange=()=>{colSelection[i]=cb.checked;$('result').replaceChildren()}
lbl.append(cb,document.createTextNode(h))
$('colChecks').append(lbl)
})
}
$('colKeepBox').hidden=false
}catch{
$('colKeepBox').hidden=true
}
}

const reset=()=>{$('result').replaceChildren();statusText('');syncColumns()}
$('raw').addEventListener('input',reset)
$('delim').onchange=reset
$('caseMode').onchange=()=>$('result').replaceChildren()
$('dedupeCol').onchange=()=>$('result').replaceChildren()
for(const id of ['cTrim','cEmpty','cDedupe'])$(id).onchange=()=>$('result').replaceChildren()
$('example').onclick=()=>{$('raw').value=demo;reset();$('run').click()}
$('clear').onclick=()=>{$('raw').value='';lastColsSig='';reset()}
bindFileDrop($('dropCsv'),$('open'),async f=>{$('raw').value=await f.text();reset();statusText(`Loaded ${f.name} (${formatSize(f.size)}).`)})

$('run').onclick=guard(()=>{
$('result').replaceChildren()
const text=$('raw').value.replace(/^\uFEFF/,'').trimEnd()
if(!text.trim())throw Error('Enter CSV data or click Use example.')
const parsed=parseDelimited(text,$('delim').value)
let [header,...data]=parsed.rows
if(!header||!data.length||!header.some(v=>String(v||'').trim()))throw Error('Include a header row and at least one data row.')
syncColumns()

const originalRows=data.length
const originalCols=header.length
const trimOn=$('cTrim').checked
const dropEmpty=$('cEmpty').checked
const dedupeOn=$('cDedupe').checked
const caseMode=$('caseMode').value
const dedupeKey=Number($('dedupeCol').value)

if(trimOn){
header=header.map(s=>String(s??'').trim())
data=data.map(row=>row.map(s=>String(s??'').trim()))
}else{
header=header.map(s=>String(s??''))
data=data.map(row=>row.map(s=>String(s??'')))
}

if(caseMode!=='keep'){
data=data.map(row=>row.map(cell=>normalizeText(cell,caseMode)))
}

if(dropEmpty){
data=data.filter(row=>row.some(s=>String(s).trim()!==''))
}

if(data.some(row=>row.length!==header.length&&!(dropEmpty&&row.length===1&&row[0]===''))){
throw Error('Check the number of fields in each row. Put delimiters inside quotes when part of a value.')
}

if(dedupeOn){
const seen=new Set()
data=data.filter(row=>{
const key=dedupeKey>=0&&dedupeKey<header.length
?String(row[dedupeKey]??'')
:JSON.stringify(row)
if(seen.has(key))return false
seen.add(key);return true
})
}

const keepIndices=header.map((_,i)=>i).filter(i=>colSelection[i]!==false)
if(!keepIndices.length)throw Error('Keep at least one column to export.')

const finalHeader=keepIndices.map(i=>header[i])
const finalData=data.map(row=>keepIndices.map(i=>row[i]??''))
const profiles=profileColumns(finalHeader,finalData)
const removedRows=originalRows-finalData.length
const output=safeCSV([finalHeader,...finalData])

const metrics=el('div','','metrics')
for(const [k,v] of [['Rows before',originalRows],['Rows after',finalData.length],['Rows removed',removedRows],['Columns',`${finalHeader.length} / ${originalCols}`]]){
const box=el('div',k);box.prepend(el('strong',String(v)));metrics.append(box)
}

const profCard=el('div','','subcard')
profCard.append(el('h3','Column profiler'))
const pScroll=el('div','','data-scroll')
const pTbl=el('table','','seo-table')
const pHead=document.createElement('thead'),pHr=document.createElement('tr')
for(const h of ['Column','Non-empty','Missing','Unique','Inferred type'])pHr.append(el('th',h))
pHead.append(pHr);pTbl.append(pHead)
const pBody=document.createElement('tbody')
for(const col of profiles){
const tr=document.createElement('tr')
tr.append(el('td',col.name),el('td',String(col.nonEmpty)),el('td',String(col.missing)),el('td',String(col.unique)))
const tdType=document.createElement('td')
const pill=el('span',col.type,'type-pill'+(col.type==='Numeric'?' num':col.type==='Date-like'?' date':''))
tdType.append(pill);tr.append(tdType);pBody.append(tr)
}
pTbl.append(pBody);pScroll.append(pTbl);profCard.append(pScroll)

const prevCard=el('div','','subcard')
prevCard.append(el('h3',`Preview (${Math.min(50,finalData.length)} of ${finalData.length} rows)`))
prevCard.append(renderPreviewTable(finalHeader,finalData,50))

const outCard=el('div','','subcard')
outCard.append(el('h3','Formula-safe CSV output'))
outCard.append(el('p','Leading =, +, -, @ characters are safely prefixed with an apostrophe for Excel/Sheets safety.','note'))
const box=el('textarea','','code-out');box.value=output;box.readOnly=true;box.rows=7;box.setAttribute('aria-label','Cleaned CSV output')
const btns=el('div','','buttons')
btns.append(
button('Download CSV',()=>download('\ufeff'+output,'cleaned.csv','text/csv;charset=utf-8')),
button('Copy result',()=>copyText(box))
)
btns.firstChild.className='primary'
outCard.append(box,btns)

$('result').append(metrics,profCard,prevCard,outCard)
statusText(`Cleaned ${finalData.length} rows (${removedRows} removed).`)
})
}

/* ============================================================
   2. STATISTICS CALCULATOR
   ============================================================ */
if(numeric){
setup(`${makeDropZone('dropNums','Drop a TXT or CSV file with numbers, or paste below','Extracts numeric values locally · Up to 50,000 numbers','.txt,.csv,text/plain,text/csv')}
<div class="buttons"><button id="example">Use example</button><button id="clear">Clear</button></div>
<label>Numbers (separated by commas, spaces, semicolons, or new lines)<textarea id="raw" rows="6" maxlength="3000000" spellcheck="false"></textarea></label>
<div class="tri">
<label>Standard deviation<select id="method"><option>Population</option><option>Sample</option></select></label>
<label>Histogram bins<select id="bins"><option value="0">Auto (Sturges)</option><option value="5">5 bins</option><option value="8">8 bins</option><option value="10">10 bins</option><option value="12">12 bins</option><option value="16">16 bins</option><option value="20">20 bins</option></select></label>
</div>
<div class="buttons"><button id="run" class="primary">Calculate statistics</button></div>
<div id="result"></div>`)

$('raw').placeholder=demo
const reset=()=>{$('result').replaceChildren();statusText('')}
$('raw').addEventListener('input',reset)
$('example').onclick=()=>{$('raw').value=demo;reset();$('run').click()}
$('clear').onclick=()=>{$('raw').value='';reset()}
bindFileDrop($('dropNums'),$('open'),async f=>{
const txt=await f.text()
const matches=txt.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g)||[]
if(!matches.length)throw Error('No finite numbers found in that file.')
$('raw').value=matches.join(', ')
reset();statusText(`Extracted ${matches.length} numbers from ${f.name}.`)
})

function drawHistogramCanvas(sorted,summary,binCount){
const bins=buildHistogram(sorted,binCount)
const dpr=Math.min(2,window.devicePixelRatio||1)
const W=920,H=360
const canvas=document.createElement('canvas')
canvas.width=W*dpr;canvas.height=H*dpr
canvas.style.width='100%';canvas.style.height='auto'
const ctx=canvas.getContext('2d')
ctx.scale(dpr,dpr)
ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H)

const pad={top:44,right:28,bottom:58,left:56}
const pw=W-pad.left-pad.right,ph=H-pad.top-pad.bottom
const maxC=Math.max(1,...bins.map(b=>b.count))

ctx.fillStyle='#0c2042';ctx.font='700 16px Inter, sans-serif'
ctx.fillText(`Distribution Histogram (${bins.length} ${bins.length===1?'bin':'bins'})`,pad.left,24)

ctx.strokeStyle='#e3ebf5';ctx.lineWidth=1;ctx.font='12px Inter, sans-serif';ctx.fillStyle='#4d617d';ctx.textAlign='right'
for(let t=0;t<=4;t++){
const val=Math.round((maxC/4)*t)
const y=pad.top+ph-(val/maxC)*ph
ctx.beginPath();ctx.moveTo(pad.left,y);ctx.lineTo(W-pad.right,y);ctx.stroke()
ctx.fillText(String(val),pad.left-8,y+4)
}

const bw=pw/bins.length
const gap=Math.min(6,bw*0.14)
for(let i=0;i<bins.length;i++){
const b=bins[i]
const bh=(b.count/maxC)*ph
const x=pad.left+i*bw+gap/2
const y=pad.top+ph-bh
ctx.fillStyle='#007e69'
ctx.fillRect(x,y,Math.max(2,bw-gap),bh)
if(b.count>0&&bw>24){
ctx.fillStyle='#0c2042';ctx.textAlign='center';ctx.font='600 11px Inter, sans-serif'
ctx.fillText(String(b.count),x+(bw-gap)/2,Math.max(pad.top+12,y-5))
}
if(bins.length<=12||i%2===0||i===bins.length-1){
ctx.fillStyle='#4d617d';ctx.textAlign='center';ctx.font='11px Inter, sans-serif'
const lbl=bins.length===1?String(+b.from.toPrecision(4)):`${+b.from.toPrecision(3)}–${+b.to.toPrecision(3)}`
ctx.fillText(lbl,x+(bw-gap)/2,H-24,bw+12)
}
}

ctx.strokeStyle='#8ea3bd';ctx.lineWidth=1.5
ctx.beginPath();ctx.moveTo(pad.left,pad.top+ph);ctx.lineTo(W-pad.right,pad.top+ph);ctx.stroke()

const minV=sorted[0],maxV=sorted[sorted.length-1],span=maxV-minV
if(span>0){
const marker=(val,color,label,offset)=>{
const mx=pad.left+((val-minV)/span)*pw
ctx.save();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([5,4])
ctx.beginPath();ctx.moveTo(mx,pad.top);ctx.lineTo(mx,pad.top+ph);ctx.stroke()
ctx.setLineDash([]);ctx.fillStyle=color;ctx.font='700 11px Inter, sans-serif';ctx.textAlign='left'
ctx.fillText(`${label}: ${+val.toPrecision(4)}`,Math.min(W-120,mx+4),pad.top+14+offset)
ctx.restore()
}
marker(summary.Mean,'#185ae6','Mean',0)
marker(summary.Median,'#d96b14','Median',15)
}
canvas.setAttribute('role','img')
canvas.setAttribute('aria-label',`Histogram with ${bins.length} bins`)
return canvas
}

$('run').onclick=guard(()=>{
$('result').replaceChildren()
const text=$('raw').value.trim()
if(!text)throw Error('Enter numbers or click Use example.')
const tokens=text.split(/[,\s;]+/).filter(Boolean)
const numbers=tokens.map(Number)
if(numbers.length>50000)throw Error('Use at most 50,000 values.')
const sample=$('method').selectedIndex===1
const summary=stats(numbers,sample)
const sorted=[...numbers].sort((a,b)=>a-b)
const outliers=summary['1.5×IQR Outlier List']
const outlierSet=new Set(outliers)

const group=el('div','','metrics')
for(const [name,n] of Object.entries(summary)){
if(Array.isArray(n))continue
const box=el('div',name)
box.prepend(el('strong',typeof n==='number'?String(+n.toPrecision(10)):String(n)))
group.append(box)
}

const lowFence=summary.Q1-1.5*summary.IQR
const highFence=summary.Q3+1.5*summary.IQR
const outCard=el('div','','subcard')
outCard.append(el('h3',`1.5×IQR Outlier Inspector (${outliers.length} detected)`))
outCard.append(el('p',`Tukey fences: [${+lowFence.toPrecision(6)}, ${+highFence.toPrecision(6)}] · IQR = ${+summary.IQR.toPrecision(6)}`,'note'))
const outPills=el('div','','pill-list')
if(outliers.length){
for(const v of outliers.slice(0,100))outPills.append(el('span',String(v),'pill-val outlier'))
if(outliers.length>100)outPills.append(el('span',`+${outliers.length-100} more`,'pill-stat'))
}else{
outPills.append(el('span','No outliers outside 1.5×IQR fences','pill-stat'))
}
outCard.append(outPills)

const histCard=el('div','','subcard')
histCard.append(el('h3','Histogram & distribution'))
const histFrame=el('div','','chart-frame')
let currentCanvas=drawHistogramCanvas(sorted,summary,Number($('bins').value))
histFrame.append(currentCanvas)
const histBtns=el('div','','buttons')
histBtns.append(button('Download Histogram PNG',guard(async()=>download(await canvasBlob(currentCanvas),'statistics-histogram.png'))))
histCard.append(histFrame,histBtns)

$('bins').onchange=()=>{
if(!$('result').children.length)return
currentCanvas=drawHistogramCanvas(sorted,summary,Number($('bins').value))
histFrame.replaceChildren(currentCanvas)
}
$('method').onchange=()=>{if($('raw').value.trim())$('run').click()}

const sortCard=el('div','','subcard')
sortCard.append(el('h3',`Sorted values inspector (${sorted.length} values)`))
const filterInput=document.createElement('input');filterInput.type='search';filterInput.placeholder='Filter sorted values (e.g. > 10 or exact value)'
const sortList=el('div','','pill-list')
const renderSorted=(q='')=>{
sortList.replaceChildren()
const query=q.trim()
let list=sorted
if(query){
if(query.startsWith('>'))list=sorted.filter(x=>x>Number(query.slice(1)))
else if(query.startsWith('<'))list=sorted.filter(x=>x<Number(query.slice(1)))
else list=sorted.filter(x=>String(x).includes(query))
}
for(const v of list.slice(0,250)){
const p=el('span',String(v),'pill-val'+(outlierSet.has(v)?' outlier':''))
sortList.append(p)
}
if(list.length>250)sortList.append(el('span',`Showing first 250 of ${list.length} matching values`,'pill-stat'))
if(!list.length)sortList.append(el('span','No matching values','note'))
}
filterInput.oninput=()=>renderSorted(filterInput.value)
renderSorted()
sortCard.append(filterInput,sortList)

const exportBtns=el('div','','buttons')
const summaryTxt=Object.entries(summary).map(([k,v])=>`${k}: ${Array.isArray(v)?(v.length?v.join(', '):'None'):v}`).join('\n')
const summaryJson=JSON.stringify({method:sample?'Sample':'Population',...summary,lowerFence:lowFence,upperFence:highFence},null,2)
exportBtns.append(
button('Download summary TXT',()=>download(summaryTxt,'statistics-summary.txt','text/plain;charset=utf-8')),
button('Download summary JSON',()=>download(summaryJson,'statistics-summary.json','application/json'))
)
exportBtns.firstChild.className='primary'

$('result').append(group,outCard,histCard,sortCard,exportBtns)
statusText(`Calculated statistics for ${sorted.length} numbers.`)
})
}

/* ============================================================
   3. CSV <-> JSON CONVERTER
   ============================================================ */
if(json){
let mode='c2j'
setup(`<div class="tabs" role="tablist" aria-label="Conversion direction">
<button type="button" id="tabC2J" aria-pressed="true">CSV → JSON</button>
<button type="button" id="tabJ2C" aria-pressed="false">JSON → CSV</button>
</div>
${makeDropZone('dropData','Drop a CSV, TSV, or JSON file here or click to browse','Processed locally · Up to 3 MB · Preserves leading-zero IDs like 0042 by default','.csv,.tsv,.txt,.json,text/csv,application/json,text/plain')}
<div class="buttons"><button id="example">Use example</button><button id="clear">Clear</button></div>
<label id="rawLabel">CSV with header row<textarea id="raw" rows="7" maxlength="3000000" spellcheck="false"></textarea></label>
<div class="subcard" id="c2jOpts">
<h3>CSV → JSON options</h3>
<div class="tri">
<label>Delimiter<select id="delim"><option value="auto">Auto-detect</option><option value=",">Comma (,)</option><option value=";">Semicolon (;)</option><option value="tab">Tab (\t)</option></select></label>
<label>Output shape<select id="shape"><option value="array">Array of Objects</option><option value="map">Keyed Map by Column</option><option value="ndjson">NDJSON Lines</option></select></label>
<label>Indentation<select id="indent"><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="0">Minified</option></select></label>
</div>
<div class="tri">
<label id="keyColWrap" hidden>Key column (for Keyed Map)<select id="keyCol"></select></label>
<label>Value types<select id="typeMode"><option value="strings">Keep all strings (protect leading zeros like 0042)</option><option value="infer">Parse numbers/booleans when safe (skip leading-zero codes)</option></select></label>
</div>
</div>
<div class="buttons"><button id="run" class="primary">Convert to JSON</button></div>
<div id="result"></div>`)

$('raw').placeholder=demo
let lastJsonCols=''

const syncJsonCols=()=>{
if(mode!=='c2j'){return}
const text=$('raw').value.replace(/^\uFEFF/,'').trimEnd()
if(!text.trim())return
try{
const parsed=parseDelimited(text,$('delim').value)
const header=(parsed.rows[0]||[]).map((h,i)=>String(h||'').trim()||`Column ${i+1}`)
const sig=JSON.stringify(header)
if(sig!==lastJsonCols){
lastJsonCols=sig
const prev=$('keyCol').value
$('keyCol').replaceChildren()
header.forEach((h,i)=>{const o=el('option',h);o.value=String(i);$('keyCol').append(o)})
if([...$('keyCol').options].some(o=>o.value===prev))$('keyCol').value=prev
}
}catch{}
}

const setMode=next=>{
mode=next
$('tabC2J').setAttribute('aria-pressed',String(mode==='c2j'))
$('tabJ2C').setAttribute('aria-pressed',String(mode==='j2c'))
$('c2jOpts').hidden=mode!=='c2j'
$('rawLabel').firstChild.textContent=mode==='c2j'?'CSV with header row':'JSON array, keyed map, or NDJSON'
$('raw').placeholder=mode==='c2j'?demo:jsonDemo
$('run').textContent=mode==='c2j'?'Convert to JSON':'Convert to CSV'
$('result').replaceChildren();statusText('')
}

$('tabC2J').onclick=()=>setMode('c2j')
$('tabJ2C').onclick=()=>setMode('j2c')
$('shape').onchange=()=>{$('keyColWrap').hidden=$('shape').value!=='map';$('result').replaceChildren()}
for(const id of ['delim','indent','keyCol','typeMode'])$(id).onchange=()=>$('result').replaceChildren()

const reset=()=>{$('result').replaceChildren();statusText('');syncJsonCols()}
$('raw').addEventListener('input',reset)
$('example').onclick=()=>{$('raw').value=mode==='c2j'?demo:jsonDemo;reset();$('run').click()}
$('clear').onclick=()=>{$('raw').value='';lastJsonCols='';reset()}
bindFileDrop($('dropData'),$('open'),async f=>{
const txt=await f.text()
if(/\.json$/i.test(f.name)&&mode==='c2j')setMode('j2c')
else if(/\.csv$/i.test(f.name)&&mode==='j2c')setMode('c2j')
$('raw').value=txt;reset();statusText(`Loaded ${f.name} (${formatSize(f.size)}).`)
})

$('run').onclick=guard(()=>{
$('result').replaceChildren()
const text=$('raw').value.replace(/^\uFEFF/,'').trim()
if(!text)throw Error('Enter data or click Use example.')

let output='',recordCount=0,colList=[],previewRows=[]

if(mode==='c2j'){
const parsed=parseDelimited(text,$('delim').value)
let [header,...data]=parsed.rows
if(!header||!data.length||!header.some(v=>String(v||'').trim()))throw Error('Include a header row and at least one data row.')
data=data.filter(r=>r.some(v=>String(v||'').trim()!==''))
if(!data.length)throw Error('Include at least one non-empty data row.')
if(data.some(row=>row.length!==header.length))throw Error('Check the number of fields in each row. Put delimiters inside quotes when part of a value.')
if(new Set(header).size!==header.length||header.some(v=>!String(v).trim()))throw Error('Use unique non-empty headers.')
syncJsonCols()

const parseTypes=$('typeMode').value==='infer'
const shape=$('shape').value
const indent=Number($('indent').value)
const records=data.map(row=>Object.fromEntries(header.map((k,i)=>[k,inferValue(row[i],parseTypes)])))

if(shape==='array'){
output=JSON.stringify(records,null,indent||undefined)
}else if(shape==='ndjson'){
output=records.map(r=>JSON.stringify(r)).join('\n')
}else{
const kIdx=Math.max(0,Number($('keyCol').value)||0)
const keyName=header[kIdx]
const keyed={}
for(let i=0;i<records.length;i++){
const rawKey=String(data[i][kIdx]??'')
if(!rawKey)throw Error(`Empty key value in column "${keyName}" at row ${i+2}.`)
if(Object.prototype.hasOwnProperty.call(keyed,rawKey))throw Error(`Duplicate key "${rawKey}" in column "${keyName}".`)
keyed[rawKey]=records[i]
}
output=JSON.stringify(keyed,null,indent||undefined)
}
recordCount=records.length;colList=header;previewRows=data
}else{
let parsedJson
try{
parsedJson=JSON.parse(text)
}catch{
const lines=text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean)
if(lines.length>1&&lines.every(l=>l.startsWith('{'))){
parsedJson=lines.map(l=>JSON.parse(l))
}else{
throw Error('Enter valid JSON (array of objects, keyed object map, or NDJSON lines).')
}
}
let items=[]
if(Array.isArray(parsedJson)){
items=parsedJson
}else if(parsedJson&&typeof parsedJson==='object'){
const vals=Object.values(parsedJson)
if(vals.length&&vals.every(v=>v&&typeof v==='object'&&!Array.isArray(v))){
items=vals
}else{
items=[parsedJson]
}
}else{
throw Error('JSON must represent an array of objects or a keyed object map.')
}
if(!items.length)throw Error('JSON contains zero records.')
if(items.some(it=>!it||typeof it!=='object'||Array.isArray(it)))throw Error('Each JSON record must be an object with key-value properties.')

const keySet=new Set()
for(const it of items){for(const k of Object.keys(it))keySet.add(k)}
colList=[...keySet]
if(!colList.length)throw Error('JSON objects have no properties.')
previewRows=items.map(it=>colList.map(k=>{
const v=it[k]
if(v===undefined||v===null)return ''
if(typeof v==='object')return JSON.stringify(v)
return String(v)
}))
output=safeCSV([colList,...previewRows])
recordCount=items.length
}

const bytes=new Blob([output]).size
const kb=(bytes/1024).toFixed(2)
const metrics=el('div','','metrics')
for(const [k,v] of [['Records',recordCount],['Columns',colList.length],['Output KB',kb+' KB']]){
const box=el('div',k);box.prepend(el('strong',String(v)));metrics.append(box)
}

const prevCard=el('div','','subcard')
prevCard.append(el('h3',`Table preview (${Math.min(50,previewRows.length)} of ${previewRows.length} rows)`))
prevCard.append(renderPreviewTable(colList,previewRows,50))

const outCard=el('div','','subcard')
outCard.append(el('h3',mode==='c2j'?'JSON output':'Formula-safe CSV output'))
const box=el('textarea','','code-out');box.value=output;box.readOnly=true;box.rows=8;box.setAttribute('aria-label','Converted output')
const btns=el('div','','buttons')
btns.append(
button(mode==='c2j'?'Download JSON':'Download CSV',()=>mode==='c2j'?download(output,'records.json','application/json'):download('\ufeff'+output,'converted.csv','text/csv;charset=utf-8')),
button('Copy result',()=>copyText(box))
)
btns.firstChild.className='primary'
outCard.append(box,btns)

$('result').append(metrics,prevCard,outCard)
statusText(`Converted ${recordCount} records (${colList.length} columns, ${kb} KB).`)
})
}

/* ============================================================
   4. CHART MAKER (BAR, HORIZONTAL, LINE/AREA, DONUT/PIE + PNG & SVG)
   ============================================================ */
if(chart){
const PALETTES={
teal:['#007e69','#0e9b83','#1eb89d','#3dd0b5','#74e2ce'],
ocean:['#185ae6','#2b74f5','#4d93ff','#72adff','#9ec6ff'],
sunset:['#d96b14','#eb8524','#f59e3d','#f8b765','#fbcfa0'],
categorical:['#007e69','#185ae6','#d96b14','#703cd2','#d83041','#0e9aa7','#b8860b','#2f6f4e']
}
let chartType='vbar'

setup(`${makeDropZone('dropChart','Drop a 2-column CSV file here or edit data below','Processed locally · Supports up to 40 labelled values · Exports PNG & clean vector SVG','.csv,.tsv,.txt,text/csv,text/plain')}
<div class="buttons"><button id="example">Use example</button><button id="clear">Clear</button></div>
<div class="tabs" role="tablist" aria-label="Chart type">
<button type="button" data-ctype="vbar" aria-pressed="true">Vertical Bar</button>
<button type="button" data-ctype="hbar" aria-pressed="false">Horizontal Bar</button>
<button type="button" data-ctype="line" aria-pressed="false">Line / Area</button>
<button type="button" data-ctype="donut" aria-pressed="false">Donut / Pie</button>
</div>
<div class="tri">
<label>Chart title<input id="heading" maxlength="64" value="Monthly summary"></label>
<label>Color palette<select id="palette"><option value="teal">ShreeDesk Teal</option><option value="ocean">Ocean Blue</option><option value="sunset">Sunset Amber</option><option value="categorical">Multi-Series Categorical</option></select></label>
<label>Sort order<select id="sortMode"><option value="orig">Original</option><option value="desc">Value High → Low</option><option value="asc">Value Low → High</option><option value="alpha">Label A → Z</option></select></label>
</div>
<div class="checks">
<label><input type="checkbox" id="showValues" checked>Show value labels</label>
<label><input type="checkbox" id="showGrid" checked>Show gridlines</label>
</div>
<div class="subcard">
<h3>Interactive data table <small>Synced with CSV below</small></h3>
<div class="data-scroll"><table class="mini-grid" id="miniGrid"><thead><tr><th id="thLabel">Label</th><th id="thValue">Value</th><th>Action</th></tr></thead><tbody></tbody></table></div>
<div class="buttons"><button type="button" id="addRow">+ Add row</button></div>
</div>
<label>CSV data (2 columns: Label, Value)<textarea id="raw" rows="5" maxlength="3000000" spellcheck="false"></textarea></label>
<div class="buttons"><button id="run" class="primary">Render chart</button></div>
<div id="result"></div>`)

$('raw').value=demo
$('raw').placeholder=demo

const parseChartCsv=()=>{
const text=$('raw').value.replace(/^\uFEFF/,'').trimEnd()
if(!text.trim())throw Error('Enter CSV data or click Use example.')
const parsed=parseDelimited(text,'auto')
const rows=parsed.rows.filter(r=>r.some(v=>String(v||'').trim()!==''))
if(rows.length<2)throw Error('Include a header row and at least one data row.')
const [header,...data]=rows
if(data.length>40||data.some(r=>r.length!==2||!String(r[0]||'').trim()||!String(r[1]||'').trim()||!Number.isFinite(+r[1]))){
throw Error('Use up to 40 labelled rows, each with one label and one numeric value.')
}
return {header:[String(header[0]).trim()||'Label',String(header[1]).trim()||'Value'],data:data.map(r=>[String(r[0]).trim(),+r[1]])}
}

const syncCsvFromGrid=()=>{
const trs=[...$('miniGrid').querySelectorAll('tbody tr')]
const h0=$('thLabel').textContent||'Label'
const h1=$('thValue').textContent||'Value'
const rows=[[h0,h1],...trs.map(tr=>{
const ins=tr.querySelectorAll('input')
return [ins[0].value,ins[1].value]
})]
$('raw').value=Papa.unparse(rows)
}

const syncGridFromCsv=()=>{
const tbody=$('miniGrid').querySelector('tbody')
tbody.replaceChildren()
try{
const text=$('raw').value.replace(/^\uFEFF/,'').trimEnd()
if(!text.trim())return
const parsed=parseDelimited(text,'auto')
const rows=parsed.rows.filter(r=>r.some(v=>String(v||'').trim()!==''))
if(!rows.length)return
const [header,...data]=rows
$('thLabel').textContent=String(header[0]||'Label').trim()||'Label'
$('thValue').textContent=String(header[1]||'Value').trim()||'Value'
data.slice(0,40).forEach(r=>{
const tr=document.createElement('tr')
const tdL=document.createElement('td'),inL=document.createElement('input');inL.value=String(r[0]??'');inL.setAttribute('aria-label','Label')
const tdV=document.createElement('td'),inV=document.createElement('input');inV.type='number';inV.step='any';inV.value=String(r[1]??'');inV.setAttribute('aria-label','Value')
const tdA=document.createElement('td'),del=button('×',()=>{tr.remove();syncCsvFromGrid();renderSafe()})
del.className='row-del';del.setAttribute('aria-label','Delete row')
inL.oninput=()=>{syncCsvFromGrid();renderSafe()}
inV.oninput=()=>{syncCsvFromGrid();renderSafe()}
tdL.append(inL);tdV.append(inV);tdA.append(del);tr.append(tdL,tdV,tdA)
tbody.append(tr)
})
}catch{}
}

$('addRow').onclick=()=>{
const tbody=$('miniGrid').querySelector('tbody')
if(tbody.children.length>=40){statusText('Maximum 40 rows allowed in chart.',true);return}
const tr=document.createElement('tr')
const tdL=document.createElement('td'),inL=document.createElement('input');inL.value=`Item ${tbody.children.length+1}`;inL.setAttribute('aria-label','Label')
const tdV=document.createElement('td'),inV=document.createElement('input');inV.type='number';inV.step='any';inV.value='10';inV.setAttribute('aria-label','Value')
const tdA=document.createElement('td'),del=button('×',()=>{tr.remove();syncCsvFromGrid();renderSafe()})
del.className='row-del';del.setAttribute('aria-label','Delete row')
inL.oninput=()=>{syncCsvFromGrid();renderSafe()}
inV.oninput=()=>{syncCsvFromGrid();renderSafe()}
tdL.append(inL);tdV.append(inV);tdA.append(del);tr.append(tdL,tdV,tdA)
tbody.append(tr)
syncCsvFromGrid();renderSafe()
}

function getSortedData(data){
const copy=data.map(([l,v],idx)=>({l,v,idx}))
const s=$('sortMode').value
if(s==='desc')copy.sort((a,b)=>b.v-a.v||a.idx-b.idx)
else if(s==='asc')copy.sort((a,b)=>a.v-b.v||a.idx-b.idx)
else if(s==='alpha')copy.sort((a,b)=>a.l.localeCompare(b.l))
return copy.map(x=>[x.l,x.v])
}

function colorFor(i,val,paletteName){
if(val<0&&paletteName!=='categorical')return '#c43144'
const pal=PALETTES[paletteName]||PALETTES.teal
if(paletteName==='categorical'||chartType==='donut')return pal[i%pal.length]
return pal[0]
}

function buildChartSvg(data,title,type,paletteName,showLabels,showGrid){
const W=960,H=type==='hbar'?Math.max(400,130+data.length*48):520
const pal=PALETTES[paletteName]||PALETTES.teal
const safeTitle=escapeXml(title||'Chart')
const aria=escapeXml(data.map(([k,v])=>`${k}: ${v}`).join(', '))
const parts=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${aria}">`]
parts.push(`<rect width="${W}" height="${H}" fill="#ffffff"/>`)
parts.push(`<text x="40" y="48" font-family="Manrope, Inter, Arial, sans-serif" font-size="26" font-weight="800" fill="#0c2042">${safeTitle}</text>`)

const values=data.map(r=>r[1]),max=Math.max(0,...values),min=Math.min(0,...values),range=max-min||1

if(type==='vbar'){
const pad={top:82,right:36,bottom:76,left:72},pw=W-pad.left-pad.right,ph=H-pad.top-pad.bottom
const yPos=v=>pad.top+ph*(1-(v-min)/range)
const yZero=yPos(0)
if(showGrid){
for(let t=0;t<=4;t++){
const v=min+(range/4)*t,y=yPos(v)
parts.push(`<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W-pad.right}" y2="${y.toFixed(1)}" stroke="#e3ebf5" stroke-width="1"/>`)
parts.push(`<text x="${pad.left-10}" y="${(y+4).toFixed(1)}" text-anchor="end" font-family="Inter, Arial, sans-serif" font-size="12" fill="#4d617d">${escapeXml(+v.toPrecision(4))}</text>`)
}
}
parts.push(`<line x1="${pad.left}" y1="${yZero.toFixed(1)}" x2="${W-pad.right}" y2="${yZero.toFixed(1)}" stroke="#8ea3bd" stroke-width="1.5"/>`)
const slot=pw/data.length,bw=Math.max(8,slot*0.64)
data.forEach(([k,v],i)=>{
const x=pad.left+i*slot+(slot-bw)/2
const yv=yPos(v),y=Math.min(yZero,yv),h=Math.max(2,Math.abs(yZero-yv))
const fill=colorFor(i,v,paletteName)
parts.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${fill}"/>`)
if(showLabels){
const ly=v>=0?y-7:y+h+14
parts.push(`<text x="${(x+bw/2).toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#0c2042">${escapeXml(v)}</text>`)
}
const lbl=k.length>14&&data.length>7?k.slice(0,13)+'…':k
parts.push(`<text x="${(x+bw/2).toFixed(1)}" y="${H-28}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" fill="#213048">${escapeXml(lbl)}</text>`)
})
}else if(type==='hbar'){
const pad={top:82,right:72,bottom:40,left:195},pw=W-pad.left-pad.right,ph=H-pad.top-pad.bottom
const xPos=v=>pad.left+pw*((v-min)/range)
const xZero=xPos(0)
if(showGrid){
for(let t=0;t<=4;t++){
const v=min+(range/4)*t,x=xPos(v)
parts.push(`<line x1="${x.toFixed(1)}" y1="${pad.top}" x2="${x.toFixed(1)}" y2="${H-pad.bottom}" stroke="#e3ebf5" stroke-width="1"/>`)
parts.push(`<text x="${x.toFixed(1)}" y="${H-16}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" fill="#4d617d">${escapeXml(+v.toPrecision(4))}</text>`)
}
}
parts.push(`<line x1="${xZero.toFixed(1)}" y1="${pad.top}" x2="${xZero.toFixed(1)}" y2="${H-pad.bottom}" stroke="#8ea3bd" stroke-width="1.5"/>`)
const rowH=ph/data.length,bh=Math.max(12,Math.min(34,rowH*0.65))
data.forEach(([k,v],i)=>{
const cy=pad.top+i*rowH+rowH/2,xv=xPos(v),x=Math.min(xZero,xv),w=Math.max(2,Math.abs(xv-xZero))
const fill=colorFor(i,v,paletteName)
parts.push(`<text x="${pad.left-12}" y="${(cy+4).toFixed(1)}" text-anchor="end" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="600" fill="#213048">${escapeXml(k.slice(0,26))}</text>`)
parts.push(`<rect x="${x.toFixed(1)}" y="${(cy-bh/2).toFixed(1)}" width="${w.toFixed(1)}" height="${bh.toFixed(1)}" rx="5" fill="${fill}"/>`)
if(showLabels){
const lx=v>=0?x+w+8:x-8,anchor=v>=0?'start':'end'
parts.push(`<text x="${lx.toFixed(1)}" y="${(cy+4).toFixed(1)}" text-anchor="${anchor}" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#0c2042">${escapeXml(v)}</text>`)
}
})
}else if(type==='line'){
const pad={top:82,right:40,bottom:76,left:72},pw=W-pad.left-pad.right,ph=H-pad.top-pad.bottom
const yPos=v=>pad.top+ph*(1-(v-min)/range)
const yZero=yPos(0)
if(showGrid){
for(let t=0;t<=4;t++){
const v=min+(range/4)*t,y=yPos(v)
parts.push(`<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W-pad.right}" y2="${y.toFixed(1)}" stroke="#e3ebf5" stroke-width="1"/>`)
parts.push(`<text x="${pad.left-10}" y="${(y+4).toFixed(1)}" text-anchor="end" font-family="Inter, Arial, sans-serif" font-size="12" fill="#4d617d">${escapeXml(+v.toPrecision(4))}</text>`)
}
}
parts.push(`<line x1="${pad.left}" y1="${yZero.toFixed(1)}" x2="${W-pad.right}" y2="${yZero.toFixed(1)}" stroke="#8ea3bd" stroke-width="1.5"/>`)
const pts=data.map(([k,v],i)=>({k,v,x:data.length===1?pad.left+pw/2:pad.left+(i/(data.length-1))*pw,y:yPos(v)}))
const stroke=pal[0]
if(pts.length>1){
const areaPts=[`${pts[0].x.toFixed(1)},${yZero.toFixed(1)}`,...pts.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`),`${pts[pts.length-1].x.toFixed(1)},${yZero.toFixed(1)}`].join(' ')
parts.push(`<polygon points="${areaPts}" fill="${stroke}" fill-opacity="0.14"/>`)
const linePts=pts.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
parts.push(`<polyline points="${linePts}" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`)
}
pts.forEach((p,i)=>{
const dotColor=paletteName==='categorical'?pal[i%pal.length]:stroke
parts.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="#ffffff" stroke="${dotColor}" stroke-width="3"/>`)
if(showLabels){
parts.push(`<text x="${p.x.toFixed(1)}" y="${(p.y-12).toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#0c2042">${escapeXml(p.v)}</text>`)
}
if(pts.length<=12||i%2===0||i===pts.length-1){
const lbl=p.k.length>12&&pts.length>7?p.k.slice(0,11)+'…':p.k
parts.push(`<text x="${p.x.toFixed(1)}" y="${H-28}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" fill="#213048">${escapeXml(lbl)}</text>`)
}
})
}else if(type==='donut'){
if(data.some(([,v])=>v<0))throw Error('Donut / Pie charts require non-negative values.')
const total=values.reduce((a,b)=>a+b,0)
if(total<=0)throw Error('Total value must be greater than 0 for Donut / Pie charts.')
const cx=275,cy=285,R=165,r=92
let angle=-Math.PI/2
data.forEach(([k,v],i)=>{
const frac=v/total,span=frac*Math.PI*2,end=angle+span
const fill=pal[i%pal.length]
if(data.length===1||frac>=0.9999){
parts.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff"/>`)
}else if(v>0){
const x1=cx+R*Math.cos(angle),y1=cy+R*Math.sin(angle)
const x2=cx+R*Math.cos(end),y2=cy+R*Math.sin(end)
const x3=cx+r*Math.cos(end),y3=cy+r*Math.sin(end)
const x4=cx+r*Math.cos(angle),y4=cy+r*Math.sin(angle)
const large=span>Math.PI?1:0
const d=`M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${r} ${r} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`
parts.push(`<path d="${d}" fill="${fill}" stroke="#ffffff" stroke-width="2"/>`)
}
angle=end
})
parts.push(`<text x="${cx}" y="${cy-4}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" fill="#4d617d">Total</text>`)
parts.push(`<text x="${cx}" y="${cy+22}" text-anchor="middle" font-family="Manrope, Inter, Arial, sans-serif" font-size="24" font-weight="800" fill="#0c2042">${escapeXml(+total.toPrecision(6))}</text>`)

const lx=505,ly0=102,rowGap=Math.min(34,Math.floor(370/Math.max(1,data.length)))
data.slice(0,14).forEach(([k,v],i)=>{
const y=ly0+i*rowGap,pct=((v/total)*100).toFixed(1),fill=pal[i%pal.length]
parts.push(`<rect x="${lx}" y="${y-10}" width="14" height="14" rx="4" fill="${fill}"/>`)
const textLabel=showLabels?`${k.slice(0,22)} — ${v} (${pct}%)`:k.slice(0,28)
parts.push(`<text x="${lx+22}" y="${y+2}" font-family="Inter, Arial, sans-serif" font-size="13" fill="#0c2042">${escapeXml(textLabel)}</text>`)
})
if(data.length>14){
parts.push(`<text x="${lx}" y="${ly0+14*rowGap+4}" font-family="Inter, Arial, sans-serif" font-size="12" fill="#4d617d">+${data.length-14} more items</text>`)
}
}
parts.push('</svg>')
return parts.join('')
}

function drawChartCanvas(data,title,type,paletteName,showLabels,showGrid){
const scale=2
const W=960,H=type==='hbar'?Math.max(400,130+data.length*48):520
const canvas=document.createElement('canvas')
canvas.width=W*scale;canvas.height=H*scale
canvas.style.width='100%';canvas.style.height='auto'
const ctx=canvas.getContext('2d')
ctx.scale(scale,scale)
ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H)
ctx.fillStyle='#0c2042';ctx.font='800 26px Manrope, Inter, Arial, sans-serif'
ctx.fillText(title||'Chart',40,48,W-80)

const pal=PALETTES[paletteName]||PALETTES.teal
const values=data.map(r=>r[1]),max=Math.max(0,...values),min=Math.min(0,...values),range=max-min||1

const roundRect=(x,y,w,h,rad)=>{
ctx.beginPath()
const r=Math.min(rad,w/2,h/2)
ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r)
ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r)
ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();ctx.fill()
}

if(type==='vbar'){
const pad={top:82,right:36,bottom:76,left:72},pw=W-pad.left-pad.right,ph=H-pad.top-pad.bottom
const yPos=v=>pad.top+ph*(1-(v-min)/range),yZero=yPos(0)
if(showGrid){
ctx.lineWidth=1;ctx.font='12px Inter, Arial, sans-serif';ctx.textAlign='right'
for(let t=0;t<=4;t++){
const v=min+(range/4)*t,y=yPos(v)
ctx.strokeStyle='#e3ebf5';ctx.beginPath();ctx.moveTo(pad.left,y);ctx.lineTo(W-pad.right,y);ctx.stroke()
ctx.fillStyle='#4d617d';ctx.fillText(String(+v.toPrecision(4)),pad.left-10,y+4)
}
}
ctx.strokeStyle='#8ea3bd';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(pad.left,yZero);ctx.lineTo(W-pad.right,yZero);ctx.stroke()
const slot=pw/data.length,bw=Math.max(8,slot*0.64)
data.forEach(([k,v],i)=>{
const x=pad.left+i*slot+(slot-bw)/2,yv=yPos(v),y=Math.min(yZero,yv),h=Math.max(2,Math.abs(yZero-yv))
ctx.fillStyle=colorFor(i,v,paletteName)
roundRect(x,y,bw,h,5)
if(showLabels){
ctx.fillStyle='#0c2042';ctx.font='700 12px Inter, Arial, sans-serif';ctx.textAlign='center'
ctx.fillText(String(v),x+bw/2,v>=0?y-7:y+h+14,slot)
}
ctx.fillStyle='#213048';ctx.font='12px Inter, Arial, sans-serif';ctx.textAlign='center'
const lbl=k.length>14&&data.length>7?k.slice(0,13)+'…':k
ctx.fillText(lbl,x+bw/2,H-28,slot-4)
})
}else if(type==='hbar'){
const pad={top:82,right:72,bottom:40,left:195},pw=W-pad.left-pad.right,ph=H-pad.top-pad.bottom
const xPos=v=>pad.left+pw*((v-min)/range),xZero=xPos(0)
if(showGrid){
ctx.lineWidth=1;ctx.font='12px Inter, Arial, sans-serif';ctx.textAlign='center'
for(let t=0;t<=4;t++){
const v=min+(range/4)*t,x=xPos(v)
ctx.strokeStyle='#e3ebf5';ctx.beginPath();ctx.moveTo(x,pad.top);ctx.lineTo(x,H-pad.bottom);ctx.stroke()
ctx.fillStyle='#4d617d';ctx.fillText(String(+v.toPrecision(4)),x,H-16)
}
}
ctx.strokeStyle='#8ea3bd';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(xZero,pad.top);ctx.lineTo(xZero,H-pad.bottom);ctx.stroke()
const rowH=ph/data.length,bh=Math.max(12,Math.min(34,rowH*0.65))
data.forEach(([k,v],i)=>{
const cy=pad.top+i*rowH+rowH/2,xv=xPos(v),x=Math.min(xZero,xv),w=Math.max(2,Math.abs(xv-xZero))
ctx.fillStyle='#213048';ctx.font='600 13px Inter, Arial, sans-serif';ctx.textAlign='right'
ctx.fillText(k,pad.left-12,cy+4,pad.left-24)
ctx.fillStyle=colorFor(i,v,paletteName)
roundRect(x,cy-bh/2,w,bh,5)
if(showLabels){
ctx.fillStyle='#0c2042';ctx.font='700 12px Inter, Arial, sans-serif';ctx.textAlign=v>=0?'left':'right'
ctx.fillText(String(v),v>=0?x+w+8:x-8,cy+4,60)
}
})
}else if(type==='line'){
const pad={top:82,right:40,bottom:76,left:72},pw=W-pad.left-pad.right,ph=H-pad.top-pad.bottom
const yPos=v=>pad.top+ph*(1-(v-min)/range),yZero=yPos(0)
if(showGrid){
ctx.lineWidth=1;ctx.font='12px Inter, Arial, sans-serif';ctx.textAlign='right'
for(let t=0;t<=4;t++){
const v=min+(range/4)*t,y=yPos(v)
ctx.strokeStyle='#e3ebf5';ctx.beginPath();ctx.moveTo(pad.left,y);ctx.lineTo(W-pad.right,y);ctx.stroke()
ctx.fillStyle='#4d617d';ctx.fillText(String(+v.toPrecision(4)),pad.left-10,y+4)
}
}
ctx.strokeStyle='#8ea3bd';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(pad.left,yZero);ctx.lineTo(W-pad.right,yZero);ctx.stroke()
const pts=data.map(([k,v],i)=>({k,v,x:data.length===1?pad.left+pw/2:pad.left+(i/(data.length-1))*pw,y:yPos(v)}))
const stroke=pal[0]
if(pts.length>1){
ctx.save();ctx.fillStyle=stroke;ctx.globalAlpha=0.14
ctx.beginPath();ctx.moveTo(pts[0].x,yZero);pts.forEach(p=>ctx.lineTo(p.x,p.y));ctx.lineTo(pts[pts.length-1].x,yZero);ctx.closePath();ctx.fill();ctx.restore()
ctx.strokeStyle=stroke;ctx.lineWidth=3.2;ctx.lineCap='round';ctx.lineJoin='round'
ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke()
}
pts.forEach((p,i)=>{
const dotColor=paletteName==='categorical'?pal[i%pal.length]:stroke
ctx.fillStyle='#ffffff';ctx.strokeStyle=dotColor;ctx.lineWidth=3
ctx.beginPath();ctx.arc(p.x,p.y,5.5,0,Math.PI*2);ctx.fill();ctx.stroke()
if(showLabels){
ctx.fillStyle='#0c2042';ctx.font='700 12px Inter, Arial, sans-serif';ctx.textAlign='center'
ctx.fillText(String(p.v),p.x,p.y-12)
}
if(pts.length<=12||i%2===0||i===pts.length-1){
ctx.fillStyle='#213048';ctx.font='12px Inter, Arial, sans-serif';ctx.textAlign='center'
const lbl=p.k.length>12&&pts.length>7?p.k.slice(0,11)+'…':p.k
ctx.fillText(lbl,p.x,H-28,86)
}
})
}else if(type==='donut'){
if(data.some(([,v])=>v<0))throw Error('Donut / Pie charts require non-negative values.')
const total=values.reduce((a,b)=>a+b,0)
if(total<=0)throw Error('Total value must be greater than 0 for Donut / Pie charts.')
const cx=275,cy=285,R=165,r=92
let angle=-Math.PI/2
data.forEach(([k,v],i)=>{
const frac=v/total,span=frac*Math.PI*2,end=angle+span
if(v>0){
ctx.fillStyle=pal[i%pal.length];ctx.strokeStyle='#ffffff';ctx.lineWidth=2
ctx.beginPath();ctx.arc(cx,cy,R,angle,end);ctx.arc(cx,cy,r,end,angle,true);ctx.closePath();ctx.fill();ctx.stroke()
}
angle=end
})
ctx.fillStyle='#4d617d';ctx.font='13px Inter, Arial, sans-serif';ctx.textAlign='center';ctx.fillText('Total',cx,cy-4)
ctx.fillStyle='#0c2042';ctx.font='800 24px Manrope, Inter, Arial, sans-serif';ctx.fillText(String(+total.toPrecision(6)),cx,cy+22)
const lx=505,ly0=102,rowGap=Math.min(34,Math.floor(370/Math.max(1,data.length)))
ctx.textAlign='left'
data.slice(0,14).forEach(([k,v],i)=>{
const y=ly0+i*rowGap,pct=((v/total)*100).toFixed(1)
ctx.fillStyle=pal[i%pal.length]
roundRect(lx,y-10,14,14,4)
ctx.fillStyle='#0c2042';ctx.font='13px Inter, Arial, sans-serif'
const textLabel=showLabels?`${k.slice(0,22)} — ${v} (${pct}%)`:k.slice(0,28)
ctx.fillText(textLabel,lx+22,y+2,415)
})
if(data.length>14){
ctx.fillStyle='#4d617d';ctx.font='12px Inter, Arial, sans-serif'
ctx.fillText(`+${data.length-14} more items`,lx,ly0+14*rowGap+4)
}
}
canvas.setAttribute('aria-label',data.map(r=>r.join(': ')).join(', '))
canvas.setAttribute('role','img')
return canvas
}

const renderChart=()=>{
$('result').replaceChildren()
const parsed=parseChartCsv()
const sorted=getSortedData(parsed.data)
const title=$('heading').value||'Chart'
const pal=$('palette').value
const showLabels=$('showValues').checked
const showGrid=$('showGrid').checked
const canvas=drawChartCanvas(sorted,title,chartType,pal,showLabels,showGrid)
const svgText=buildChartSvg(sorted,title,chartType,pal,showLabels,showGrid)
const frame=el('div','','chart-frame');frame.append(canvas)
const btns=el('div','','buttons')
const pngBtn=button('Download PNG',guard(async()=>download(await canvasBlob(canvas),'chart.png')))
pngBtn.className='primary'
const svgBtn=button('Download SVG',()=>download(svgText,'chart.svg','image/svg+xml;charset=utf-8'))
btns.append(pngBtn,svgBtn)
$('result').append(frame,btns)
statusText(`Rendered ${sorted.length} items.`)
}
const renderSafe=guard(renderChart)

for(const btn of workspace.querySelectorAll('[data-ctype]')){
btn.onclick=()=>{
chartType=btn.dataset.ctype
for(const b of workspace.querySelectorAll('[data-ctype]'))b.setAttribute('aria-pressed',String(b===btn))
renderSafe()
}
}
for(const id of ['heading','palette','sortMode','showValues','showGrid']){
$(id).addEventListener(id==='heading'?'input':'change',renderSafe)
}
$('raw').addEventListener('input',()=>{syncGridFromCsv();$('result').replaceChildren();statusText('')})
$('example').onclick=()=>{$('raw').value=demo;syncGridFromCsv();renderSafe()}
$('clear').onclick=()=>{$('raw').value='';syncGridFromCsv();$('result').replaceChildren();statusText('')}
bindFileDrop($('dropChart'),$('open'),async f=>{$('raw').value=await f.text();syncGridFromCsv();renderSafe();statusText(`Loaded ${f.name} (${formatSize(f.size)}).`)})
$('run').onclick=renderSafe

syncGridFromCsv()
renderSafe()
}
