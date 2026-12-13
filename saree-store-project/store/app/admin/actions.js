'use server';
import { put } from '@vercel/blob';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sql, init, getShop } from '../../lib/db';
import { isAdmin, setAdmin, clearAdmin } from '../../lib/auth';
const guard=async()=>{if(!(await isAdmin()))redirect('/admin/login')};
export async function login(fd){if(process.env.ADMIN_PASSWORD&&fd.get('password')===process.env.ADMIN_PASSWORD){await setAdmin();redirect('/admin')}redirect('/admin/login?e=1')}
export async function logout(){await clearAdmin();redirect('/')}
export async function saveProduct(fd){await guard();await init();
  let img=fd.get('image_url')||'';const file=fd.get('image');
  if(file&&file.size>0){const r=await put('products/'+Date.now()+'-'+file.name.replace(/[^\w.]/g,'_'),file,{access:'public'});img=r.url}
  const v=[fd.get('name'),fd.get('category'),fd.get('sub'),+fd.get('price')||0,+fd.get('mrp')||0,+fd.get('stock')||0,fd.get('description')||'',img];const id=fd.get('id');
  if(id)await sql`update products set name=${v[0]},category=${v[1]},sub=${v[2]},price=${v[3]},mrp=${v[4]},stock=${v[5]},description=${v[6]},image_url=${v[7]} where id=${+id}`;
  else await sql`insert into products(name,category,sub,price,mrp,stock,description,image_url) values(${v[0]},${v[1]},${v[2]},${v[3]},${v[4]},${v[5]},${v[6]},${v[7]})`;
  revalidatePath('/');redirect('/admin?tab=products')}
export async function deleteProduct(fd){await guard();await sql`delete from products where id=${+fd.get('id')}`;revalidatePath('/');redirect('/admin?tab=products')}
export async function setStatus(fd){await guard();await sql`update orders set status=${fd.get('status')} where id=${fd.get('id')}`;redirect('/admin?tab=orders')}
export async function saveShop(fd){await guard();await init();const s=await getShop();
  const story=[0,1,2].map(i=>({when:fd.get('w'+i),title:fd.get('t'+i),text:fd.get('x'+i)}));
  const v={...s,name:fd.get('name'),tagline:fd.get('tagline'),phone:fd.get('phone'),story};
  await sql`insert into settings(key,value) values('shop',${JSON.stringify(v)}) on conflict(key) do update set value=excluded.value`;revalidatePath('/');redirect('/admin?tab=shop')}

export async function updateCustom(fd){await guard();await sql`update custom_requests set status=${fd.get('status')},quote=${+fd.get('quote')||0},reply=${fd.get('reply')||''} where id=${fd.get('id')}`;redirect('/admin?tab=custom')}
