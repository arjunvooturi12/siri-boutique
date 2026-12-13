import { login } from '../actions';
export default async function Login({searchParams}){const sp=await searchParams;
  return <div className="wrap pd1 center"><h1>Owner Login</h1><form action={login} className="panel f" style={{maxWidth:360,margin:'20px auto'}}><label className="w">Password<input name="password" type="password" required autoFocus/></label><button className="btn w">Log in</button>{sp.e&&<p className="err w">Wrong password.</p>}</form></div>}
