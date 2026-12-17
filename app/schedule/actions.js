'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { isAdmin } from '../../lib/auth.mjs';
import { db } from '../../lib/db.mjs';
import { parsePerson, parseBooking, parseId, insertBooking } from '../../lib/scheduling.mjs';

async function requireAdmin() {
  if (!await isAdmin()) redirect('/');
}

function finish(error) {
  revalidatePath('/schedule');
  redirect(error ? '/schedule?error=' + error : '/schedule');
}

export async function createPerson(form) {
  await requireAdmin();
  const kind = form.get('kind');
  let person;
  try { person = parsePerson(Object.fromEntries(form), kind); }
  catch { finish('validation'); }
  if (kind === 'tutor') {
    await db().query('INSERT INTO tutors(name,language) VALUES($1,$2)', [person.name, person.language]);
  } else {
    await db().query('INSERT INTO students(name,language,level) VALUES($1,$2,$3)', [person.name, person.language, person.level]);
  }
  finish();
}

export async function bookLesson(form) {
  await requireAdmin();
  let booking;
  try { booking = parseBooking(Object.fromEntries(form)); }
  catch { finish('validation'); }
  let error;
  try { await insertBooking(db(), booking); }
  catch (cause) {
    if (cause.code === '23P01') error = 'overlap';
    else if (cause.code === '23503') error = 'language';
    else throw cause;
  }
  finish(error);
}

export async function changeLessonStatus(form) {
  await requireAdmin();
  let id;
  try { id = parseId(form.get('id')); } catch { finish('validation'); }
  const status = form.get('status');
  if (!['completed','cancelled','no-show'].includes(status)) finish('validation');
  const result = await db().query("UPDATE lessons SET status=$1 WHERE id=$2 AND status='scheduled'", [status,id]);
  finish(result.rowCount ? undefined : 'stale');
}
