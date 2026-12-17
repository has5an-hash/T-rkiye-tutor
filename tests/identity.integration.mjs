import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
import { createAccount,authenticate,resolveSession,revokeSession,tokenHash,portalLessons } from '../lib/identity.mjs';
import { insertBooking } from '../lib/scheduling.mjs';

test('individual session, profile scoping, revocation and expiry work in PostgreSQL',async()=>{
  const url=process.env.TEST_DATABASE_URL;
  assert.ok(url);assert.equal(new URL(url).pathname,'/tutorflow_test');
  const pool=new pg.Pool({connectionString:url,max:5});
  const email=randomUUID()+'@example.invalid',password='integration-only-password';
  try {
    const tutor=(await pool.query("INSERT INTO tutors(name,language) VALUES('Tutor','English') RETURNING id")).rows[0].id;
    const student=(await pool.query("INSERT INTO students(name,language,level) VALUES('Student','English','A2') RETURNING id")).rows[0].id;
    const other=(await pool.query("INSERT INTO students(name,language,level) VALUES('Other','English','A2') RETURNING id")).rows[0].id;
    const account=await createAccount(pool,{email,password,role:'student',studentId:student});
    assert.equal(await authenticate(pool,email,'incorrect'),null);
    const token=await authenticate(pool,email,password);
    assert.ok(token);
    const user=await resolveSession(pool,token);assert.equal(user.id,account);assert.equal(user.role,'student');
    const base={tutorId:tutor,studentId:student,language:'English',startsAt:new Date('2031-02-01T10:00Z'),endsAt:new Date('2031-02-01T11:00Z')};
    const mine=await insertBooking(pool,base);
    await insertBooking(pool,{...base,studentId:other,startsAt:new Date('2031-02-01T11:00Z'),endsAt:new Date('2031-02-01T12:00Z')});
    const rows=await portalLessons(pool,user);assert.deepEqual(rows.map(x=>x.id),[mine]);
    await assert.rejects(portalLessons(pool,{role:'admin'}));
    await revokeSession(pool,token);assert.equal(await resolveSession(pool,token),null);
    const second=await authenticate(pool,email,password);
    await pool.query("UPDATE sessions SET expires_at=now()-interval '1 second' WHERE token_hash=$1",[tokenHash(second)]);
    assert.equal(await resolveSession(pool,second),null);
    const third=await authenticate(pool,email,password);
    await pool.query('UPDATE accounts SET active=false WHERE id=$1',[account]);
    assert.equal(await resolveSession(pool,third),null);
  }finally{await pool.end();}
});
