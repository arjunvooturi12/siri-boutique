'use server';
import { put } from '@vercel/blob';
import { redirect } from 'next/navigation';
import { sql, init } from '../../lib/db';
export async function submitCustom(fd){
  await init();const id='C'+Date.now().toString().slice(-7);const photos=[];
  for(const f of fd.getAll('photos').slice(0,4)){if(f&&f.size>0&&f.size<8e6&&f.type.startsWith('image/')){const r=await put('custom/'+id+'-'+f.name.replace(/[^\w.]/g,'_'),f,{access:'public'});photos.push(r.url)}}
  await sql`insert into custom_requests(id,name,phone,kind,details,size,budget,needed_by,ref,photos) values(${id},${fd.get('name')},${fd.get('phone')},${fd.get('kind')},${fd.get('details')},${fd.get('size')||''},${fd.get('budget')||''},${fd.get('needed_by')||''},${fd.get('ref')||''},${JSON.stringify(photos)})`;
  redirect('/custom?sent='+id);
}
export async function trackCustom(fd){redirect('/custom?track='+encodeURIComponent((fd.get('code')||'').toString().trim().toUpperCase()))}
