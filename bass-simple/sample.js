'use strict';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const app=params.get('app')==='telegram';
const lang=params.get('lang')==='en'?'en':'ru';
const tr=(ru,en)=>lang==='en'?en:ru;
document.documentElement.lang=lang;
window.TM_LANG=lang;
const B=window.TM_BASS,level=B.build(3),engine=new BassVoices();
const back=new URL('../games.html',location.href);
if(app)back.searchParams.set('app','telegram');
back.searchParams.set('lang',lang);
if(!app)back.hash='games';
$('back').href=back.href;
$('back').textContent=tr('← Все игры','← All games');
const theory=new URL('../rhythm-theory.html',location.href);
theory.searchParams.set('lang',lang);theory.hash='bass-timing';
$('theory').href=theory.href;
$('theory').textContent=tr('«Как бас дружит с бочкой»','“Bass and kick”');
$('theory-intro').textContent=tr('Хочешь разобрать это на слух? Загляни в раздел','Want to hear why? Visit');
$('game-title').textContent=tr('Собери бас','Build the bass');
$('eyebrow').textContent=tr('Патч · басовая партия','Patch · bass line');
$('hero').querySelector('img').alt=tr('Патч с бас-гитарой','Patch with a bass guitar');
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
$('theory').addEventListener('click',evt=>{
 const tg=telegram();
 if(typeof tg?.openLink!=='function')return;
 try{tg.openLink(theory.href);evt.preventDefault();}catch{}
});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',telegramSetup,{once:true});else telegramSetup();
const rounds=[
 {choices:['A','B'],question:tr('Какой бас добавляет ноту между ударами бочки?','Which bass line adds a note between the kicks?'),why:tr('Короткая нота между ударами добавляет движение, а бочка остаётся опорой.','A short note between the kicks adds movement without losing the anchor.')},
 {choices:['B','C'],question:tr('Какой бас подводит к следующему такту?','Which bass line leads into the next bar?'),why:tr('Послушай конец такта: короткая нота прямо перед следующим «раз» тянет музыку вперёд.','Listen to the end of the bar: a short note right before the next downbeat pulls the music forward.')}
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
  const r=level.rounds[round],v=r.options.find(o=>o.id===rounds[round].choices[i]),step=60/96/2,bus=a.createGain(),start=a.currentTime+.04,end=start+r.chords.length*8*step;
  bus.connect(engine._out);run={i,bus};for(let k=0;k<8*r.chords.length;k++)engine.bassStep(k,start+k*step,step,r,v.P,bus);
  const el=$('decks').children[i],button=el.querySelector('button'),head=el.querySelector('i');el.dataset.active='true';button.textContent='■';button.setAttribute('aria-label',tr('Остановить вариант ','Stop option ')+label);
  const frame=()=>{if(ticket!==epoch)return;const t=a.currentTime;head.style.setProperty('--play',Math.min(100,Math.max(0,100*(t-start)/(end-start)))+'%');
   if(!heard.has(i)&&t-start>=8*step){heard.add(i);syncChoices();}
   if(t<end+.1)requestAnimationFrame(frame);else stop();
  };requestAnimationFrame(frame);
 }catch(e){if(ticket===epoch){stop();$('note').hidden=false;$('note').textContent=tr('Звук не запустился. Нажми ▶ ещё раз.','Audio did not start. Tap ▶ again.');}}
}
const isRight=(i)=>B.evalChoice(level.rounds[round],rounds[round].choices[i]).pts===100;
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
$('next').onclick=()=>{if(answer===null)return;if(++round<rounds.length){setup();return;}stop();$('hero').removeAttribute('data-reaction');$('caption').textContent=tr('Патч подводит итог.','Patch sums it up.');$('counter').textContent=tr('Финал','Results');$('game').hidden=true;$('end').hidden=false;$('result').textContent=tr(score+' из '+rounds.length+' верно',score+' of '+rounds.length+' correct');$('summary').textContent=score===2?tr('Ты заметил, как бас держит опору и добавляет движение.','You heard how the bass anchors the beat and adds movement.'):tr('Переслушай короткие ноты между ударами: они меняют ощущение грува.','Listen again to the little notes between beats: they change the feel of the groove.');$('result').focus();};
$('caption').textContent=tr('Барабаны одинаковые. Послушай, как меняется бас.','The drums stay the same. Listen to what changes in the bass.');
$('again').onclick=()=>{round=score=0;$('caption').textContent=tr('Барабаны одинаковые. Послушай, как меняется бас.','The drums stay the same. Listen to what changes in the bass.');$('game').hidden=false;$('end').hidden=true;setup();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
window.addEventListener('pagehide',stop);
setup();
