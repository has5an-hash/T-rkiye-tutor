import { redirect } from 'next/navigation';
import Link from 'next/link';
import { isAdmin } from '../../lib/auth.mjs';
import { db } from '../../lib/db.mjs';
import { languages, levels } from '../../lib/domain.mjs';
import { signOut } from '../actions';
import { createPerson, bookLesson, changeLessonStatus } from './actions';

export const dynamic = 'force-dynamic';
const errors = {
  validation: 'Please enter valid details.',
  overlap: 'This tutor or student already has a lesson during that time. Choose another slot.',
  language: 'Choose a tutor and student whose language matches the lesson.',
  stale: 'This lesson is no longer scheduled. Refresh the list.'
};
const displayDate = value => new Intl.DateTimeFormat('en-GB', {dateStyle:'medium',timeStyle:'short',timeZone:'UTC'}).format(value);

function LanguageSelect() {
  return <label>Language<select name="language" aria-label="Language">{languages.map(language => <option key={language}>{language}</option>)}</select></label>;
}
function PersonForm({kind}) {
  return <form className="person-form" action={createPerson}>
    <input type="hidden" name="kind" value={kind}/>
    <label>Name<input name="name" required maxLength={100}/></label>
    <LanguageSelect/>
    {kind === 'student' && <label>CEFR level<select name="level" aria-label="CEFR level">{levels.map(level => <option key={level}>{level}</option>)}</select></label>}
    <button>Add {kind}</button>
  </form>;
}

export default async function Schedule({searchParams}) {
  if (!await isAdmin()) redirect('/');
  const params = await searchParams;
  const [tutorResult,studentResult,lessonResult] = await Promise.all([
    db().query('SELECT id,name,language FROM tutors ORDER BY name,id'),
    db().query('SELECT id,name,language,level FROM students ORDER BY name,id'),
    db().query('SELECT l.id,l.starts_at,l.ends_at,l.language,l.status,t.name AS tutor,s.name AS student FROM lessons l JOIN tutors t ON t.id=l.tutor_id JOIN students s ON s.id=l.student_id ORDER BY l.starts_at DESC LIMIT 100')
  ]);
  const tutors=tutorResult.rows, students=studentResult.rows, lessons=lessonResult.rows;
  return <main className="shell">
    <aside><div className="brand"><span>TF</span>TutorFlow</div><p className="muted">LANGUAGE OPERATIONS</p><nav><Link href="/">Admissions</Link><Link href="/schedule" aria-current="page">People &amp; scheduling</Link><Link href="/accounts">Account access</Link><Link href="/learning">Learning reports</Link></nav><small>Independent product prototype</small></aside>
    <section className="workspace">
      <header><div><p className="eyebrow">OPERATIONS / SCHEDULING</p><h1>People &amp; lessons</h1><p className="muted">Manage teaching profiles and book conflict-free lessons. All times are shown in UTC.</p></div><form action={signOut}><button className="secondary">Sign out</button></form></header>
      {errors[params.error] && <p role="alert" className="panel error">{errors[params.error]}</p>}
      <div className="people-grid">
        <article className="panel"><h2>Tutors <span className="count">{tutors.length}</span></h2><PersonForm kind="tutor"/><ul className="directory">{tutors.map(t => <li key={t.id}><strong>{t.name}</strong><span>{t.language}</span></li>)}</ul>{!tutors.length && <p className="muted">No tutors yet.</p>}</article>
        <article className="panel"><h2>Students <span className="count">{students.length}</span></h2><PersonForm kind="student"/><ul className="directory">{students.map(s => <li key={s.id}><strong>{s.name}</strong><span>{s.language} · {s.level}</span></li>)}</ul>{!students.length && <p className="muted">No students yet.</p>}</article>
      </div>
      <article className="panel"><h2>Book a lesson</h2><p className="muted">Choose matching languages. Conflicting bookings are rejected by the database, including simultaneous requests.</p>
        <form action={bookLesson} className="booking-form">
          <label>Tutor<select aria-label="Tutor" name="tutorId" required defaultValue=""><option value="" disabled>Select tutor</option>{tutors.map(t => <option key={t.id} value={t.id}>{t.name} · {t.language}</option>)}</select></label>
          <label>Student<select aria-label="Student" name="studentId" required defaultValue=""><option value="" disabled>Select student</option>{students.map(s => <option key={s.id} value={s.id}>{s.name} · {s.language}</option>)}</select></label>
          <LanguageSelect/>
          <label>Start time (UTC)<input type="datetime-local" name="startsAt" required/></label>
          <label>Duration<select aria-label="Duration" name="duration" defaultValue="60">{[30,45,60,90,120].map(d => <option key={d} value={d}>{d} minutes</option>)}</select></label>
          <button disabled={!tutors.length || !students.length}>Book lesson</button>
        </form>
      </article>
      <article className="panel"><h2>Lesson register</h2><p className="muted">Most recent 100 lessons by scheduled start.</p><div className="table"><table><thead><tr><th>UTC start</th><th>Tutor</th><th>Student</th><th>Language</th><th>Status</th><th>Action</th></tr></thead><tbody>
      {lessons.map(l => <tr key={l.id}><td>{displayDate(l.starts_at)}</td><td>{l.tutor}</td><td>{l.student}</td><td>{l.language}</td><td><span className="pill">{l.status}</span></td><td>{l.status==='scheduled' && <form action={changeLessonStatus} className="inline-form"><input type="hidden" name="id" value={l.id}/><select name="status" aria-label="New lesson status"><option value="completed">Complete</option><option value="cancelled">Cancel</option><option value="no-show">No-show</option></select><button className="secondary">Apply</button></form>}</td></tr>)}
      </tbody></table></div>{!lessons.length && <p className="muted">No lessons booked yet.</p>}</article>
    </section>
  </main>;
}
