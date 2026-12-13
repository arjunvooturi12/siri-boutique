import { redirect } from 'next/navigation';
import Link from 'next/link';
import { sql, init, getShop } from '../../lib/db';
import { isAdmin } from '../../lib/auth';
import { CATS, inr } from '../../lib/cats';
import { updateCustom, saveProduct, deleteProduct, setStatus, saveShop, logout } from './actions';
export const dynamic='force-dynamic';
export default async function Admin({searchParams}){
  if(!(await isAdmin()))redirect('/admin/login');
  const sp=await searchParams;const tab=sp.tab||'dash';await init();
  const products=await sql`select * from products order by created_at desc`;
  const orders=await sql`select * from orders order by created_at desc limit 200`;
  const customs=await sql`select * from custom_requests order by created_at desc limit 200`;
  const edit=sp.edit?products.find(p=>p.id===+sp.edit):null;const shop=await getShop();
  const live=orders.filter(o=>o.status!=='Cancelled');const rev=live.reduce((a,o)=>a+o.total,0);
  const byCat={},byItem={};live.forEach(o=>o.items.forEach(i=>{byCat[i.category]=(byCat[i.category]||0)+i.price*i.qty;byItem[i.name]=(byItem[i.name]||0)+i.qty}));
  const units=Object.values(byItem).reduce((a,b)=>a+b,0);
  const Bars=({o,f})=>{const m=Math.max(1,...Object.values(o));const e=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,6);return e.length?e.map(([k,v])=><div className="bar" key={k}><span>{k}</span><i style={{width:v/m*60+'%'}}/><span>{f(v)}</span></div>):<small>No sales yet.</small>};
  const e=edit||{};
  return <div className="wrap pd1"><div className="between"><h1>Owner Dashboard</h1><form action={logout}><button className="btn alt sm">Log out</button></form></div>
  <div className="tabs">{[['dash','📊 Dashboard'],['orders','📦 Orders'],['custom','🎨 Custom Requests'],['products','🛍 Products'],['shop','⚙ Shop & Story']].map(([k,l])=><Link key={k} href={'/admin?tab='+k} className={'chip '+(tab===k?'on':'')}>{l}</Link>)}</div>
  {tab==='dash'&&<><div className="kpis">{[['Revenue',inr(rev),'--rose'],['Orders',live.length,'--mint'],['Items sold',units,'--lav'],['New orders',orders.filter(o=>o.status==='New').length,'--peach']].map(([l,v,c])=><div className="kpi" key={l} style={{background:`var(${c})`}}><b>{v}</b><span>{l}</span></div>)}</div>
  <div className="f"><div className="panel"><h3>Revenue by category</h3><Bars o={byCat} f={inr}/></div><div className="panel"><h3>Best sellers</h3><Bars o={byItem} f={v=>v+' sold'}/></div></div>
  <div className="panel"><h3>Low stock</h3>{products.filter(p=>p.stock<=2).map(p=><div className="row" key={p.id}>{p.name}<b style={{marginLeft:'auto'}}>{p.stock} left</b></div>)}</div></>}
  {tab==='orders'&&<div className="panel">{orders.map(o=><div className="row top" key={o.id}><div className="g"><b>{o.id}</b> · {o.name} · {o.phone}<br/><small>{o.address}, {o.pincode}</small><br/><small>{o.items.map(i=>`${i.name} ×${i.qty}`).join(', ')}</small><br/><small>{o.note} · {o.payment} {o.payment==='Online'?(o.paid?'(PAID)':'(unpaid)'):''}</small></div><form action={setStatus}><b>{inr(o.total)}</b><br/><input type="hidden" name="id" value={o.id}/><select name="status" defaultValue={o.status}>{['New','Packed','Shipped','Delivered','Cancelled'].map(s=><option key={s}>{s}</option>)}</select><button className="btn sm">Save</button></form></div>)}{!orders.length&&<small>No orders yet.</small>}</div>}
  {tab==='custom'&&<div className="panel">{customs.map(c=><div className="row top" key={c.id}><div className="g"><b>{c.id}</b> · {c.name} · {c.phone}<br/><b>{c.kind}</b>{c.ref&&<small> (based on {c.ref})</small>}<br/><small>{c.details}</small><br/><small>Size: {c.size||'-'} · Budget: {c.budget||'-'} · Needed by: {c.needed_by||'-'}</small><br/>{(c.photos||[]).map((u,i)=><a key={i} href={u} target="_blank" rel="noopener"><img src={u} alt="" style={{height:60,borderRadius:8,marginRight:6}}/></a>)}</div>
  <form action={updateCustom} className="f" style={{minWidth:200}}><input type="hidden" name="id" value={c.id}/><label>Quote ₹<input name="quote" type="number" defaultValue={c.quote||''}/></label><label>Message to customer<textarea name="reply" rows="2" defaultValue={c.reply}/></label><select name="status" defaultValue={c.status}>{['New','Quoted','Accepted','In progress','Ready','Delivered','Declined'].map(s=><option key={s}>{s}</option>)}</select><button className="btn sm">Save</button></form></div>)}{!customs.length&&<small>No custom requests yet.</small>}</div>}
  {tab==='products'&&<><form action={saveProduct} className="panel f"><h3 className="w">{edit?'Edit product':'Add a product'}</h3>{edit&&<input type="hidden" name="id" value={e.id}/>}<input type="hidden" name="image_url" value={e.image_url||''}/>
  <label className="w">Name<input name="name" required defaultValue={e.name}/></label>
  <label>Category<select name="category" defaultValue={e.category}>{Object.keys(CATS).map(c=><option key={c}>{c}</option>)}</select></label>
  <label>Type<select name="sub" defaultValue={e.sub}>{Object.values(CATS).flat().map(s=><option key={s}>{s}</option>)}</select></label>
  <label>Price ₹<input name="price" type="number" required min="1" defaultValue={e.price}/></label><label>Original price ₹<input name="mrp" type="number" min="0" defaultValue={e.mrp}/></label><label>Stock<input name="stock" type="number" min="0" defaultValue={e.stock??1}/></label>
  <label className="w">Description<textarea name="description" rows="2" defaultValue={e.description}/></label><label className="w">Photo<input name="image" type="file" accept="image/*"/></label><button className="btn w">{edit?'Update':'Add product'}</button></form>
  <div className="panel"><h3>Products ({products.length})</h3>{products.map(p=><div className="row" key={p.id}><div className="th" style={p.image_url?{backgroundImage:`url(${p.image_url})`}:{background:'var(--rose)'}}/><div className="g"><b>{p.name}</b><br/><small>{p.category} · {p.sub} · {inr(p.price)} · stock {p.stock}</small></div><Link className="btn alt sm" href={'/admin?tab=products&edit='+p.id}>Edit</Link><form action={deleteProduct}><input type="hidden" name="id" value={p.id}/><button className="btn alt sm">Delete</button></form></div>)}</div></>}
  {tab==='shop'&&<form action={saveShop} className="panel f"><label>Shop name<input name="name" defaultValue={shop.name}/></label><label>Phone<input name="phone" defaultValue={shop.phone}/></label><label className="w">Tagline<textarea name="tagline" rows="2" defaultValue={shop.tagline}/></label>
  {shop.story.map((c,i)=><div className="w f" key={i}><label>Label<input name={'w'+i} defaultValue={c.when}/></label><label>Heading<input name={'t'+i} defaultValue={c.title}/></label><label className="w">Story text<textarea name={'x'+i} rows="3" defaultValue={c.text}/></label></div>)}<button className="btn w">Save</button></form>}
  </div>;
}
