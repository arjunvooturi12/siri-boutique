import crypto from 'crypto';
import { sql } from '../../../lib/db';
export async function POST(req){
  const b=await req.json();
  const [o]=await sql`select rzp_order_id from orders where id=${b.orderId}`;
  const exp=crypto.createHmac('sha256',process.env.RAZORPAY_KEY_SECRET).update(`${o?.rzp_order_id}|${b.razorpay_payment_id}`).digest('hex');
  if(!o||exp!==b.razorpay_signature)return Response.json({error:'Invalid'},{status:400});
  await sql`update orders set paid=true where id=${b.orderId}`;return Response.json({ok:true});
}
