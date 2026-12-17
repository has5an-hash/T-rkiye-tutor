import test from 'node:test';
import assert from 'node:assert/strict';
import { parseReport } from '../lib/learning.mjs';
test('report validation separates internal notes and learner-visible content',()=>{
  const parsed=parseReport({lessonId:'1',topic:' Greetings ',summary:' practiced dialogue ',homework:'Read page 4',internalNotes:'Tutor observation'});
  assert.equal(parsed.topic,'Greetings');assert.equal(parsed.summary,'practiced dialogue');assert.equal(parsed.internalNotes,'Tutor observation');
  for(const patch of [{lessonId:'x'},{summary:''},{topic:'x'.repeat(121)},{homework:'x'.repeat(2001)}])assert.throws(()=>parseReport({...parsed,...patch}));
});
