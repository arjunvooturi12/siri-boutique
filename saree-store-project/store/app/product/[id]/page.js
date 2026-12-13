import { notFound } from 'next/navigation';
import { sql, init } from '../../../lib/db';
import { EMOJI, inr } from '../../../lib/cats';
import { AddButton } from '../../Cart';
export const dynamic='force-dynamic';
export default async function Product({params}){
  const {id}=await params;await init();
  const [p]=/^\d+$/.test(id)?await sql`select * from products where id=${+id}`:[];
  if(!p)notFound();
  const off=p.mrp>p.price?Math.round(100-p.price/p.mrp*100):0;
  return <div className="wrap pd"><div className="mimg" style={p.image_url?{backgroundImage:`url(${p.image_url})`}:{background:'var(--rose)'}}>{!p.image_url&&EMOJI[p.category]}</div>
  <div><small>{p.category} · {p.sub}</small><h1>{p.name}</h1><div className="price big">{inr(p.price)}{off>0&&<><s>{inr(p.mrp)}</s><em>{off}% off</em></>}</div><p>{p.description}</p>
  <p className="small">🚚 Delivery across India · 💳 Online payment or cash on delivery · {p.stock>0&&p.stock<=3?`Only ${p.stock} left`:''}</p><AddButton p={p}/> <a className="btn alt sm" href={'/custom?ref='+encodeURIComponent(p.name)}>Customize this</a></div></div>;
}
