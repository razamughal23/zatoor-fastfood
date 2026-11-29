import { useEffect, useState } from "react";

export const STORAGE_KEY = "pos_data_v1";
// Mirror copy of the same data, refreshed on every save. If the main
// key is ever lost or corrupted on its own (browser storage cleanup,
// a bad write), loadData() restores from the mirror instead of wiping
// the shop back to demo data.
export const BACKUP_KEY = "pos_data_v1_backup";

/* ------------------------------------------------------------------ */
/* Money helpers — everything is INTEGER PAISA (Rs 1 = 100 paisa).     */
/* Floats are never used to store or total money.                      */
/* ------------------------------------------------------------------ */

export function rsToPaisa(rs) {
  const n = parseFloat(rs);
  if (isNaN(n)) return 0;
  return Math.round(n * 100);
}

export function formatRs(paisa) {
  const p = Math.round(Number(paisa) || 0);
  const sign = p < 0 ? "-" : "";
  const abs = Math.abs(p);
  const rupees = Math.floor(abs / 100);
  const rem = abs % 100;
  const grouped = rupees.toLocaleString("en-US");
  if (rem === 0) return `${sign}Rs ${grouped}`;
  return `${sign}Rs ${grouped}.${String(rem).padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

export function todayStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/* ------------------------------------------------------------------ */
/* Totals — computed ONCE when an invoice is saved and stored on it.   */
/* Dashboards / reports only ever sum the stored totals.               */
/* discountValue: for "flat" it is a rupee amount, for "percent" a %.  */
/* ------------------------------------------------------------------ */

export function computeTotals(lines, discountType, discountValue, taxPercent) {
  const subtotalPaisa = (lines || []).reduce(
    (sum, l) => sum + Math.round(l.pricePaisa) * Math.round(l.qty),
    0
  );

  let discountPaisa = 0;
  if (discountType === "percent") {
    const pct = parseFloat(discountValue) || 0;
    discountPaisa = Math.round((subtotalPaisa * pct) / 100);
  } else if (discountType === "flat") {
    discountPaisa = rsToPaisa(discountValue);
  }
  if (discountPaisa < 0) discountPaisa = 0;
  if (discountPaisa > subtotalPaisa) discountPaisa = subtotalPaisa;

  const taxable = subtotalPaisa - discountPaisa;
  const pct = parseFloat(taxPercent) || 0;
  const taxPaisa = pct > 0 ? Math.round((taxable * pct) / 100) : 0;
  const totalPaisa = taxable + taxPaisa;

  return { subtotalPaisa, discountPaisa, taxPaisa, totalPaisa };
}

/* ------------------------------------------------------------------ */
/* Invoice search — matches phone, customer name or invoice number.    */
/* ------------------------------------------------------------------ */

export function searchInvoices(invoices, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return invoices;
  return (invoices || []).filter((inv) => {
    return (
      String(inv.number || "").toLowerCase().includes(q) ||
      String(inv.customerName || "").toLowerCase().includes(q) ||
      String(inv.phone || "").toLowerCase().includes(q)
    );
  });
}

/* ------------------------------------------------------------------ */
/* Customer history — past ACTIVE orders for a phone number.           */
/* Phone matching ignores spaces/dashes and country-code differences.  */
/* ------------------------------------------------------------------ */

export function normalizePhone(p) {
  return String(p || "").replace(/\D/g, "");
}

export function phonesMatch(a, b) {
  // Compare on the last 10 digits: Pakistani mobiles appear as
  // 03xx-xxxxxxx, 3xx-xxxxxxx or +92 3xx-xxxxxxx — the last 10
  // digits are the same subscriber number in every format.
  const key = (p) => {
    const d = normalizePhone(p);
    return d.length >= 10 ? d.slice(-10) : d;
  };
  const ka = key(a);
  const kb = key(b);
  if (ka.length < 7 || kb.length < 7) return false;
  return ka === kb;
}

export function customerHistory(invoices, phone) {
  const past = (invoices || [])
    .filter((i) => i.status === "active" && phonesMatch(i.phone, phone))
    .sort((a, b) => b.createdAt - a.createdAt);
  return {
    orders: past,
    count: past.length,
    totalPaisa: past.reduce((s, i) => s + i.totalPaisa, 0),
    name: past.length ? past[0].customerName || "" : "",
    last: past.length ? past[0] : null,
  };
}

/* ------------------------------------------------------------------ */
/* Seed data                                                           */
/* ------------------------------------------------------------------ */

function uid() {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
  );
}
export { uid };

const SEED_MENU = [
  // [categoryName, itemName, priceRs]
  ["Burgers", "Zinger Burger", 450],
  ["Burgers", "Beef Burger", 380],
  ["Burgers", "Chicken Cheese Burger", 420],
  ["Burgers", "Grilled Chicken Burger", 400],
  ["Burgers", "Fish Burger", 350],
  ["Pizza", "Chicken Tikka Pizza (Small)", 550],
  ["Pizza", "Chicken Tikka Pizza (Medium)", 950],
  ["Pizza", "Chicken Tikka Pizza (Large)", 1450],
  ["Pizza", "Chicken Fajita Pizza (Medium)", 999],
  ["Pizza", "Cheese Lovers Pizza (Small)", 500],
  ["Fast Food", "French Fries", 200],
  ["Fast Food", "Loaded Fries", 350],
  ["Fast Food", "Chicken Wings (6 Pc)", 380],
  ["Fast Food", "Chicken Shawarma", 250],
  ["Fast Food", "Chicken Paratha Roll", 300],
  ["Fast Food", "Crispy Broast (2 Pc)", 550],
  ["Drinks", "Cold Drink (Can)", 80],
  ["Drinks", "Cold Drink (1.5 Litre)", 180],
  ["Drinks", "Mineral Water (Small)", 60],
  ["Drinks", "Mint Margarita", 150],
  ["Drinks", "Fresh Lime Soda", 120],
  ["Drinks", "Doodh Patti Chai", 100],
];

export function seedData() {
  const categories = [];
  const catIdByName = {};
  for (const [catName] of SEED_MENU) {
    if (!catIdByName[catName]) {
      const id = uid() + catName.replace(/\s+/g, "");
      catIdByName[catName] = id;
      categories.push({ id, name: catName });
    }
  }
  const items = SEED_MENU.map(([, name, priceRs]) => {
    const catName = SEED_MENU.find((row) => row[1] === name)[0];
    return {
      id: uid() + name.replace(/\s+/g, ""),
      name,
      categoryId: catIdByName[catName],
      pricePaisa: Math.round(priceRs * 100),
      available: true,
    };
  });

  return {
    settings: {
      restaurantName: "Zatoor Fast Food",
      address: "Nand St, Sham Nagar Rajgarh, Lahore, 54300",
      phone: "03201019611",
      taxPercent: 0,
      // Login comes from .env.local (NEXT_PUBLIC_POS_USERNAME /
      // NEXT_PUBLIC_POS_PASSWORD) so it is never committed to GitHub.
      // Falls back to admin / admin123 when the env vars are not set.
      // Can also be changed later from the Settings tab.
      username: process.env.NEXT_PUBLIC_POS_USERNAME || "admin",
      password: process.env.NEXT_PUBLIC_POS_PASSWORD || "admin123",
      // false = the login still comes from .env.local / the fallback,
      // so the loadData() migration may refresh it from the env file.
      // Settings sets this to true when the user changes the login
      // there — a user-chosen login is never overwritten by the env.
      loginCustomized: false,
    },
    categories,
    items,
    invoices: [],
    expenses: [],
    dayInfo: {},
    closings: [],
    seq: 1,
  };
}

/* ------------------------------------------------------------------ */
/* Load / save                                                         */
/* ------------------------------------------------------------------ */

function parseValidData(raw) {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    // Light shape guard — broken data counts as "no data".
    if (p && p.settings && Array.isArray(p.items)) return p;
  } catch (_) {}
  return null;
}

let persistRequested = false;
function requestPersistentStorage() {
  // Ask the browser to treat this origin's storage as persistent so it
  // is not evicted under storage pressure. Fire-and-forget, once.
  if (persistRequested) return;
  persistRequested = true;
  try {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(() => {});
    }
  } catch (_) {}
}

export function loadData() {
  if (typeof window === "undefined") return null;
  requestPersistentStorage();
  try {
    let parsed = parseValidData(window.localStorage.getItem(STORAGE_KEY));
    if (!parsed) {
      // Main copy missing/broken — restore the mirror if it survives.
      const mirror = parseValidData(
        window.localStorage.getItem(BACKUP_KEY)
      );
      if (mirror) {
        parsed = mirror;
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        } catch (_) {}
      }
    }
    if (!parsed) {
      const fresh = seedData();
      saveData(fresh);
      return fresh;
    }
    // Login migration (fixes the reported login failure): the
    // .env.local login only takes effect when the browser FIRST seeds
    // its data. If this browser was seeded earlier — with the fallback
    // admin login, or with an older env login — the current env login
    // never applied and the file's username kept failing. So whenever
    // real env credentials are present and the stored login was NOT
    // deliberately changed in Settings (loginCustomized), adopt the
    // env login. Legacy stored data has loginCustomized undefined,
    // which counts as "not customized". A login the user changed in
    // Settings is NEVER overwritten here.
    const envUser = process.env.NEXT_PUBLIC_POS_USERNAME;
    const envPass = process.env.NEXT_PUBLIC_POS_PASSWORD;
    const envPairIsReal =
      !!envUser &&
      !!envPass &&
      !(envUser === "admin" && envPass === "admin123");
    if (
      envPairIsReal &&
      parsed.settings.loginCustomized !== true &&
      (parsed.settings.username !== envUser ||
        parsed.settings.password !== envPass)
    ) {
      parsed.settings.username = envUser;
      parsed.settings.password = envPass;
      saveData(parsed);
    }
    return parsed;
  } catch (e) {
    const fresh = seedData();
    try {
      saveData(fresh);
    } catch (_) {}
    return fresh;
  }
}

export function saveData(data) {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(data);
  window.localStorage.setItem(STORAGE_KEY, raw);
  // Keep the mirror in step; a mirror failure must never break a save.
  try {
    window.localStorage.setItem(BACKUP_KEY, raw);
  } catch (_) {}
}

/** Load fresh data, mutate it, persist it, and return the result. */
export function updateData(mutator) {
  const data = loadData();
  mutator(data);
  saveData(data);
  return data;
}

/** React hook: loads POS data on mount, exposes a refresh(). */
export function usePosData() {
  const [data, setData] = useState(null);
  useEffect(() => {
    setData(loadData());
  }, []);
  const refresh = () => setData(loadData());
  return { data, refresh, setData };
}

/* ------------------------------------------------------------------ */
/* Shared aggregations (always over STORED invoice totals)             */
/* ------------------------------------------------------------------ */

export function invoicesForDate(data, dateStr) {
  return (data.invoices || []).filter((i) => i.dateStr === dateStr);
}

export function daySummary(data, dateStr) {
  const todays = invoicesForDate(data, dateStr);
  const active = todays.filter((i) => i.status === "active");
  const cancelled = todays.filter((i) => i.status === "cancelled");
  const totalSalePaisa = active.reduce((s, i) => s + i.totalPaisa, 0);
  const cashPaisa = active
    .filter((i) => i.payment === "Cash")
    .reduce((s, i) => s + i.totalPaisa, 0);
  const onlinePaisa = active
    .filter((i) => i.payment === "Online")
    .reduce((s, i) => s + i.totalPaisa, 0);
  const expensesPaisa = (data.expenses || [])
    .filter((e) => e.dateStr === dateStr)
    .reduce((s, e) => s + e.amountPaisa, 0);
  const openingCashPaisa =
    (data.dayInfo && data.dayInfo[dateStr]
      ? data.dayInfo[dateStr].openingCashPaisa
      : 0) || 0;
  return {
    dateStr,
    bills: active.length,
    cancelledCount: cancelled.length,
    totalSalePaisa,
    cashPaisa,
    onlinePaisa,
    expensesPaisa,
    openingCashPaisa,
    expectedCashPaisa: openingCashPaisa + cashPaisa - expensesPaisa,
  };
}
