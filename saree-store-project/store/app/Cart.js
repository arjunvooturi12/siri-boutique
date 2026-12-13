'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
const Ctx=createContext(null);
export const useCart=()=>useContext(Ctx);
export function CartProvider({children}){
  const [items,setItems]=useState({});
  useEffect(()=>{try{setItems(JSON.parse(localStorage.getItem('cart')||'{}'))}catch{}},[]);
  const save=n=>{setItems(n);try{localStorage.setItem('cart',JSON.stringify(n))}catch{}};
  const add=(p,q=1)=>{const c=items[p.id];save({...items,[p.id]:{id:p.id,name:p.name,price:p.price,image:p.image_url,qty:Math.min((c?.qty||0)+q,Math.max(p.stock||1,1))}})};
  const setQty=(id,q)=>{const n={...items};if(q<=0)delete n[id];else n[id]={...n[id],qty:q};save(n)};
  const clear=()=>save({});
  const count=Object.values(items).reduce((a,b)=>a+b.qty,0);
  return <Ctx.Provider value={{items,add,setQty,clear,count}}>{children}</Ctx.Provider>;
}
export function Header({name}){const {count}=useCart();return <><div className="ann">✨ Festive & wedding collections now open · Custom stitching & maggam work on order ✨</div>
<header><div className="wrap nav"><Link className="logo" href="/">🌸 {name}</Link><nav><Link href="/#shop">Shop</Link><Link href="/custom">Custom Orders</Link><Link href="/#story">Our Story</Link><Link className="cartbtn" href="/cart">🛍 Cart <b>{count}</b></Link></nav></div></header></>}
export function AddButton({p}){const {add}=useCart();const [ok,setOk]=useState(false);
  return p.stock>0?<button className="btn sm" onClick={e=>{e.preventDefault();add(p);setOk(true);setTimeout(()=>setOk(false),1200)}}>{ok?'Added ✓':'Add to cart'}</button>:<b className="small">Sold out</b>}
