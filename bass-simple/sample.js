'use strict';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const app=params.get('app')==='telegram';
const lang=params.get('lang')==='en'?'en':'ru';
const tr=(ru,en)=>lang==='en'?en:ru;
document.documentElement.lang=lang;
window.TM_LANG=lang;
const B=window.TM_BASS,Q=window.TM_QUESTIONS,engine=new BassVoices();
const back=new URL('../games.html',location.href);
if(params.get('app')==='pwa')back.searchParams.set('app','pwa');
if(app)back.searchParams.set('app','telegram');
back.searchParams.set('lang',lang);
if(!app)back.hash='games';
$('back').href=back.href;
$('back').textContent=tr('← Все игры','← All games');
$('another').href=back.href;
$('another').textContent=tr('Выбрать другую игру','Choose another game');
const theory=new URL('../rhythm-theory.html',location.href);
theory.searchParams.set('lang',lang);theory.hash='bass-timing';
$('theory').href=theory.href;
$('theory').textContent=tr('«Как бас дружит с бочкой»','“Bass and kick”');
$('theory-intro').textContent=tr('Хочешь разобрать это на слух? Загляни в раздел','Want to hear why? Visit');
$('game-title').textContent=tr('Собери бас','Build the bass');
$('eyebrow').textContent=tr('Патч · басовая партия','Patch · bass line');
$('hero').querySelector('img').alt=tr('Патч с бас-гитарой','Patch with a bass guitar');
$('replay-prompt').textContent=tr('Понравилось?','Enjoyed it?');
$('again').textContent=tr('Сыграть ещё раз','Play again');
document.title=tr('Собери бас · TolyaMusic','Build the bass · TolyaMusic');
function telegram(){return app?window.Telegram?.WebApp:null}
function telegramSetup(){
 const tg=telegram();
 if(!tg)return;
 try{tg.ready?.();tg.expand?.();}catch{}
 try{tg.BackButton?.show?.();tg.BackButton?.onClick?.(goBack);}catch{}
}
function goBack(){stop();location.href=back.href}
$('back').addEventListener('click',stop);
$('another').addEventListener('click',stop);
$('theory').addEventListener('click',evt=>{
 const tg=telegram();
 if(typeof tg?.openLink!=='function')return;
 try{tg.openLink(theory.href);evt.preventDefault();}catch{}
});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',telegramSetup,{once:true});else telegramSetup();
// Keep drums, chords and synth settings identical within a comparison.
const mask=(value,length=8)=>Array.from({length},(_,i)=>Boolean(value&(1<<i)));
const at=[tr('раз','one'),tr('раз-и','one-and'),tr('два','two'),tr('два-и','two-and'),tr('три','three'),tr('три-и','three-and'),tr('четыре','four'),tr('четыре-и','four-and')];
const progressions=['Am F','Dm G','Em C','F Am','Cm A♭','Gm E♭','F♯m D','A E','Bm G','G D','B♭ F','E♭ Cm'].map(p=>p.split(' '));
const kicks=[[0,4],[0,2,4],[0,4,6],[0,3,4],[0,5],[0,2,5],[0,3,6],[0,4,7],[0,5,7],[0,2,6],[0,3,5],[0,2,4,6]];
function buildBank(){
 const bank=[[],[],[],[],[],[]];
 const add=(family,track,yes,no,question,why,gate=null)=>{
   if(yes===no&&!gate)return;
   const bankKey='bass:'+track.K.map(Number).join('')+':'+[yes,no].sort((a,b)=>a-b).join('/')+':'+(gate?'gate':track.meter||'4/4');
   const a=mask(yes,track.K.length),b=mask(no,track.K.length);
   if(gate){a.gate=gate[0];b.gate=gate[1];}
   bank[family].push({bankKey,track,yes:a,no:b,question,why});
 };
 for(let i=0;i<kicks.length;i++){
  const ix=kicks[i], bars=progressions[i], base=ix.reduce((n,j)=>n|(1<<j),0);
  const K=mask(base),track={K,S:mask(68),chords:bars.map(B.chordPcs)};
  for(const on of ix.slice(1))for(const step of [on-1,on+1]){
   if(step<1||step>7||K[step])continue;
   add(0,track,base,(base^(1<<on))|(1<<step),
    tr('Где бас совпадает со всеми ударами бочки?','Where does the bass line up with every kick?'),
    tr('В другом варианте один удар баса смещён с «'+at[on]+'» на «'+at[step]+'». В правильном варианте бас и бочка совпадают.','In the other version one bass note moves from '+at[on]+' to '+at[step]+'. In the correct one, bass and kick line up.'));
  }
  for(const step of [1,3,5,6].filter(j=>!K[j])){
   add(1,track,base|(1<<step),base,
    tr('Где бас добавляет ноту на «'+at[step]+'»?','Which version adds a bass note on '+at[step]+'?'),
    tr('Бочка в двух вариантах одна и та же. Ищи отдельную ноту баса на «'+at[step]+'».','The kick stays the same. Listen for a bass note on '+at[step]+'.'));
  }
  const snareOnly=base|68;
  if((base&68)!==68)add(3,track,snareOnly,base&~68,
    tr('Где бас звучит вместе со снейром на «два» и «четыре»?','Where does the bass play with the snare on beats two and four?'),
    tr('Барабаны не меняются. Только в одном варианте бас звучит в моменты обоих ударов снейра.','The drums stay the same. In one version the bass plays on both snare hits.'));
  add(4,track,base,base,
    tr('Где бас специально укоротили, чтобы между нотами были слышны паузы?','Where are the bass notes shortened to leave audible gaps?'),
    tr('Моменты входа и высота нот одинаковые. Отличается только длина: короткие ноты оставляют больше тишины.','Onsets and pitches stay the same. Only note length changes, leaving more silence.'),[.25,.84]);
  if(!K[7])for(const step of [3,5,6].filter(j=>!K[j])){
   add(2,track,base|128,base|(1<<step),
    tr('Где басовая нота ближе всего к началу следующего такта?','Which bass line adds a note closest to the next bar?'),
    tr('Ищи ноту на «четыре-и», прямо перед следующим «раз». В другом варианте добавленная нота звучит раньше.','Listen for a note on four-and, right before the next downbeat. In the other version the added note comes earlier.'));
  }
 }
 for(const [meter,len,parts,source] of [
  ['3/4',6,2,[[0,2],[0,4],[0,3],[0,2,4]]],
  ['6/8',6,3,[[0,3],[0,2,3],[0,3,5],[0,2,4]]],
  ['5/4',10,2,[[0,4,6],[0,2,6],[0,4,8],[0,3,7],[0,6,8]]]
 ])source.forEach((hits,index)=>{
   const base=hits.reduce((m,x)=>m|1<<x,0);
   const track={meter,parts,K:mask(base,len),S:mask(1<<(meter==='6/8'?3:2) | (meter==='5/4'?1<<8:0),len),chords:progressions[index+(len===10?5:0)].map(B.chordPcs)};
   for(const hit of hits.slice(1))for(const j of [hit-1,hit+1]){
    if(j<1||j>=len||track.K[j])continue;
    add(5,track,base,(base^(1<<hit))|(1<<j),
      tr('Где бас точно совпадает с бочкой? Размер '+meter+'.','Which bass line matches the kick? Meter: '+meter+'.'),
      tr(meter==='6/8'?'Считай две большие доли по три восьмых и следи, где удар баса разошёлся с бочкой.':'Отмечай '+(meter==='5/4'?'пять':'три')+' долей в каждом такте: бас и бочка должны попадать вместе.',
         meter==='6/8'?'Count two groups of three eighth notes. Listen for the bass moving away from the kick.':'Count '+(meter==='5/4'?'five':'three')+' beats per measure: bass and kick should land together.'));
   }
 });
 return bank;
}
const COUNT=3, bank=buildBank();
let rounds=[],recent=Q.history('bass');
function newSet(){
 const used=new Set();
 const groups=[bank[0],bank[1+Math.floor(Math.random()*4)],bank[5]];
 const set=groups.map(group=>{
   const task=Q.draw(Math.random,group,x=>x.bankKey,used,recent);
   used.add(task.bankKey);Q.remember('bass',task.bankKey);
   return task;
 });
 recent=Q.history('bass');
 const sides=set.map(()=>Math.random()<.5?0:1);
 if(sides.every(side=>side===sides[0]))sides[COUNT-1]=1-sides[0];
 rounds=set.map((task,i)=>({...task,right:sides[i],choices:sides[i]===0?[task.yes,task.no]:[task.no,task.yes]}));
}
const intro=tr('Барабаны одинаковые. Послушай, как меняется бас.','The drums stay the same. Listen to what changes in the bass.');
const summaries=[
 tr('Начни с бочки: переслушай примеры и поймай момент, когда бас от неё отрывается.','Start with the kick: replay the examples and catch when the bass moves away from it.'),
 tr('Один рисунок поймал. В следующей серии сначала слушай бочку, потом сравни, где появляются лишние ноты.','You caught one pattern. Next time, listen for the kick first, then notice where extra notes land.'),
 tr('Почти! Ты уже ловишь, как бас держит опору. Прислушайся ещё к коротким нотам между ударами.','Almost! You’re hearing how the bass anchors the beat. Listen for little notes between the hits, too.'),
 tr('Три из трёх! Ты слышишь, когда бас держится за бочку и когда добавляет движение.','Three out of three! You hear when the bass follows the kick and when it adds movement.')
];
const wave='<svg viewBox="0 0 94 18" preserveAspectRatio="none" aria-hidden="true"><path fill="none" stroke="#e9b981" stroke-width="1.5" d="M0 9h5l4-4 3 8 4-11 5 13 3-6h7l4-5 3 9 5-11 4 14 4-7h6l4-5 3 9 5-11 4 14 4-7h6l4-4 3 8 4-11 3 7h3"/></svg>';
let mistakes=[],round=0,score=0,heard=new Set(),answer=null,run=null,epoch=0;
function stop(){
 epoch++;if(run){const bus=run.bus;run=null;try{bus.gain.setTargetAtTime(0,engine._ac.currentTime,.015)}catch{}setTimeout(()=>{try{bus.disconnect()}catch{}},160)}
 for(const el of $('decks').children){el.dataset.active='false';const k=el.querySelector('button');k.textContent='▶';k.setAttribute('aria-label',tr('Послушать вариант ','Play option ')+el.dataset.label);}
}
function syncChoices(){
 const ready=heard.size===2;for(const b of $('choices').children)b.disabled=answer!==null||!ready;
 if(answer===null)$('note').textContent=ready?tr('Теперь выбери A или B.','Now choose A or B.'):tr('Сначала послушай оба варианта.','Listen to both options first.');
}
async function listen(i){
 if(run?.i===i){stop();return;}
 stop();const ticket=epoch,label='AB'[i];
 try{
  const a=engine.ac();if(a.state!=='running')await a.resume();if(ticket!==epoch)return;
  const r=rounds[round].track,v=rounds[round].choices[i],step=60/86/(r.parts||2),bus=a.createGain(),start=a.currentTime+.04,end=start+r.chords.length*r.K.length*step;
  bus.connect(engine._out);run={i,bus};for(let k=0;k<r.K.length*r.chords.length;k++)engine.bassStep(k,start+k*step,step,r,v,bus);
  const el=$('decks').children[i],button=el.querySelector('button'),head=el.querySelector('i');el.dataset.active='true';button.textContent='■';button.setAttribute('aria-label',tr('Остановить вариант ','Stop option ')+label);
  const frame=()=>{if(ticket!==epoch)return;const t=a.currentTime;head.style.setProperty('--play',Math.min(100,Math.max(0,100*(t-start)/(end-start)))+'%');
   if(!heard.has(i)&&t-start>=r.K.length*step){heard.add(i);syncChoices();}
   if(t<end+.1)requestAnimationFrame(frame);else stop();
  };requestAnimationFrame(frame);
 }catch(e){if(ticket===epoch){stop();$('note').hidden=false;$('note').textContent=tr('Звук не запустился. Нажми ▶ ещё раз.','Audio did not start. Tap ▶ again.');}}
}
const isRight=i=>rounds[round].right===i;
function choose(i){
 if(answer!==null||heard.size<2)return;stop();const ok=isRight(i);answer=i;if(ok)score++;else mistakes.push({task:rounds[round],selected:i});
 [...$('choices').children].forEach((el,k)=>{el.disabled=true;const best=isRight(k);if(best||k===i)el.dataset.mark=best?'right':'wrong'});
 $('hero').dataset.reaction=ok?'right':'wrong';$('feedback').dataset.kind=ok?'right':'wrong';$('mark').textContent=ok?'✓':'×';$('verdict').textContent=ok?tr('Патч: точно!','Patch: exactly!'):tr('Патч: не этот вариант','Patch: not this one');$('why').textContent=ok?'':tr('Патч объяснит в финале.','Patch will explain at the end.');$('note').hidden=true;$('feedback').hidden=false;$('next').textContent=round+1===rounds.length?tr('Посмотреть результат','See result'):tr('Следующее задание','Next round');$('next').hidden=false;
}
function setup(){
 stop();heard=new Set();answer=null;$('hero').removeAttribute('data-reaction');$('counter').textContent=(round+1)+' / '+rounds.length;$('prompt').textContent=rounds[round].question;$('feedback').hidden=true;$('next').hidden=true;$('note').hidden=false;$('decks').replaceChildren();$('choices').replaceChildren();
 for(let i=0;i<2;i++){const name='AB'[i],box=document.createElement('div'),c=document.createElement('button');box.className='deck';box.dataset.label=name;box.innerHTML='<button type="button" aria-label="'+tr('Послушать вариант ','Play option ')+name+'">▶</button><div><span>'+tr('Вариант ','Option ')+name+'</span><div class="wave">'+wave+'<i></i></div></div>';box.querySelector('button').onclick=()=>listen(i);$('decks').append(box);c.type='button';c.textContent=tr('Выбрать ','Choose ')+name;c.onclick=()=>choose(i);$('choices').append(c);}
 syncChoices();
}
$('next').onclick=()=>{
 if(answer===null)return;
 if(++round<COUNT){setup();return;}
 stop();$('hero').removeAttribute('data-reaction');
 $('caption').textContent=tr('Патч подводит итог.','Patch sums it up.');
 $('counter').textContent=tr('Финал','Results');
 $('game').hidden=true;$('end').hidden=false;
 $('result').textContent=tr('Патч: '+score+' из '+COUNT+' верно','Patch: '+score+' of '+COUNT+' correct');
 $('summary').textContent=summaries[score];
 $('review').open=false;$('review').hidden=mistakes.length===0;
 $('review-button').textContent=tr('Посмотреть разбор от Патча','See Patch’s review')+' · '+mistakes.length;
 $('review-list').replaceChildren(...mistakes.map(({task,selected})=>{
  const li=document.createElement('li'),q=document.createElement('strong'),choices=document.createElement('p'),why=document.createElement('p');
  q.textContent=task.question;
  choices.textContent=tr('Твой ответ: ','Your answer: ')+'AB'[selected]+tr('. Правильный: ','. Correct: ')+'AB'[task.right]+'.';
  why.textContent=task.why;li.append(q,choices,why);return li;
 }));
 $('result').focus();
};
$('caption').textContent=intro;
$('again').onclick=()=>{
 round=score=0;mistakes=[];newSet();$('caption').textContent=intro;$('game').hidden=false;$('end').hidden=true;setup();
 $('prompt').focus();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
window.addEventListener('pagehide',stop);
newSet();setup();
