// Short daily milestones and first-attempt skill report; keep v3 challenge links. Russian/English labels do not affect the seed.
(() => {
  const VERSION=3, COUNT=8, RANK_FROM='2026-12-07';
  const t=(ru,en)=>window.TM_LANG==='en'?en:ru;
  const h=(...args)=>window.React.createElement(...args);
  const categories={
    ear:{symbol:'◉', label:['Слух','Pitch listening'], chapter:'intervals',
      tip:['Напой опорный звук, потом сравни варианты по одному, не глядя на их номера.','Hum the reference pitch, then listen to the options one at a time without focusing on their numbers.']},
    harmony:{symbol:'♬', label:['Гармония','Harmony'], chapter:'chord-types',
      tip:['Разложи аккорд на ноты: сначала найди трезвучие, затем проверь добавленный звук.','Break the chord into notes: find the triad first, then check any added tone.']},
    rhythm:{symbol:'▦', label:['Ритм','Rhythm'], chapter:'subdivision',
      tip:['Держи четыре доли ногой и на повторе раздели каждую на четыре клетки. Отметь отдельно удары между долями.','Tap four beats with your foot, then split each beat into four slots on the replay. Mark hits between beats separately.']},
  };
  const dayKey=(now=Date.now())=>new Date(now+3*3600000).toISOString().slice(0,10);
  function validDay(day) {
    if (typeof day!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
    const ms=Date.parse(day+'T00:00:00Z');
    return Number.isFinite(ms) && new Date(ms).toISOString().slice(0,10)===day;
  }
  const seedFor=(TM,day,quick=false,variant=0,varied=false)=>TM.hash((quick?(varied?'tm-daily-four-v5:':'tm-daily-four-v4:')+day+':'+variant:'tm-daily-eight-v3:'+day))>>>0;
  const ranked=(day)=>validDay(day) && day>=RANK_FROM && day===dayKey();
  const localBestKey='tm_best_daily8';
  const dayRecordKey=(day,quick=false)=>(quick?'tm_daily4_':'tm_daily8_')+day;
  function build(TM,day,difficulty='mid',quick=false,variant=0,varied=false,gradual=true) {
    const seed=seedFor(TM,day,quick,variant,varied),r=TM.rng(seed);
    const map=(a)=>difficulty==='easy'?Math.max(1,a-1):difficulty==='hard'?Math.min(4,a+1):a;
    const seen=new Set();
    const mk=(skill,fn,signature,kind='pick')=>{
      let task,key;
      for(let i=0;i<32;i++){task=fn();key=signature(task);if(!seen.has(key)) break;}
      seen.add(key);
      return kind==='rhythm'?{kind,skill,target:task}:{kind,skill,task};
    };
    const ear=(i)=>mk('ear',()=>TM.oddTask(i,r),x=>'e:'+x.reference.join(',')+':'+x.options.map(o=>o.midi).sort((a,b)=>a-b).join(','));
    const chord=(i)=>mk('harmony',()=>TM.chordNameTask(map(i),r),x=>'c:'+x.quality+':'+x.play.join(','));
    const rhythm=(i)=>mk('rhythm',()=>TM.rhythmTask(map(i),r),x=>'r:'+x.map(Number).join(''),'rhythm');
    const ears=difficulty==='easy'?[0,5,8]:difficulty==='hard'?[8,10,11]:[1,8,10];
    if(quick && varied){
      const Q=window.TM_QUESTIONS, k=Q.tier(difficulty);
      const note=i=>{const task=Q.odd(r,difficulty,(variant+i+Number(day.slice(-2)))%4,seen,[]);seen.add(task.bankKey);return {kind:'pick',skill:'ear',task};};
      let pulseIndex=0;
      const pulse=()=>{
        const order=Q.meterOrder(r,difficulty,gradual);
        const id=gradual && difficulty==='easy' ? order[pulseIndex++] : TM.pick(r,order);
        const target=Q.rhythm(r,difficulty,seen,[],id);
        seen.add(Q.rhythmKey(target));
        return {kind:'rhythm',skill:'rhythm',target};
      };
      const harmony=()=>mk('harmony',()=>TM.chordNameTask([1,2,4][k],r,true),x=>'c:'+x.play.slice().sort((a,b)=>a-b).join(','));
      const deck=[note(0),harmony(),pulse()];
      const mixed=TM.shuffle(r,[...deck,TM.pick(r,[()=>note(1),harmony,pulse])()]);
      if(gradual && difficulty==='easy' && pulseIndex>1){
        const slots=mixed.filter(row=>row.kind==='rhythm');
        if(slots[0]!==deck[2]) [slots[0].target,slots[1].target]=[slots[1].target,slots[0].target];
      }
      return mixed;
    }
    if(quick){
      const first=[ear(ears[0]),chord(1),rhythm(1)];
      const extra=[()=>ear(ears[1]),()=>chord(2),()=>rhythm(2)];
      return [...first,extra[(Math.floor(Date.parse(day+'T00:00:00Z')/86400000)+variant)%3]()];
    }
    return [ear(ears[0]),chord(1),rhythm(2),ear(ears[1]),chord(2),rhythm(3),ear(ears[2]),chord(3)];
  }

  function motif(skill) {
    const common={className:'tm-daily-motif',viewBox:'0 0 180 66','aria-hidden':'true'};
    if (skill==='ear') return h('svg',common,
      h('path',{d:'M2 33H178M15 26v14m12-18v22m12-30v38m12-19v0m12-10v20m12-24v28m12-38v48m12-55v62m12-23v0m12-9v18m12-16v32m12-17v2m12-10v20',fill:'none',stroke:'currentColor',strokeWidth:2.3,strokeLinecap:'round'}));
    if (skill==='harmony') return h('svg',common, ...Array.from({length:5},(_,i)=>h('path',{key:i,d:'M4 '+(12+i*9)+' H176',stroke:'currentColor',opacity:.3})),
      h('path',{d:'M59 42V10 M96 34V4 M134 26V0',stroke:'currentColor',strokeWidth:2.5}),
      ...[[54,43],[91,35],[129,27]].map(([cx,cy])=>h('ellipse',{key:cx,cx,cy,rx:7,ry:4,fill:'currentColor',transform:`rotate(-17 ${cx} ${cy})`})));
    return h('svg',common,...Array.from({length:16},(_,i)=>h('rect',{key:i,x:5+(i%8)*22,y:9+Math.floor(i/8)*25,width:16,height:16,rx:3,stroke:'currentColor',fill:[0,2,7,8,12,15].includes(i)?'currentColor':'none',opacity:.62})));
  }
  function prompt(g,row) {
    if (!row) return null;
    const s=g.state, c=categories[row.skill], task=row.task;
    const question=row.skill==='ear'?[task.question,window.TM_LANG==='en'?task.question:'Which sound is missing from the example?']:
      row.skill==='harmony'?['Какой аккорд звучит?','Which chord do you hear?']:['Отметь удары на сетке','Mark the hits on the grid'];
    const hint=row.skill==='ear' ? ['Включи образец, послушай варианты и найди звук, которого в нём не было.','Play the reference, listen to each option, and find the sound that wasn’t in it.'] :
      row.skill==='harmony' ? ['Прослушай аккорд или прочитай его ноты. Выбери название.','Listen to the chord or read its notes. Pick its name.'] :
      ['Держи ровный пульс. Слушай, на каких долях и между ними звучат удары.','Keep a steady pulse. Listen for hits on and between beats.'];
    const mood=s.dailyPlaying;
    return h('section',{className:'tm-daily-stage','data-skill':row.skill,'data-rhythm':String(row.kind==='rhythm')},
      h('div',{className:'tm-daily-track','aria-label':t('Задание ','Question ')+(s.di+1)+' / '+s.dq.length,style:{'--daily-steps':s.dq.length}},
        ...s.dq.map((step,i)=>h('span',{key:i,'data-skill':step.skill,'data-step':i<s.di?'done':i===s.di?'now':'next',
          title:t(...categories[step.skill].label),'aria-hidden':'true'},String(i+1)))),
      h('div',{className:'tm-daily-banner'},
        h('div',null,h('small',null,t(...c.label)+' · '+String(s.di+1).padStart(2,'0')+' / '+s.dq.length),
          h('h3',null,t(...question)),h('p',null,t(...hint))),
        motif(row.skill)),
      task && h('div',{className:'tm-daily-prompt-tools'},
        window.TM_LISTENING.view([{
          id:'daily',label:row.skill==='harmony'?t('Аккорд','Chord'):t('Образец','Example'),
          onPlay:()=>g.dailyListen('reference'),disabled:mood!=null || !!s.fb,active:mood==='reference'
        }],{compact:true}),
        row.skill==='harmony' && h('span',{className:'tm-daily-tones','aria-label':t('Звуки аккорда','Chord tones')},
          ...task.label.split(' – ').map((note,i)=>h('b',{key:i},note)))),
      task && h('div',{className:'tm-daily-choices',style:{'--daily-count':task.options.length}},
        ...task.options.map((o,i)=>{
          const tried=(s.wrongPicks||[]).includes(i), resolved=!!s.fb;
          const chosen=resolved&&s.fb.i===i;
          const state=chosen&&s.fb.ok?'correct':tried||chosen?'wrong':resolved&&o.correct?'correct':'open';
          const label=row.skill==='ear'?t('Звук ','Sound ')+(i+1):o.name;
          return h('div',{key:i,className:'tm-daily-choice','data-answer':state},
            row.skill==='ear' && h('button',{className:'tm-daily-listen',type:'button',onClick:()=>g.dailyListen(i),disabled:mood!=null,'aria-label':t('Послушать ','Listen to ')+label},
              h('span',{'aria-hidden':'true'},mood===i?'♪':'▶'),label),
            h('button',{className:'tm-daily-answer',type:'button',onClick:()=>g.pick(i),disabled:tried||resolved||mood!=null||(row.skill==='ear'&&(!s.dailyHeard?.includes(i)||!s.dailyHeard?.includes('reference'))),
              'aria-label':t('Выбрать ','Choose ')+label},row.skill==='ear'?t('Выбрать','Choose'):label));
        })));
  }

  function analyze(state,attempts,rhythmAttempts) {
    const deck=Array.isArray(state.dq)?state.dq:[];
    const answerByTask=new Map();
    for(const row of attempts||[]) if(row?.task&&typeof row.ok==='boolean'&&!answerByTask.has(row.task)) answerByTask.set(row.task,row.ok);
    const skills=Object.entries(categories).map(([skill,profile])=>{
      const rows=deck.filter(row=>row.skill===skill);
      let attempted=0, right=0;
      for(const row of rows) {
        const task=row.task||row.target;
        if(answerByTask.has(task)){attempted++;if(answerByTask.get(task))right++;}
      }
      return {skill,...profile,right,attempted,total:rows.length};
    });
    const attempted=skills.reduce((a,s)=>a+s.attempted,0), right=skills.reduce((a,s)=>a+s.right,0);
    const withAttempts=skills.filter(s=>s.attempted);
    const cmp=(a,b)=>a.right/a.attempted-b.right/b.attempted;
    const ordered=[...withAttempts].sort(cmp);
    const weakest=ordered[0]; const strongest=ordered.at(-1);
    const distinct=ordered.length>1&&cmp(weakest,strongest)!==0;
    const oneWeak=distinct&&!ordered.slice(1).some(other=>cmp(weakest,other)===0);
    const bestSkills=distinct?ordered.filter(skill=>cmp(skill,strongest)===0):[];
    const focus=weakest&&weakest.right<weakest.attempted?weakest:categories.harmony;
    let chapter=focus.chapter, recommendation=focus.tip;
    if(focus.skill==='rhythm'&&Array.isArray(rhythmAttempts)&&rhythmAttempts.some(Boolean)){
      const result=window.TM_PATCH_RHYTHM?.analyze(rhythmAttempts.filter(Boolean));
      if(result&&result.chapter!=='pulse'){chapter=result.chapter;recommendation=result.recommendation;}
    }
    if(focus.skill==='ear'){
      const firstMiss=deck.find(row=>row.skill==='ear'&&answerByTask.get(row.task)===false);
      if(firstMiss?.task.reference.length===1) chapter='notes';
      if(firstMiss?.task.reference.length===3) chapter='triads';
    }
    if(focus.skill==='harmony'){
      const firstMiss=deck.find(row=>row.skill==='harmony'&&answerByTask.get(row.task)===false);
      if(firstMiss&&(firstMiss.task.quality===''||firstMiss.task.quality==='m')){
        chapter='major-minor';
        recommendation=['Сравни мажор и минор от одной ноты. Найди на слух терцию, которая меняется на полутон.','Compare major and minor from the same root. Listen for the third changing by a semitone.'];
      }
    }
    const summary=[`С первой попытки: ${right} / ${attempted}`,`First try: ${right} / ${attempted}`];
    const praise=attempted===deck.length&&right===deck.length&&deck.length?
      (state.quickRun?['Четыре из четырёх с первого раза.','Four out of four on the first try.']:['Восемь из восьми с первого раза.','Eight out of eight on the first try.']) :
      ['Задание дня закончено.','Daily challenge complete.'];
    if(bestSkills.length&&strongest.right>0) {
      const stats = i=>bestSkills.map(skill=>`${skill.label[i].toLowerCase()} (${skill.right}/${skill.attempted})`).join(' · ');
      praise[0]=`В этом раунде получилось: ${stats(0)}.`;
      praise[1]=`Went well this round: ${stats(1)}.`;
    }
    const observation=oneWeak?[`В следующем заходе обрати внимание на «${weakest.label[0].toLowerCase()}» (${weakest.right}/${weakest.attempted}). Вывод только по этому короткому раунду.`,`On your next round, focus on ${weakest.label[1].toLowerCase()} (${weakest.right}/${weakest.attempted}). This is just one short round.`] :
      attempted&&right<attempted?['Есть промахи, но отдельного слабого навыка по этому короткому раунду не видно.','There were misses, but this short round doesn’t point to a single weak skill.']:null;
    return {praise,observation,chapter,recommendation,summary,skills};
  }
  function report(feedback,theoryURL,onTheoryClick) {
    return h('section',{className:'tm-daily-report','aria-label':t('Разбор по навыкам','Skill breakdown')},
      h('header',null,h('h3',null,t('Что проверили','What you practised')),h('p',null,t('Только первые ответы; исправления в эту строку не входят.','First attempts only; corrections do not count here.'))),
      h('div',{className:'tm-daily-report-grid'},...feedback.skills.map(skill=>h('a',{key:skill.skill,className:'tm-daily-skill','data-skill':skill.skill,href:theoryURL(skill.chapter).href,onClick:onTheoryClick,
        'aria-label':`${t(...skill.label)}: ${skill.right}/${skill.attempted}; ${t('открыть теорию','open theory')}`},
        h('span',{className:'tm-daily-skill-name'},h('b',{'aria-hidden':'true'},skill.symbol),t(...skill.label)),
        h('strong',null,skill.right,' / ',skill.attempted),
        h('span',{className:'tm-daily-skill-pips','aria-hidden':'true'},...Array.from({length:skill.total},(_,i)=>h('i',{key:i,'data-hit':i<skill.right?'yes':i<skill.attempted?'no':'not-attempted'}))),
        h('small',null,t('Проверено ','Attempted ')+skill.attempted+'/'+skill.total+' · '+t('Теория →','Theory →'))))));
  }
  window.TM_DAILY=Object.freeze({VERSION,COUNT,RANK_FROM,dayKey,validDay,seedFor,ranked,localBestKey,dayRecordKey,build,prompt,analyze,report});
})();
