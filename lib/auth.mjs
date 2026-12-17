import { cookies } from 'next/headers';
import { db } from './db.mjs';
import { authenticate, resolveSession, revokeSession } from './identity.mjs';

const cookieName='tf_session';
export async function currentAccount() {
  const token=(await cookies()).get(cookieName)?.value;
  return token?resolveSession(db(),token):null;
}
export async function isAdmin() {
  return (await currentAccount())?.role==='admin';
}
export async function login(email,password) {
  const token=await authenticate(db(),email,password);
  if(!token)return false;
  const jar=await cookies();
  await revokeSession(db(),jar.get(cookieName)?.value);
  jar.set(cookieName,token,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',maxAge:8*3600});
  return true;
}
export async function logout() {
  const jar=await cookies();
  await revokeSession(db(),jar.get(cookieName)?.value);
  jar.delete(cookieName);
}
