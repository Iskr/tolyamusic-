// First-attempt feedback for the games that do not use a specialist analyzer.
// This module reads game data and never changes rounds, scoring, or retries.
(() => {
  const topics = {
    swing:{label:['Свинг','Swing'],tip:['Сравни ровные восьмые и свинг: нога держит тот же пульс, а «и» приходит позже.','Compare straight and swung eighths: the pulse stays steady and the offbeat comes later.']},
    consonance: { label:['Напряжение в созвучиях','Tension in chords'], tip:[
      'Сравни спокойную квинту и более напряжённый тритон. Лови не громкость, а то, как звуки держатся вместе.',
      'Compare the steadier fifth with the more tense tritone. Listen for how the pitches sit together, not how loud they are.',
    ]},
    bass: { label:['Бас под аккордом','Bass under a chord'], tip:[
      'Прослушай один аккорд с двумя басовыми нотами. Верх оставь прежним: так слышно, что меняется именно внизу.',
      'Play one chord over two different bass notes. Keep the upper notes the same so you can hear what changes below.',
    ]},
    cadences: { label:['Окончания фраз','Phrase endings'], tip:[
      'Сравни V → I и V → vi: начни с одного и того же аккорда и вслушайся только в последнюю смену.',
      'Compare V → I and V → vi: start from the same chord and listen closely to the final change.',
    ]},
    syncopation: { label:['Смещённые акценты','Off-beat accents'], tip:[
      'Отбивай четыре доли ногой, а руками прохлопай акценты между ними. Пульс оставь прежним.',
      'Tap four beats with your foot and clap the accents in between. Keep the pulse steady.',
    ]},
    'major-minor': { label:['Мажор и минор','Major and minor'], tip:[
      'Сравни мажор и минор от одной ноты. Вслушайся в терцию: это она меняется на полутон.',
      'Compare major and minor from the same root. Listen to the third: it changes by one semitone.',
    ]},
    tonality: { label:['Ноты в тональности','Notes in the key'], tip:[
      'Сначала найди опорную ноту и прослушай гамму. Потом сравни с ней одну спорную ноту: есть ли она в этом наборе?',
      'Find the tonal centre and listen to the scale first. Then compare one doubtful note: does that pitch belong to this set?',
    ]},
    notes: { chapter:'eq-basics', label:['Один опорный звук','A single reference note'], tip:[
      'Напой звук из образца, а потом сравни с ним варианты по одному. Здесь нужно узнать высоту, не название ноты.',
      'Hum the reference note, then compare each option with it in turn. Listen for the pitch; you don’t need to name it.',
    ]},
    intervals: { label:['Две ноты в образце','Two reference notes'], tip:[
      'Послушай две ноты образца отдельно и напой верхнюю. Потом проверь каждый вариант против обеих нот.',
      'Hear the two reference notes separately and hum the higher one. Then check each option against both notes.',
    ]},
    triads: { label:['Ноты трезвучия','Notes of a triad'], tip:[
      'Разложи трезвучие на три звука и прослушай их по очереди. Затем найди вариант, которого в этой тройке нет.',
      'Play a triad’s three notes one at a time, then identify the option that isn’t in that set.',
    ]},
    'chord-types': { label:['Состав аккордов','Chord tones'], tip:[
      'Проверь ноты по одной от основного тона. Если в аккорде четыре звука, отдельно проверь септиму, а не только трезвучие.',
      'Check each note from the root. If the chord has four notes, check the seventh as well as the triad.',
    ]},
    chordNames: { label:['Названия аккордов','Naming chords'], chapter:'chord-types', tip:[
      'Сначала определи трезвучие, потом проверь добавленную ноту. Так проще не перепутать похожие названия.',
      'Identify the triad first, then check any added note. That makes similar chord names easier to tell apart.',
    ]},
    chordMajor: { label:['Мажорные и минорные трезвучия','Major and minor triads'], chapter:'major-minor', tip:[
      'Найди основной тон и сравни среднюю ноту: четыре полутона до терции в мажоре, три в миноре.',
      'Find the root and check the middle note: the third is four semitones up in major and three in minor.',
    ]},
    intervalChain: { label:['Цепочка интервалов','Interval chain'], chapter:'intervals', tip:[
      'Проходи цепочку по одному интервалу: после каждого шага найди новую опору и только затем двигайся дальше.',
      'Take the chain one interval at a time: find the new starting point after each step before moving on.',
    ]},
    subdivision: { label:['Ритмические рисунки','Rhythm patterns'], tip:[
      'Сначала отбей четыре доли. На повторе раздели каждую на четыре шага и поймай, какие из них заняты.',
      'Tap the four beats first. On the replay, divide each into four steps and listen for which slots have hits.',
    ]},
    meter: { label:['Опора на долях','Beats as anchors'], tip:[
      'Оставь акценты на бочке. Прослушай один такт без баса и отметь, где бочка звучит, прежде чем добавлять ноты.',
      'Keep the accents with the kick. Listen to one bar without bass and mark the kick hits before adding notes.',
    ]},
  };
  const abTopics = new Set(['consonance','bass','cadences','syncopation','major-minor','tonality','chord-types','intervals','swing']);
  const configs = {
    ab: { chapter:'consonance', clean:['Ты верно сравнил все пары в этой серии.','You compared every pair in this round correctly.'],
      empty:['Сначала сравни хотя бы одну пару целиком.','Start by listening to at least one complete pair.'] },
    fake: { chapter:'notes', clean:['Ты каждый раз нашёл звук, которого не было в образце.','You found the sound that wasn’t in the reference each time.'],
      empty:['Начни с одной опорной ноты и двух вариантов.','Start with one reference note and two choices.'] },
    kill: { chapter:'tonality', clean:['На заданиях этого раунда ты не ошибся ни разу.','You got through the tasks in this round without a miss.'],
      empty:['Для разбора нужен хотя бы один проверенный ответ.','We need at least one checked answer for a review.'] },
    daily: { chapter:'subdivision', clean:['Сегодняшние ноты, ритм и гармония прошли без промахов.','Today’s notes, rhythm and harmony went without a miss.'],
      empty:['После первого ответа я смогу подсказать, что повторить.','After the first answer I can suggest what to revisit.'] },
  };
  const pair = (ru,en) => [ru,en];
  const localizedCount = (prefix,a,b) => prefix.map(text=>text+': '+a+'/'+b+'.');
  const isTask = (t) => t !== null && typeof t === 'object';
  const isPositive = (n) => Number.isInteger(n) && n > 0;
  function chosenTopic(game, kind, task) {
    if (game === 'ab') return abTopics.has(task?.theory) ? task.theory : null;
    if (kind === 'rhythm') return 'subdivision';
    if (kind === 'boss') return 'intervalChain';
    if (game === 'fake') {
      if (task?.reference?.length === 1) return 'notes';
      if (task?.reference?.length === 2) return 'intervals';
      if (task?.reference?.length === 3) return 'triads';
      return null;
    }
    if (task?.wide) return task.quality === '' || task.quality === 'm' ? 'chordMajor' : 'chordNames';
    if (task?.kind === 'Гамма' || task?.kind === 'Scale') return 'tonality';
    if (task?.kind === 'Аккорд' || task?.kind === 'Chord') {
      return task.play?.length === 3 ? 'triads' : 'chord-types';
    }
    return null;
  }
  function dedup(source, allowed, failuresOnly) {
    const seen = new Set();
    const out = [];
    const values = Array.isArray(source) ? source : source && typeof source.values === 'function' ? [...source.values()] : [];
    for (const value of values) {
      if (!isTask(value?.task) || !allowed.includes(value.kind) || seen.has(value.task)) continue;
      if (!failuresOnly && typeof value.ok !== 'boolean') continue;
      seen.add(value.task);
      out.push({kind:value.kind,task:value.task,ok:failuresOnly ? false : value.ok});
    }
    return out;
  }
  function attemptsFor(game, state, errors) {
    const allowed = game === 'ab' ? ['ab'] : game === 'daily' ? ['pick','rhythm'] : game === 'kill' ? ['pick','boss'] : ['pick'];
    const actual = dedup(state.patchAttempts,allowed,false);
    const misses = dedup(errors,allowed,true);
    const recorded = new Set(actual.map(row=>row.task));
    if (!actual.length && (game === 'ab' || game === 'daily') && isPositive(state.total)) {
      const deck = game === 'ab'
        ? (state.ab?.list || []).map(task=>({kind:'ab',task}))
        : (state.dq || []).map(row=>({kind:row.kind,task:row.task || row.target}));
      const failed = new Set(misses.map(row=>row.task));
      const inferred = deck.slice(0,state.total).filter(row=>isTask(row.task)).map(row=>({...row,ok:!failed.has(row.task)}));
      const known = new Set(inferred.map(row=>row.task));
      if (inferred.length) return {attempts:[...inferred,...misses.filter(row=>!known.has(row.task))],firstPass:true};
    }
    return {attempts:[...actual,...misses.filter(row=>!recorded.has(row.task))],firstPass:actual.length>0};
  }
  function choiceFeedback(game,state,errors) {
    const config = configs[game];
    const {attempts,firstPass} = attemptsFor(game,state,errors);
    const groups = new Map();
    for (const row of attempts) {
      const key = chosenTopic(game,row.kind,row.task);
      if (!key) continue;
      let bucket = groups.get(key);
      if (!bucket) { bucket={key,wrong:0,right:0}; groups.set(key,bucket); }
      if (row.ok) bucket.right++; else bucket.wrong++;
    }
    const buckets = [...groups.values()];
    const hardest = buckets.filter(b=>b.wrong).sort((a,b)=>
      b.wrong/(b.right+b.wrong+2)-a.wrong/(a.right+a.wrong+2) || b.wrong-a.wrong
    )[0];
    const strongest = buckets.filter(b=>b.right && b.key!==hardest?.key && b.right>=b.wrong).sort((a,b)=>
      b.right/(b.right+b.wrong+2)-a.right/(a.right+a.wrong+2) || b.right-a.right
    )[0];
    const successCount = firstPass ? attempts.filter(row=>row.ok).length : (isPositive(state.right) ? state.right : 0);
    const total = firstPass ? attempts.length : (isPositive(state.total) ? state.total : 0);
    const failed = attempts.filter(row=>!row.ok).length;
    const clean = total > 0 && failed === 0 && successCount === total && (game !== 'daily' || total === state.dq?.length);
    let praise;
    if (clean) praise=config.clean;
    else if (strongest) {
      const label=topics[strongest.key].label;
      praise=pair(`Хорошо получилось здесь: ${label[0].toLowerCase()}, ${strongest.right}/${strongest.right+strongest.wrong} с первой попытки.`,
        `${label[1]} went well: ${strongest.right}/${strongest.right+strongest.wrong} on the first try.`);
    } else if (successCount) {
      praise = firstPass
        ? pair(`С первой попытки получилось ${successCount}/${total}.`,`You got ${successCount}/${total} on the first try.`)
        : pair(`Верных ответов в раунде: ${successCount}.`,`Correct answers in this round: ${successCount}.`);
    } else if (failed) praise=pair('Теперь понятно, с чего начать повторение.','Now we have a starting point for practice.');
    else praise=config.empty;
    let observation=null;
    if (hardest) {
      const label=topics[hardest.key].label;
      observation = firstPass
        ? pair(`${label[0]}: с первой попытки не вышло ${hardest.wrong}/${hardest.right+hardest.wrong}.`,
          `${label[1]}: ${hardest.wrong}/${hardest.right+hardest.wrong} missed on the first try.`)
        : pair(`${label[0]}: задания с промахом в этом раунде — ${hardest.wrong}.`,
          `${label[1]}: ${hardest.wrong} tasks with a miss in this round.`);
    }
    // Pick a chapter the player actually encountered, even on a clean run.
    const focus = topics[hardest?.key || strongest?.key || buckets[0]?.key || config.chapter];
    let chapter=focus.chapter || hardest?.key || strongest?.key || buckets[0]?.key || config.chapter;
    let recommendation=focus.tip;
    if (game==='daily' && hardest?.key==='subdivision' && Array.isArray(state.rhythmAttempts) && state.rhythmAttempts.length) {
      const rhythm=window.TM_PATCH_RHYTHM?.analyze(state.rhythmAttempts.filter(Boolean));
      if (rhythm && rhythm.chapter!=='pulse') {
        chapter=rhythm.chapter;
        recommendation=rhythm.recommendation;
      }
    }
    const summary=total ? localizedCount(firstPass ? pair('С первого раза','First tries') : pair('Верно','Correct'),successCount,total) : null;
    return {praise,observation,recommendation,chapter,summary};
  }

  const levelIds=['kick','move','synco','choose','fix'];
  function metricsFor(ev) {
    const chips=Array.isArray(ev?.chips) ? ev.chips : [];
    const get=pattern=>{
      for (const chip of chips) {
        if (typeof chip !== 'string') continue;
        const match=pattern.exec(chip);
        if (match) return Number(match[1]);
      }
      return null;
    };
    return {
      kick:get(/^(?:Бочка|Kick)\s+(\d+)\s*\/\s*\d+$/i),
      kickMax:get(/^(?:Бочка|Kick)\s+\d+\s*\/\s*(\d+)$/i),
      notes:get(/^(?:Нот|Notes)\s+(\d+)$/i),
      between:get(/^(?:Между|Between)\s+(\d+)$/i),
      off:get(/^(?:На «и»|On [“"]and[”"])\s+(\d+)$/i),
      rest:get(/^(?:Пауза|Rest)\s+(\d+)$/i),
    };
  }
  function bassFeedback(state) {
    const bass=state.bass || {};
    const level=state.bassLevelSpec?.L?.id || levelIds[state.bassLevel] || 'kick';
    const entries=Array.isArray(bass.results) ? [...bass.results] : [];
    if (Number.isInteger(bass.ri) && bass.ri>=0 && bass.ri<20 && bass.first && !entries[bass.ri]) entries[bass.ri]=bass.first;
    const assessed=entries.flatMap((ev,i)=>typeof ev?.pts==='number' && ['great','ok','try'].includes(ev.v) ? [{i,ev,m:metricsFor(ev)}] : []);
    if (!assessed.length) return {
      praise:pair('Сначала проверь один басовый рисунок.','Check a bass pattern first.'),
      observation:null,recommendation:topics.meter.tip,chapter:'bass-groove',summary:null,
    };
    const great=assessed.filter(x=>x.ev.v==='great').length;
    const best=[...assessed].sort((a,b)=>b.ev.pts-a.ev.pts)[0];
    const weak=[...assessed].filter(x=>x.ev.v!=='great').sort((a,b)=>a.ev.pts-b.ev.pts)[0];
    let praise=pair('Первый вариант уже есть: его можно сравнить с исходным лупом.','You’ve made a first choice. Now compare it with the original loop.');
    if (great===assessed.length) praise=pair('Все проверенные рисунки попали в цель этого уровня.','Every checked groove met this level’s goal.');
    else if (best.m.kick && best.m.kick===best.m.kickMax && level!=='synco') praise=pair(
      `В рисунке ${best.i+1} бас поддержал каждый удар бочки.`,
      `In pattern ${best.i+1}, the bass backed every kick hit.`,
    );
    else if (best.m.off>=2 && level==='synco') praise=pair(
      `В рисунке ${best.i+1} получилось поставить бас между долями.`,
      `In pattern ${best.i+1}, you placed the bass between the beats.`,
    );
    else if (best.ev.v==='ok' || best.ev.v==='great') praise=pair(
      `Рисунок ${best.i+1} работает: не начинай его с нуля, меняй по одной ноте.`,
      `Pattern ${best.i+1} works. Keep it and change just one note at a time.`,
    );
    let chapter=level==='kick' || level==='fix' ? 'meter' : (level==='synco' || level==='choose' ? 'syncopation' : 'subdivision');
    let recommendation=topics[chapter].tip;
    let observation=null;
    if (weak) {
      const {m}=weak;
      const k=weak.i+1;
      if (m.notes===0) {
        observation=pair(`В рисунке ${k} басовых нот пока нет.`,`Pattern ${k} has no bass notes yet.`);
        recommendation=level==='synco' ? pair(
          'Поставь две ноты на «и» между долями. Остальные клетки пока оставь пустыми.',
          'Put two notes on the “ands” between beats. Leave the other slots empty for now.',
        ) : topics[chapter].tip;
      } else if (m.notes>5 && level!=='kick') {
        observation=pair(`В рисунке ${k} занято ${m.notes} из 8 шагов: мало пауз.`,`Pattern ${k} uses ${m.notes} of 8 steps, leaving little space.`);
        chapter='subdivision';
        recommendation=pair('Убери две соседние ноты и снова послушай луп. Сравни, стало ли легче услышать барабаны.', 'Remove two neighbouring notes and listen to the loop again. Are the drums easier to hear?');
      } else if (level==='synco' && m.off!==null && m.off<2) {
        observation=pair(`В рисунке ${k} нот на «и»: ${m.off}.`,`Bass notes on the “and” in pattern ${k}: ${m.off}.`);
        chapter='syncopation';
        recommendation=pair('Найди две клетки на «и» и поставь бас туда. Сравни с вариантом, где тот же бас играет прямо на долю.', 'Put bass notes on two “ands”. Compare that with the same notes landing directly on the beats.');
      } else if (m.kick!==null && m.kickMax>0 && m.kick < m.kickMax && (level==='kick' || (level!=='synco' && m.kick/m.kickMax<.5))) {
        observation=pair(`В рисунке ${k} бас совпал с бочкой ${m.kick}/${m.kickMax} раз.`,`In pattern ${k}, the bass met the kick on ${m.kick}/${m.kickMax} hits.`);
        chapter='meter';
        recommendation=topics.meter.tip;
      } else if (level==='kick' && m.notes>m.kick && m.kick!==null) {
        observation=pair(`В рисунке ${k} некоторые ноты баса стоят без бочки.`,`Some bass notes in pattern ${k} land without a kick.`);
        recommendation=pair('На этом уровне задача на точное совпадение. Оставь бас только на тех шагах, где звучит бочка.', 'This level asks for an exact match. Keep bass notes only on the steps with a kick.');
      } else if ((level==='move'||level==='choose') && m.between===0) {
        observation=pair(`В рисунке ${k} бас не заходит в паузы между ударами барабанов.`,`In pattern ${k}, the bass never fills a gap between drum hits.`);
        chapter='syncopation';
        recommendation=pair('Оставь опору на бочке и послушай, что делает одна дополнительная нота на «и».', 'Keep the anchor on the kick and listen to what one extra bass note on the “and” does.');
      } else if (m.notes!==null && m.kick!==null && m.kickMax>0) {
        observation=pair(`Рисунок ${k}: нот баса — ${m.notes}, совпадений с бочкой — ${m.kick}/${m.kickMax}.`,
          `Pattern ${k}: ${m.notes} bass notes and ${m.kick}/${m.kickMax} kick hits matched.`);
      }
    }
    if (great===assessed.length && level==='kick') {
      chapter='subdivision';
      recommendation=pair('Оставь бас на бочке и добавь одну восьмую между ударами. Сравни, появилось ли движение.', 'Keep the bass on the kick and add one eighth note between hits. Listen for the change in movement.');
    }
    return {praise,observation,recommendation,chapter:'bass-groove',
      summary:localizedCount(pair('Отличных рисунков','Great grooves'),great,assessed.length)};
  }
  function analyze(game,state={},errors=[]) {
    if (game==='bass') return bassFeedback(state || {});
    if (!Object.hasOwn(configs,game)) return null;
    return choiceFeedback(game,state || {},errors);
  }
  window.TM_PATCH_MORE=Object.freeze({analyze});
})();
