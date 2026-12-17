import { redirect } from 'next/navigation';
import { currentAccount } from '../../lib/auth.mjs';
import { db } from '../../lib/db.mjs';
import { portalLessons } from '../../lib/identity.mjs';
import { signOut } from '../actions';
export const dynamic='force-dynamic';
const fmt=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'});
export default async function Portal() {
  const user=await currentAccount();
  if(!user||user.role==='admin')redirect('/');
  const lessons=await portalLessons(db(),user);
  const upcoming=lessons.filter(l=>l.status==='scheduled'&&new Date(l.starts_at)>new Date());
  return <main className="shell"><aside><div className="brand"><span>TF</span>TutorFlow</div><p className="muted">{user.role==='tutor'?'TUTOR WORKSPACE':'LEARNER WORKSPACE'}</p><nav><a href="/portal" aria-current="page">My lessons</a><a href="/learning">Learning reports</a></nav></aside><section className="workspace">
    <header><div><p className="eyebrow">MY WORKSPACE</p><h1>My lessons</h1><p className="muted">{user.email} · Times shown in UTC</p></div><form action={signOut}><button className="secondary">Sign out</button></form></header>
    <div className="people-grid"><article className="panel"><p>Upcoming (latest 100 records)</p><strong className="metric-number">{upcoming.length}</strong></article><article className="panel"><p>Completed (latest 100 records)</p><strong className="metric-number">{lessons.filter(l=>l.status==='completed').length}</strong></article></div>
    <article className="panel"><h2>My lesson register</h2><div className="table"><table><thead><tr><th>UTC start</th><th>{user.role==='tutor'?'Learner':'Tutor'}</th><th>Language</th><th>Status</th></tr></thead><tbody>{lessons.map(l=><tr key={l.id}><td>{fmt.format(l.starts_at)}</td><td>{user.role==='tutor'?l.student:l.tutor}</td><td>{l.language}</td><td><span className="pill">{l.status}</span></td></tr>)}</tbody></table></div>{!lessons.length&&<p className="muted">No lessons have been assigned yet.</p>}</article>
  </section></main>;
}
