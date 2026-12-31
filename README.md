# COMMEY STORE

A fashion store for Ghana: shoes, clothing and accessories, priced in cedis, with accounts, checkout and an admin dashboard.

Built with Next.js, React, TypeScript, Tailwind CSS, Lucide icons and SQLite (built into Node, so there is no database to install).

## Run it

You need [Node.js](https://nodejs.org) 24 or newer (developed on 26).

```bash
npm install
npm run dev
```

Open http://localhost:3000. The database and 79 demonstration products are created on first use.

### Create your admin account

```bash
npm run create-admin
```

It asks for an email and password. Then sign in at `/account`; administrators go straight to `/admin`. Run it again with the same email to reset the password. It is safe to run while the store is open.

### Other commands

| Command | What it does |
| --- | --- |
| `npm run build`, then `npm start` | Build and run the fast production version |
| `npm test` | Automated tests: phone numbers, prices, stock, tampered totals, payment confirmation, data safety |
| `npm run typecheck`, `npm run lint` | Code checks |
| `npm run db:reset` | Start again with a fresh catalogue. Stop the store first. The old database is kept as a backup beside it |

## Before you sell anything

- **Replace the demonstration products.** Names, prices and descriptions are examples, and the photographs are free-licence images from Unsplash. Some show other companies' shoes or logos. Use photographs of your own stock.
- **Check delivery fees and times** in Admin > Settings. The figures there are placeholders, not agreements with a courier.
- **Add your contact email and phone**, and edit the returns policy, in Admin > Settings.
- **Read the privacy page** (`src/app/(store)/privacy/page.tsx`) and make sure it matches how you work.
- **Watch the Orders page.** The store does not send emails or texts. Customers see a private order page they can bookmark; you see new orders in the dashboard.

## Taking payments

Without any setup, customers can pay on delivery, in cash or by mobile money. For cards and mobile money online:

1. Open a [Paystack](https://paystack.com) account and copy your secret key. Start with the test key (`sk_test_…`).
2. Copy `.env.example` to `.env.local`, then set `PAYSTACK_SECRET_KEY` and `SITE_URL`.
3. In Paystack, set the webhook address to `https://your-domain/api/webhooks/paystack`.
4. Restart, and place a test order.

An online order is only marked paid after the server asks Paystack directly and the amount and currency match. Never put the key in code or share it. To use another provider, write one file that implements `PaymentProvider` in `src/lib/payments/index.ts`.

## Putting it online

Use a host that runs Node and gives you a **persistent disk** (a VPS, Railway, Render or Fly.io, for example). Hosts with temporary disks, such as Vercel, would lose orders and uploads.

1. Set `SITE_URL` to your https address, and point `DATABASE_PATH` and `UPLOADS_DIR` at the persistent disk.
2. `npm ci && npm run build && npm start`, behind HTTPS.
3. Run `npm run create-admin` on the server.
4. Back up the database file and the uploads folder regularly.

Run one copy of the server. Sign-in and checkout rate limits are held in memory, and SQLite expects one machine.

## Where things are

| Path | Contents |
| --- | --- |
| `src/app/(store)` | Shop pages |
| `src/app/admin` | Dashboard |
| `src/app/api` | Search, uploads, payment webhook |
| `src/components` | Interface pieces |
| `src/lib/config.ts` | Store name, collections, colours, countries |
| `src/lib/seed-data.ts` | Starting products, categories and regions |
| `src/lib/orders.ts` | Order, stock and payment rules |
| `data/` | Your database and uploads. Private; not committed |

Stock is counted per size, not per colour. If you stock colours separately, add each as its own product.

To deliver abroad later, add the country in `src/lib/config.ts` and its zones to the `delivery_zones` table; phone validation in `src/lib/format.ts` accepts Ghanaian numbers only and would need extending.
