import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { insertBooking } from '../lib/scheduling.mjs';

test('database rejects simultaneous overlaps, mismatched languages, and permits adjacent slots', async () => {
  const url=process.env.TEST_DATABASE_URL;
  assert.ok(url, 'TEST_DATABASE_URL must point to a dedicated test database');
  assert.match(new URL(url).pathname,/^\/tutorflow_test$/);
  const pool=new pg.Pool({connectionString:url,max:5});
  const add=async (table,language) => {
    const sql=table==='tutors' ? 'INSERT INTO tutors(name,language) VALUES($1,$2) RETURNING id' : "INSERT INTO students(name,language,level) VALUES($1,$2,'A1') RETURNING id";
    return (await pool.query(sql,['Integration fixture',language])).rows[0].id;
  };
  try {
    const tutorId=await add('tutors','Turkish'), otherTutor=await add('tutors','Turkish');
    const studentId=await add('students','Turkish'), otherStudent=await add('students','Turkish'), german=await add('students','German');
    const base={tutorId,studentId,language:'Turkish',startsAt:new Date('2030-01-01T10:00Z'),endsAt:new Date('2030-01-01T11:00Z')};
    const outcomes=await Promise.allSettled([insertBooking(pool,base),insertBooking(pool,{...base,studentId:otherStudent})]);
    assert.equal(outcomes.filter(r=>r.status==='fulfilled').length,1);
    assert.equal(outcomes.find(r=>r.status==='rejected').reason.code,'23P01');
    const chosen=outcomes[0].status==='fulfilled'?studentId:otherStudent;
    const bookingId=outcomes.find(r=>r.status==='fulfilled').value;
    await assert.rejects(insertBooking(pool,{...base,tutorId:otherTutor,studentId:chosen}), {code:'23P01'});
    // Isolate the foreign-key rule from the overlap rule.
    await assert.rejects(insertBooking(pool,{...base,tutorId:otherTutor,studentId:german}), {code:'23503'});
    await insertBooking(pool,{...base,studentId:chosen,startsAt:new Date('2030-01-01T11:00Z'),endsAt:new Date('2030-01-01T12:00Z')});
    await pool.query("UPDATE lessons SET status='cancelled' WHERE id=$1",[bookingId]);
    await insertBooking(pool,{...base,studentId:chosen});
  } finally { await pool.end(); }
});
