// Patch's Rhythm Bomb feedback. Each record must be the player's first checked
// grid for that pattern, before the game highlights mistakes or permits a retry.
(() => {
  const positions = [
    { key:'first', chapter:'meter', ru:'на первой доле (главной опоре)', en:'on beat one (the main accent)' },
    { key:'second', chapter:'meter', ru:'на второй доле (слабой в счёте 4/4)', en:'on beat two (a weak beat in 4/4)' },
    { key:'third', chapter:'meter', ru:'на третьей доле (второй опоре)', en:'on beat three (the secondary accent)' },
    { key:'fourth', chapter:'meter', ru:'на четвёртой доле (слабой в счёте 4/4)', en:'on beat four (a weak beat in 4/4)' },
    { key:'ands', chapter:'subdivision', ru:'на «и» между долями', en:'on the “ands” between beats' },
    { key:'sixteenths', chapter:'subdivision', ru:'на шестнадцатых до и после «и»', en:'on the sixteenths before and after the “and”' },
  ];
  function positionIndex(index) {
    return index % 4 === 0 ? index / 4 : index % 4 === 2 ? 4 : 5;
  }
  function validGrid(value) {
    // every() skips sparse entries; materialize the array before validating it.
    return Array.isArray(value) && value.length === 16 && Array.from(value).every(cell => typeof cell === 'boolean');
  }
  function score(error, opportunities) {
    // Discount tiny samples without letting naturally more frequent positions
    // (e.g. sixteenths) win solely by raw number of mistakes.
    return error / (opportunities + 2);
  }
  function rank(a,b) {
    return score(b.error,b.opportunities)-score(a.error,a.opportunities)
      || b.error-a.error || b.opportunities-a.opportunities;
  }
  const capital = text => text[0].toUpperCase() + text.slice(1);
  function observationFor(finding) {
    const {position, type, error, opportunities} = finding;
    if (type === 'miss') return [
      `${capital(position.ru)} отмечено ${opportunities-error} из ${opportunities} нужных ударов.`,
      `You marked ${opportunities-error} of ${opportunities} target hits ${position.en}.`,
    ];
    return [
      `${capital(position.ru)} отмечено ${error} из ${opportunities} клеток, где должна быть пауза.`,
      `You added ${error} hits across ${opportunities} empty slots ${position.en}.`,
    ];
  }
  function praiseFor(groups, matched, total, lead) {
    if (!lead && total) return ['Ни одного пропуска или лишнего удара: рисунок собран точно.', 'No missed or extra hits: you matched the pattern exactly.'];
    if (!lead) return ['Все паузы сохранены.', 'You kept every rest.'];
    const strengths = groups
      .filter(g => g.key !== lead.position.key && g.targets >= 2 && g.matches >= 2 && g.matches/g.targets >= .7)
      .sort((a,b) => score(b.matches,b.targets)-score(a.matches,a.targets) || b.matches-a.matches);
    if (strengths[0]) {
      const best = strengths[0];
      return [
        `Хорошо держишь рисунок ${best.ru}: ${best.matches} из ${best.targets} нужных ударов на месте.`,
        `Nice work ${best.en}: you got ${best.matches} of ${best.targets} target hits.`,
      ];
    }
    if (matched) return [
      `Уже есть за что зацепиться: ${matched} из ${total} нужных ударов на месте.`,
      `You have a starting point: ${matched} of ${total} target hits are in the right spots.`,
    ];
    return [
      'Первый проход уже дал материал для разбора. Начнём с одного места в рисунке.',
      'The first pass gives us something to work with. Let’s start with one part of the pattern.',
    ];
  }
  function adviceFor(finding, shiftsByBeat) {
    if (!finding) return {
      chapter:'syncopation',
      recommendation:['Попробуй синкопу: сохрани ровный счёт, а один акцент перенеси с доли на «и».','Try syncopation next: keep the count steady and move one accent from a beat to an “and”.'],
    };
    const {position,type} = finding;
    if ((type === 'miss' && position.key === 'ands' && shiftsByBeat.reduce((a,b)=>a+b,0) >= 2)
      || (type === 'extra' && position.chapter === 'meter' && shiftsByBeat[positions.findIndex(p=>p.key===position.key)] >= 2)) return {
      chapter:'syncopation',
      recommendation:[
        'Попробуй послушать вход на «и» перед долей и отдельно хлопнуть его, пока нога держит ровный пульс.',
        'Listen for the hit on the “and” before the beat. Clap just that hit while your foot keeps a steady pulse.',
      ],
    };
    if (position.chapter === 'meter') return {
      chapter:'meter',
      recommendation: type === 'miss'
        ? ['Отбей ногой четыре ровные доли, выдели «раз» и добавь только те удары, которые совпадают со счётом.', 'Tap four steady beats with your foot, emphasise “one”, and add only the hits that land on the count.']
        : ['Отсчитай «раз, два, три, четыре». На следующем повторе держи счёт, но ставь удар только там, где он действительно звучит: не каждая доля занята.', 'Count “one, two, three, four”. Keep counting on the next pass, but only mark the beats where you hear a hit: a beat can be a rest.'],
    };
    const ands = position.key === 'ands';
    return {
      chapter:'subdivision',
      recommendation: ands
        ? ['Посчитай «раз-и, два-и» и отбей ногой только числа. На втором прослушивании проверь отдельно, на каких «и» действительно звучит удар.', 'Count “one-and, two-and”, tapping your foot only on the numbers. On the next listen, check which “ands” actually have a hit.']
        : ['Подели каждую долю на четыре шага. Сначала держи пульс ногой, потом прослушай только те клетки, что стоят сразу до и после «и».', 'Split each beat into four steps. First hold the pulse with your foot, then listen just for the slots immediately before and after the “and”.'],
    };
  }
  function analyze(attempts) {
    const all=Array.isArray(attempts)?attempts.filter(x=>Array.isArray(x?.target)&&Array.isArray(x?.input)&&x.target.length===x.input.length):[];
    if(all.some(a=>a.target.meter)){
      let hits=0,needed=0,misses=0,extras=0;
      const byMeter=new Map();
      for(const row of all){
        const m=window.TM_QUESTIONS.measure(row.target), id=m.label+(m.swing?' · swing':'');
        const stats=byMeter.get(id)||{m,errors:0,correct:0};byMeter.set(id,stats);
        row.target.forEach((v,i)=>{const heard=row.input[i];if(v){needed++;if(heard)hits++;else misses++;}else if(heard)extras++;
          if(!!heard!==v)stats.errors++;else if(v)stats.correct++;
        });
      }
      const worst=[...byMeter.entries()].sort((a,b)=>b[1].errors-a[1].errors)[0];
      const [[best,bestStats]]=[...byMeter.entries()].sort((a,b)=>b[1].correct-a[1].correct);
      const focus=worst[1].m,errors=misses+extras;
      return {
        praise:bestStats.correct?[`Лучше всего совпали удары в «${best}».`,`Most hits matched in “${best}”.`]:
          ['Упрощаем: поймай начало каждой доли.','Start by finding the beginning of each beat.'],
        observation:errors?[`Больше всего несовпадений в «${worst[0]}»: ${worst[1].errors}.`,`Most mismatches were in “${worst[0]}”: ${worst[1].errors}.`]:
          ['Удары и паузы совпали во всех размерах.','Hits and rests matched in every meter.'],
        chapter:focus.swing?'swing':'meter',
        recommendation:focus.swing?['Отстучи ровный пульс ногой и послушай, как «и» приходит чуть позже.','Tap a steady pulse and listen for the delayed “and”.']:
          ['Сначала поймай, сколько больших долей в такте, затем слушай мелкие шаги.','Count the main beats first, then listen for subdivisions.'],
        summary:[`Удары: ${hits}/${needed} · пропуски: ${misses} · лишние: ${extras}`,`Hits: ${hits}/${needed} · missed: ${misses} · extra: ${extras}`]
      };
    }
    const groups = positions.map(position => ({...position, targets:0, rests:0, matches:0, misses:0, extras:0}));
    const checked = Array.isArray(attempts) ? attempts.filter(x => validGrid(x?.target) && validGrid(x?.input)) : [];
    if (!checked.length) {
      return {
        praise:['Сыграй один рисунок, и разберём твой первый ввод.','Play one pattern and we can look at your first attempt.'],
        observation:['Пока нет проверенных рисунков.','No checked patterns yet.'],
        recommendation:['Начни с ровного счёта: «раз, два, три, четыре».','Start with a steady count of “one, two, three, four”.'],
        chapter:'pulse',
      };
    }
    let matched=0, total=0, misses=0, extras=0;
    const shiftsByBeat = [0,0,0,0];
    for (const {target,input} of checked) {
      for (let i=0;i<16;i++) {
        const group=groups[positionIndex(i)];
        if (target[i]) {
          group.targets++;
          total++;
          if (input[i]) { group.matches++; matched++; }
          else {
            group.misses++;
            misses++;
            // An early offbeat missed and the immediately following numbered
            // beat marked despite being empty. It's a practice cue, not proof
            // of intent or a diagnosis of the player's timing.
            if (i % 4 === 2 && i+2 < 16 && !target[i+2] && input[i+2]) shiftsByBeat[(i+2)/4]++;
          }
        } else {
          group.rests++;
          if (input[i]) { group.extras++; extras++; }
        }
      }
    }
    const findings = groups.flatMap(position => [
      {position,type:'miss',error:position.misses,opportunities:position.targets},
      {position,type:'extra',error:position.extras,opportunities:position.rests},
    ]).filter(x=>x.error>0).sort(rank);
    const lead=findings[0];
    const other=lead && findings.find(x=>x.type!==lead.type);
    const primary=lead ? observationFor(lead) : [
      'Все нужные удары и паузы совпали с рисунками на первых проверках.',
      'Every hit and rest matched the patterns on the first checks.',
    ];
    const secondary=other && observationFor(other);
    return {
      praise:praiseFor(groups,matched,total,lead),
      observation:secondary ? primary.map((line,i)=>line+' '+secondary[i]) : primary,
      ...adviceFor(lead,shiftsByBeat),
      summary:[`Удары: ${matched}/${total} · пропуски: ${misses} · лишние: ${extras}`,
        `Hits: ${matched}/${total} · missed: ${misses} · extra: ${extras}`],
    };
  }
  window.TM_PATCH_RHYTHM = Object.freeze({analyze});
})();
