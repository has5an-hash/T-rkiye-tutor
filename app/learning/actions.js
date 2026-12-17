'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { currentAccount } from '../../lib/auth.mjs';
import { db } from '../../lib/db.mjs';
import { parseReport,saveReport } from '../../lib/learning.mjs';

export async function submitReport(form) {
  const account=await currentAccount();
  if(account?.role!=='tutor')redirect('/');
  let report;
  try {report=parseReport(Object.fromEntries(form));}
  catch {redirect('/learning?error=validation');}
  try {await saveReport(db(),account,report);}
  catch(error) {
    if(['FORBIDDEN','UNAVAILABLE'].includes(error.code))redirect('/learning?error=unavailable');
    throw error;
  }
  revalidatePath('/learning');
  revalidatePath('/portal');
  redirect('/learning?saved=1');
}
