/* Quick-round content. Keep old shared links on their original generators. */
(() => {
  const TM = window.TM;
  const levels = ['easy','mid','hard'];
  const tier = d => Math.max(0,levels.indexOf(d));
  const tr = (ru,en) => window.TM_LANG==='en' ? en : ru;
  const label = midi => TM.PC_NAMES[midi%12];
  const storeKey = game => 'tm_questions_v5_'+game;
  function history(game) {
    try {const v=JSON.parse(localStorage.getItem(storeKey(game)));return Array.isArray(v)?v:[];} catch {return [];}
  }
  function remember(game,key,limit=32) {
    try {localStorage.setItem(storeKey(game),JSON.stringify([key,...history(game).filter(x=>x!==key)].slice(0,limit)));} catch {}
  }
  function draw(r,bank,key,seen=new Set(),recent=[]) {
    const current=bank.filter(x=>!seen.has(key(x)));
    if (!current.length) throw Error('Round exhausted its question bank');
    const fresh=current.filter(x=>!recent.includes(key(x)));
    return fresh.length ? TM.pick(r,fresh) : current.reduce((a,b)=>recent.indexOf(key(a))>recent.indexOf(key(b)) ? a : b);
  }
  function fromGenerator(r,gen,key,seen,recent) {
    const bank=new Map();
    for(let i=0;i<32;i++) {const x=gen(); if(x)bank.set(key(x),x);}
    return draw(r,[...bank.values()],key,seen,recent);
  }
  const roots = [48,49,50,51,52,53,54,55,56,57,58,59];
  function odd(r,d,index,seen,recent) {
    const k=tier(d);
    const molds=[
      [[[0],[7,12]],[[0,7],[3,12]],[[0,4],[7,12]],[[0,7,12],[4,9]]],
      [[[0,4,2,7,4,2],[3,5]],[[0,3,5,7,5,3],[2,8]],[[0,2,5,7,5,2],[4,9]],[[0,5,9,7,5,2],[8,11]],[[0,7,4,2,4,7],[5,8]]],
      [[[0,15,7,22,12,10],[9,19]],[[0,16,7,23,12,11],[10,19]],[[0,15,6,22,12,10],[7,18]],[[0,16,8,23,12,11],[7,20]],[[0,17,7,22,12,10],[6,19]]]
    ][k];
    const bank=molds.flatMap(([steps,traps],m)=>roots.flatMap(root=>traps.map(out=>({m,reference:steps.map(s=>s+root+12),outside:root+12+out}))));
    const key=x=>'odd:'+x.reference.join(',')+':'+x.outside;
    // Rotate the musical pattern as well as the pitch so every round teaches something different.
    const {reference,outside}=draw(r,bank.filter(x=>x.m===index%molds.length),key,seen,recent);
    const options=TM.shuffle(r,[...TM.shuffle(r,[...new Set(reference)]).slice(0,3),outside]).map((midi,i)=>({name:tr('Звук ','Sound ')+(i+1),midi,pc:midi%12,correct:midi===outside}));
    const names=reference.map(label).join(' · ');
    const right=options.find(x=>x.correct);
    return {type:'pick',level:k+1,reference,outside,label:names,options,play:reference.map(n=>n%12),
      bankKey:key({reference,outside}),kind:tr('Слушай и сравнивай','Listen and compare'),
      question:tr('Какого звука не было в образце?','Which sound is missing from the example?'),
      explain:tr(right.name+' ('+label(outside)+') отсутствует в образце: '+names,right.name+' ('+label(outside)+') is outside the example: '+names)};
  }
  const rhythmBank = [
    ['x...','....','x.x.','..x.'],
    ['x.x.','x..x','.x..','..x.','....','xx..','x...'],
    ['.x.x','x.xx','..xx','xx.x','xxx.','.xx.','...x','x..x']
  ].map((cells,k)=>cells.flatMap(a=>cells.flatMap(b=>cells.flatMap(c=>cells.map(d=>a+b+c+d)))).filter(s=>{
    const beats=[...s].flatMap((x,i)=>x==='x'?[i]:[]);
    if(k===0)return s[0]==='x' && beats.length>=3 && beats.length<=5 && !beats.some(i=>i%2);
    if(k===1)return s[0]==='x' && beats.length>=4 && beats.length<=8 && beats.filter(i=>i%2).length===1;
    return beats.length>=6 && beats.length<=10 && beats.filter(i=>i%2).length>=3;
  }));
  const meters={
    straight:{label:'4/4',pulses:4,parts:4,swing:false,division:'1/16'},
    three:{label:'3/4',pulses:3,parts:4,swing:false,division:'1/16'},
    six:{label:'6/8',pulses:2,parts:3,swing:false,division:'1/8'},
    five:{label:'5/4',pulses:5,parts:2,swing:false,division:'1/8'},
    swing:{label:'4/4',pulses:4,parts:2,swing:true,division:'1/8'},
    swingThree:{label:'3/4',pulses:3,parts:2,swing:true,division:'1/8'}
  };
  const measure=(p)=>meters[p?.meter]||meters.straight;
  const pulseOffset=(step,m)=>Math.floor(step/m.parts)+(m.swing && step%m.parts===1 ? 2/3 : (step%m.parts)/m.parts);
  const rhythmKey=p=>(p.meter&&p.meter!=='straight'?'r:'+p.meter+':':'r:')+p.map(Number).join('');
  const alternateRhythm = Object.fromEntries(Object.entries(meters).filter(([id])=>id!=='straight').map(([id,m])=>{
    const len=m.pulses*m.parts;
    const bank=Array.from({length:2**len},(_,i)=>i).filter(i=>{
      const hits=Array.from({length:len},(_,j)=>j).filter(j=>i&(1<<j));
      return hits.length>=Math.max(3,Math.floor(m.pulses/2))&&hits.length<=Math.min(7,len-1)
        && hits.some(j=>j%m.parts===0)&&hits.some(j=>j%m.parts!==0);
    }).map(i=>Object.assign(Array.from({length:len},(_,j)=>!!(i&(1<<j))),{meter:id}));
    return [id,bank];
  }));
  // Easy patterns already use only the even sixteenth slots. Display those
  // same hits as eighths, using the first two beats for the warm-up.
  const beginner = ['duple','duplePlus','commonEighths'];
  const eighths = [...new Set(rhythmBank[0].map(s=>s.replace(/(.)./g,'$1')))];
  beginner.forEach((id,index)=>{
    const pulses=index===2?4:2;
    meters[id]={label:pulses+'/4',pulses,parts:2,swing:false,division:'1/8'};
    const bars=[...new Set(eighths.map(s=>s.slice(0,pulses*2)))];
    alternateRhythm[id]=bars.filter(s=>{
      const hits=s.split('x').length-1;
      return index===2 ? hits>=4 && s.slice(4).includes('x') : hits===index+2;
    }).map(s=>Object.assign(Array.from(s,x=>x==='x'),{meter:id}));
  });
  function meterOrder(r,d,gradual=true) {
    if(d==='easy' && gradual)return beginner.slice();
    return d==='hard'?TM.shuffle(r,['six','five','swingThree']):d==='mid'?['straight',...TM.shuffle(r,['three','swing'])]:['straight','straight','straight'];
  }
  function rhythm(r,d,seen=new Set(),recent=[],id='straight') {
    if(id!=='straight')return Object.assign(draw(r,alternateRhythm[id],rhythmKey,seen,recent).slice(),{meter:id});
    const k=tier(d);
    const s=draw(r,rhythmBank[k],x=>'r:'+x.replace(/x/g,'1').replace(/\./g,'0'),seen,recent);
    return Array.from(s,x=>x==='x');
  }
  // Returns the same judgement on the same pair no matter which side it lands on.
  function ab(g,r,d,seen=new Set(),recent=[]) {
    const k=tier(d);
    const hit=(t,n,dur=1.2,v=.1)=>g.keys(n,t,dur,v);
    const chord=(t,root,ivs,dur=1.2)=>ivs.forEach(i=>hit(t,root+i,dur));
    const phrase=(t,root,notes,pace=.29)=>{notes.forEach((n,i)=>hit(t+i*pace,root+n,.32));return notes.length*pace+.35;};
    const tri=(ivs,base)=> (t,root)=>{chord(t,root+12,ivs,1.3);g.bassN(root-12+base,t,1.3);return 1.5;};
    const line=(ivs,notes)=> (t,root)=>{chord(t,root+12,ivs,2.7);g.bassN(root-12,t,2.7);return phrase(t,root+24,notes);};
    const sequence=(steps)=> (t,root)=>{steps.forEach(([n,ivs,b],i)=>{const at=t+.68*i;chord(at,root+12+n,ivs,i===steps.length-1?1.2:.62);g.bassN(root-12+b,at,i===steps.length-1?1.2:.62);});return .68*(steps.length-1)+1.4;};
    const beat=(p,hatShift=0)=> (t,root)=>{
      for(let i=0;i<16;i++){const at=t+i*.135;if(i%4===0)g.kick(at);if((i+hatShift)%2===0)g.hat(at,.1);if(p.includes(i))chord(at,root+12,[0,4,7],.19);}
      return 2.35;
    };
    const M=[0,4,7],m=[0,3,7],S=[0,5,7],V=[0,4,7,10],D=[0,3,6],m7=[0,3,7,10],M7=[0,4,7,11];
    const melody = (kind,yes) => (t,root) => {
      const phraseId=(root-48)%4;
      const shapes=[[0,2,4,0,4,2,0,4],[4,2,0,2,4,0,4,2],[0,4,2,4,0,2,4,0],[2,4,0,4,2,0,2,4]];
      const ns=shapes[phraseId].slice();
      if(kind==='pitches'){ns.splice(0,8,...[...new Set(ns)],...ns.slice(0,5));if(yes){ns[5]=7;ns[7]=9;}}
      if(kind==='wrong' && !yes){ns[5]=6;}
      for(let i=0;i<4;i++){g.kick(t+i*.48);g.hat(t+i*.48,.065);}
      if(kind==='wrong')chord(t,root+12,M,1.9);
      ns.forEach((n,i)=>hit(t+i*.24+(kind==='swing'&&yes&&i%2?.075:0),root+24+n,.16,kind==='accents'&&yes?(i%4===0?.145:.065):.1));
      return 2.03;
    };
    const identify = (quality,yes) => (t,root) => {
      const pre=[[0,M,0],[5,M,5],[9,m,9],[7,M,7]][(root-48)%4];
      const alt=quality===S?M:quality===D?m:quality===aug?M:quality===sus2?S:M;
      return sequence([pre,[7,yes?quality:alt,7],[0,M,0]])(t,root);
    };
    const aug=[0,4,8],sus2=[0,2,7];
    const rules=[
      [
        ['minor','major-minor','Какой из двух аккордов минорный?','Which chord is minor?',tri(m,0),tri(M,0),'В минорном аккорде от основного звука до терции три полутона, в мажорном четыре.','A minor chord has three semitones to its third; a major chord has four.'],
        ['bass','bass','Где бас играет основной тон аккорда?','Where does the bass play the chord root?',tri(M,0),tri(M,1),'Аккорд не меняется. В другом варианте бас на полутон выше основного звука.','The chord stays the same. In the other version the bass is a semitone above its root.'],
        ['suspension','consonance','Где аккорд звучит подвешенно, без мажорной терции?','Where does the chord sound suspended, without its major third?',tri(S,0),tri(M,0),'В sus4 терцию заменяет кварта. Сравни средние звуки.','In a sus4 the fourth replaces the third. Compare the middle notes.'],
        ['finish','cadences','Какая мелодия возвращается к начальной ноте?','Which melody returns to its first note?',(t,r)=>phrase(t,r+12,[0,2,4,7,4,2,0]),(t,r)=>phrase(t,r+12,[0,2,4,7,4,2,2]),'Только в одном варианте первая и последняя ноты совпадают.','Only one version starts and finishes on the same note.'],
        ['pulse','syncopation','Где аккорды звучат вместе с бочкой?','Where do the chords land with the kick?',beat([0,4,8,12]),beat([2,6,10,14]),'Там, где удары совпадают, аккорды идут прямо по долям.','Where the hits line up, the chords land directly on the beat.'],
        ['diminished','consonance','Какое трезвучие звучит более напряжённо?','Which triad has more tension?',tri(D,0),tri(m,0),'В уменьшённом трезвучии вместо чистой квинты тритон.','The diminished triad replaces the perfect fifth with a tritone.']
      ],
      [
        ['out','tonality','Какая мелодия целиком остаётся в мажорной гамме?','Which melody stays in the major scale?',line(M,[0,2,4,7,9,7,4]),line(M,[0,2,4,7,8,7,4]),'Здесь слышна разница между шестой ступенью мажора и пониженной шестой.','Listen for the difference between the major sixth and the lowered sixth.'],
        ['inversion','bass','Где в басу терция, а не основной тон?','Where does the bass play the third rather than the root?',tri(m,3),tri(m,0),'Верхние ноты одинаковые. Первое обращение слышно по тому, что внизу терция.','The upper notes stay the same. In first inversion the third is in the bass.'],
        ['rhythm','syncopation','Где аккорды чаще звучат между основными ударами?','Where do the chords land between the main beats more often?',beat([0,3,6,10,12]),beat([0,4,7,8,12]),'Оба рисунка отходят от долей, но только в одном между ними звучат три акцента.','Both patterns leave the beat, but only one has three offbeat accents.'],
        ['landing','cadences','Где последнее созвучие возвращает к тонике?','Where does the last chord bring you back to the tonic?',sequence([[0,M,0],[5,M,5],[7,M,7],[0,M,0]]),sequence([[0,M,0],[5,M,5],[7,M,7],[9,m,9]]),'Слушай последний бас: V → I возвращает домой, V → VI уходит в сторону.','Follow the final bass: V–I returns home; V–vi takes a detour.'],
        ['seventh','chord-types','Где к трезвучию добавили септиму?','Which triad has a seventh added?',tri(m7,0),tri(m,0),'У минорного септаккорда есть ещё один звук: малая септима.','The minor seventh chord has an extra note: the minor seventh.'],
        ['resolution','consonance','Где подвешенный аккорд разрешается в мажор?','Where does the suspended chord resolve into major?',sequence([[0,S,0],[0,M,0]]),sequence([[0,M,0],[0,S,0]]),'В разрешении верхний голос на четвёртой ступени спускается к мажорной терции.','In the resolution, scale degree four falls to the major third.']
      ],
      [
        ['seventh-dist','chord-types','Где слышен доминантсептаккорд, а не maj7?','Which is a dominant seventh rather than maj7?',tri(V,0),tri(M7,0),'Верхняя нота у 7 на полутон ниже, чем у maj7. У 7 терция и септима образуют тритон.','The top note of 7 is a semitone below maj7. The third and seventh in 7 make a tritone.'],
        ['half','cadences','Где последовательность заканчивается на доминанте?','Which sequence ends on the dominant?',sequence([[0,M,0],[9,m,9],[5,M,5],[7,V,7]]),sequence([[0,M,0],[9,m,9],[7,V,7],[5,M,5]]),'На доминанте слышится вопрос: последний бас стоит на пятой ступени, а тритон ещё не разрешён.','The dominant sounds like a question: the bass sits on degree five and the tritone has not resolved.'],
        ['leading','bass','Где бас перед последним аккордом подходит к тонике снизу на полутон?','Where does the bass approach the tonic from a semitone below?',sequence([[0,M,0],[5,M,5],[7,V,11],[0,M,0]]),sequence([[0,M,0],[5,M,5],[7,V,7],[0,M,0]]),'Ищи движение VII → I в басу. Сами аккорды в обоих вариантах одинаковые.','Listen for bass motion from degree seven to one. The chords themselves stay the same.'],
        ['dor','tonality','В какой мелодии над минорным аккордом звучит дорийская повышенная шестая?','Which melody over the minor chord has the raised Dorian sixth?',line(m,[0,2,3,5,7,9,7,5]),line(m,[0,2,3,5,7,8,7,5]),'У дорийского лада шестая на полутон выше, чем у натурального минора.','The Dorian sixth is a semitone above the natural minor sixth.'],
        ['anticipate','syncopation','Где аккорд чуть опережает третью долю?','Where does the chord slightly anticipate beat three?',beat([0,4,7,12]),beat([0,4,8,12]),'Разница всего в одном ударе: он звучит за одну шестнадцатую до третьей доли.','Only one hit changes: it lands a sixteenth before beat three.'],
        ['inner','consonance','Где при переходе в мажор терция поднимается на полутон?','Where does the third rise a semitone into major?',sequence([[0,m,0],[0,M,0]]),sequence([[0,S,0],[0,M,0]]),'Из минора в мажор терция идёт вверх на полутон. Из sus4 в мажор кварта идёт вниз.','From minor to major the third rises a semitone. From sus4 to major the fourth falls.']
      ]
    ][k];
    const extras=[
      [
        ['repeat','intervals','Где один звук повторяется, не меняясь?','Which version repeats one pitch?',(t,r)=>phrase(t,r+12,[0,0,0,0,0,0]),(t,r)=>phrase(t,r+12,[0,2,0,2,0,2]),'Ритм одинаковый, но во втором рисунке есть два разных звука.','The rhythm is the same, but the other pattern uses two pitches.'],
        ['up','intervals','Какая мелодия идёт вверх?','Which melody goes up?',(t,r)=>phrase(t,r+12,[0,2,4,7]),(t,r)=>phrase(t,r+12,[7,4,2,0]),'Сравни первую и последнюю ноты: в восходящей фразе последняя выше.','Compare the first and last notes: the last note is higher in the rising phrase.'],
        ['oct','intervals','Где вторая нота на октаву выше первой?','Where is the second note an octave above the first?',(t,r)=>phrase(t,r+12,[0,12,0,12]),(t,r)=>phrase(t,r+12,[0,7,0,7]),'Октава: та же нота выше на 12 полутонов. В другом варианте звучит квинта.','An octave is the same pitch name twelve semitones higher. The other option is a fifth.']
      ],
      [
        ['flat','tonality','Где повтор той же мелодии содержит ноту вне гаммы?','Which version contains a note outside the scale?',melody('wrong',false),melody('wrong',true),'На «три-и» звучит повышенная четвёртая ступень. В обычной мажорной гамме её нет.','On the and of beat three, the raised fourth falls outside the major scale.'],
        ['pocket','syncopation','Где на конце такта есть подводка к новому «раз»?','Which pattern adds a pickup before beat one?',beat([0,4,8,15]),beat([0,4,8,12]),'Удар на последней шестнадцатой подталкивает к началу следующего такта.','A hit on the last sixteenth leads into the next bar.'],
        ['sus-mid','chord-types','В какой последовательности в середине слышен sus4?','Which sequence has a sus4 in the middle?',identify(S,true),identify(S,false),'В среднем аккорде кварта вместо терции. В другом варианте обычное мажорное трезвучие.','The middle chord uses a fourth instead of a third. The other version has a major triad.']
      ],
      [
        ['accents','syncopation','Где у той же мелодии есть акценты громкостью?','Where does the same melody have accents in volume?',melody('accents',true),melody('accents',false),'Ноты и ритм одинаковые. В ответе отдельные ноты громче, поэтому внутри фразы слышны опорные точки.','Pitches and timing are the same. In the answer, louder notes give the phrase points of emphasis.'],
        ['swing','swing','В какой версии мелодия играется со свингом?','Which version has swing?',melody('swing',true),melody('swing',false),'Ноты между долями чуть запаздывают: пара восьмых звучит «длинная — короткая», а не поровну.','The offbeat notes fall later, making the two eighth notes feel long–short rather than even.'],
        ['distinct','intervals','В какой мелодии больше разных нот, если повторы считать один раз?','Which melody has more distinct pitches, counting repeats only once?',melody('pitches',true),melody('pitches',false),'В обеих фразах по восемь нот с повторами. В ответе пять разных высот, в другой только три.','Both phrases play eight notes including repeats. One uses five distinct pitches and the other only three.'],
        ['sus-hard','chord-types','В какой последовательности в середине слышен sus2, а не sus4?','Which sequence has a sus2 rather than sus4 in the middle?',identify(sus2,true),identify(sus2,false),'У sus2 вместо терции секунда. У sus4 вместо терции кварта.','A sus2 replaces the third with a second; sus4 replaces it with a fourth.'],
        ['dim-hard','chord-types','Где посередине прозвучало уменьшённое трезвучие?','Where do you hear a diminished triad in the middle?',identify(D,true),identify(D,false),'Квинта в уменьшённом трезвучии на полутон ниже, чем в минорном.','A diminished triad lowers the fifth of a minor triad by a semitone.'],
        ['aug-hard','chord-types','Где посередине прозвучало увеличенное трезвучие?','Where do you hear an augmented triad in the middle?',identify(aug,true),identify(aug,false),'Квинта в увеличенном трезвучии на полутон выше, чем в мажорном.','An augmented triad raises the fifth of a major triad by a semitone.'],
        ['wrong-hard','tonality','В какой мелодии одна нота вышла из гаммы?','Which melody contains one note outside the scale?',melody('wrong',false),melody('wrong',true),'Отличается только один звук: повышенная четвёртая ступень не входит в эту мажорную гамму.','Just one note changes: the raised fourth is not part of this major scale.']
      ]
    ][k];
    const song = (kind) => (t,root)=>{
      const v=(root-48)%4;
      const easy=[[0,4,0,4,0,4,0,4],[4,2,4,2,4,2,4,2],[0,2,0,2,0,2,0,2],[7,4,7,4,7,4,7,4]][v];
      const busy=[[0,2,4,7,9,7,4,2],[4,7,9,7,5,4,2,0],[0,4,7,9,7,5,4,2],[7,4,5,2,4,5,2,0]][v];
      const offsets=kind==='busy'?[0,.16,.49,.79,1,1.35,1.56,1.8]:[0,.25,.5,.75,1,1.25,1.5,1.75];
      chord(t,root+12,M,2.1);
      const notes=kind==='busy'?busy:kind==='hook'?easy:busy;
      notes.forEach((n,i)=>hit(t+offsets[i],root+(kind==='high'?48:24)+n,.21));
      return 2.25;
    };
    const register=[['Регистр: та же мелодия на две октавы выше','Register: the same melody two octaves higher'],['Тембр: поменялся инструмент','Timbre: the instrument changed'],['Ноты: в мелодии появился звук вне тональности','Pitch: a note outside the key appeared'],['Порядок: те же ноты переставили','Order: the same notes were reordered']];
    const hookWhy=[['Короткий мотив повторяется, и ритм ровнее','A short motif repeats and the rhythm is steadier'],['Аккомпанемент стал громче','The accompaniment is louder'],['Поменялась тональность','The key changed'],['Бас пропал из аранжировки','The bass disappeared']];
    const verseWhy=[['Ритм менее предсказуем, фраза не повторяется буквально','The rhythm is less predictable and the phrase does not repeat literally'],['Мелодия стала на октаву выше','The melody is an octave higher'],['Поменялись аккорды','The chords changed'],['Оба раза сыгран один и тот же рисунок','Both versions play the same pattern']];
    const bonds=k===1?[
      ['hook-link','tonality','Для припева нужен хук, который легко подпеть. Какой вариант выберешь?','The chorus needs a hook people can sing back. Which version fits?',
        song('hook'),song('busy'),'Здесь работает повтор короткого мотива и ровный ритм.','The short, repeated motif and steady rhythm make the hook.', ['Что делает этот вариант легче для подпевания?','What makes this version easier to sing along with?',hookWhy]],
      ['verse-link','syncopation','Для куплета нужен более разговорный ритм и менее предсказуемая мелодия. Какой вариант подходит?','The verse needs more speech-like timing and a less predictable melody. Which version fits?',
        song('busy'),song('hook'),'Слушай неровные интервалы между вступлениями нот и то, как фраза меняется.','Notice the uneven gaps between notes and how the phrase develops.', ['Какой признак ты услышал?','What did you hear?',verseWhy]],
      ['register-link','intervals','В каком варианте мелодия звучит слишком высоко относительно того же аккомпанемента?','In which version is the melody noticeably higher over the same backing?',
        song('high'),song('normal'),'Обе мелодии в тональности. Поменялся только регистр: те же звуки поднялись на две октавы.','Both phrases are in key. Only the register changed: the same notes went up two octaves.', ['Что именно изменилось?','What exactly changed?',register]]
    ]:[];
    const all=[...rules,...extras];
    const fresh=all.filter(([id])=>!recent.slice(0,6).some(x=>x.startsWith('ab:'+id+':')));
    const previous=all.filter(x=>!fresh.includes(x));
    const recentBond=bonds.filter(([id])=>!recent.slice(0,6).some(x=>x.startsWith('ab:'+id+':')));
    const linked=bonds.length ? TM.pick(r,recentBond.length?recentBond:bonds) : null;
    const selected=[...TM.shuffle(r,fresh),...TM.shuffle(r,previous)].slice(0,linked?5:6);
    if(linked)selected.splice(2+Math.floor(r()*3),0,linked);
    return selected.map(([id,theory,ru,en,yes,no,why,whyEn,bond])=>{
      const motif=draw(r,roots.map(root=>({root})),x=>'ab:'+id+':'+x.root,seen,recent);
      const bankKey='ab:'+id+':'+motif.root;
      seen.add(bankKey);
      const right=r()<.5?'A':'B';
      const a=t=>yes(t,motif.root), b=t=>no(t,motif.root);
      const follow=bond?{q:tr(bond[0],bond[1]),options:TM.shuffle(r,bond[2].map(([ru,en],i)=>({label:tr(ru,en),correct:i===0})))}:null;
      return {bankKey,q:tr(ru,en), theory,follow,A:right==='A'?a:b,B:right==='B'?a:b,correct:right,
        explain:tr('Ответ '+(right==='A'?'А':'Б')+'. '+why,'Answer '+right+'. '+whyEn)};
    });
  }
  window.TM_QUESTIONS={tier,history,remember,draw,fromGenerator,odd,rhythm,measure,meterOrder,pulseOffset,rhythmKey,ab,rhythmCounts:rhythmBank.map(b=>b.length)};
})();
