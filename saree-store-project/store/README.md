# Siri Boutique: full online store

The shop name is stored in the database. Change it any time in Admin > Shop & Story (the browser title and header update automatically).

Customer shop (search, categories, cart, checkout with Razorpay or cash on delivery) and a private owner dashboard
(products with photo upload, orders, sales stats, shop and story editor).

## Set up (about 30 minutes, all free to start)
1. Create a free account on github.com and upload this folder as a new repository.
2. Create a free account on vercel.com, choose "Add New > Project" and import that repository.
3. In the Vercel project, open **Storage** and add **Neon** (database) and **Blob** (photos). Vercel fills in
   DATABASE_URL and BLOB_READ_WRITE_TOKEN for you.
4. Create a Razorpay account (razorpay.com), complete KYC, then copy your Key ID and Key Secret.
5. In Vercel > Settings > Environment Variables add:
   ADMIN_PASSWORD (your owner password), SESSION_SECRET (any long random text),
   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, NEXT_PUBLIC_RAZORPAY_KEY_ID (same value as the Key ID).
6. Click **Deploy**. Open your-site.vercel.app/admin to log in and add products.
   Tables are created automatically on first visit.
7. Optional: connect your own domain name under Vercel > Settings > Domains.

## Run on your computer
npm install, copy .env.example to .env.local and fill it in, then npm run dev.

## Notes
- Use Razorpay "Test mode" keys first and place a test order before going live.
- Customers send custom design requests at /custom (with reference photos). You quote a price and update the status in Admin > Custom Requests, and they can check progress with their request code.
- Stock goes down when an order is placed. If you cancel an order, add the stock back by editing the product.
