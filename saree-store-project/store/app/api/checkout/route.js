import Razorpay from 'razorpay';
import { sql, init } from '../../../lib/db';
export async function POST(req){
  const b=await req.json();await init();
  const need=['name','phone','address','pincode'];if(need.some(k=>!String(b[k]||'').trim())||!Array.isArray(b.items)||!b.items.length)return Response.json({error:'Please fill all required details.'},{status:400});
  const ids=b.items.map(i=>+i.id);const rows=await sql`select * from products where id = any(${ids})`;
  let total=0;const items=[];
  for(const i of b.items){const p=rows.find(r=>r.id===+i.id);const q=Math.max(1,Math.floor(+i.qty||1));
    if(!p)return Response.json({error:'An item is no longer available.'},{status:400});
    if(p.stock<q)return Response.json({error:`Only ${p.stock} left of ${p.name}.`},{status:400});
    total+=p.price*q;items.push({pid:p.id,name:p.name,category:p.category,qty:q,price:p.price})}
  const id='O'+Date.now().toString().slice(-8);const online=b.pay==='online';let rzp=null;
  if(online){rzp=await new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET}).orders.create({amount:total*100,currency:'INR',receipt:id})}
  await sql`insert into orders(id,name,phone,address,pincode,note,payment,total,items,rzp_order_id) values(${id},${b.name},${b.phone},${b.address},${b.pincode},${b.note||''},${online?'Online':'Cash on delivery'},${total},${JSON.stringify(items)},${rzp?.id||null})`;
  for(const i of items)await sql`update products set stock=greatest(stock-${i.qty},0) where id=${i.pid} and stock<99`;
  return Response.json({orderId:id,rzpOrderId:rzp?.id,amount:total*100,key:process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID});
}
