'use server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {isAdmin,login,logout} from '../lib/auth.mjs';
import {db} from '../lib/db.mjs';
import {validateLead,stages} from '../lib/domain.mjs';
async function requireAdmin(){if(!await isAdmin())redirect('/');}
export async function signIn(form){if(!await login(form.get('email'),form.get('password')))redirect('/?error=login');redirect('/');}
export async function signOut(){await logout();redirect('/');}
export async function addLead(form){
 await requireAdmin();
 let lead;
 try{lead=validateLead(Object.fromEntries(form));}catch{redirect('/?error=validation');}
 await db().query('INSERT INTO leads(name,language,level) VALUES($1,$2,$3)',[lead.name,lead.language,lead.level]);
 revalidatePath('/');
 redirect('/');
}
export async function advanceLead(form){
 await requireAdmin();
 const id=String(form.get('id')), from=form.get('from'), index=stages.indexOf(from);
 if(!/^[1-9][0-9]{0,17}$/.test(id)||index<0||index>=stages.length-1)redirect('/?error=validation');
 await db().query('UPDATE leads SET status=$1 WHERE id=$2 AND status=$3',[stages[index+1],id,from]);
 revalidatePath('/');
 redirect('/');
}