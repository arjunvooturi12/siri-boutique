import { neon } from '@neondatabase/serverless';
export const sql = (...a) => neon(process.env.DATABASE_URL)(...a);
let ready;
export function init(){
  return (ready ||= (async()=>{
    await sql`create table if not exists products(id serial primary key,name text not null,category text not null,sub text,price int not null,mrp int default 0,stock int default 1,description text default '',image_url text default '',created_at timestamptz default now())`;
    await sql`create table if not exists orders(id text primary key,name text,phone text,address text,pincode text,note text,payment text,status text default 'New',total int,items jsonb,rzp_order_id text,paid boolean default false,created_at timestamptz default now())`;
    await sql`create table if not exists custom_requests(id text primary key,name text,phone text,kind text,details text,size text,budget text,needed_by text,ref text,photos jsonb default '[]',status text default 'New',quote int default 0,reply text default '',created_at timestamptz default now())`;
    await sql`create table if not exists settings(key text primary key,value jsonb)`;
  })());
}
export const DEFAULT_SHOP={name:"Siri Boutique",tagline:"Handpicked sarees, lovingly stitched clothes and hand-crafted maggam & painted designs, made with a mother’s care.",phone:"",story:[{when:"The Beginning",title:"A small room, a single sewing machine",text:"It all began in a tiny corner of our home with one sewing machine and a lot of courage. Neighbours brought their blouses for stitching, and word slowly spread."},{when:"The Struggle",title:"Late nights and early doubts",text:"There were days with no orders, and nights spent stitching by lamplight so every dress was ready on time. Every rupee went back into better fabric and finer thread."},{when:"Today",title:"A name families trust",text:"Today our sarees, maggam work and hand-painted designs reach families for weddings and festivals. Now we are opening our doors online."}]};
export async function getShop(){await init();const r=await sql`select value from settings where key='shop'`;return r[0]?.value||DEFAULT_SHOP}
