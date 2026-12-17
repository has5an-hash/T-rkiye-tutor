'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { isAdmin } from '../../lib/auth.mjs';
import { db } from '../../lib/db.mjs';
import { createAccount } from '../../lib/identity.mjs';

export async function addAccount(form) {
  if(!await isAdmin())redirect('/');
  const role=form.get('role');
  if(!['tutor','student'].includes(role))redirect('/accounts?error=validation');
  let error;
  try {await createAccount(db(),{email:form.get('email'),password:form.get('password'),role,tutorId:form.get('profileId'),studentId:form.get('profileId')});}
  catch(cause){
    if(cause.code==='23505')error='duplicate';
    else if(cause.code==='23503'||!cause.code)error='validation';
    else throw cause;
  }
  revalidatePath('/accounts');
  redirect(error?'/accounts?error='+error:'/accounts');
}
