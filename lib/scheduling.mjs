import { languages, levels } from './domain.mjs';

export function parseId(value) {
  if (typeof value !== 'string' || !/^[1-9][0-9]{0,17}$/.test(value)) throw new Error('Invalid identifier');
  return value;
}

export function parsePerson(input, kind) {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name || name.length > 100 || !languages.includes(input.language)) throw new Error('Invalid person details');
  if (kind === 'student') {
    if (!levels.includes(input.level)) throw new Error('Invalid CEFR level');
    return {name, language: input.language, level: input.level};
  }
  if (kind !== 'tutor') throw new Error('Invalid person type');
  return {name, language: input.language};
}

export function parseUtc(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error('Invalid UTC timestamp');
  const date = new Date(value + ':00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,16) !== value) throw new Error('Invalid calendar date');
  return date;
}

export function parseBooking(input) {
  const startsAt = parseUtc(input.startsAt);
  const duration = Number(input.duration);
  if (!['30','45','60','90','120'].includes(input.duration)) throw new Error('Invalid duration');
  if (!languages.includes(input.language)) throw new Error('Invalid language');
  return {tutorId: parseId(input.tutorId), studentId: parseId(input.studentId), language: input.language, startsAt, endsAt: new Date(startsAt.getTime() + duration * 60000)};
}

export async function insertBooking(client, booking) {
  const result = await client.query(
    'INSERT INTO lessons(tutor_id,student_id,language,starts_at,ends_at) VALUES($1,$2,$3,$4,$5) RETURNING id',
    [booking.tutorId, booking.studentId, booking.language, booking.startsAt, booking.endsAt]
  );
  return result.rows[0].id;
}
