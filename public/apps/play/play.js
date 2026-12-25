'use strict'
function shuffled(values){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function readBest(key){try{const v=localStorage.getItem('shreedesk-best-'+key);if(v===null||v==='')return null;const n=Number(v);return Number.isFinite(n)?n:null}catch{return null}}
function bestMin(key,value){const old=readBest(key);const top=old===null||value<old?value:old;try{localStorage.setItem('shreedesk-best-'+key,String(top))}catch{}return top}
function bestMax(key,value){const old=readBest(key);const top=old===null||value>old?value:old;try{localStorage.setItem('shreedesk-best-'+key,String(top))}catch{}return top}
function fmtClock(sec){const s=Math.max(0,Math.floor(sec)),m=Math.floor(s/60),r=s%60;return `${String(m).padStart(2,'0')}:${String(r).padStart(2,'0')}`}

// Play Home: Personal Best Scoreboard
if(tool==='play-home'&&$('scoreboard')){
function renderScoreboard(){
const mmC=readBest('memory-match-classic-moves')??readBest('memory-match')
const mmE=readBest('memory-match-easy-moves')
const mmH=readBest('memory-match-hard-moves')
const mmDiff=mmC!==null?'classic':mmE!==null?'easy':mmH!==null?'hard':null
const mmMoves=mmC??mmE??mmH
const mmTime=mmDiff?readBest(`memory-match-${mmDiff}-time`):null
const mmLbl=mmDiff==='easy'?'Memory match (4×3)':mmDiff==='hard'?'Memory match (6×4)':'Memory match (4×4)'
const tttWins=readBest('tic-tac-toe-wins')
const wsScore=readBest('word-scramble-score')
const wsStreak=readBest('word-scramble-streak')
const rtFast=readBest('reaction-test-fastest')
const rtAvg=readBest('reaction-test-avg')??readBest('reaction-test')
const g2048=readBest('2048-score')
const g2048Tile=readBest('2048-tile')
const typWpm=readBest('typing-sprint-wpm')
const items=[
{href:'./memory-match/',label:mmLbl,val:mmMoves!==null?`${mmMoves} moves${mmTime!==null?' · '+fmtClock(mmTime):''}`:'Not played'},
{href:'./tic-tac-toe/',label:'Tic-tac-toe wins',val:tttWins!==null?`${tttWins} total`:'Not played'},
{href:'./word-scramble/',label:'Word scramble',val:wsScore!==null?`${wsScore}/5${wsStreak!==null?' · '+wsStreak+' streak':''}`:'Not played'},
{href:'./reaction-test/',label:'Reaction test',val:rtAvg!==null?`${rtAvg} ms avg${rtFast!==null?' ('+rtFast+' ms)':''}`:'Not played'},
{href:'./2048/',label:'2048 Slide',val:g2048!==null?`${g2048} pts${g2048Tile!==null?' · '+g2048Tile:''}`:'Not played'},
{href:'./typing-sprint/',label:'Typing sprint',val:typWpm!==null?`${typWpm} WPM`:'Not played'}
]
const grid=$('pbGrid')
grid.replaceChildren(...items.map(it=>{
const a=document.createElement('a');a.className='pb-card';a.href=it.href
a.append(el('small',it.label),el('strong',it.val))
return a
}))
}
renderScoreboard()
if($('resetScores')){
$('resetScores').onclick=()=>{
try{
const rm=[]
for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('shreedesk-best-'))rm.push(k)}
rm.forEach(k=>localStorage.removeItem(k))
}catch{}
renderScoreboard()
if($('pbStatus'))$('pbStatus').textContent='All saved local scores cleared.'
}
}
}

// 1. Memory Match
if(tool==='memory-match'){
setup(`
<div class="buttons">
<label>Difficulty<select id="mmDiff" aria-label="Difficulty"><option value="easy">4×3 Easy (6 pairs)</option><option value="classic" selected>4×4 Classic (8 pairs)</option><option value="hard">6×4 Hard (12 pairs)</option></select></label>
<label>Theme<select id="mmTheme" aria-label="Card theme"><option value="symbols">Symbols</option><option value="tech">Tech</option><option value="numbers">Numbers</option></select></label>
<button id="mmSound" type="button" aria-pressed="false">Sound: Off</button>
<button id="new" class="primary" type="button">New game</button>
</div>
<div class="metrics">
<div>Pairs<strong id="mmPairs">0 / 8</strong></div>
<div>Moves<strong id="mmMoves">0</strong></div>
<div>Time<strong id="mmTime">00:00</strong></div>
<div>Accuracy<strong id="mmAcc">100%</strong></div>
<div>Best (<span id="mmDiffLbl">Classic</span>)<strong id="mmBest">—</strong></div>
</div>
<div class="board" id="board" role="grid" aria-label="Memory cards"></div>`)
const DIFFS={
easy:{label:'Easy',pairs:6,cols:4},
classic:{label:'Classic',pairs:8,cols:4},
hard:{label:'Hard',pairs:12,cols:6}
}
const THEMES={
symbols:['☀','♣','◆','♥','♞','♫','★','✿','⚡','▲','●','☂'],
tech:['{}','</>','⌘','⚙','☁','◈','λ','∞','⊞','⌬','⌖','⎆'],
numbers:['1','2','3','4','5','6','7','8','9','10','11','12']
}
let hold,tick,soundOn=false,audioCtx=null,cols=4
function beep(freq,dur=0.07){
if(!soundOn)return
try{
if(!audioCtx){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;audioCtx=new Ctx()}
if(audioCtx.state==='suspended')audioCtx.resume()
const osc=audioCtx.createOscillator(),gain=audioCtx.createGain()
osc.type='sine';osc.frequency.value=freq
gain.gain.setValueAtTime(0.06,audioCtx.currentTime)
gain.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+dur)
osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+dur)
}catch{}
}
$('mmSound').onclick=()=>{
soundOn=!soundOn
$('mmSound').setAttribute('aria-pressed',String(soundOn))
$('mmSound').textContent=soundOn?'Sound: On':'Sound: Off'
if(soundOn)beep(523.25,0.08)
}
function showBest(diffKey){
const bm=readBest('memory-match-'+diffKey+'-moves')
const bt=readBest('memory-match-'+diffKey+'-time')
$('mmDiffLbl').textContent=DIFFS[diffKey].label
$('mmBest').textContent=bm!==null?`${bm} moves · ${fmtClock(bt??0)}`:'—'
}
function start(){
clearTimeout(hold);clearInterval(tick)
const diffKey=$('mmDiff').value,cfg=DIFFS[diffKey],themeKey=$('mmTheme').value
cols=cfg.cols
const board=$('board')
board.className='board'+(cols===6?' cols-6':'')
board.replaceChildren()
let first=null,busy=false,moves=0,pairs=0,startedAt=0,elapsed=0
const deck=shuffled([...THEMES[themeKey].slice(0,cfg.pairs),...THEMES[themeKey].slice(0,cfg.pairs)])
function updateStats(){
$('mmPairs').textContent=`${pairs} / ${cfg.pairs}`
$('mmMoves').textContent=String(moves)
$('mmTime').textContent=fmtClock(elapsed)
$('mmAcc').textContent=(moves?Math.round((pairs/moves)*100):100)+'%'
}
showBest(diffKey);updateStats();statusText('')
deck.forEach((symbol,i)=>{
const b=button('?',()=>{
if(busy||first===b||b.disabled)return
if(!startedAt){
startedAt=Date.now()
tick=setInterval(()=>{elapsed=Math.floor((Date.now()-startedAt)/1000);$('mmTime').textContent=fmtClock(elapsed)},250)
}
b.textContent=symbol;b.className='turned';b.setAttribute('aria-label',`Tile ${i+1} ${symbol}`)
if(!first){first=b;beep(440,0.05);return}
moves++
if(first.textContent===symbol){
pairs++;first.disabled=b.disabled=true;first.className=b.className='matched';first=null
beep(659.25,0.1)
if(pairs===cfg.pairs){
clearInterval(tick)
elapsed=Math.max(1,Math.round((Date.now()-startedAt)/1000))
const bm=bestMin('memory-match-'+diffKey+'-moves',moves)
const bt=bestMin('memory-match-'+diffKey+'-time',elapsed)
showBest(diffKey)
beep(783.99,0.18)
statusText(`Cleared ${cfg.label} in ${moves} moves (${fmtClock(elapsed)})! Best: ${bm} moves · ${fmtClock(bt)}.`)
}
}else{
busy=true;beep(260,0.07)
hold=setTimeout(()=>{for(const tile of [first,b]){tile.textContent='?';tile.className='';tile.setAttribute('aria-label','Tile '+tile.dataset.pos)}first=null;busy=false},750)
}
updateStats()
})
b.dataset.pos=String(i+1);b.dataset.idx=String(i)
b.setAttribute('aria-label','Tile '+(i+1))
board.append(b)
})
}
$('board').addEventListener('keydown',e=>{
const btns=[...$('board').querySelectorAll('button')]
const cur=btns.indexOf(document.activeElement)
if(cur<0)return
let next=-1
if(e.key==='ArrowRight')next=(cur+1)%btns.length
else if(e.key==='ArrowLeft')next=(cur-1+btns.length)%btns.length
else if(e.key==='ArrowDown')next=cur+cols<btns.length?cur+cols:cur
else if(e.key==='ArrowUp')next=cur-cols>=0?cur-cols:cur
if(next>=0){e.preventDefault();btns[next].focus()}
})
$('new').onclick=$('mmDiff').onchange=$('mmTheme').onchange=start
start()
}

// 2. Tic-Tac-Toe
if(tool==='tic-tac-toe'){
setup(`
<div class="buttons">
<label>Mode<select id="tttMode" aria-label="Game mode"><option value="hard" selected>Hard AI (Unbeatable)</option><option value="casual">Casual AI</option><option value="two">Two players</option></select></label>
<label>Starting side<select id="tttStart" aria-label="Starting side"><option value="X" selected>X starts</option><option value="O">O starts</option></select></label>
<label id="tttYouWrap">Your mark<select id="tttYou" aria-label="Your mark"><option value="X" selected>Play as X</option><option value="O">Play as O</option></select></label>
<button id="new" class="primary" type="button">New round</button>
<button id="tttReset" type="button">Reset scores</button>
</div>
<div class="metrics">
<div>X Wins<strong id="tttX">0</strong></div>
<div>Draws<strong id="tttD">0</strong></div>
<div>O Wins<strong id="tttO">0</strong></div>
</div>
<div id="turn" class="result" aria-live="polite"></div>
<div id="board" class="board trio"></div>
<p class="note">Tip: Press keys <strong>1–9</strong> on your keyboard to place a mark quickly.</p>`)
let cells,next,scoredThisRound=false
const session={X:0,D:0,O:0}
function casualCpu(board,aiMark,humanMark){
const empty=[4,0,2,6,8,1,3,5,7].filter(i=>!board[i])
if(!empty.length)return -1
for(const mark of [aiMark,humanMark])for(const i of empty){const copy=board.slice();copy[i]=mark;if(winner(copy)===mark)return i}
return empty[Math.floor(Math.random()*empty.length)]
}
function updateScoreboard(){$('tttX').textContent=String(session.X);$('tttD').textContent=String(session.D);$('tttO').textContent=String(session.O)}
function syncControls(){$('tttYouWrap').hidden=$('tttMode').value==='two'}
function aiStep(){
const mode=$('tttMode').value
if(mode==='two'||winner(cells))return
const human=$('tttYou').value,ai=human==='X'?'O':'X'
if(next!==ai)return
const idx=mode==='hard'?minimaxMove(cells,ai,human):casualCpu(cells,ai,human)
if(idx>=0){cells[idx]=ai;next=human}
}
function draw(){
const line=winningLine(cells)
const end=line?cells[line[0]]:cells.every(Boolean)?'draw':''
if(end&&!scoredThisRound){
scoredThisRound=true
if(end==='draw')session.D++
else{
session[end]++
if($('tttMode').value==='two'||end===$('tttYou').value){
const total=(readBest('tic-tac-toe-wins')??0)+1
try{localStorage.setItem('shreedesk-best-tic-tac-toe-wins',String(total))}catch{}
}
}
updateScoreboard()
}
$('turn').textContent=end==='draw'?'Draw! Well played.':end?`${end} wins the round!`:`${next} to play`
statusText(end==='draw'?'Round ended in a draw.':end?`${end} wins!`:'')
$('board').replaceChildren(...cells.map((v,i)=>{
const b=button(v||'',()=>{
if(winner(cells)||cells[i])return
cells[i]=next
next=next==='X'?'O':'X'
aiStep()
draw()
})
const isWin=line&&line.includes(i)
b.className=isWin?'win-cell':v==='X'?'turned':v?'matched':''
b.disabled=!!end||!!v
b.setAttribute('aria-label',`Square ${i+1} ${v||'empty'}`)
return b
}))
}
function start(){
syncControls()
cells=Array(9).fill('')
next=$('tttStart').value
scoredThisRound=false
aiStep()
draw()
}
document.addEventListener('keydown',e=>{
if(tool!=='tic-tac-toe'||$('finder')?.open)return
if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return
if(e.key>='1'&&e.key<='9'){
const idx=Number(e.key)-1
const btn=$('board')?.querySelectorAll('button')[idx]
if(btn&&!btn.disabled){e.preventDefault();btn.click()}
}
})
$('tttReset').onclick=()=>{session.X=session.D=session.O=0;updateScoreboard();start()}
$('new').onclick=$('tttMode').onchange=$('tttStart').onchange=$('tttYou').onchange=start
updateScoreboard();start()
}

// 3. Word Scramble
if(tool==='word-scramble'){
const BANK=[
// Tech & Web (22)
['browser','You view websites inside this application.','Tech & Web'],
['keyboard','Input device with keys for typing text.','Tech & Web'],
['server','Computer that responds to network requests.','Tech & Web'],
['pixel','Smallest addressable dot on a digital screen.','Tech & Web'],
['cookie','Small piece of site data stored in your browser.','Tech & Web'],
['script','Program code executed by a browser or runtime.','Tech & Web'],
['router','Device that directs packets between networks.','Tech & Web'],
['domain','Human-readable address of a website.','Tech & Web'],
['cache','Fast storage layer holding recent copies of data.','Tech & Web'],
['syntax','Rules defining valid structure in a language.','Tech & Web'],
['socket','Endpoint for two-way network communication.','Tech & Web'],
['compiler','Translates source code into machine instructions.','Tech & Web'],
['database','Organized collection of structured records.','Tech & Web'],
['protocol','Agreed format for exchanging messages cleanly.','Tech & Web'],
['firewall','Filters incoming and outgoing network traffic.','Tech & Web'],
['terminal','Text-based interface for running shell commands.','Tech & Web'],
['algorithm','Step-by-step procedure for solving a problem.','Tech & Web'],
['markdown','Lightweight markup syntax for formatted text.','Tech & Web'],
['metadata','Structured information describing another file.','Tech & Web'],
['viewport','Visible area of a webpage on the screen.','Tech & Web'],
['checksum','Short digest used to verify file integrity.','Tech & Web'],
['encryption','Scrambles readable text so only keyholders read it.','Tech & Web'],
// Science (21)
['planet','Celestial body orbiting a star.','Science'],
['gravity','Force attracting masses toward each other.','Science'],
['oxygen','Element humans inhale to stay alive.','Science'],
['photon','Fundamental particle of light.','Science'],
['galaxy','Vast system of stars, gas and dust.','Science'],
['proton','Positively charged particle in an atomic nucleus.','Science'],
['fossil','Preserved remains of ancient life in rock.','Science'],
['magnet','Object producing a magnetic field around it.','Science'],
['quartz','Hard crystalline mineral made of silicon dioxide.','Science'],
['enzyme','Biological catalyst that speeds up reactions.','Science'],
['neuron','Specialized cell transmitting electrical signals.','Science'],
['eclipse','One celestial body casts a shadow on another.','Science'],
['isotope','Atoms of an element with different neutron counts.','Science'],
['osmosis','Water moving across a semipermeable membrane.','Science'],
['nebula','Giant interstellar cloud of dust and ionized gas.','Science'],
['catalyst','Speeds up a chemical reaction without being consumed.','Science'],
['momentum','Product of an object’s mass and velocity.','Science'],
['spectrum','Band of wavelengths separated through a prism.','Science'],
['titanium','Lightweight, corrosion-resistant silver metal.','Science'],
['pendulum','Suspended weight swinging rhythmically under gravity.','Science'],
['molecule','Two or more atoms bonded together chemically.','Science'],
// Everyday (21)
['pencil','Graphite writing tool often paired with an eraser.','Everyday'],
['garden','Outdoor space cultivated for flowers or herbs.','Everyday'],
['camera','Optical device used to capture photographs.','Everyday'],
['window','Glass opening that lets daylight into a room.','Everyday'],
['ticket','Pass presented when boarding a train or cinema.','Everyday'],
['mirror','Reflective surface showing your image.','Everyday'],
['bridge','Structure built to span a river or valley.','Everyday'],
['compass','Pocket instrument pointing toward magnetic north.','Everyday'],
['kettle','Vessel used to boil water for tea or coffee.','Everyday'],
['lantern','Portable lamp with a protective enclosure.','Everyday'],
['library','Quiet building where books are lent and studied.','Everyday'],
['monsoon','Seasonal wind system bringing heavy rains.','Everyday'],
['blanket','Warm woven layer placed over a bed.','Everyday'],
['bicycle','Two-wheeled vehicle powered by pedals.','Everyday'],
['suitcase','Handled luggage packed for a journey.','Everyday'],
['calendar','Chart organizing days, weeks and months.','Everyday'],
['umbrella','Folding canopy carried to keep off rain.','Everyday'],
['backpack','Bag worn on the shoulders with two straps.','Everyday'],
['notebook','Bound pages for writing ideas and sketches.','Everyday'],
['envelope','Folded paper sleeve used to mail a letter.','Everyday'],
['whistle','Small instrument blown to produce a sharp sound.','Everyday']
]
setup(`
<div class="buttons">
<label>Category<select id="wsCat" aria-label="Category"><option value="All">All categories (64)</option><option value="Tech & Web">Tech &amp; Web</option><option value="Science">Science</option><option value="Everyday">Everyday</option></select></label>
<label>Difficulty<select id="wsDiff" aria-label="Difficulty"><option value="All">All lengths</option><option value="short">Short (4–6 letters)</option><option value="long">Long (7+ letters)</option></select></label>
<button id="new" type="button">New 5-word round</button>
</div>
<div class="metrics">
<div>Round<strong id="wsRound">1 / 5</strong></div>
<div>Score<strong id="wsScore">0</strong></div>
<div>Streak<strong id="wsStreak">0</strong></div>
<div>Best<strong id="wsBest">—</strong></div>
</div>
<div class="subcard">
<p id="wsMeta" class="pill-stat"></p>
<strong class="scramble" id="letters"></strong>
<p id="clue"></p>
</div>
<form id="guess"><label>Your answer<input id="word" autocomplete="off" maxlength="30" required></label>
<div class="buttons"><button class="primary" id="check" type="submit">Check word</button><button type="button" id="hint">Hint (first letter)</button><button type="button" id="show">Reveal</button><button type="button" id="next" class="primary" hidden>Next word</button></div></form>`)
let words,idx,score,streak=0,bestStreak=readBest('word-scramble-streak')??0,word,cat,hintUsed=false
function updateMetrics(){
$('wsRound').textContent=`${idx+1} / ${words.length}`
$('wsScore').textContent=String(score)
$('wsStreak').textContent=String(streak)
const bs=readBest('word-scramble-score')
$('wsBest').textContent=bs!==null?`${bs}/5${bestStreak?' · '+bestStreak+' streak':''}`:'—'
}
function deal(){
statusText('');hintUsed=false
word=words[idx][0];cat=words[idx][2]
let random=word;let tries=0
while(random===word&&tries++<12)random=shuffled(word).join('')
if(random===word)random=word.slice(1)+word[0]
$('wsMeta').textContent=`${cat} · ${word.length} letters`
$('letters').textContent=random.toUpperCase()
$('clue').textContent=words[idx][1]
$('word').value='';$('word').disabled=$('check').disabled=$('show').disabled=$('hint').disabled=false
$('next').hidden=true
updateMetrics()
}
function start(){
const catFilter=$('wsCat').value,diffFilter=$('wsDiff').value
let pool=BANK.filter(([w,,c])=>(catFilter==='All'||c===catFilter)&&(diffFilter==='All'||(diffFilter==='short'?w.length<=6:w.length>=7)))
if(pool.length<5)pool=BANK
words=shuffled(pool).slice(0,5)
idx=score=0
deal()
}
function finish(solved){
if(solved){
score++;streak++
bestStreak=bestMax('word-scramble-streak',streak)
}else{
streak=0
}
$('word').disabled=$('check').disabled=$('show').disabled=$('hint').disabled=true
const last=idx===words.length-1
if(last)bestMax('word-scramble-score',score)
updateMetrics()
statusText((solved?'Correct! ':'Answer: ')+word+(last?` · Final score ${score}/${words.length}`:''),!solved)
$('next').hidden=last
if(!last)$('next').focus()
}
$('hint').onclick=()=>{
hintUsed=true
const first=word[0].toUpperCase()
if(!$('word').value)$('word').value=word[0]
statusText(`Hint: Starts with "${first}" (${word.length} letters).`)
$('word').focus()
}
$('guess').onsubmit=e=>{
e.preventDefault()
if($('word').disabled){if(!$('next').hidden)$('next').click();return}
if($('word').value.trim().toLowerCase()===word)finish(true)
else statusText('Try another arrangement.',true)
}
$('show').onclick=()=>finish(false)
$('next').onclick=()=>{idx++;deal();$('word').focus()}
$('new').onclick=$('wsCat').onchange=$('wsDiff').onchange=start
start()
}

// 4. Reaction Test
if(tool==='reaction-test'){
setup(`
<div class="buttons"><button id="new" type="button">Reset test</button><span class="pill-stat">Click, tap, or press Space / Enter</span></div>
<button id="pad" class="pad" type="button">Start round 1</button>
<div class="metrics">
<div>Round<strong id="rtRound">0 / 5</strong></div>
<div>Fastest<strong id="rtFast">—</strong></div>
<div>Consistency<strong id="rtCons">—</strong></div>
<div>Best 5-Round Avg<strong id="rtBest">—</strong></div>
</div>
<div id="rtChart" class="chart-box" hidden></div>
<p id="times"></p>`)
let timer,state='start',t=0,times=[]
const pad=$('pad')
function updateBestDisplay(){
const ba=readBest('reaction-test-avg')??readBest('reaction-test')
const bf=readBest('reaction-test-fastest')
$('rtBest').textContent=ba!==null?`${ba} ms${bf!==null?' (best '+bf+' ms)':''}`:'—'
}
function renderChart(){
const box=$('rtChart')
if(!times.length){box.hidden=true;box.replaceChildren();return}
box.hidden=false
const s=reactionStats(times)
const maxVal=Math.max(450,...times,s.avg+40)
const ns='http://www.w3.org/2000/svg'
const svg=document.createElementNS(ns,'svg')
svg.setAttribute('viewBox','0 0 520 175')
svg.setAttribute('role','img')
svg.setAttribute('aria-label','5-round reaction time chart')
const avgY=Math.round(135-(s.avg/maxVal)*105)
const avgLine=document.createElementNS(ns,'line')
avgLine.setAttribute('x1','40');avgLine.setAttribute('x2','500')
avgLine.setAttribute('y1',String(avgY));avgLine.setAttribute('y2',String(avgY))
avgLine.setAttribute('stroke','#703cd2');avgLine.setAttribute('stroke-dasharray','5 4');avgLine.setAttribute('stroke-width','1.5')
svg.append(avgLine)
const avgLbl=document.createElementNS(ns,'text')
avgLbl.setAttribute('x','498');avgLbl.setAttribute('y',String(Math.max(14,avgY-5)))
avgLbl.setAttribute('text-anchor','end');avgLbl.setAttribute('font-size','11');avgLbl.setAttribute('fill','#703cd2');avgLbl.setAttribute('font-weight','700')
avgLbl.textContent=`Avg ${s.avg} ms`
svg.append(avgLbl)
for(let i=0;i<5;i++){
const x=65+i*88,w=52
const val=times[i]
const h=val?Math.max(8,Math.round((val/maxVal)*105)):6
const y=135-h
const rect=document.createElementNS(ns,'rect')
rect.setAttribute('x',String(x));rect.setAttribute('y',String(y));rect.setAttribute('width',String(w));rect.setAttribute('height',String(h));rect.setAttribute('rx','7')
rect.setAttribute('fill',val?(val===s.fastest?'#007559':'#8b5cf6'):'#e2eaf5')
svg.append(rect)
const rLbl=document.createElementNS(ns,'text')
rLbl.setAttribute('x',String(x+w/2));rLbl.setAttribute('y','156');rLbl.setAttribute('text-anchor','middle');rLbl.setAttribute('font-size','12');rLbl.setAttribute('fill','#4d617d')
rLbl.textContent='R'+(i+1)
svg.append(rLbl)
if(val){
const vLbl=document.createElementNS(ns,'text')
vLbl.setAttribute('x',String(x+w/2));vLbl.setAttribute('y',String(Math.max(16,y-6)));vLbl.setAttribute('text-anchor','middle');vLbl.setAttribute('font-size','12');vLbl.setAttribute('font-weight','700');vLbl.setAttribute('fill','#0c2042')
vLbl.textContent=val+' ms'
svg.append(vLbl)
}
}
box.replaceChildren(svg)
}
function resetPad(){clearTimeout(timer);state='start';pad.textContent='Start round '+(times.length+1);pad.className='pad'}
function resetAll(){
times=[];resetPad();$('times').textContent='';statusText('')
$('rtRound').textContent='0 / 5';$('rtFast').textContent='—';$('rtCons').textContent='—'
renderChart();updateBestDisplay()
}
function triggerPad(){
if(state==='done'){resetAll();return}
if(state==='start'){
statusText('');state='waiting';pad.textContent='Wait for green…';pad.className='pad wait'
timer=setTimeout(()=>{state='go';pad.textContent='Tap now!';pad.className='pad go';t=performance.now()},1200+Math.random()*3000)
}else if(state==='waiting'){
resetPad();statusText('Too early! Try this round again.',true)
}else{
const ms=Math.max(1,Math.round(performance.now()-t))
times.push(ms)
const s=reactionStats(times)
$('rtRound').textContent=`${times.length} / 5`
$('rtFast').textContent=s.fastest+' ms'
$('rtCons').textContent=`${s.avg} ± ${s.stdDev} ms`
$('times').textContent='Rounds: '+times.map((x,i)=>`R${i+1}: ${x} ms`).join(' · ')
renderChart()
if(times.length===5){
state='done';pad.textContent='Play again';pad.className='pad'
const bestAvg=bestMin('reaction-test-avg',s.avg)
const bestFast=bestMin('reaction-test-fastest',s.fastest)
updateBestDisplay()
statusText(`5-round average: ${s.avg} ± ${s.stdDev} ms · Fastest: ${s.fastest} ms · Best avg: ${bestAvg} ms (Fastest ever: ${bestFast} ms).`)
}else{
resetPad()
}
}
}
pad.onclick=triggerPad
$('new').onclick=resetAll
document.addEventListener('keydown',e=>{
if(tool!=='reaction-test'||$('finder')?.open||e.repeat)return
if(e.code==='Space'||e.key==='Enter'){
const tag=e.target?.tagName
if(e.target!==pad&&['BUTTON','A','INPUT','SELECT','TEXTAREA'].includes(tag))return
e.preventDefault();triggerPad()
}
})
resetAll()
}

// 5. 2048 Slide
if(tool==='2048'){
setup(`
<div class="buttons">
<button id="new2048" class="primary" type="button">New game</button>
<button id="undo2048" type="button" disabled>Undo move</button>
<span class="pill-stat">Arrow keys, WASD, swipe, or D-pad</span>
</div>
<div class="metrics">
<div>Score<strong id="gScore">0</strong></div>
<div>Best Score<strong id="gBest">0</strong></div>
<div>Top Tile<strong id="gTile">0</strong></div>
<div>Moves<strong id="gMoves">0</strong></div>
</div>
<div id="winBanner" class="win-banner" hidden>
<strong>You reached 2048! Keep going for an even higher score.</strong>
<div class="buttons"><button id="cont2048" class="primary" type="button">Continue Endless</button><button id="winNew2048" type="button">New game</button></div>
</div>
<div id="grid2048" class="grid-2048" role="region" aria-label="2048 game board"></div>
<div class="dpad" aria-label="Directional controls">
<button class="dpad-up" data-dir="up" type="button" aria-label="Move Up">↑</button>
<button class="dpad-left" data-dir="left" type="button" aria-label="Move Left">←</button>
<button class="dpad-down" data-dir="down" type="button" aria-label="Move Down">↓</button>
<button class="dpad-right" data-dir="right" type="button" aria-label="Move Right">→</button>
</div>`)
let grid=Array(16).fill(0),score=0,moves=0,prev=null,wonAck=false,over=false
function render(){
const topTile=Math.max(...grid)
const best=bestMax('2048-score',score)
bestMax('2048-tile',topTile)
$('gScore').textContent=String(score)
$('gBest').textContent=String(best)
$('gTile').textContent=String(topTile)
$('gMoves').textContent=String(moves)
$('undo2048').disabled=!prev
$('winBanner').hidden=!(topTile>=2048&&!wonAck)
const board=$('grid2048')
board.replaceChildren(...grid.map(v=>{
const c=document.createElement('div')
c.className='cell-2048 '+(v>2048?'t-super':'t-'+v)
c.textContent=v?String(v):''
return c
}))
}
function start(){
grid=spawnTile2048(spawnTile2048(Array(16).fill(0)))
score=0;moves=0;prev=null;wonAck=false;over=false
statusText('');render()
}
function move(dir){
if(over)return
const res=slide2048(grid,dir)
if(!res.moved)return
prev={grid:grid.slice(),score,moves}
grid=spawnTile2048(res.grid)
score+=res.scoreDelta
moves++
render()
if(!canMove2048(grid)){
over=true
statusText(`Game over! Final score: ${score}. You can still Undo last move or start a New game.`,true)
}else if(res.reached2048&&!wonAck){
statusText('2048 tile reached! Choose Continue Endless or start a New game.')
}else{
statusText('')
}
}
$('undo2048').onclick=()=>{
if(!prev)return
grid=prev.grid;score=prev.score;moves=prev.moves;prev=null;over=false
statusText('Undid last move.');render()
}
$('cont2048').onclick=()=>{wonAck=true;$('winBanner').hidden=true;statusText('Endless mode active!')}
$('new2048').onclick=$('winNew2048').onclick=start
document.querySelectorAll('.dpad button').forEach(b=>{b.onclick=()=>move(b.dataset.dir)})
document.addEventListener('keydown',e=>{
if(tool!=='2048'||$('finder')?.open)return
if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return
const map={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down'}
const dir=map[e.key]
if(dir){e.preventDefault();move(dir)}
})
let sx=0,sy=0
const gEl=$('grid2048')
gEl.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY})
gEl.addEventListener('pointerup',e=>{
const dx=e.clientX-sx,dy=e.clientY-sy
if(Math.max(Math.abs(dx),Math.abs(dy))<24)return
if(Math.abs(dx)>Math.abs(dy))move(dx>0?'right':'left')
else move(dy>0?'down':'up')
})
start()
}

// 6. Typing Sprint
if(tool==='typing-sprint'){
const PASSAGES=[
'Clean client-side tools load fast, keep private drafts on your own device, and never require an account before you can get work done.',
'Good software respects attention. Clear typography, predictable keyboard shortcuts, and immediate feedback turn routine tasks into calm focus.',
'When measuring typing speed, steady rhythm beats frantic bursts. Accurate keystrokes save far more time than fixing repeated typos later.',
'Static websites served from a global edge deliver HTML, CSS, and modular JavaScript in milliseconds with zero database bottlenecks.',
'Every solid algorithm starts with simple invariants: check boundaries, avoid hidden state, and verify edge cases before adding complexity.',
'Readable code is written for the next person opening the file. Short functions, honest variable names, and clear comments age gracefully.',
'Practice builds muscle memory over weeks, not hours. Keep your posture relaxed, look ahead by two words, and let speed follow accuracy.',
'Browser sandboxes isolate each tab so local utilities can transform documents, spreadsheets, and images with zero cloud uploads.'
]
const QUOTES=[
'Simplicity is prerequisite for reliability. Keep moving parts small, observable, and easy to verify.',
'First solve the problem clearly, then measure where time actually goes before optimizing anything.',
'Consistency beats intensity: ten focused minutes every day compounds faster than one long weekend sprint.',
'Good design removes friction until the interface disappears and only the task remains in front of you.',
'Build tools that work offline on modest hardware, because fast software feels trustworthy everywhere.'
]
setup(`
<div class="tabs" role="tablist" aria-label="Typing mode">
<button type="button" data-mode="30s" aria-pressed="true">30s Sprint</button>
<button type="button" data-mode="60s" aria-pressed="false">60s Endurance</button>
<button type="button" data-mode="quote" aria-pressed="false">Quote Mode</button>
</div>
<div class="metrics">
<div>WPM<strong id="tpWpm">0</strong></div>
<div>Raw WPM<strong id="tpRaw">0</strong></div>
<div>Accuracy<strong id="tpAcc">100%</strong></div>
<div>Time<strong id="tpTime">30s</strong></div>
<div>Personal Best<strong id="tpBest">—</strong></div>
</div>
<div id="typingPrompt" class="typing-box" tabindex="0" aria-label="Passage to type"></div>
<label>Type here (click the passage above or start typing)<textarea id="typeInput" class="typing-input" rows="2" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Start typing to begin the timer…"></textarea></label>
<div class="buttons"><button id="newTyping" class="primary" type="button">New prompt / Restart</button></div>`)
workspace.oninput=null
let mode='30s',target='',startedAt=0,timer=null,finished=false
function buildTarget(m){
if(m==='quote')return shuffled(QUOTES)[0]
const count=m==='60s'?8:5
return [...shuffled(PASSAGES),...shuffled(PASSAGES)].slice(0,count).join(' ')
}
function showBest(){
const overall=readBest('typing-sprint-wpm')
const mBest=readBest('typing-sprint-'+mode)
$('tpBest').textContent=mBest!==null?`${mBest} WPM`:overall!==null?`${overall} WPM`:'—'
}
function renderPrompt(typed){
const box=$('typingPrompt')
const spans=[]
const curIdx=typed.length
for(let i=0;i<target.length;i++){
const s=document.createElement('span')
s.textContent=target[i]
if(i<typed.length)s.className=typed[i]===target[i]?'ch-ok':'ch-bad'
else if(i===curIdx&&!finished)s.className='ch-cur'
else s.className='ch-rem'
spans.push(s)
}
box.replaceChildren(...spans)
}
function elapsedSeconds(){
if(!startedAt)return 0
return Math.max(0.2,(Date.now()-startedAt)/1000)
}
function updateStats(){
const typed=$('typeInput').value
const sec=elapsedSeconds()
const m=typingMetrics(target,typed,sec)
$('tpWpm').textContent=String(m.wpm)
$('tpRaw').textContent=String(m.rawWpm)
$('tpAcc').textContent=m.accuracy+'%'
if(mode==='quote'){
$('tpTime').textContent=Math.floor(sec)+'s'
}else{
const limit=mode==='30s'?30:60
const rem=startedAt?Math.max(0,Math.ceil(limit-sec)):limit
$('tpTime').textContent=rem+'s'
}
return m
}
function finishRun(){
if(finished)return
finished=true;clearInterval(timer)
const m=updateStats()
$('typeInput').disabled=true
renderPrompt($('typeInput').value)
const bestAll=bestMax('typing-sprint-wpm',m.wpm)
const bestMode=bestMax('typing-sprint-'+mode,m.wpm)
showBest()
statusText(`Finished! ${m.wpm} WPM (Raw ${m.rawWpm} WPM, ${m.accuracy}% accuracy). Mode best: ${bestMode} WPM · Overall best: ${bestAll} WPM.`)
}
function start(){
clearInterval(timer);startedAt=0;finished=false
target=buildTarget(mode)
$('typeInput').value='';$('typeInput').disabled=false
$('tpWpm').textContent='0';$('tpRaw').textContent='0';$('tpAcc').textContent='100%'
$('tpTime').textContent=mode==='quote'?'0s':mode
showBest();statusText('');renderPrompt('')
}
document.querySelectorAll('.tabs button').forEach(btn=>{
btn.onclick=()=>{
mode=btn.dataset.mode
document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
start();$('typeInput').focus()
}
})
$('typingPrompt').onclick=()=>$('typeInput').focus()
$('typeInput').addEventListener('input',()=>{
if(finished)return
const typed=$('typeInput').value
if(!startedAt&&typed.length>0){
startedAt=Date.now()
const limit=mode==='30s'?30:mode==='60s'?60:0
timer=setInterval(()=>{
updateStats()
if(limit&&elapsedSeconds()>=limit)finishRun()
},200)
}
renderPrompt(typed)
updateStats()
if(typed.length>=target.length)finishRun()
})
$('newTyping').onclick=()=>{start();$('typeInput').focus()}
start()
}
