import test from 'node:test';
import assert from 'node:assert/strict';
import { storyFor, resultMelody, resourceRatio } from '../src/presentation.js';
import { emptySave } from '../src/core.js';

test('departure leads from hospital bed to glass smoking room',()=>{
  assert.deepEqual(storyFor('departure').map(s=>s.scene),['bed','room']);
});
test('death, victory and abandonment have distinct hospital stories',()=>{
  assert.equal(storyFor('return',{win:false})[0].scene,'rescue');
  assert.equal(storyFor('return',{win:true})[0].title,'肺魇已散。');
  assert.equal(storyFor('return',{abandoned:true}).length,1);
});
test('growth changes ending melody while all pitches remain pentatonic',()=>{
  const stats=emptySave().stats, base=resultMelody(stats,true);
  stats.spirit=10; stats.intellect=10;
  const grown=resultMelody(stats,true);
  assert.notDeepEqual(grown,base); assert.equal(grown.at(-1),4);
  for(const win of [true,false])assert.ok(resultMelody(stats,win).every(n=>Number.isInteger(n)&&n>=0&&n<5));
});
test('two-pole resource fill handles empty, overfilled and invalid values',()=>{
  assert.equal(resourceRatio(25,100),.25); assert.equal(resourceRatio(-5,100),0);
  assert.equal(resourceRatio(150,100),1); assert.equal(resourceRatio(0,0),0);
  assert.equal(resourceRatio(NaN,100),0);
});
