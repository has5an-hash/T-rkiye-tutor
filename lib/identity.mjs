import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { parseId } from './scheduling.mjs';

const scrypt=promisify(scryptCallback);
const digest=value=>createHash('sha256').update(value).digest('hex');
const options={N:32768,r:8,p:1,maxmem:64*1024*1024};
const dummySalt=Buffer.alloc(16, 11);
const dummyHash='scrypt-v1:'+dummySalt.toString('hex')+':'+Buffer.alloc(64).toString('hex');

export function normalizeEmail(value) {
  const email=typeof value==='string'?value.trim().toLowerCase():'';
  if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid email');
  return email;
}
export async function hashPassword(password) {
  if(typeof password!=='string'||password.length<12||password.length>256) throw new Error('Use 12 to 256 characters');
  const salt=randomBytes(16);
  const hash=await scrypt(password,salt,64,options);
  return 'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex');
}
export async function verifyPassword(password,encoded) {
  if(typeof password!=='string'||password.length>256)return false;
  const valid=typeof encoded==='string'&&/^scrypt-v1:[0-9a-f]{32}:[0-9a-f]{128}$/.test(encoded);
  const [,salt,expected]=(valid?encoded:dummyHash).split(':');
  const actual=await scrypt(password,Buffer.from(salt,'hex'),64,options);
  return timingSafeEqual(actual,Buffer.from(expected,'hex')) && valid;
}
export async function createAccount(client,{email,password,role,tutorId=null,studentId=null}) {
  email=normalizeEmail(email);
  if(!['admin','tutor','student'].includes(role))throw new Error('Invalid role');
  if(role==='tutor') { tutorId=parseId(tutorId); studentId=null; }
  else if(role==='student') { studentId=parseId(studentId); tutorId=null; }
  else {tutorId=null;studentId=null;}
  const hash=await hashPassword(password);
  return (await client.query('INSERT INTO accounts(email,password_hash,role,tutor_id,student_id) VALUES($1,$2,$3,$4,$5) RETURNING id',[email,hash,role,tutorId,studentId])).rows[0].id;
}
export function tokenHash(token) {
  if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))return null;
  return digest(token);
}
export async function startSession(client,accountId) {
  const token=randomBytes(32).toString('base64url');
  await client.query("INSERT INTO sessions(token_hash,account_id,expires_at) VALUES($1,$2,now()+interval '8 hours')",[tokenHash(token),accountId]);
  return token;
}
export async function resolveSession(client,token) {
  const hash=tokenHash(token);
  if(!hash)return null;
  const result=await client.query('SELECT a.id,a.email,a.role,a.tutor_id,a.student_id FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=$1 AND s.expires_at>now() AND a.active',[hash]);
  return result.rows[0]??null;
}
export async function revokeSession(client,token) {
  const hash=tokenHash(token);
  if(hash)await client.query('DELETE FROM sessions WHERE token_hash=$1',[hash]);
}
export async function authenticate(client,email,password) {
  if(typeof password!=='string'||password.length>256)return null;
  try {email=normalizeEmail(email);}catch{return null;}
  const identifier=digest(email);
  const attempt=await client.query(`INSERT INTO login_attempts(identifier_hash,window_start,attempts) VALUES($1,now(),1)
    ON CONFLICT(identifier_hash) DO UPDATE SET
      attempts=CASE WHEN login_attempts.window_start < now()-interval '15 minutes' THEN 1 ELSE LEAST(login_attempts.attempts+1,1000) END,
      window_start=CASE WHEN login_attempts.window_start < now()-interval '15 minutes' THEN now() ELSE login_attempts.window_start END
    RETURNING attempts`,[identifier]);
  if(attempt.rows[0].attempts>10)return null;
  const user=(await client.query('SELECT id,password_hash,active FROM accounts WHERE email=$1',[email])).rows[0];
  const matches=await verifyPassword(password,user?.password_hash);
  if(!user?.active||!matches)return null;
  await client.query('DELETE FROM login_attempts WHERE identifier_hash=$1',[identifier]);
  return startSession(client,user.id);
}

export async function portalLessons(client,account) {
  if(!account||!['student','tutor'].includes(account.role))throw new Error('Forbidden');
  const field=account.role==='student'?'student_id':'tutor_id';
  const id=account[field];
  if(!id)throw new Error('Forbidden');
  return (await client.query(`SELECT l.id,l.starts_at,l.ends_at,l.language,l.status,t.name AS tutor,s.name AS student
    FROM lessons l JOIN tutors t ON t.id=l.tutor_id JOIN students s ON s.id=l.student_id
    WHERE l.${field}=$1 ORDER BY l.starts_at DESC LIMIT 100`,[id])).rows;
}
