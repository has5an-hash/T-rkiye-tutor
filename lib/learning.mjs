import { parseId } from './scheduling.mjs';

export function parseReport(input) {
  function field(key,max,required=false){
    const value=typeof input[key]==='string'?input[key].trim():'';
    if(value.length>max||(required&&!value))throw new Error('Invalid report details');
    return value;
  }
  return {lessonId:parseId(input.lessonId),topic:field('topic',120,true),summary:field('summary',4000,true),homework:field('homework',2000),internalNotes:field('internalNotes',4000)};
}

export async function saveReport(pool,account,report) {
  if(account?.role!=='tutor'||!account.tutor_id||!account.id)throw Object.assign(new Error('Forbidden'),{code:'FORBIDDEN'});
  const client=await pool.connect();
  try {
    await client.query('BEGIN');
    const result=await client.query("SELECT id,status,ends_at<=now() AS ended FROM lessons WHERE id=$1 AND tutor_id=$2 FOR UPDATE",[report.lessonId,account.tutor_id]);
    const lesson=result.rows[0];
    if(!lesson||!lesson.ended||!['scheduled','completed'].includes(lesson.status))throw Object.assign(new Error('Unavailable lesson'),{code:'UNAVAILABLE'});
    await client.query(`INSERT INTO lesson_reports(lesson_id,topic,summary,homework,internal_notes,updated_by)
      VALUES($1,$2,$3,$4,$5,$6)
      ON CONFLICT(lesson_id) DO UPDATE SET topic=EXCLUDED.topic,summary=EXCLUDED.summary,homework=EXCLUDED.homework,
      internal_notes=EXCLUDED.internal_notes,updated_by=EXCLUDED.updated_by,updated_at=now()`,
      [report.lessonId,report.topic,report.summary,report.homework,report.internalNotes,account.id]);
    await client.query("UPDATE lessons SET status='completed' WHERE id=$1 AND status='scheduled'",[report.lessonId]);
    await client.query('COMMIT');
  }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
}

export async function learningRows(client,account) {
  if(!account||!['admin','student','tutor'].includes(account.role))throw new Error('Forbidden');
  const student=account.role==='student',admin=account.role==='admin';
  const scope=admin?'TRUE':student?'l.student_id=$1':'l.tutor_id=$1';
  const id=student?account.student_id:account.tutor_id;
  if(!admin&&!id)throw new Error('Forbidden');
  const privateColumns=student?'':',r.internal_notes';
  const state=account.role==='tutor'?"l.status IN ('scheduled','completed') AND l.ends_at<=now()":"l.status='completed' AND r.lesson_id IS NOT NULL";
  return (await client.query(`SELECT l.id,l.starts_at,l.language,l.status,t.name AS tutor,s.name AS student,
    r.topic,r.summary,r.homework,r.updated_at${privateColumns}
    FROM lessons l JOIN tutors t ON t.id=l.tutor_id JOIN students s ON s.id=l.student_id
    LEFT JOIN lesson_reports r ON r.lesson_id=l.id
    WHERE ${scope} AND ${state} ORDER BY l.starts_at DESC LIMIT 100`,admin?[]:[id])).rows;
}
