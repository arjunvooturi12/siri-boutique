import './globals.css';
import { CartProvider, Header } from './Cart';
import { getShop } from '../lib/db';
export const dynamic='force-dynamic';
export async function generateMetadata(){const s=await getShop();return {title:s.name+' | Sarees, Lehengas & Custom Stitching',description:'Sarees, half sarees, lehengas, dresses, stitching, painting and maggam work from Telangana.'}}
export default async function Root({children}){
  const shop=await getShop();
  return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=Poppins:wght@400;500;600&display=swap"/></head>
  <body><CartProvider><Header name={shop.name}/>{children}
  <footer><p>🌸 {shop.name}</p>{shop.phone&&<p>Call us: {shop.phone}</p>}<a className="small" href="/admin">Owner login</a></footer></CartProvider></body></html>;
}
