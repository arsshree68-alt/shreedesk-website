'use strict'
function shuffled(values){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
if(tool==='memory-match'){
setup(`<div class="buttons"><button id="new">New game</button><b id="score"></b></div><div class="board" id="board"></div>`)
let hold
function start(){clearTimeout(hold);const board=$('board');board.replaceChildren();let first=null,busy=false,moves=0,pairs=0
const symbols=['☀','♣','◆','♥','♞','♫','★','✿']
function score(){$('score').textContent=`${pairs} / 8 pairs · ${moves} moves`}
score();statusText('')
shuffled([...symbols,...symbols]).forEach((symbol,i)=>{
const b=button('?',()=>{if(busy||first===b)return
b.textContent=symbol;b.className='turned';b.setAttribute('aria-label','Tile '+(i+1)+' '+symbol)
if(!first){first=b;return}
moves++
if(first.textContent===symbol){pairs++;first.disabled=b.disabled=true;first.className=b.className='matched';first=null;if(pairs===8)statusText(`All pairs found in ${moves} moves! Best: ${best(moves)} moves.`)}
else{busy=true;hold=setTimeout(()=>{for(const tile of [first,b]){tile.textContent='?';tile.className='';tile.setAttribute('aria-label','Tile '+tile.dataset.pos)}first=null;busy=false},850)}
score()});b.dataset.pos=i+1;b.setAttribute('aria-label','Tile '+(i+1));board.append(b)})}
$('new').onclick=start;start()
}
if(tool==='tic-tac-toe'){
setup(`<div class="buttons"><select id="mode" aria-label="Opponent"><option>Vs computer</option><option>Two players</option></select><button id="new">New game</button></div><div id="turn" aria-live="polite"></div><div id="board" class="board trio"></div>`)
let cells,next
function start(){cells=Array(9).fill('');next='X';draw()}
function cpu(){const empty=[4,0,2,6,8,1,3,5,7].filter(i=>!cells[i]);for(const mark of ['O','X'])for(const i of empty){const copy=cells.slice();copy[i]=mark;if(winner(copy)===mark)return i}return empty[0]}
function draw(){const end=winner(cells);$('turn').textContent=end==='draw'?'Draw!':end?`${end} wins!`:`${next} to play`
$('board').replaceChildren(...cells.map((v,i)=>{const b=button(v,()=>{cells[i]=next;next=next==='X'?'O':'X';if(!$('mode').selectedIndex&&!winner(cells)){cells[cpu()]='O';next='X'}draw()})
b.className=v==='X'?'turned':v?'matched':'';b.disabled=!!end||!!v;b.setAttribute('aria-label',`Square ${i+1} ${v||'empty'}`);return b}))}
$('new').onclick=$('mode').onchange=start;start()
}
if(tool==='word-scramble'){
const bank=[['pencil','An eraser is often attached to it.'],['planet','Earth is one.'],['browser','You are reading this in one.'],['monsoon','Seasonal winds that bring rain.'],['garden','A place to grow flowers.'],['camera','It captures a photograph.'],['library','Borrow a book here.'],['puzzle','A problem solved for fun.'],['window','It lets light into a room.'],['keyboard','Type with it.'],['ticket','Show it before entering a cinema.'],['mirror','It shows your reflection.']]
setup(`<p id="round"></p><strong class="scramble" id="letters"></strong><p id="clue"></p><form id="guess"><label>Your answer<input id="word" autocomplete="off" maxlength="30" required></label><div class="buttons"><button class="primary" id="check">Check word</button><button type="button" id="show">Reveal</button><button type="button" id="next" hidden>Next word</button></div></form><button id="new">Restart</button>`)
let words,i,score,word
function deal(){statusText('');word=words[i][0];let random=word;while(random===word)random=shuffled(word).join('');$('round').textContent=`Word ${i+1} of 5 · Score ${score}`;$('letters').textContent=random.toUpperCase();$('clue').textContent=words[i][1];$('word').value='';$('word').disabled=$('check').disabled=$('show').disabled=false;$('next').hidden=true}
function start(){words=shuffled(bank);i=score=0;deal()}
function finish(solved){if(solved)score++;$('word').disabled=$('check').disabled=$('show').disabled=true
$('round').textContent=`Word ${i+1} of 5 · Score ${score}`;statusText((solved?'Correct! ':'Answer: ')+word+(i===4?` · Final score ${score}/5`:''));$('next').hidden=i===4}
$('guess').onsubmit=e=>{e.preventDefault();if($('word').disabled)return;if($('word').value.trim().toLowerCase()===word)finish(true);else statusText('Try another arrangement.',true)}
$('show').onclick=()=>finish(false);$('next').onclick=()=>{i++;deal();$('word').focus()};$('new').onclick=start;start()
}
if(tool==='reaction-test'){
setup(`<button id="pad" class="pad">Start round 1</button><p id="times"></p><button id="new">Reset test</button>`)
let timer,state='start',t,times=[]
const pad=$('pad')
function reset(){clearTimeout(timer);state='start';pad.textContent='Start round '+(times.length+1);pad.className='pad'}
$('new').onclick=()=>{times=[];reset();$('times').textContent='';statusText('')}
pad.onclick=()=>{
if(state==='done'){$('new').click();return}
if(state==='start'){statusText('');state='waiting';pad.textContent='Wait for green…';pad.className='pad wait';timer=setTimeout(()=>{state='go';pad.textContent='Tap now!';pad.className='pad go';t=performance.now()},1400+Math.random()*3400)}
else if(state==='waiting'){reset();statusText('Too early. Try the same round again.',true)}
else{const ms=Math.round(performance.now()-t);times.push(ms);$('times').textContent=times.map(x=>x+' ms').join(' · ');reset();if(times.length===5){state='done';pad.textContent='Play again';statusText(`Average ${Math.round(times.reduce((a,b)=>a+b)/5)} ms · Fastest ${Math.min(...times)} ms · Your best average ${best(Math.round(times.reduce((a,b)=>a+b)/5))} ms`)}}
}
}

function best(value){const key='shreedesk-best-'+tool;let old=null;try{old=Number(localStorage.getItem(key))||null}catch{}
const top=old===null||value<old?value:old;try{localStorage.setItem(key,top)}catch{}return top}
