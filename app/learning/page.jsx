import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentAccount } from '../../lib/auth.mjs';
import { db } from '../../lib/db.mjs';
import { learningRows } from '../../lib/learning.mjs';
import { signOut } from '../actions';
import { submitReport } from './actions';

export const dynamic='force-dynamic';
const fmt=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'});
const errors={validation:'Check the required fields and character limits.',unavailable:'This lesson is unavailable for editing.'};
function ReportEditor({row}){
  return <form action={submitReport} className="report-form">
    <input type="hidden" name="lessonId" value={row.id}/>
    <label>Lesson topic<input name="topic" required maxLength={120} defaultValue={row.topic??''}/></label>
    <label>Student-visible summary<textarea name="summary" required maxLength={4000} rows={4} defaultValue={row.summary??''}/></label>
    <label>Homework<textarea name="homework" maxLength={2000} rows={3} defaultValue={row.homework??''}/></label>
    <label>Internal teaching notes<textarea name="internalNotes" maxLength={4000} rows={3} defaultValue={row.internal_notes??''}/></label>
    <p className="muted">Internal notes are visible to the assigned tutor and administrator only. Saving a report completes an ended scheduled lesson.</p>
    <button>{row.topic?'Update report':'Complete lesson & save report'}</button>
  </form>;
}
export default async function Learning({searchParams}){
  const user=await currentAccount();
  if(!user)redirect('/');
  const rows=await learningRows(db(),user),params=await searchParams;
  const admin=user.role==='admin',tutor=user.role==='tutor';
  return <main className="shell"><aside><div className="brand"><span>TF</span>TutorFlow</div><p className="muted">{admin?'LANGUAGE OPERATIONS':tutor?'TUTOR WORKSPACE':'LEARNER WORKSPACE'}</p><nav>{admin?<><Link href="/">Admissions</Link><Link href="/schedule">People &amp; scheduling</Link><Link href="/accounts">Account access</Link></>:<Link href="/portal">My lessons</Link>}<Link href="/learning" aria-current="page">Learning reports</Link></nav></aside>
    <section className="workspace"><header><div><p className="eyebrow">LEARNING / FOLLOW-UP</p><h1>{tutor?'Lesson reports':admin?'Teaching reports':'Learning progress'}</h1><p className="muted">{tutor?'Complete ended lessons and prepare feedback.':admin?'Review submitted teaching reports.':'Review feedback and homework from your completed lessons.'} · UTC</p></div><form action={signOut}><button className="secondary">Sign out</button></form></header>
    {errors[params.error]&&<p role="alert" className="panel error">{errors[params.error]}</p>}{params.saved==='1'&&<p role="status" className="panel success-message">Lesson report saved.</p>}
    {!rows.length&&<article className="panel"><h2>No reports yet</h2><p className="muted">{tutor?'Ended lessons will appear here.':'Reports will appear when the tutor completes a lesson and submits feedback.'}</p></article>}
    {rows.map(row=><article className="panel report" key={row.id}><div className="report-head"><div><p className="eyebrow">{row.language} · {fmt.format(row.starts_at)} UTC</p><h2>{row.topic??'Report pending'}</h2><p className="muted">{admin?row.tutor+' / '+row.student:tutor?row.student:row.tutor}</p></div><span className="pill">{row.status}</span></div>
    {tutor?<ReportEditor row={row}/>:<><h3>Lesson summary</h3><p className="report-text">{row.summary}</p><h3>Homework</h3><p className="report-text">{row.homework||'No homework assigned.'}</p>{admin&&row.internal_notes&&<><h3>Internal teaching notes</h3><p className="report-text">{row.internal_notes}</p></>}</>}
    </article>)}</section></main>;
}
