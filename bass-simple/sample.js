'use strict';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const app=params.get('app')==='telegram';
const lang=params.get('lang')==='en'?'en':'ru';
const tr=(ru,en)=>lang==='en'?en:ru;
document.documentElement.lang=lang;
window.TM_LANG=lang;
const B=window.TM_BASS,original=B.build(3).rounds,engine=new BassVoices();
const back=new URL('../games.html',location.href);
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
const pattern=text=>Array.from(text,n=>n==='x');
const from=(level,round)=>B.build(level).rounds[round];
const pair=(id,track,yes,no,qru,qen,wru,wen)=>({
 id,track,yes:typeof yes==='string'?pattern(yes):yes,no:typeof no==='string'?pattern(no):no,
 question:tr(qru,qen),why:tr(wru,wen)
});
const bank=[
 [
  pair('extra-a',original[0],original[0].options[1].P,original[0].options[0].P,
   'Какой бас добавляет ноту между ударами бочки?','Which bass line adds a note between the kicks?',
   'Короткая нота между ударами добавляет движение, а бочка остаётся опорой.','A short note between the kicks adds movement without losing the anchor.'),
  pair('pickup-a',original[1],original[1].options[1].P,'x..xx...',
   'Какой бас подводит к следующему такту?','Which bass line leads into the next bar?',
   'В правильном варианте бас добавляет ноту прямо перед следующим «раз».','The right option adds a note just before the next downbeat.'),
  pair('match-a',from(0,0),'x...x...','x..x.x..',
   'Где бас каждый раз попадает в бочку?','Where does the bass line up with every kick?',
   'Бас и бочка звучат вместе на «раз» и «три». Между этими ударами бас молчит.','Bass and kick play together on beats one and three. The bass leaves the space between them empty.')
 ],
 [
  pair('extra-b',from(1,1),'x.x..x..','x....x..',
   'Где бас добавляет ноту на счёт «два»?','Which bass line adds a note on beat two?',
   'На «два» звучит малый барабан. Только в одном варианте вместе с ним слышна новая басовая нота.','The snare hits on beat two. Only one bass line adds a note right there.'),
  pair('pickup-b',from(2,0),'x...x..x','x...x...',
   'В каком варианте бас отвечает в самом конце такта?','Which bass line answers at the very end of the bar?',
   'Сразу после «четыре» короткая нота ведёт в начало следующего такта.','A short note just after beat four leads back to the start of the next bar.'),
  pair('match-b',from(0,1),'x..xx...','x...xx..',
   'Где бас повторяет все удары бочки, включая двойной удар в середине?','Where does the bass follow every kick, including the double hit in the middle?',
   'Два близких удара идут на «два-и» и «три». В нужном варианте бас звучит вместе с обоими.','The two close kicks are on “two-and” and “three”. The matching bass hits both of them.')
 ],
 [
  pair('extra-c',from(1,0),'xx..x...','x...x...',
   'В каком варианте бас сразу отвечает на первый удар?','Which bass plays an extra note right after the first beat?',
   'Ищи пару «раз-и»: сначала бас вместе с бочкой, затем короткий ответ.','Listen for “one-and”: bass with kick first, then a short answer.'),
  pair('pickup-c',from(0,0),'x...x..x','x...x.x.',
   'Где последняя нота баса стоит ближе к новому «раз»?','Where is the last bass note closer to the next downbeat?',
   'Нота после «четыре» ближе к новому «раз», чем нота на саму четвёртую долю.','A note after beat four is closer to the next downbeat than one on beat four itself.'),
  pair('match-c',from(1,1),'x....x..','x...x...',
   'В каком варианте второй удар баса совпадает с бочкой?','In which option does the second bass note line up with the kick?',
   'Вторую бочку здесь сдвинули на «три-и». Бас попадает в неё, только если тоже сдвинут.','The second kick is on “three-and”. Only the bass line shifted to that spot matches it.')
 ]
];
const COUNT=3;
let bankIndex=0,rounds=[];
function newSet(){
 const set=bank[bankIndex];
 bankIndex=(bankIndex+1)%bank.length;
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
let round=0,score=0,heard=new Set(),answer=null,run=null,epoch=0;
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
  const r=rounds[round].track,v=rounds[round].choices[i],step=60/96/2,bus=a.createGain(),start=a.currentTime+.04,end=start+r.chords.length*8*step;
  bus.connect(engine._out);run={i,bus};for(let k=0;k<8*r.chords.length;k++)engine.bassStep(k,start+k*step,step,r,v,bus);
  const el=$('decks').children[i],button=el.querySelector('button'),head=el.querySelector('i');el.dataset.active='true';button.textContent='■';button.setAttribute('aria-label',tr('Остановить вариант ','Stop option ')+label);
  const frame=()=>{if(ticket!==epoch)return;const t=a.currentTime;head.style.setProperty('--play',Math.min(100,Math.max(0,100*(t-start)/(end-start)))+'%');
   if(!heard.has(i)&&t-start>=8*step){heard.add(i);syncChoices();}
   if(t<end+.1)requestAnimationFrame(frame);else stop();
  };requestAnimationFrame(frame);
 }catch(e){if(ticket===epoch){stop();$('note').hidden=false;$('note').textContent=tr('Звук не запустился. Нажми ▶ ещё раз.','Audio did not start. Tap ▶ again.');}}
}
const isRight=i=>rounds[round].right===i;
function choose(i){
 if(answer!==null||heard.size<2)return;stop();const ok=isRight(i);answer=i;if(ok)score++;
 [...$('choices').children].forEach((el,k)=>{el.disabled=true;const best=isRight(k);if(best||k===i)el.dataset.mark=best?'right':'wrong'});
 $('hero').dataset.reaction=ok?'right':'wrong';$('feedback').dataset.kind=ok?'right':'wrong';$('mark').textContent=ok?'✓':'×';$('verdict').textContent=ok?tr('Патч: точно!','Patch: exactly!'):tr('Патч: не этот вариант','Patch: not this one');$('why').textContent=rounds[round].why;$('note').hidden=true;$('feedback').hidden=false;$('next').textContent=round+1===rounds.length?tr('Посмотреть результат','See result'):tr('Следующее задание','Next round');$('next').hidden=false;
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
 $('result').focus();
};
$('caption').textContent=intro;
$('again').onclick=()=>{
 round=score=0;newSet();$('caption').textContent=intro;$('game').hidden=false;$('end').hidden=true;setup();
 $('prompt').focus();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
window.addEventListener('pagehide',stop);
newSet();setup();
