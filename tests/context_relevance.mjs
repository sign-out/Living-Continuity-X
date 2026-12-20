import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const script = path => JSON.parse(readFileSync(new URL(path, import.meta.url)))
  .triggerDefinitions.lcx_context_relevance.script;
const original = new Function('storage', 'check', 'let skip=false;\n' +
  script('../exports/LCX_Voyage_2026-11-03.json') + '\nreturn skip;');
const optimized = new Function('storage', 'check', 'let skip=false;\n' +
  script('../LCX.json') + '\nreturn skip;');

function exercise(run, fixture) {
  const X = structuredClone(fixture);
  let scans = 0;
  for (const p of Object.values(X.playPromises)) {
    if (!Array.isArray(p?.tags)) continue;
    p.tags[Symbol.iterator] = function () {
      scans++;
      return Array.prototype[Symbol.iterator].call(this);
    };
  }
  const skip = run({LCX: X}, ({type}) => {
    assert.equal(type, 'game-tick');
    return 37;
  });
  return {skip, candidates:X.context.candidates, opportunities:X.opportunityFabric, scans};
}
function compare(fixture) {
  const {scans:before, ...a} = exercise(original,fixture);
  const {scans:after, ...b} = exercise(optimized,fixture);
  assert.deepEqual(b,a);
  return {before,after,candidates:b.candidates};
}
const row = (id, overrides={}) => ({
  id, ownerPlayerId:'hero', sourceBindingId:id, label:'Map', status:'active',
  visibility:'public', affordance:'Look around', tags:[], ...overrides
});
function fixture(playPromises, cap=2) {
  return {
    playPromises, context:{tick:37,candidates:[{id:'existing'}]},
    config:{hostProjection:{maxContextPromises:cap,defaultChoiceCooldownTurns:8},
      opportunityFabric:{demandRegex:'ask',profilesByLocation:{village:{loops:['help']}}}},
    command:{effectiveAction:'Ask about GRYPHON and map'}, locality:{location:'village'},
    traitVisibility:{'hp:choice:hero:a:visibility':{
      ownerPlayerId:'hero',status:'active',visibility:'public',label:'Known'
    }}
  };
}

test('matches historical runtime for ties, eligibility, visibility and opportunity output', () => {
  const f = fixture({
    b:row('b'), a:row('a'), private:row('private',{visibility:'private',tags:['gryphon']}),
    inactive:row('inactive',{status:'done'}), recent:row('recent',{label:'Shade', _lastContextTick:36}),
    coolingMatch:row('coolingMatch',{label:'Shade',tags:['gryphon'],_lastContextTick:36}),
  });
  assert.deepEqual(compare(f).candidates[1].pids,['a','b']);
  const f6 = structuredClone(f);
  f6.config.hostProjection.maxContextPromises=6;
  assert.deepEqual(compare(f6).candidates[1].pids,['a','b','coolingMatch']);
  const quiet = structuredClone(f);
  quiet.command.only = true;
  assert.deepEqual(compare(quiet).candidates,[{id:'existing'}]);
  const stale = structuredClone(f);
  stale.context.tick=36;
  assert.deepEqual(compare(stale).candidates,[{id:'existing'}]);
});

test('deterministic generated fixtures match; one tag scan per eligible promise', () => {
  for (let seed=1;seed<=18;seed++) {
    let n=seed;
    const R=bound=>((n = (Math.imul(n,1664525)+1013904223)>>>0)%bound);
    const entries=Array.from({length:80},(_,i)=>['k'+i,row('p'+i,{
      label:['Map','Gryphon','Shade'][R(3)], tags:['map','gryphon','noise'].slice(R(4)),
      visibility:R(4)===0?'private':'public', status:R(7)===0?'done':'active',
      cooldownTurns:R(12), _lastContextTick:R(42)
    })]);
    const f=fixture(Object.fromEntries(entries),R(6));
    assert.equal(compare(f).after,entries.filter(([,p])=>p.visibility==='public'&&p.status==='active').length);
  }
  const entries=Array.from({length:500},(_,i)=>['k'+i,row('p'+i,{
    tags:Array.from({length:12},(_,j)=>j===i%13?'gryphon':'noise'+j),
    _lastContextTick:i%55
  })]);
  const f=fixture(Object.fromEntries(entries));
  const {before,after}=compare(f);
  assert.equal(after,500);
  assert.ok(before>after*4);
  console.log('500-promise synthetic fixture: '+before+' baseline tag scans, '+after+' optimized');
});
