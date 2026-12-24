'use strict'
if(tool==='document-editor'){
setup(`<label>Document title<input id="title" placeholder="Untitled document" maxlength="100"></label><div class="buttons strip"><button id="bold"><b>Bold</b></button><button id="italic"><i>Italic</i></button><button id="underline"><u>Underline</u></button><button id="bullet">Bullet list</button><button id="undo">Undo</button></div>
<div id="writing" contenteditable="true" role="textbox" aria-label="Document text" aria-multiline="true" data-empty="Start writing here…"></div><p id="counter"></p><div class="buttons"><button class="primary" id="print">Print / Save PDF</button><button id="txt">Download TXT</button><label class="btn">Open TXT<input type="file" class="sr" id="open" accept=".txt,.md,text/plain"></label></div><p class="note">Download before leaving. Text files keep words and line breaks. Print keeps formatting.</p>`)
const editor=$('writing')
const update=()=>{$('counter').textContent=(editor.innerText.trim().match(/\S+/g)||[]).length+' words'}
const draft='shreedesk-draft'
try{const d=JSON.parse(localStorage.getItem(draft)||'null');if(d){$('title').value=d.t;editor.innerHTML=d.h;update()}}catch{}
const keep=()=>{try{localStorage.setItem(draft,JSON.stringify({t:$('title').value,h:editor.innerHTML}))}catch{}}
editor.oninput=()=>{update();keep()}
$('title').oninput=keep
addEventListener('pagehide',keep)
editor.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}
editor.ondrop=e=>e.preventDefault()
for(const id of ['bold','italic','underline','bullet','undo']){
 $(id).onmousedown=e=>e.preventDefault()
 $(id).onclick=()=>{editor.focus();document.execCommand(id==='bullet'?'insertUnorderedList':id)}
}
$('open').onchange=guard(async()=>{const f=$('open').files[0];if(!f)return;if(f.size>2000000)throw Error('Choose a text file under 2 MB.');if(editor.innerText.trim()&&!confirm('Replace the current document?'))return;editor.innerText=await f.text();$('title').value=f.name.replace(/\.\w+$/,'');update()})
$('txt').onclick=()=>download(($('title').value?$('title').value+'\n\n':'')+editor.innerText,'document.txt')
$('print').onclick=()=>{const heading=el('h2',$('title').value,'print-heading');editor.before(heading);window.print();heading.remove()}
update()
}
if(tool==='word-counter'){
setup(`<label>Text<textarea id="words" rows="9" placeholder="Paste or type your text here"></textarea></label><div class="metrics" id="stats" aria-live="polite"></div><div class="buttons"><button id="copy" class="primary">Copy text</button><button id="clear">Clear</button></div>`)
function count(){const t=$('words').value,n=(t.match(/\S+/gu)||[]).length;$('stats').replaceChildren()
for(const [label,v] of [['Words',n],['Characters',[...t].length],['Without spaces',[...t.replace(/\s/g,'')].length],['Lines',t?t.split('\n').length:0],['Reading time',Math.ceil(n/200)+' min']]){let box=el('div',label);box.prepend(el('strong',v));$('stats').append(box)}}
$('words').oninput=count;$('copy').onclick=()=>copyText($('words'));$('clear').onclick=()=>{$('words').value='';count()};count()
}
if(tool==='spreadsheet-editor'){
setup(`<div class="buttons"><label class="btn">Open CSV<input type="file" id="open" class="sr" accept=".csv,text/csv"></label><button id="row">Add row</button><button id="col">Add column</button><button id="save" class="primary">Download CSV</button></div>
<div id="sheet" class="scroll"></div><label>Numeric column<select id="which"></select></label><div id="summary" class="result"></div><p class="note">First row = headings. Up to 500 rows and 30 columns. Text and formulas are treated as plain values. Non-numeric cells are ignored in totals.</p>`)
let rows=[['Item','Quantity','Price'],...Array.from({length:5},()=>['','',''])]
const letter=i=>i<26?String.fromCharCode(65+i):'A'+String.fromCharCode(i+39)
function sum(){const j=Number($('which').value);const nums=rows.slice(1).map(r=>r[j].trim()).filter(Boolean).map(Number).filter(Number.isFinite);const total=nums.reduce((a,b)=>a+b,0);$('summary').textContent=`Count ${nums.length}   •   Sum ${+total.toPrecision(12)}   •   Average ${nums.length?+(total/nums.length).toPrecision(10):'—'}`}
function draw(){const table=el('table',''),old=$('which').value||'1';$('which').replaceChildren()
rows[0].forEach((title,i)=>$('which').add(new Option(letter(i)+' · '+(title||'Untitled'),i)))
$('which').value=String(Math.min(+old,rows[0].length-1))
rows.forEach((row,i)=>{const tr=table.insertRow();tr.insertCell().textContent=i||'#';row.forEach((v,j)=>{const field=el('input','');field.setAttribute('aria-label',letter(j)+(i||' heading'));field.value=v;field.oninput=()=>{rows[i][j]=field.value;if(!i)$('which').options[j].text=letter(j)+' · '+field.value;sum()};tr.insertCell().append(field)});if(i)tr.insertCell().append(button('Remove',()=>{rows.splice(i,1);draw()}))})
$('sheet').replaceChildren(table);sum()}
$('which').onchange=sum
$('row').onclick=()=>{if(rows.length>=501)return statusText('Row limit reached.',true);rows.push(rows[0].map(()=>''));draw();$('sheet').scrollTop=$('sheet').scrollHeight}
$('col').onclick=()=>{if(rows[0].length>=30)return statusText('Column limit reached.',true);rows.forEach(r=>r.push(''));draw();$('sheet').scrollLeft=$('sheet').scrollWidth}
$('save').onclick=()=>download('\ufeff'+safeCSV(rows),'table.csv','text/csv;charset=utf-8')
$('open').onchange=guard(async()=>{const f=$('open').files[0];if(!f)return;if(f.size>2000000)throw Error('Choose a CSV smaller than 2 MB.')
const result=Papa.parse(await f.text(),{skipEmptyLines:true,delimiter:','});const data=result.data;const n=Math.max(...data.slice(0,501).map(r=>r.length));if(result.errors.length||!data.length||n>30||data.length>501||data.some(r=>r.some(v=>/[\n\r]/.test(v))))throw Error('Use a valid single-line CSV with up to 500 data rows and 30 columns.');if(!confirm('Replace this grid with your CSV?'))return;rows=data.map(r=>[...r,...Array(n-r.length).fill('')]);draw()});draw()
}
if(tool==='task-list'){
setup(`<form id="add" class="buttons"><input id="task" aria-label="New task" maxlength="300" placeholder="What needs doing?" required><button class="primary">Add task</button></form><div class="buttons" id="views"></div><div id="list"></div><p id="progress" aria-live="polite"></p><div class="buttons"><button id="export">Download checklist</button><button id="remove">Clear completed</button></div><p id="note" class="note">Saved in this browser only. Download a copy before clearing browser data.</p>`)
let tasks=[],filter='All';const key='shreedesk.tasks.v1'
try{const list=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(list))tasks=list.filter(t=>typeof t?.text==='string'&&typeof t.done==='boolean')}catch{}
function draw(){try{localStorage.setItem(key,JSON.stringify(tasks))}catch{$('note').textContent='Storage unavailable. Download your checklist before leaving.'}
$('views').replaceChildren();$('list').replaceChildren();for(const v of ['All','Open','Completed']){const b=button(v,()=>{filter=v;draw()});b.setAttribute('aria-pressed',v===filter);$('views').append(b)}
tasks.forEach((t,i)=>{if(filter!=='All'&&t.done!==(filter==='Completed'))return
const row=el('div','','task'),label=el('label',''),cb=el('input','');cb.type='checkbox';cb.checked=t.done;cb.onchange=()=>{t.done=cb.checked;draw()};label.append(cb,el(t.done?'s':'span',t.text));row.append(label,button('Delete',()=>{tasks.splice(i,1);draw()}));$('list').append(row)})
if(!$('list').children.length)$('list').append(el('p',tasks.length?'No tasks in this view.':'Add your first task above.'))
$('progress').textContent=`${tasks.filter(t=>t.done).length} of ${tasks.length} completed`}
$('add').onsubmit=e=>{e.preventDefault();const text=$('task').value.trim();if(!text)return;tasks.push({text,done:false});filter='All';$('task').value='';draw();$('task').focus()}
$('export').onclick=()=>download(tasks.map(t=>(t.done?'[x] ':'[ ] ')+t.text).join('\n'),'checklist.txt')
$('remove').onclick=()=>{if(tasks.some(t=>t.done)&&confirm('Remove all completed tasks?')){tasks=tasks.filter(t=>!t.done);draw()}};draw()
}
