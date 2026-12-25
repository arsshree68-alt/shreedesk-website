'use strict'
if(tool==='document-editor'){
setup(`<label>Document title<input id="title" placeholder="Untitled document" maxlength="120"></label>
<div class="doc-toolbar" role="toolbar" aria-label="Formatting toolbar">
<button type="button" id="h1" title="Heading 1">H1</button>
<button type="button" id="h2" title="Heading 2">H2</button>
<button type="button" id="para" title="Normal paragraph">Body</button>
<span class="sep" aria-hidden="true"></span>
<button type="button" id="bold" title="Bold"><b>B</b></button>
<button type="button" id="italic" title="Italic"><i>I</i></button>
<button type="button" id="underline" title="Underline"><u>U</u></button>
<span class="sep" aria-hidden="true"></span>
<button type="button" id="bullet" title="Bullet list">• List</button>
<button type="button" id="numbered" title="Numbered list">1. List</button>
<button type="button" id="quote" title="Blockquote">Quote</button>
<button type="button" id="clearFmt" title="Clear formatting">Clear fmt</button>
<span class="sep" aria-hidden="true"></span>
<button type="button" id="undo" title="Undo">Undo</button>
<button type="button" id="redo" title="Redo">Redo</button>
<span class="sep" aria-hidden="true"></span>
<button type="button" id="toggleFind" aria-expanded="false">Find &amp; Replace</button>
<button type="button" id="focusMode" aria-pressed="false">Focus mode</button>
</div>
<div id="findPanel" class="subcard" hidden>
<h3>Find &amp; Replace <small id="findInfo">Enter text to search</small></h3>
<div class="doc-findbar">
<input id="findTerm" placeholder="Find text…" aria-label="Find text">
<input id="replaceTerm" placeholder="Replace with…" aria-label="Replace with">
<label class="checks" style="margin:0"><input type="checkbox" id="findCase"> Match case</label>
<div class="buttons">
<button type="button" id="findNext">Next</button>
<button type="button" id="replaceOne">Replace</button>
<button type="button" id="replaceAll">Replace all</button>
<button type="button" id="findClose">Close</button>
</div>
</div>
</div>
<div id="writing" contenteditable="true" role="textbox" aria-label="Document text" aria-multiline="true" data-empty="Start writing here…"></div>
<div class="doc-metrics">
<div class="pills" id="docPills" aria-live="polite"></div>
<span class="pill-stat" id="autosavePill">Draft ready</span>
</div>
<div class="buttons">
<button type="button" class="primary" id="print">Print / Save PDF</button>
<button type="button" id="dlMd">Download Markdown (.md)</button>
<button type="button" id="dlHtml">Download HTML</button>
<button type="button" id="txt">Download TXT</button>
<label class="btn">Open TXT / MD<input type="file" class="sr" id="open" accept=".txt,.md,.markdown,text/plain,text/markdown"></label>
<button type="button" id="clearDoc">Clear</button>
</div>
<p class="note">Autosaved locally in this browser. Print / Save PDF preserves headings, lists and quotes. Download Markdown or HTML to reuse anywhere.</p>`)

const editor=$('writing'),draft='shreedesk-draft'
let findIdx=-1

const fmtStamp=ts=>{
try{return 'Saved '+new Date(ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'})}catch{return 'Saved locally'}
}

const update=()=>{
const s=wordStats(editor.innerText)
const pills=$('docPills')
pills.replaceChildren(
el('span',`${s.words} ${s.words===1?'word':'words'}`,'pill-stat'),
el('span',`${s.chars} chars`,'pill-stat'),
el('span',`${s.paragraphs} ${s.paragraphs===1?'paragraph':'paragraphs'}`,'pill-stat'),
el('span',`${s.readingMin} min read`,'pill-stat')
)
}

const keep=()=>{
try{
const now=Date.now()
localStorage.setItem(draft,JSON.stringify({t:$('title').value,h:editor.innerHTML,savedAt:now}))
$('autosavePill').textContent=fmtStamp(now)
}catch{$('autosavePill').textContent='Storage full — download a copy'}
}

try{
const d=JSON.parse(localStorage.getItem(draft)||'null')
if(d){
$('title').value=d.t||''
editor.innerHTML=d.h||''
if(d.savedAt)$('autosavePill').textContent='Restored · '+fmtStamp(d.savedAt)
}
}catch{}

editor.oninput=()=>{update();keep()}
$('title').oninput=keep
addEventListener('pagehide',keep)
editor.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}
editor.ondrop=e=>e.preventDefault()

const exec=(cmd,val=null)=>{
editor.focus()
document.execCommand(cmd,false,val)
update()
keep()
syncToolbarState()
}

const blockState=()=>{
const sel=window.getSelection()
let node=sel?.anchorNode
while(node&&node!==editor){
if(node.nodeType===1&&/^(H1|H2|H3|BLOCKQUOTE)$/.test(node.tagName))return node.tagName
node=node.parentNode
}
return 'P'
}

const syncToolbarState=()=>{
const active=document.activeElement===editor||editor.contains(window.getSelection()?.anchorNode)
const blk=active?blockState():''
$('h1').setAttribute('aria-pressed',String(blk==='H1'))
$('h2').setAttribute('aria-pressed',String(blk==='H2'))
$('quote').setAttribute('aria-pressed',String(blk==='BLOCKQUOTE'))
for(const [id,cmd] of [['bold','bold'],['italic','italic'],['underline','underline'],['bullet','insertUnorderedList'],['numbered','insertOrderedList']]){
try{$(id).setAttribute('aria-pressed',String(active&&document.queryCommandState(cmd)))}catch{}
}
}
document.addEventListener('selectionchange',()=>{if(tool==='document-editor')syncToolbarState()})

const cmdMap=[
['h1',()=>exec('formatBlock','H1')],
['h2',()=>exec('formatBlock','H2')],
['para',()=>exec('formatBlock','P')],
['bold',()=>exec('bold')],
['italic',()=>exec('italic')],
['underline',()=>exec('underline')],
['bullet',()=>exec('insertUnorderedList')],
['numbered',()=>exec('insertOrderedList')],
['quote',()=>exec('formatBlock',blockState()==='BLOCKQUOTE'?'P':'BLOCKQUOTE')],
['clearFmt',()=>{exec('removeFormat');if(blockState()!=='P')exec('formatBlock','P')}],
['undo',()=>exec('undo')],
['redo',()=>exec('redo')]
]
for(const [id,fn] of cmdMap){
$(id).onmousedown=e=>e.preventDefault()
$(id).onclick=fn
}

$('focusMode').onclick=()=>{
const isFocus=document.body.classList.toggle('doc-focus')
$('focusMode').setAttribute('aria-pressed',String(isFocus))
statusText(isFocus?'Focus mode enabled.':'Focus mode turned off.')
}

$('toggleFind').onclick=()=>{
const open=$('findPanel').hidden
$('findPanel').hidden=!open
$('toggleFind').setAttribute('aria-expanded',String(open))
if(open){$('findTerm').focus();refreshMatchCount()}
}
$('findClose').onclick=()=>{
$('findPanel').hidden=true
$('toggleFind').setAttribute('aria-expanded','false')
}

const getMatches=()=>{
const term=$('findTerm').value
if(!term)return []
const cs=$('findCase').checked
const needle=cs?term:term.toLowerCase()
const walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT)
const list=[]
let node
while((node=walker.nextNode())){
const hay=cs?node.nodeValue:node.nodeValue.toLowerCase()
let idx=0
while((idx=hay.indexOf(needle,idx))!==-1){
list.push({node,start:idx,end:idx+term.length})
idx+=Math.max(1,term.length)
}
}
return list
}

const refreshMatchCount=()=>{
const term=$('findTerm').value
if(!term){$('findInfo').textContent='Enter text to search';findIdx=-1;return []}
const m=getMatches()
$('findInfo').textContent=m.length?`${m.length} ${m.length===1?'match':'matches'}`:'0 matches'
return m
}

const selectMatch=m=>{
const range=document.createRange()
range.setStart(m.node,m.start)
range.setEnd(m.node,m.end)
const sel=window.getSelection()
sel.removeAllRanges()
sel.addRange(range)
m.node.parentElement?.scrollIntoView({block:'nearest'})
}

$('findTerm').oninput=()=>{findIdx=-1;refreshMatchCount()}
$('findCase').onchange=()=>{findIdx=-1;refreshMatchCount()}
$('findNext').onclick=()=>{
const m=refreshMatchCount()
if(!m.length){statusText('No matching text found.',true);return}
findIdx=(findIdx+1)%m.length
selectMatch(m[findIdx])
$('findInfo').textContent=`${findIdx+1} of ${m.length}`
}
$('replaceOne').onclick=()=>{
const m=refreshMatchCount()
if(!m.length){statusText('No matching text to replace.',true);return}
const term=$('findTerm').value,rep=$('replaceTerm').value,cs=$('findCase').checked
const sel=window.getSelection()
const cur=sel?.toString()||''
const matchesSel=cs?cur===term:cur.toLowerCase()===term.toLowerCase()
if(!matchesSel||sel.rangeCount===0||!editor.contains(sel.anchorNode)){
findIdx=0
selectMatch(m[0])
}
document.execCommand('insertText',false,rep)
update();keep()
const nextM=refreshMatchCount()
if(nextM.length){findIdx=Math.min(Math.max(0,findIdx),nextM.length-1);selectMatch(nextM[findIdx]);$('findInfo').textContent=`${findIdx+1} of ${nextM.length}`}
statusText('Replaced 1 match.')
}
$('replaceAll').onclick=()=>{
const term=$('findTerm').value
if(!term){statusText('Enter text to find first.',true);return}
const rep=$('replaceTerm').value,cs=$('findCase').checked
const m=getMatches()
if(!m.length){statusText('No matching text to replace.',true);return}
for(let i=m.length-1;i>=0;i--){
const {node,start,end}=m[i]
node.nodeValue=node.nodeValue.slice(0,start)+rep+node.nodeValue.slice(end)
}
update();keep()
findIdx=-1
refreshMatchCount()
statusText(`Replaced ${m.length} ${m.length===1?'match':'matches'}.`)
}

$('open').onchange=guard(async()=>{
const f=$('open').files[0];if(!f)return
if(f.size>2000000)throw Error('Choose a text or Markdown file under 2 MB.')
if(editor.innerText.trim()&&!confirm('Replace the current document?'))return
const raw=await f.text()
if(/\.md$|\.markdown$/i.test(f.name)){
editor.innerHTML=markdownToHtml(raw)
}else{
editor.innerText=raw
}
$('title').value=f.name.replace(/\.\w+$/,'')
update();keep();statusText('Loaded '+f.name)
})

const fileBase=()=>($('title').value.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'document')

$('dlMd').onclick=()=>{
const t=$('title').value.trim()
const body=htmlToMarkdown(editor)
const out=(t?`# ${t}\n\n`:'')+body
download(out,fileBase()+'.md','text/markdown;charset=utf-8')
statusText('Downloaded Markdown.')
}

$('dlHtml').onclick=()=>{
const t=$('title').value.trim()||'Document'
const clone=editor.cloneNode(true)
for(const elNode of clone.querySelectorAll('*')){
if(/^(SCRIPT|IFRAME|OBJECT|EMBED|STYLE|LINK)$/.test(elNode.tagName)){elNode.remove();continue}
for(const attr of [...elNode.attributes]){
if(/^on/i.test(attr.name)||/^javascript:/i.test(attr.value))elNode.removeAttribute(attr.name)
}
}
const htmlDoc=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(t)}</title><style>body{font:16px/1.7 system-ui,-apple-system,sans-serif;max-width:740px;margin:48px auto;padding:0 20px;color:#0c2042}h1,h2,h3{line-height:1.25}blockquote{margin:14px 0;padding:8px 16px;border-left:4px solid #185ae6;background:#f4f7ff}</style></head><body><h1>${escapeHtml(t)}</h1>${clone.innerHTML}</body></html>`
download(htmlDoc,fileBase()+'.html','text/html;charset=utf-8')
statusText('Downloaded clean HTML.')
}

$('txt').onclick=()=>{
download(($('title').value?$('title').value+'\n\n':'')+editor.innerText,fileBase()+'.txt')
statusText('Downloaded plain text.')
}

$('print').onclick=()=>{
const heading=el('h2',$('title').value,'print-heading')
editor.before(heading);window.print();heading.remove()
}

$('clearDoc').onclick=()=>{
if((editor.innerText.trim()||$('title').value.trim())&&!confirm('Clear the document and title?'))return
$('title').value='';editor.innerHTML='';update();keep();statusText('Document cleared.')
}

update()
}

if(tool==='word-counter'){
setup(`<label>Text<textarea id="words" rows="10" placeholder="Paste or type your text here"></textarea></label>
<div class="metrics" id="stats" aria-live="polite"></div>
<div class="subcard">
<h3>Top keyword density <small id="kwMeta">Non-stopword terms</small></h3>
<div class="kw-chips" id="kwChips"></div>
</div>
<div class="subcard">
<h3>Find &amp; count <small id="wcMatches">0 matches</small></h3>
<div class="doc-findbar">
<input id="wcFind" placeholder="Word or phrase to count…" aria-label="Find phrase">
<label class="checks" style="margin:0"><input type="checkbox" id="wcCase"> Match case</label>
</div>
</div>
<div class="subcard">
<h3>Text transform utilities</h3>
<div class="buttons" style="margin:4px 0">
<button type="button" id="trUpper">UPPERCASE</button>
<button type="button" id="trLower">lowercase</button>
<button type="button" id="trTitle">Title Case</button>
<button type="button" id="trSentence">Sentence case</button>
<button type="button" id="trTrim">Trim extra spaces &amp; blank lines</button>
<button type="button" id="trUndo" disabled>Undo transform</button>
</div>
</div>
<div class="buttons">
<button type="button" id="copy" class="primary">Copy text</button>
<button type="button" id="dlTxt">Download TXT</button>
<label class="btn">Open TXT<input type="file" id="openTxt" class="sr" accept=".txt,.md,text/plain"></label>
<button type="button" id="clear">Clear</button>
</div>`)

let prevText=null
const wc=$('words')

function countMatches(){
const needle=$('wcFind').value
if(!needle){$('wcMatches').textContent='0 matches';return}
const hay=wc.value,cs=$('wcCase').checked
const src=cs?hay:hay.toLowerCase(),q=cs?needle:needle.toLowerCase()
let n=0,idx=0
while((idx=src.indexOf(q,idx))!==-1){n++;idx+=Math.max(1,q.length)}
$('wcMatches').textContent=`${n} ${n===1?'match':'matches'}`
}

function count(){
const s=wordStats(wc.value)
$('stats').replaceChildren()
for(const [label,v] of [
['Words',s.words],
['Characters',s.chars],
['Without spaces',s.noSpaces],
['Sentences',s.sentences],
['Paragraphs',s.paragraphs],
['Lines',s.lines],
['Reading time (200 wpm)',s.readingMin+' min'],
['Speaking time (130 wpm)',s.speakingMin+' min']
]){
const box=el('div',label)
box.prepend(el('strong',v))
$('stats').append(box)
}
const chips=$('kwChips')
chips.replaceChildren()
if(s.keywords.length){
for(const k of s.keywords){
const chip=el('span','','kw-chip')
chip.append(el('span',k.word),el('b',`${k.count}× (${k.pct}%)`))
chips.append(chip)
}
$('kwMeta').textContent=`Top ${s.keywords.length} terms`
}else{
chips.append(el('span','Start typing to see top repeated keywords.','note'))
$('kwMeta').textContent='Non-stopword terms'
}
countMatches()
}

const applyTransform=(mode,label)=>{
if(!wc.value)return statusText('Enter text first.',true)
prevText=wc.value
$('trUndo').disabled=false
wc.value=transformText(wc.value,mode)
count()
statusText(`Applied ${label}.`)
}

wc.oninput=count
$('wcFind').oninput=countMatches
$('wcCase').onchange=countMatches
$('trUpper').onclick=()=>applyTransform('upper','UPPERCASE')
$('trLower').onclick=()=>applyTransform('lower','lowercase')
$('trTitle').onclick=()=>applyTransform('title','Title Case')
$('trSentence').onclick=()=>applyTransform('sentence','Sentence case')
$('trTrim').onclick=()=>applyTransform('trim','space cleanup')
$('trUndo').onclick=()=>{
if(prevText===null)return
wc.value=prevText
prevText=null
$('trUndo').disabled=true
count()
statusText('Restored previous text.')
}
$('copy').onclick=()=>copyText(wc)
$('dlTxt').onclick=()=>{download(wc.value,'text.txt');statusText('Downloaded TXT.')}
$('openTxt').onchange=guard(async()=>{
const f=$('openTxt').files[0];if(!f)return
if(f.size>2000000)throw Error('Choose a text file under 2 MB.')
prevText=wc.value;$('trUndo').disabled=false
wc.value=await f.text();count();statusText('Loaded '+f.name)
})
$('clear').onclick=()=>{
if(wc.value){prevText=wc.value;$('trUndo').disabled=false}
wc.value='';count()
}
count()
}

if(tool==='spreadsheet-editor'){
setup(`<div class="buttons">
<label class="btn">Open CSV / TSV<input type="file" id="open" class="sr" accept=".csv,.tsv,text/csv,text/tab-separated-values,text/plain"></label>
<button type="button" id="row">Add row</button>
<button type="button" id="col">Add column</button>
<button type="button" id="undoSheet" disabled>Undo</button>
<button type="button" id="save" class="primary">Download CSV</button>
<button type="button" id="saveJson">Download JSON</button>
<button type="button" id="resetSheet">Reset</button>
</div>
<div class="subcard">
<h3>Column operations &amp; row filter <small id="filterCount">All rows</small></h3>
<div class="sheet-col-bar">
<label>Search rows<input id="rowFilter" type="search" placeholder="Filter rows by any value…"></label>
<label>Active column<select id="which"></select></label>
<label>Rename header<input id="renameInput" placeholder="Column name"></label>
<div class="buttons">
<button type="button" id="applyRename">Rename</button>
<button type="button" id="sortAsc" title="Sort column ascending">Sort A→Z / 0→9</button>
<button type="button" id="sortDesc" title="Sort column descending">Sort Z→A / 9→0</button>
<button type="button" id="delCol">Delete column</button>
</div>
</div>
</div>
<div id="sheet" class="scroll"></div>
<div class="metrics" id="summary" aria-live="polite"></div>
<p class="note">First row = headings. Navigate with Tab, Enter, or Arrow keys. Paste cells directly from Excel or Google Sheets. Up to 500 data rows and 30 columns.</p>`)

let rows=[['Item','Quantity','Price'],...Array.from({length:5},()=>['','',''])]
const undoStack=[]
let cellUndoArmed=false

const cloneRows=r=>r.map(row=>[...row])
const pushUndo=()=>{
undoStack.push(cloneRows(rows))
if(undoStack.length>25)undoStack.shift()
$('undoSheet').disabled=false
}

const letter=i=>i<26?String.fromCharCode(65+i):'A'+String.fromCharCode(i+39)
const matchesFilter=r=>{
const q=$('rowFilter').value.trim().toLowerCase()
return !q||r.some(v=>v.toLowerCase().includes(q))
}

const fmtNum=v=>v===null?'—':+Number(v).toPrecision(10)

function sum(){
const j=Number($('which').value)||0
const visibleData=rows.slice(1).filter(matchesFilter)
const res=numericSummary(visibleData.map(r=>r[j]))
const box=$('summary')
box.replaceChildren()
for(const [lbl,val] of [
['Count',res.count],
['Sum',fmtNum(res.sum)],
['Average',fmtNum(res.avg)],
['Min',fmtNum(res.min)],
['Max',fmtNum(res.max)],
['Median',fmtNum(res.median)]
]){
const d=el('div',lbl)
d.prepend(el('strong',String(val)))
box.append(d)
}
$('renameInput').value=rows[0][j]||''
}

function updateFilterBadge(){
const total=rows.length-1
const q=$('rowFilter').value.trim()
if(!q){$('filterCount').textContent=`${total} ${total===1?'row':'rows'}`;return}
const shown=rows.slice(1).filter(matchesFilter).length
$('filterCount').textContent=`Showing ${shown} of ${total} rows`
}

function focusCell(r,c){
const target=$('sheet').querySelector(`input[data-r="${r}"][data-c="${c}"]`)
if(target){target.focus();target.select?.()}
}

function draw(){
const table=el('table',''),old=Number($('which').value||0)
$('which').replaceChildren()
rows[0].forEach((title,i)=>$('which').add(new Option(letter(i)+' · '+(title||'Untitled'),i)))
$('which').value=String(Math.min(old,rows[0].length-1))
const q=$('rowFilter').value.trim()

rows.forEach((row,i)=>{
const tr=table.insertRow()
const visible=!i||matchesFilter(row)
if(!visible)tr.hidden=true
const numCell=tr.insertCell()
numCell.className='sheet-rownum'
numCell.textContent=i||'#'
row.forEach((v,j)=>{
const field=el('input','')
field.setAttribute('aria-label',letter(j)+(i||' heading'))
field.dataset.r=String(i)
field.dataset.c=String(j)
field.value=v
field.onfocus=()=>{
cellUndoArmed=true
$('which').value=String(j)
sum()
}
field.oninput=()=>{
if(cellUndoArmed){pushUndo();cellUndoArmed=false}
rows[i][j]=field.value
if(!i)$('which').options[j].text=letter(j)+' · '+(field.value||'Untitled')
sum()
}
field.onkeydown=e=>{
const totalCols=rows[0].length
if(e.key==='Enter'){
e.preventDefault()
const step=e.shiftKey?-1:1
let nr=i+step
while(nr>=0&&nr<rows.length&&table.rows[nr].hidden)nr+=step
if(nr>=0&&nr<rows.length)focusCell(nr,j)
}else if(e.key==='ArrowUp'){
e.preventDefault()
let nr=i-1
while(nr>=0&&table.rows[nr].hidden)nr--
if(nr>=0)focusCell(nr,j)
}else if(e.key==='ArrowDown'){
e.preventDefault()
let nr=i+1
while(nr<rows.length&&table.rows[nr].hidden)nr++
if(nr<rows.length)focusCell(nr,j)
}else if(e.key==='ArrowLeft'&&field.selectionStart===0&&field.selectionEnd===0){
if(j>0){e.preventDefault();focusCell(i,j-1)}
}else if(e.key==='ArrowRight'&&field.selectionStart===field.value.length&&field.selectionEnd===field.value.length){
if(j<totalCols-1){e.preventDefault();focusCell(i,j+1)}
}else if(e.key==='Tab'){
e.preventDefault()
let nr=i,nc=j+(e.shiftKey?-1:1)
if(nc>=totalCols){nc=0;nr++}
else if(nc<0){nc=totalCols-1;nr--}
while(nr>=0&&nr<rows.length&&table.rows[nr].hidden)nr+=(e.shiftKey?-1:1)
if(nr>=0&&nr<rows.length)focusCell(nr,nc)
}
}
field.onpaste=e=>{
const clip=e.clipboardData?.getData('text/plain')||''
if(!clip.includes('\t')&&!clip.includes('\n'))return
e.preventDefault()
const block=parseTabularPaste(clip)
if(!block.length)return
const maxCols=Math.min(30,j+Math.max(...block.map(r=>r.length)))
const maxRows=Math.min(501,i+block.length)
pushUndo()
while(rows.length<maxRows)rows.push(rows[0].map(()=>''))
if(maxCols>rows[0].length){
const add=maxCols-rows[0].length
rows.forEach(r=>r.push(...Array(add).fill('')))
}
for(let r=0;r<block.length&&i+r<501;r++){
for(let c=0;c<block[r].length&&j+c<30;c++){
rows[i+r][j+c]=block[r][c]
}
}
draw()
focusCell(i,j)
statusText(`Pasted ${Math.min(block.length,501-i)}×${Math.min(Math.max(...block.map(r=>r.length)),30-j)} cells.`)
}
tr.insertCell().append(field)
})
const act=tr.insertCell()
act.className='sheet-act'
if(i){
act.append(button('Remove',()=>{pushUndo();rows.splice(i,1);draw()}))
}else{
act.textContent=q?'Filtered':'Actions'
}
})
$('sheet').replaceChildren(table)
updateFilterBadge()
sum()
}

$('which').onchange=sum
$('rowFilter').oninput=draw

$('applyRename').onclick=()=>{
const j=Number($('which').value)||0
pushUndo()
rows[0][j]=$('renameInput').value.trim()
draw()
statusText('Renamed column.')
}

const sortCol=dir=>{
const j=Number($('which').value)||0
pushUndo()
const body=rows.slice(1)
body.sort((a,b)=>{
const va=(a[j]||'').trim(),vb=(b[j]||'').trim()
if(!va&&!vb)return 0
if(!va)return 1
if(!vb)return -1
const na=Number(va.replace(/,/g,'')),nb=Number(vb.replace(/,/g,''))
if(Number.isFinite(na)&&Number.isFinite(nb))return dir*(na-nb)
return dir*va.localeCompare(vb,undefined,{numeric:true,sensitivity:'base'})
})
rows=[rows[0],...body]
draw()
statusText(`Sorted by ${rows[0][j]||letter(j)} (${dir>0?'ascending':'descending'}).`)
}
$('sortAsc').onclick=()=>sortCol(1)
$('sortDesc').onclick=()=>sortCol(-1)

$('delCol').onclick=()=>{
if(rows[0].length<=1)return statusText('Keep at least one column.',true)
const j=Number($('which').value)||0
const name=rows[0][j]||letter(j)
if(!confirm(`Delete column "${name}"?`))return
pushUndo()
rows.forEach(r=>r.splice(j,1))
draw()
statusText(`Deleted column ${name}.`)
}

$('undoSheet').onclick=()=>{
if(!undoStack.length)return
rows=undoStack.pop()
$('undoSheet').disabled=undoStack.length===0
draw()
statusText('Undid last change.')
}

$('row').onclick=()=>{
if(rows.length>=501)return statusText('Row limit reached (500 data rows).',true)
pushUndo()
rows.push(rows[0].map(()=>''))
draw()
$('sheet').scrollTop=$('sheet').scrollHeight
}

$('col').onclick=()=>{
if(rows[0].length>=30)return statusText('Column limit reached (30 columns).',true)
pushUndo()
rows.forEach(r=>r.push(''))
draw()
$('sheet').scrollLeft=$('sheet').scrollWidth
}

$('save').onclick=()=>{
download('\ufeff'+safeCSV(rows),'table.csv','text/csv;charset=utf-8')
statusText('Downloaded CSV.')
}

$('saveJson').onclick=()=>{
const used=new Map()
const headers=rows[0].map((h,idx)=>{
const base=(h||'').trim()||`Column_${letter(idx)}`
const count=used.get(base)||0
used.set(base,count+1)
return count?`${base}_${count+1}`:base
})
const records=rows.slice(1).filter(r=>r.some(v=>v.trim()!=='')).map(r=>{
const obj={}
headers.forEach((h,idx)=>{obj[h]=r[idx]??''})
return obj
})
download(JSON.stringify(records,null,2),'table.json','application/json;charset=utf-8')
statusText(`Downloaded ${records.length} JSON records.`)
}

$('resetSheet').onclick=()=>{
if(!confirm('Reset the spreadsheet to a blank 3-column grid?'))return
pushUndo()
rows=[['Item','Quantity','Price'],...Array.from({length:5},()=>['','',''])]
$('rowFilter').value=''
draw()
statusText('Spreadsheet reset.')
}

$('open').onchange=guard(async()=>{
const f=$('open').files[0];if(!f)return
if(f.size>2000000)throw Error('Choose a CSV or TSV smaller than 2 MB.')
const text=await f.text()
const isTsv=/\.tsv$/i.test(f.name)||(!text.includes(',')&&text.includes('\t'))
const result=Papa.parse(text,{skipEmptyLines:true,delimiter:isTsv?'\t':''})
const data=result.data
if(!data.length)throw Error('This file contains no rows.')
const n=Math.max(...data.slice(0,501).map(r=>r.length))
if(result.errors.length||n>30||data.length>501||data.some(r=>r.some(v=>/[\n\r]/.test(v))))throw Error('Use a valid single-line CSV/TSV with up to 500 data rows and 30 columns.')
if(!confirm('Replace this grid with your file?'))return
pushUndo()
rows=data.map(r=>[...r,...Array(n-r.length).fill('')])
$('rowFilter').value=''
draw()
statusText(`Loaded ${rows.length-1} rows and ${n} columns.`)
})

draw()
}

if(tool==='task-list'){
setup(`<form id="add" class="task-form">
<label>Task<input id="task" aria-label="New task" maxlength="300" placeholder="What needs doing?" required></label>
<label>Priority<select id="taskPrio"><option value="High">High</option><option value="Medium" selected>Medium</option><option value="Low">Low</option></select></label>
<label>Category / Tag<input id="taskTag" maxlength="40" placeholder="e.g. Work"></label>
<label>Due date<input id="taskDue" type="date"></label>
<button type="submit" class="primary">Add task</button>
</form>
<div class="subcard">
<div class="row"><strong id="progress" aria-live="polite">0 of 0 completed</strong><span class="pill-stat" id="pctPill">0%</span></div>
<div class="prog-wrap"><div class="prog-fill" id="progFill"></div></div>
</div>
<div class="task-controls">
<div class="tabs" id="views" role="group" aria-label="Filter tasks"></div>
<input id="taskSearch" type="search" placeholder="Search tasks or tags…" aria-label="Search tasks">
<select id="taskSort" aria-label="Sort tasks"><option value="manual">Sort: Manual</option><option value="priority">Sort: Priority</option><option value="due">Sort: Due date</option></select>
</div>
<div id="list"></div>
<div class="buttons">
<button type="button" id="expJson">Export JSON</button>
<button type="button" id="expMd">Export Markdown (.md)</button>
<button type="button" id="expTxt">Export TXT</button>
<label class="btn">Import JSON / MD<input type="file" id="impTasks" class="sr" accept=".json,.md,.txt,application/json,text/markdown,text/plain"></label>
<button type="button" id="remove">Clear completed</button>
</div>
<p id="note" class="note">Saved in this browser only. Export JSON or Markdown before clearing browser data.</p>`)

let tasks=[],filter='All',sortBy='manual',searchQ='',editingId=null
const key='shreedesk.tasks.v1'
const prioRank={High:0,Medium:1,Low:2}
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36)
const todayIso=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}

const normTask=t=>({
id:typeof t?.id==='string'&&t.id?t.id:uid(),
text:String(t?.text||'').trim().slice(0,300),
done:Boolean(t?.done),
priority:/^(High|Medium|Low)$/.test(t?.priority)?t.priority:'Medium',
category:String(t?.category||'').trim().slice(0,40),
due:/^\d{4}-\d{2}-\d{2}$/.test(t?.due||'')?t.due:''
})

try{
const list=JSON.parse(localStorage.getItem(key)||'[]')
if(Array.isArray(list))tasks=list.filter(t=>typeof t?.text==='string'&&t.text.trim()).map(normTask)
}catch{}

const saveLocal=()=>{
try{localStorage.setItem(key,JSON.stringify(tasks))}
catch{$('note').textContent='Storage unavailable. Export your checklist before leaving.'}
}

function visibleTasks(){
const q=searchQ.trim().toLowerCase()
const items=tasks.filter(t=>{
if(filter==='Open'&&t.done)return false
if(filter==='Completed'&&!t.done)return false
if(q&&!t.text.toLowerCase().includes(q)&&!t.category.toLowerCase().includes(q))return false
return true
})
if(sortBy==='priority'){
return [...items].sort((a,b)=>Number(a.done)-Number(b.done)||prioRank[a.priority]-prioRank[b.priority])
}
if(sortBy==='due'){
return [...items].sort((a,b)=>{
if(a.done!==b.done)return Number(a.done)-Number(b.done)
if(!a.due&&!b.due)return prioRank[a.priority]-prioRank[b.priority]
if(!a.due)return 1
if(!b.due)return -1
return a.due.localeCompare(b.due)||prioRank[a.priority]-prioRank[b.priority]
})
}
return items
}

function draw(){
saveLocal()
const doneCount=tasks.filter(t=>t.done).length
const total=tasks.length
const openCount=total-doneCount
const pct=total?Math.round((doneCount/total)*100):0
$('progress').textContent=`${doneCount} of ${total} completed`
$('pctPill').textContent=`${pct}%`
$('progFill').style.width=`${pct}%`

$('views').replaceChildren()
for(const [v,cnt] of [['All',total],['Open',openCount],['Completed',doneCount]]){
const b=button(`${v} (${cnt})`,()=>{filter=v;draw()})
b.setAttribute('aria-pressed',String(v===filter))
$('views').append(b)
}

const listEl=$('list')
listEl.replaceChildren()
const shown=visibleTasks()
const today=todayIso()

shown.forEach(t=>{
const idx=tasks.indexOf(t)
const row=el('div','',`task-item${t.done?' done':''}`)
if(editingId===t.id){
const editBox=el('div','','task-edit-grid')
const txtIn=el('input','');txtIn.value=t.text;txtIn.maxLength=300;txtIn.setAttribute('aria-label','Edit task text')
const prSel=el('select','');['High','Medium','Low'].forEach(p=>prSel.add(new Option(p,p)));prSel.value=t.priority;prSel.setAttribute('aria-label','Edit priority')
const catIn=el('input','');catIn.value=t.category;catIn.maxLength=40;catIn.placeholder='Category';catIn.setAttribute('aria-label','Edit category')
const dueIn=el('input','');dueIn.type='date';dueIn.value=t.due;dueIn.setAttribute('aria-label','Edit due date')
editBox.append(txtIn,prSel,catIn,dueIn)
const act=el('div','','task-actions')
const saveBtn=button('Save',()=>{
const nextTxt=txtIn.value.trim()
if(!nextTxt)return statusText('Task text cannot be empty.',true)
t.text=nextTxt;t.priority=prSel.value;t.category=catIn.value.trim();t.due=dueIn.value
editingId=null;draw();statusText('Task updated.')
})
saveBtn.className='primary'
const cancelBtn=button('Cancel',()=>{editingId=null;draw()})
act.append(saveBtn,cancelBtn)
row.append(editBox,act)
listEl.append(row)
return
}

const main=el('div','','task-main')
const cb=el('input','');cb.type='checkbox';cb.checked=t.done;cb.setAttribute('aria-label',t.text)
cb.onchange=()=>{t.done=cb.checked;draw()}
const body=el('div','','task-body')
body.append(el('span',t.text,'task-text'))
const meta=el('div','','task-meta')
meta.append(el('span',t.priority,`prio prio-${t.priority.toLowerCase()}`))
if(t.category)meta.append(el('span','#'+t.category,'tag-pill'))
if(t.due){
const overdue=!t.done&&t.due<today
meta.append(el('span',(overdue?'Overdue · ':'Due ')+t.due,`due-pill${overdue?' overdue':''}`))
}
body.append(meta)
main.append(cb,body)

const actions=el('div','','task-actions')
if(sortBy==='manual'){
const up=button('↑',()=>{if(idx>0){[tasks[idx-1],tasks[idx]]=[tasks[idx],tasks[idx-1]];draw()}})
up.disabled=idx===0;up.title='Move up';up.setAttribute('aria-label','Move up')
const dn=button('↓',()=>{if(idx<tasks.length-1){[tasks[idx],tasks[idx+1]]=[tasks[idx+1],tasks[idx]];draw()}})
dn.disabled=idx===tasks.length-1;dn.title='Move down';dn.setAttribute('aria-label','Move down')
actions.append(up,dn)
}
actions.append(button('Edit',()=>{editingId=t.id;draw()}))
actions.append(button('Delete',()=>{tasks.splice(idx,1);draw()}))
row.append(main,actions)
listEl.append(row)
})

if(!listEl.children.length){
listEl.append(el('p',tasks.length?'No tasks match this filter.':'Add your first task above.'))
}
}

$('add').onsubmit=e=>{
e.preventDefault()
const text=$('task').value.trim()
if(!text)return
tasks.push(normTask({
text,
done:false,
priority:$('taskPrio').value,
category:$('taskTag').value,
due:$('taskDue').value
}))
filter='All'
$('task').value=''
$('taskTag').value=''
$('taskDue').value=''
draw()
$('task').focus()
}

$('taskSearch').oninput=()=>{searchQ=$('taskSearch').value;draw()}
$('taskSort').onchange=()=>{sortBy=$('taskSort').value;draw()}

$('expJson').onclick=()=>{
download(JSON.stringify(tasks,null,2),'tasks.json','application/json;charset=utf-8')
statusText('Exported tasks JSON.')
}

$('expMd').onclick=()=>{
const md=tasks.map(t=>{
const tags=[`[${t.priority}]`,t.category?`#${t.category}`:'',t.due?`(Due: ${t.due})`:''].filter(Boolean).join(' ')
return `- [${t.done?'x':' '}] ${t.text} ${tags}`.trim()
}).join('\n')
download(md,'tasks.md','text/markdown;charset=utf-8')
statusText('Exported Markdown checklist.')
}

$('expTxt').onclick=()=>{
download(tasks.map(t=>(t.done?'[x] ':'[ ] ')+t.text).join('\n'),'checklist.txt')
statusText('Exported plain text checklist.')
}

$('impTasks').onchange=guard(async()=>{
const f=$('impTasks').files[0];if(!f)return
if(f.size>1000000)throw Error('Choose a file smaller than 1 MB.')
const raw=await f.text()
let imported=[]
if(/\.json$/i.test(f.name)||raw.trim().startsWith('[')){
const parsed=JSON.parse(raw)
if(!Array.isArray(parsed))throw Error('JSON file must contain an array of tasks.')
imported=parsed.filter(x=>typeof x?.text==='string'&&x.text.trim()).map(normTask)
}else{
for(const line of raw.replace(/\r\n/g,'\n').split('\n')){
const trimmed=line.trim()
if(!trimmed)continue
const m=trimmed.match(/^(?:-\s*)?\[(x|X|\s)\]\s+(.+)$/)
let done=false,rest=trimmed
if(m){done=m[1].toLowerCase()==='x';rest=m[2].trim()}
let priority='Medium',category='',due=''
const prM=rest.match(/\[(High|Medium|Low)\]/i)
if(prM){priority=prM[1][0].toUpperCase()+prM[1].slice(1).toLowerCase();rest=rest.replace(prM[0],'').trim()}
const dueM=rest.match(/\(Due:\s*(\d{4}-\d{2}-\d{2})\)/i)
if(dueM){due=dueM[1];rest=rest.replace(dueM[0],'').trim()}
const tagM=rest.match(/#([A-Za-z0-9_-]{1,40})/)
if(tagM){category=tagM[1];rest=rest.replace(tagM[0],'').trim()}
if(rest)imported.push(normTask({text:rest,done,priority,category,due}))
}
}
if(!imported.length)throw Error('No valid tasks found in that file.')
if(tasks.length&&!confirm(`Append ${imported.length} imported tasks to your list? (Cancel replaces nothing)`))return
tasks.push(...imported)
filter='All'
draw()
statusText(`Imported ${imported.length} tasks.`)
})

$('remove').onclick=()=>{
if(tasks.some(t=>t.done)&&confirm('Remove all completed tasks?')){
tasks=tasks.filter(t=>!t.done);draw();statusText('Cleared completed tasks.')
}
}

draw()
}
