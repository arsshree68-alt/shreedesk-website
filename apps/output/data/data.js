'use strict'
const numeric=tool==='statistics-calculator',chart=tool==='bar-chart-maker',json=tool==='csv-to-json',clean=tool==='csv-cleaner'
const demo=numeric?'8, 9, 10, 11, 62':chart?'Month,Orders\nJanuary,24\nFebruary,35\nMarch,31\nApril,42':json?'ID,City,Count\n0042,Patna,55\n0104,Gaya,31':'Name,City\n Asha , Patna\nRavi,Gaya\nAsha,Patna\n,\nMeena, Ara'
setup(`<div class="buttons">${numeric?'':'<label class="btn">Open CSV<input type="file" id="open" accept=".csv,text/csv" class="sr"></label>'}<button id="example">Use example</button><button id="clear">Clear</button></div>
<label>${numeric?'Numbers':'CSV with header row'}<textarea id="raw" rows="7" maxlength="3000000" spellcheck="false"></textarea></label>
${clean?`<div class="checks">${['Trim spaces','Drop empty rows','Remove duplicates'].map((s,i)=>`<label><input type="checkbox" id="c${i}" checked>${s}</label>`).join('')}</div>`:''}
${chart?'<label>Chart title<input id="heading" maxlength="52" value="Monthly summary"></label>':''}
${numeric?'<label>Standard deviation<select id="method"><option>Population</option><option>Sample</option></select></label>':''}
<div class="buttons"><button id="run" class="primary">${numeric?'Calculate statistics':chart?'Create chart':json?'Convert to JSON':'Clean CSV'}</button></div><div id="result"></div>`)
$('raw').placeholder=demo
const reset=()=>{$('result').replaceChildren();statusText('')}
workspace.addEventListener('input',reset)
$('example').onclick=()=>{$('raw').value=demo;reset()}
$('clear').onclick=()=>{$('raw').value='';reset()}
if(!numeric)$('open').onchange=guard(async()=>{const f=$('open').files[0];if(!f)return;if(f.size>3000000)throw Error('Open a file smaller than 3 MB.');$('raw').value=await f.text();$('open').value='';reset()})
function drawChart(data){
if(data.length>40||data.some(r=>r.length!==2||!r[0].trim()||!r[1].trim()||!Number.isFinite(+r[1])))throw Error('Use up to 40 labelled rows, each with one numeric value.')
const values=data.map(r=>+r[1]),max=Math.max(0,...values),min=Math.min(0,...values),range=max-min||1
if(!Number.isFinite(range))throw Error('Use smaller numbers.')
const canvas=el('canvas','');canvas.width=1200;canvas.height=130+data.length*66;canvas.className='chart-image'
const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#112744';ctx.font='bold 36px sans-serif';ctx.fillText($('heading').value||'Bar chart',40,61,1100)
const x=v=>315+720*((v-min)/range)
ctx.font='24px sans-serif'
for(const [i,[key,value]] of data.entries()){const y=105+i*66;ctx.fillStyle='#213048';ctx.fillText(key,40,y+21,205);ctx.fillStyle=value<0?'#c43144':'#028571';ctx.fillRect(Math.min(x(0),x(+value)),y-7,Math.abs(x(+value)-x(0)),38);ctx.fillStyle='#213048';ctx.fillText(String(+value),1055,y+21,125)}
ctx.fillStyle='#8d9dad';ctx.fillRect(x(0),83,2,canvas.height-120)
canvas.setAttribute('aria-label',data.map(r=>r.join(': ')).join(', '));canvas.setAttribute('role','img')
$('result').append(canvas,button('Download PNG',guard(async()=>download(await canvasBlob(canvas),'bar-chart.png'))))
}
$('run').onclick=guard(()=>{
reset();const text=$('raw').value.replace(/^\uFEFF/,'').trimEnd()
if(!text.trim())throw Error('Enter data or select Use example.')
const result=$('result')
if(numeric){
const numbers=text.trim().split(/[,\s;]+/).map(Number)
if(numbers.length>50000)throw Error('Use at most 50,000 values.')
const summary=stats(numbers,$('method').selectedIndex===1),group=el('div','','metrics')
for(const [name,n] of Object.entries(summary)){const box=el('div',name);box.prepend(el('strong',typeof n==='number'?+n.toPrecision(10):n));group.append(box)}
result.append(group,button('Download summary',()=>download(Object.entries(summary).map(([k,v])=>k+': '+v).join('\n'),'statistics.txt')));return
}
const parsed=Papa.parse(text,{delimiter:',',skipEmptyLines:!clean})
if(parsed.errors.length)throw Error('Check your CSV quoting. '+parsed.errors[0].message)
let [header,...data]=parsed.data
if(!header||!data.length||!header.some(v=>v.trim()))throw Error('Include a header row and at least one data row.')
if(chart)return drawChart(data)
const original=data.length
if(clean){
if($('c0').checked){header=header.map(s=>s.trim());data=data.map(row=>row.map(s=>s.trim()))}
if($('c1').checked)data=data.filter(row=>row.some(s=>s.trim()))
if($('c2').checked){const seen=new Set();data=data.filter(row=>{const k=JSON.stringify(row);if(seen.has(k))return false;seen.add(k);return true})}}
if(data.some(row=>row.length!==header.length && !(clean&&row.length===1&&row[0]==='')))throw Error('Check the number of fields in each row. Put commas inside quotes when part of a value.')
if(json&&(new Set(header).size!==header.length||header.some(v=>!v.trim())))throw Error('Use unique non-empty headers.')
const output=json?JSON.stringify(data.map(row=>Object.fromEntries(header.map((k,i)=>[k,row[i]]))),null,2):safeCSV([header,...data])
const box=el('textarea','');box.value=output;box.readOnly=true;box.rows=8;box.setAttribute('aria-label','Output')
result.append(el('p',`${data.length} records${clean?` · ${original-data.length} removed · Formula-like text is escaped for spreadsheet safety.`:''}`),box,button(json?'Download JSON':'Download CSV',()=>download(json?output:'\ufeff'+output,json?'records.json':'cleaned.csv',json?'application/json':'text/csv;charset=utf-8')),button('Copy result',()=>copyText(box)))
})
