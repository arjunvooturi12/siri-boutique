'use client';
import { useState } from 'react';
import Script from 'next/script';
import { useCart } from '../Cart';
import { inr } from '../../lib/cats';
export default function CartPage(){
  const {items,setQty,clear}=useCart();const list=Object.values(items);const total=list.reduce((a,b)=>a+b.price*b.qty,0);
  const [f,setF]=useState({name:'',phone:'',pincode:'',address:'',note:'',pay:'online'});const [msg,setMsg]=useState('');const [done,setDone]=useState(null);const [busy,setBusy]=useState(false);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  async function order(e){e.preventDefault();setMsg('');setBusy(true);
    try{const r=await fetch('/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...f,items:list.map(i=>({id:i.id,qty:i.qty}))})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Failed');
      if(f.pay==='cod'){clear();setDone(d.orderId);return}
      new window.Razorpay({key:d.key,amount:d.amount,currency:'INR',order_id:d.rzpOrderId,name:'Saree Studio',prefill:{name:f.name,contact:f.phone},theme:{color:'#e79ab1'},
        handler:async res=>{const v=await fetch('/api/verify',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({orderId:d.orderId,...res})});if(v.ok){clear();setDone(d.orderId)}else setMsg('Payment could not be verified. Please contact us with order '+d.orderId)}}).open();
    }catch(x){setMsg(x.message)}finally{setBusy(false)}}
  if(done)return <div className="wrap center pd1"><div style={{fontSize:64}}>🎉</div><h1>Thank you!</h1><p>Your order <b>{done}</b> is placed. We will contact you shortly.</p><a className="btn" href="/">Continue shopping</a></div>;
  if(!list.length)return <div className="wrap center pd1"><h1>Your cart is empty</h1><p>Browse our sarees and lehengas 💕</p><a className="btn" href="/">Shop now</a></div>;
  return <div className="wrap pd1"><Script src="https://checkout.razorpay.com/v1/checkout.js"/><h1>Your cart</h1>
  <div className="panel">{list.map(i=><div className="row" key={i.id}><div className="th" style={i.image?{backgroundImage:`url(${i.image})`}:{background:'var(--rose)'}}/><div className="g"><b>{i.name}</b><br/><small>{inr(i.price)}</small></div><button className="btn alt sm" onClick={()=>setQty(i.id,i.qty-1)}>−</button><b>{i.qty}</b><button className="btn alt sm" onClick={()=>setQty(i.id,i.qty+1)}>+</button></div>)}<h3 style={{marginTop:14}}>Total {inr(total)}</h3></div>
  <form className="panel f" onSubmit={order}><h3 className="w">Delivery details</h3>
  <label>Full name<input required value={f.name} onChange={set('name')}/></label><label>Phone<input required type="tel" pattern="[0-9+ ]{10,14}" value={f.phone} onChange={set('phone')}/></label><label>Pincode<input required value={f.pincode} onChange={set('pincode')}/></label>
  <label className="w">Address<textarea required rows="2" value={f.address} onChange={set('address')}/></label><label className="w">Notes (measurements, design wishes)<textarea rows="2" value={f.note} onChange={set('note')}/></label>
  <label className="w">Payment<select value={f.pay} onChange={set('pay')}><option value="online">Pay online (UPI / Card / NetBanking)</option><option value="cod">Cash on delivery</option></select></label>
  <button className="btn w" disabled={busy}>{busy?'Please wait…':f.pay==='online'?'Pay '+inr(total):'Place order'}</button>{msg&&<p className="err w">{msg}</p>}</form></div>;
}
