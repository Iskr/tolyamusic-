const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const saved = new Map();
const ctx = vm.createContext({localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)}});
ctx.window=ctx;
for(const file of ['music.js','eq.js','question-banks.js','daily-flow.js','bass.js'])
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
const {TM,TM_EQ:EQ,TM_QUESTIONS:Q,TM_DAILY:Daily}=ctx;
const tiers=['easy','mid','hard'];
const stable=x=>JSON.stringify(x);
for(const level of tiers){
 const distinct={ab:new Set(),questions:new Set(),odd:new Set(),rhythm:new Set(),eq:new Set(),daily:new Set()};
 for(let seed=0;seed<160;seed++){
  const r=TM.rng(seed),events=[];
  const game={keys:(...v)=>events.push(v),bassN:(...v)=>events.push(v),kick:(...v)=>events.push(v),hat:(...v)=>events.push(v)};
  const list=Q.ab(game,r,level);
  assert.equal(list.length,6);
  assert.equal(new Set(list.map(q=>q.q)).size,6);
  for(const q of list){
   const play=side=>{events.length=0;assert(q[side](0)>0);return stable(events);};
   assert.notEqual(play('A'),play('B'));assert.match(q.correct,/^[AB]$/);
   distinct.ab.add(q.bankKey);distinct.questions.add(q.q);
   if(q.bankKey.startsWith('ab:distinct:')){
    const pitches=side=>{events.length=0;q[side](0);return new Set(events.filter(e=>e.length===4).map(e=>e[0])).size;};
    assert.equal(pitches(q.correct),5);assert.equal(pitches(q.correct==='A'?'B':'A'),3);
   }
  }
  const odd=new Set();
  for(let i=0;i<4;i++){const o=Q.odd(r,level,i,odd,[]);assert(!odd.has(o.bankKey));odd.add(o.bankKey);distinct.odd.add(o.bankKey);
   assert.equal(o.options.filter(x=>x.correct).length,1);assert(!o.reference.includes(o.outside));
   assert(o.options.filter(x=>!x.correct).every(x=>o.reference.includes(x.midi)));
  }
  const rh=new Set();
  for(let i=0;i<3;i++){const k='r:'+Q.rhythm(r,level,rh).map(Number).join('');assert(!rh.has(k));rh.add(k);distinct.rhythm.add(k);}
  const hz=new Set();
  for(let i=0;i<4;i++){const e=Q.fromGenerator(r,()=>EQ.adaptiveTask(r,level,1,null,true),x=>x.hz,hz,[]);assert(!hz.has(e.hz));hz.add(e.hz);distinct.eq.add(e.hz);assert(EQ.matches(e,e.hz));if(e.choices)assert.equal(e.choices.filter(x=>EQ.matches(e,x)).length,1);}
  const order=Q.meterOrder(r,level);
  for(const id of order){
   const pattern=Q.rhythm(r,level,new Set(),[],id),m=Q.measure(pattern);
   assert.equal(pattern.length,m.pulses*m.parts);
   assert.equal(Q.pulseOffset(pattern.length,m),m.pulses);
   if(m.swing)assert.equal(Q.pulseOffset(1,m),2/3);
  }
  const eq=EQ.adaptiveTask(r,level,1,null,true);
  assert.equal(eq.choices.length,4);assert.equal(eq.distractors.length,tiers.indexOf(level));
  assert(eq.distractors.every(x=>Number.isFinite(x)&&!eq.choices.includes(x)));
  const extension=TM.chordAddTask(level==='hard'?4:3,r);
  assert.equal(extension.options.length,4);assert.equal(extension.options.filter(x=>x.correct).length,1);
  const day=Daily.build(TM,'2026-12-08',level,true,seed,true);
  assert.equal(day.length,4);assert.equal(new Set(day.map(x=>x.skill)).size,3);
  assert.equal(stable(day),stable(Daily.build(TM,'2026-12-08',level,true,seed,true)));
  distinct.daily.add(stable(day));
 }
 assert(distinct.ab.size>=60);assert(distinct.questions.size>=9);assert(distinct.odd.size>=48);
 assert(distinct.rhythm.size>=30);assert(distinct.eq.size>=40);assert(distinct.daily.size>=40);
 console.log(level,Object.fromEntries(Object.entries(distinct).map(([k,v])=>[k,v.size])));
}
assert.deepEqual([...Q.rhythmCounts].map(n=>n>30),[true,true,true]);
Q.remember('rhythm','one');Q.remember('rhythm','two');assert.deepEqual([...Q.history('rhythm')],['two','one']);
assert.equal(Q.draw(TM.rng(1),['one','two','three'],x=>x,new Set(),Q.history('rhythm')),'three');
