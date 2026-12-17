import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isAdmin } from '../../lib/auth.mjs';
import { db } from '../../lib/db.mjs';
import { signOut } from '../actions';
import { addAccount } from './actions';
export const dynamic='force-dynamic';
const errors={validation:'Check the email, password and profile.',duplicate:'An account already exists for that email or profile.'};
function AccountForm({role,profiles}) {
  return <article className="panel"><h2>Create {role} access</h2><form action={addAccount} className="person-form"><input type="hidden" name="role" value={role}/>
    <label>Profile<select aria-label="Profile" name="profileId" required defaultValue=""><option value="" disabled>Select profile</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.name} · {p.language}</option>)}</select></label>
    <label>Email<input type="email" name="email" required maxLength={254}/></label>
    <label>Initial password<input name="password" type="password" required minLength={12} maxLength={256} autoComplete="new-password"/></label>
    <button disabled={!profiles.length}>Create account</button></form></article>;
}
export default async function Accounts({searchParams}) {
  if(!await isAdmin())redirect('/');
  const params=await searchParams;
  const [t,s,a]=await Promise.all([
    db().query('SELECT t.id,t.name,t.language FROM tutors t WHERE NOT EXISTS (SELECT 1 FROM accounts a WHERE a.tutor_id=t.id) ORDER BY t.name'),
    db().query('SELECT s.id,s.name,s.language FROM students s WHERE NOT EXISTS (SELECT 1 FROM accounts a WHERE a.student_id=s.id) ORDER BY s.name'),
    db().query('SELECT email,role,active FROM accounts ORDER BY email')
  ]);
  return <main className="shell"><aside><div className="brand"><span>TF</span>TutorFlow</div><p className="muted">LANGUAGE OPERATIONS</p><nav><Link href="/">Admissions</Link><Link href="/schedule">People &amp; scheduling</Link><Link href="/accounts" aria-current="page">Account access</Link><Link href="/learning">Learning reports</Link></nav></aside><section className="workspace">
  <header><div><p className="eyebrow">OPERATIONS / ACCESS</p><h1>Account access</h1><p className="muted">Create individual sign-in credentials for existing teaching profiles.</p></div><form action={signOut}><button className="secondary">Sign out</button></form></header>
  {errors[params.error]&&<p role="alert" className="panel error">{errors[params.error]}</p>}
  <div className="people-grid"><AccountForm role="tutor" profiles={t.rows}/><AccountForm role="student" profiles={s.rows}/></div>
  <article className="panel"><h2>Accounts</h2><div className="table"><table><thead><tr><th>Email</th><th>Role</th><th>Status</th></tr></thead><tbody>{a.rows.map(row=><tr key={row.email}><td>{row.email}</td><td>{row.role}</td><td>{row.active?'Active':'Inactive'}</td></tr>)}</tbody></table></div></article>
  </section></main>;
}
