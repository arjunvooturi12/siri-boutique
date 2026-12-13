import { cookies } from 'next/headers';
import crypto from 'crypto';
const sig=()=>crypto.createHmac('sha256',process.env.SESSION_SECRET||'dev').update('admin').digest('hex');
export async function isAdmin(){const c=(await cookies()).get('adm');return !!c&&c.value===sig()}
export async function setAdmin(){(await cookies()).set('adm',sig(),{httpOnly:true,secure:true,sameSite:'lax',path:'/',maxAge:60*60*24*14})}
export async function clearAdmin(){(await cookies()).delete('adm')}
