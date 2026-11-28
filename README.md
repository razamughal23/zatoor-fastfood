# Zatoor Fast Food — Restaurant POS

A simple, complete point-of-sale (POS) web app for the Zatoor Fast Food
counter, built with Next.js (App Router). It handles:

- **Login** — staff must log in before using the app
- **Dashboard** — today's total sale, cash in hand, online total, bills,
  expenses, opening cash and expected cash in drawer
- **New Order** — tap menu items to build a bill; customer name & phone,
  Dine-In (with table no.) / Takeaway / Delivery, per-item notes, discount
  (Rs or %), Cash/Online payment, and **Save & Print** on an 80mm receipt
- **Invoices** — search any bill by phone number, customer name or invoice
  number; reprint or cancel (cancelled bills stay in the record)
- **Menu** — categories and items with prices, editable any time
- **Expenses** — daily kharcha, counted in the cash tally
- **Daily Closing** — expected cash vs. actually counted cash, difference
  shown clearly, past closings saved
- **Reports** — any date range: total sale, cash/online split, expenses,
  net, and item-wise best sellers
- **Settings** — restaurant name/address/phone (printed on bills), tax %,
  login change, **backup / restore**

All money is handled in integer paisa internally, and every bill total is
calculated once when the bill is saved — so the dashboard, reports and
closing always agree to the last paisa.

## Login

The login is set in the **`.env.local`** file (variables
`NEXT_PUBLIC_POS_USERNAME` and `NEXT_PUBLIC_POS_PASSWORD`). That file is
listed in `.gitignore`, so it is **never uploaded to GitHub**.

- To change the login later, edit those two lines in `.env.local` and
  restart / redeploy the app — no code change needed.
- The login can also be changed from the **Settings** tab inside the app.
- If `.env.local` is missing, the app falls back to `admin` / `admin123`.
- See `.env.example` for the file format.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 in the browser. For production mode:

```bash
npm run build
npm start
```

## Deploy on Vercel (from GitHub)

1. Push this folder to a GitHub repository — **but never upload the
   `.env.local` file**. (If you upload through the GitHub website, simply
   do not select it; `.gitignore` only protects you when using git.)
2. Go to https://vercel.com → **Add New → Project** → import the repository.
3. Before deploying, open **Settings → Environment Variables** in the
   Vercel project and add `NEXT_PUBLIC_POS_USERNAME` and
   `NEXT_PUBLIC_POS_PASSWORD` with the same values as in `.env.local`.
4. Click **Deploy**. Your POS will be live on its Vercel URL.

The site is protected by the login screen; keep the username/password
private.

## How data works — IMPORTANT

There is **no server database**. All data (menu, bills, expenses, closings)
is stored **in the browser of the computer being used** (localStorage).

- Always use the **same computer and same browser** for billing.
- Data is **not** shared between different computers or browsers.
- **Take the JSON backup daily** from **Settings → Download Backup** —
  it is the only copy of your data. If the PC or browser data is lost,
  restore from that file via **Settings → Restore Backup**.

## Printer tip

Use an **80mm thermal printer** and set it as the computer's default
printer. The receipt is designed for 80mm width. In the print dialog,
choose the thermal printer and (if asked) paper size 80mm. The receipt
also prints acceptably on a normal A4 printer.

## New features (v4)

- **Page-change loader:** a slim progress bar runs along the top whenever you move between pages, with a spinner screen while a page loads.
- **Auto sign-out:** if nobody uses the app for **6 hours** (no clicks, keys or touch), it signs out by itself and asks for login again — handy if the counter PC is left open.
- **Success popup:** placing an order now shows a green success toast with the invoice number and total (react-toastify).

## New features (v5)

- **KOT (Kitchen Order Ticket):** "Save & Print Bill + KOT" now prints the customer bill and a kitchen slip (items + quantities + notes, no prices, order type/table in big letters). Any invoice's KOT can be reprinted from the Invoices tab — a cancelled order's KOT is stamped "CANCELLED — DO NOT MAKE".
- **Protected invoice cancellation:** cancelling now asks for a reason (plus an optional note) and the **login password** — staff cannot cancel alone. The invoice stays in the records as CANCELLED with its reason and time, and it is excluded from Dashboard, Reports and Daily Closing totals (it already was excluded from the money maths; now the record shows why).
- **Customer history:** typing a phone number on the New Order page shows the returning customer's previous orders, total spent and last order, with a one-tap button to fill in their name.
