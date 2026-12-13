import { sql, init } from '../../lib/db';
import { inr } from '../../lib/cats';
import { submitCustom, trackCustom } from './actions';
export const dynamic='force-dynamic';
export default async function Custom({searchParams}){
  const sp=await searchParams;await init();
  const t=sp.track?(await sql`select id,kind,status,quote,reply from custom_requests where id=${sp.track}`)[0]:null;
  return <div className="wrap pd1"><div className="title"><h1>Custom Orders</h1><p>Tell us your idea. We will send you a price and confirm the details.</p></div>
  {sp.sent&&<div className="panel center"><div style={{fontSize:48}}>🎉</div><h3>Request received!</h3><p>Your request code is <b>{sp.sent}</b>. Save it to check the status below. We will call you with a quote soon.</p></div>}
  <form action={submitCustom} className="panel f"><h3 className="w">What would you like made?</h3>
  <label>Type of work<select name="kind"><option>Blouse stitching</option><option>Maggam work</option><option>Fabric painting</option><option>Lehenga / Half saree</option><option>Dress / Gown</option><option>Kidswear</option><option>Alteration</option><option>Something else</option></select></label>
  <label>Based on item (optional)<input name="ref" defaultValue={sp.ref||''}/></label>
  <label className="w">Describe your idea (colours, pattern, neck or sleeve style, occasion)<textarea name="details" required rows="4"/></label>
  <label>Measurements / size<input name="size" placeholder="e.g. bust 36, or 'will visit for measurements'"/></label>
  <label>Budget (optional)<input name="budget" placeholder="e.g. ₹2000 to ₹3000"/></label>
  <label>Needed by<input name="needed_by" type="date"/></label>
  <label>Your name<input name="name" required/></label><label>Phone<input name="phone" type="tel" required pattern="[0-9+ ]{10,14}"/></label>
  <label className="w">Reference photos (up to 4)<input name="photos" type="file" accept="image/*" multiple/></label>
  <button className="btn w">Send request</button></form>
  <form action={trackCustom} className="panel f"><h3 className="w">Check your request</h3><label>Request code<input name="code" placeholder="C1234567" defaultValue={sp.track||''}/></label><button className="btn">Check status</button></form>
  {sp.track&&<div className="panel">{t?<><b>{t.id} · {t.kind}</b><p>Status: <b>{t.status}</b>{t.quote>0&&<> · Quote: <b>{inr(t.quote)}</b></>}</p>{t.reply&&<p>{t.reply}</p>}</>:<p>No request found with that code.</p>}</div>}</div>;
}
