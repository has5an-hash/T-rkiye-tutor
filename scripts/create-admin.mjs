import pg from 'pg';
import { createAccount } from '../lib/identity.mjs';

const {DATABASE_URL,ADMIN_EMAIL,ADMIN_PASSWORD}=process.env;
if(!DATABASE_URL||!ADMIN_EMAIL||!ADMIN_PASSWORD) {
  console.error('Set DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD in a local environment file.');
  process.exitCode=1;
} else {
  const pool=new pg.Pool({connectionString:DATABASE_URL});
  try {
    await createAccount(pool,{email:ADMIN_EMAIL,password:ADMIN_PASSWORD,role:'admin'});
    console.log('Administrator created. Remove the bootstrap password from the environment file.');
  } catch(error) {
    console.error(error.code==='23505'?'An account already uses this email. Existing accounts were not modified.':'Administrator creation failed; check the migration and input.');
    process.exitCode=1;
  } finally {await pool.end();}
}
