import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
import { createAccount } from '../lib/identity.mjs';
import { insertBooking } from '../lib/scheduling.mjs';
import { saveReport,learningRows } from '../lib/learning.mjs';

test('only assigned tutor can report ended lessons; student results exclude internal notes',async()=>{
  const url=process.env.TEST_DATABASE_URL;assert.ok(url);assert.equal(new URL(url).pathname,'/tutorflow_test');
  const pool=new pg.Pool({connectionString:url,max:5});
  const email=()=>randomUUID()+'@example.invalid';
  try {
    const tutorId=(await pool.query("INSERT INTO tutors(name,language) VALUES('Reporting tutor','French') RETURNING id")).rows[0].id;
    const otherTutor=(await pool.query("INSERT INTO tutors(name,language) VALUES('Other tutor','French') RETURNING id")).rows[0].id;
    const studentId=(await pool.query("INSERT INTO students(name,language,level) VALUES('Reporting learner','French','B1') RETURNING id")).rows[0].id;
    const tutorAccount=await createAccount(pool,{email:email(),password:'integration-password',role:'tutor',tutorId});
    const user={id:tutorAccount,role:'tutor',tutor_id:tutorId};
    const base={tutorId,studentId,language:'French',startsAt:new Date('2020-03-01T10:00Z'),endsAt:new Date('2020-03-01T11:00Z')};
    const lessonId=await insertBooking(pool,base);
    const future=await insertBooking(pool,{...base,startsAt:new Date('2090-03-01T10:00Z'),endsAt:new Date('2090-03-01T11:00Z')});
    const report={lessonId,topic:'Conversation',summary:'Reviewed introductions',homework:'Practice five questions',internalNotes:'Internal note not for learner'};
    await assert.rejects(saveReport(pool,{...user,tutor_id:otherTutor},report),{code:'UNAVAILABLE'});
    await assert.rejects(saveReport(pool,{role:'student',student_id:studentId},report),{code:'FORBIDDEN'});
    await assert.rejects(saveReport(pool,user,{...report,lessonId:future}),{code:'UNAVAILABLE'});
    await saveReport(pool,user,report);
    await saveReport(pool,user,{...report,summary:'Updated feedback'});
    const own=await learningRows(pool,{role:'student',student_id:studentId});
    assert.equal(own.length,1);assert.equal(own[0].summary,'Updated feedback');assert.equal(own[0].status,'completed');assert.equal(Object.hasOwn(own[0],'internal_notes'),false);
    const tutorRows=await learningRows(pool,user);assert.equal(tutorRows[0].internal_notes,report.internalNotes);
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM lesson_reports WHERE lesson_id=$1',[lessonId])).rows[0].n,1);
  }finally{await pool.end();}
});
