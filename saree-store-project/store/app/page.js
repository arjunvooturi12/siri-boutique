import Link from 'next/link';
import { sql, init, getShop } from '../lib/db';
import { CATS, EMOJI, inr } from '../lib/cats';
import { AddButton } from './Cart';
export const dynamic='force-dynamic';
export function Card({p}){const off=p.mrp>p.price?Math.round(100-p.price/p.mrp*100):0;
  return <Link href={`/product/${p.id}`} className="card"><div className="img" style={p.image_url?{backgroundImage:`url(${p.image_url})`}:{background:'var(--rose)'}}>{!p.image_url&&EMOJI[p.category]}{off>0&&<span className="tag">{off}% OFF</span>}{p.stock<=0&&<span className="tag out">Sold out</span>}</div>
  <div className="info"><small>{p.sub||p.category}</small><h3>{p.name}</h3><div className="price">{inr(p.price)}{off>0&&<s>{inr(p.mrp)}</s>}</div><AddButton p={p}/></div></Link>}
export default async function Home({searchParams}){
  const sp=await searchParams;const q=(sp.q||'').trim(),cat=sp.cat||'',sub=sp.sub||'';
  await init();const shop=await getShop();
  const rows=await sql`select * from products where (${cat}='' or category=${cat}) and (${sub}='' or sub=${sub}) and (${q}='' or name ilike ${'%'+q+'%'} or description ilike ${'%'+q+'%'} or sub ilike ${'%'+q+'%'}) order by created_at desc`;
  const url=(o)=>{const u=new URLSearchParams({q,cat,sub,...o});[...u].forEach(([k,v])=>!v&&u.delete(k));return '/?'+u+'#shop'};
  return <>
  <div className="hero"><i className="blob b1"/><i className="blob b2"/><i className="blob b3"/><div className="wrap"><span className="eyebrow">HANDMADE WITH LOVE</span><h1>Where every thread <span>tells a story</span></h1><p>{shop.tagline}</p>
  <form className="search" action="/#shop"><input name="q" defaultValue={q} placeholder="Search sarees, lehengas, maggam work…"/><button>Search</button></form><a className="btn" href="#shop">Shop now</a></div></div>
  <div className="wrap"><div className="tiles">{Object.keys(CATS).map(c=><Link key={c} href={url({cat:c,sub:''})} className="tile" style={{background:'var(--t'+Object.keys(CATS).indexOf(c)+')'}}><span className="em">{EMOJI[c]}</span>{c}</Link>)}</div></div>
  <section id="shop"><div className="wrap"><div className="title"><h2>{cat||'All Collections'}</h2></div>
  <div className="chips"><Link className={'chip '+(!cat?'on':'')} href={url({cat:'',sub:''})}>All</Link>{Object.keys(CATS).map(c=><Link key={c} className={'chip '+(cat===c?'on':'')} href={url({cat:c,sub:''})}>{c}</Link>)}</div>
  {cat&&<div className="chips sub">{CATS[cat]?.map(s=><Link key={s} className={'chip '+(sub===s?'on':'')} href={url({sub:sub===s?'':s})}>{s}</Link>)}</div>}
  <p className="small center">{rows.length} item{rows.length===1?'':'s'}</p>
  <div className="grid">{rows.length?rows.map(p=><Card key={p.id} p={p}/>):<div className="empty">😔 No items found. Try another word or category.</div>}</div></div></section>
  <section className="cta"><div className="wrap center"><h2>Want something made just for you?</h2><p>Custom blouse stitching, hand-painted sarees, maggam embroidery, lehengas and more, designed around your idea.</p><Link className="btn" href="/custom">Request a custom design</Link></div></section>
  <section id="story" className="story"><div className="wrap"><div className="title"><h2>Our Story</h2><p>From a small corner of our home to your wardrobe</p></div><div className="tl">{shop.story.map((c,i)=><div key={i} className="ch"><small>{c.when.toUpperCase()}</small><h3>{c.title}</h3><p>{c.text}</p></div>)}</div></div></section></>;
}
