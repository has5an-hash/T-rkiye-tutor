import test from 'node:test';
import assert from 'node:assert/strict';
import { parseUtc, parseBooking, parsePerson, parseId } from '../lib/scheduling.mjs';

test('UTC parsing rejects rolled-over calendar values and local ambiguity', () => {
  assert.equal(parseUtc('2026-12-17T14:30').toISOString(), '2026-12-17T14:30:00.000Z');
  for (const invalid of ['2026-02-30T14:30','2026-12-17T24:00','2026-12-17T14:30Z','']) assert.throws(() => parseUtc(invalid));
});
test('booking validates identifiers, language and supported duration', () => {
  const valid = {tutorId:'1',studentId:'2',language:'Turkish',startsAt:'2026-12-17T14:30',duration:'60'};
  assert.equal(parseBooking(valid).endsAt.toISOString(),'2026-12-17T15:30:00.000Z');
  for(const patch of [{tutorId:'1 OR 1=1'},{studentId:'0'},{duration:'-1'},{language:'Other'}]) assert.throws(()=>parseBooking({...valid,...patch}));
  assert.throws(()=>parseId('0001'));
});
test('people are validated before persistence', () => {
  assert.deepEqual(parsePerson({name:'  Sample  ',language:'German',level:'B1'},'student'), {name:'Sample',language:'German',level:'B1'});
  assert.throws(()=>parsePerson({name:'X',language:'English',level:'Z1'},'student'));
  assert.throws(()=>parsePerson({name:'X',language:'English'},'unknown'));
});
