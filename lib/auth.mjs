import {createHmac,timingSafeEqual,randomBytes} from 'node:crypto';
import {cookies} from 'next/headers';
export function equal(a,b) {
 if(typeof a!=='string'||typeof b!=='string')return false;
 const x=Buffer.from(a),y=Buffer.from(b);
 return x.length===y.length&&timingSafeEqual(x,y);
}
function key(){
 const secret=process.env.SESSION_SECRET;
 if(!secret||secret.length<32)throw new Error('Configure SESSION_SECRET with at least 32 characters');
 return secret;
}
function sign(payload){return createHmac('sha256',key()).update(payload).digest('hex')}
export async function isAdmin(){
 const value=(await cookies()).get('tf_session')?.value;
 if(!value)return false;
 const parts=value.split('.');
 if(parts.length!==3)return false;
 const [expiry,nonce,signature]=parts;
 return Number.isSafeInteger(Number(expiry))&&Number(expiry)>Date.now()&&equal(signature,sign(expiry+'.'+nonce));
}
export async function login(password){
 if(!process.env.ADMIN_PASSWORD||process.env.ADMIN_PASSWORD.length<16||!equal(password,process.env.ADMIN_PASSWORD))return false;
 const expiry=Date.now()+3600000, payload=expiry+'.'+randomBytes(16).toString('hex');
 (await cookies()).set('tf_session',payload+'.'+sign(payload),{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',maxAge:3600});
 return true;
}
export async function logout(){(await cookies()).delete('tf_session')}