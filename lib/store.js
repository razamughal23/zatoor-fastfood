import { useEffect, useState } from "react";
import { MENU_CATEGORIES, MENU_DEALS } from "./menuData";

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

export { formatRs } from "./format";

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

export function seedData() {
  // Fresh installs seed the restaurant's REAL menu — the same shared
  // data (lib/menuData.js) the public website shows. Existing stored
  // browser data is never overwritten: seedData only runs when there
  // is no stored data at all.
  const categories = [];
  const items = [];
  const itemIdByName = {};
  for (const cat of MENU_CATEGORIES) {
    const catId = uid() + cat.id;
    categories.push({ id: catId, name: cat.title });
    for (const mi of cat.items) {
      const id = uid() + mi.name.replace(/\s+/g, "");
      itemIdByName[mi.name] = id;
      const item = {
        id,
        name: mi.name,
        categoryId: catId,
        pricePaisa: mi.pricePaisa,
        available: true,
      };
      if (mi.sizes && mi.sizes.length) {
        item.sizes = mi.sizes.map((s) => ({
          name: s.name,
          pricePaisa: s.pricePaisa,
        }));
      }
      items.push(item);
    }
  }
  const deals = MENU_DEALS.map((d) => ({
    id: uid() + d.id,
    name: d.name,
    pricePaisa: d.pricePaisa,
    components: (d.components || [])
      .filter((c) => itemIdByName[c.itemName])
      .map((c) => {
        const item = items.find((i) => i.id === itemIdByName[c.itemName]);
        return {
          itemId: item.id,
          qty: c.qty,
          name: item.name,
          pricePaisa: item.pricePaisa,
        };
      }),
  }));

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
    deals,
    invoices: [],
    expenses: [],
    dayInfo: {},
    closings: [],
    shifts: [],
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
    // Shape upgrades for data stored by older builds: fields added
    // later default in-memory here and are written back on the next
    // save. (Deals arrived after the first builds shipped.)
    if (!Array.isArray(parsed.deals)) parsed.deals = [];
    // Shifts arrived with the 3 PM–4 AM business-day fix. Older stored
    // data has no shifts array — default it, never wipe anything.
    if (!Array.isArray(parsed.shifts)) parsed.shifts = [];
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
/* Customer pending balance + collected amount / change                */
/*                                                                     */
/* At bill time the customer may hand over less than the bill         */
/* (Rs 680 bill, Rs 620 given → Rs 60 pending, to collect later) or   */
/* more (Rs 1,000 given → Rs 320 change to return). The invoice       */
/* stores tenderedPaisa (what was handed over, null = full payment    */
/* assumed), paidPaisa (actually received toward the bill),           */
/* pendingPaisa (still owed) and changePaisa. Later collections of    */
/* the pending part are appended to pendingCollections[] with the     */
/* shift/businessDate they were received in, so the drawer of the     */
/* shift that RECEIVES the money is the one that counts it.           */
/* ------------------------------------------------------------------ */

/**
 * Split a bill by what the customer handed over.
 * tendered null/undefined/"" = full payment (paid in full).
 */
export function paymentSplit(totalPaisa, tenderedPaisa) {
  const total = Math.max(0, Math.round(totalPaisa) || 0);
  if (tenderedPaisa == null || tenderedPaisa === "") {
    return { paidPaisa: total, pendingPaisa: 0, changePaisa: 0 };
  }
  const tendered = Math.max(0, Math.round(tenderedPaisa) || 0);
  return {
    paidPaisa: Math.min(tendered, total),
    pendingPaisa: Math.max(0, total - tendered),
    changePaisa: Math.max(0, tendered - total),
  };
}

/** Amount received toward an invoice so far (legacy = full total). */
export function invoicePaidPaisa(inv) {
  if (!inv) return 0;
  return inv.paidPaisa != null ? inv.paidPaisa : inv.totalPaisa || 0;
}

/** Amount still owed on an invoice (legacy = nothing pending). */
export function invoicePendingPaisa(inv) {
  if (!inv) return 0;
  return inv.pendingPaisa != null ? inv.pendingPaisa : 0;
}

function collectionsOf(inv) {
  return Array.isArray(inv.pendingCollections)
    ? inv.pendingCollections
    : [];
}

/**
 * What was received AT BILL TIME (before any later pending
 * collections). Summaries credit this to the invoice's own
 * shift/day and credit each later collection to the shift/day it
 * was received in — so collecting old pending in a later shift
 * never rewrites the original shift's drawer.
 */
export function invoiceInitialPaidPaisa(inv) {
  const collectedLater = collectionsOf(inv).reduce(
    (s, c) => s + (c.amountPaisa || 0),
    0
  );
  return Math.max(0, invoicePaidPaisa(inv) - collectedLater);
}

/**
 * Collect (part of) an invoice's pending balance inside an
 * updateData() mutator (mutates `data`). Amount is capped at the
 * pending balance; cancelled invoices collect nothing. Returns the
 * amount actually collected (0 when nothing was collectable).
 */
export function collectPending(
  data,
  invoiceId,
  amountPaisa,
  { shiftId = null, businessDate = null, payment = "Cash" } = {}
) {
  const inv = (data.invoices || []).find((i) => i.id === invoiceId);
  if (!inv || inv.status !== "active") return 0;
  const pending = invoicePendingPaisa(inv);
  const amount = Math.min(
    pending,
    Math.max(0, Math.round(amountPaisa) || 0)
  );
  if (amount <= 0) return 0;
  inv.paidPaisa = invoicePaidPaisa(inv) + amount;
  inv.pendingPaisa = pending - amount;
  if (!Array.isArray(inv.pendingCollections)) inv.pendingCollections = [];
  inv.pendingCollections.push({
    amountPaisa: amount,
    at: Date.now(),
    shiftId: shiftId || null,
    businessDate: businessDate || todayStr(),
    payment: payment === "Online" ? "Online" : "Cash",
  });
  return amount;
}

/**
 * Money actually received in a scope, split Cash/Online:
 *  - initial payments on the scope's own active invoices, plus
 *  - pending collections received in the scope (on ANY active
 *    invoice, even one billed in an earlier shift/day).
 * `invoiceInScope(inv)` / `collectionInScope(c)` decide membership.
 * Also returns pendingPaisa (pending created by the scope's bills
 * and not collected within the scope) and pendingCollectedPaisa
 * (all pending collected in the scope).
 */
export function receivedInScope(data, invoiceInScope, collectionInScope) {
  const active = (data.invoices || []).filter(
    (i) => i.status === "active"
  );
  let cashPaisa = 0;
  let onlinePaisa = 0;
  let pendingCollectedPaisa = 0;
  let pendingPaisa = 0;
  for (const inv of active) {
    if (invoiceInScope(inv)) {
      const initial = invoiceInitialPaidPaisa(inv);
      if (inv.payment === "Online") onlinePaisa += initial;
      else cashPaisa += initial;
      // Pending this scope's bill created, minus what was collected
      // back inside the same scope (added below via collections).
      pendingPaisa += Math.max(
        0,
        (inv.totalPaisa || 0) - initial
      );
    }
    for (const c of collectionsOf(inv)) {
      if (!collectionInScope(c)) continue;
      pendingCollectedPaisa += c.amountPaisa || 0;
      if (c.payment === "Online") onlinePaisa += c.amountPaisa || 0;
      else cashPaisa += c.amountPaisa || 0;
      if (invoiceInScope(inv)) pendingPaisa -= c.amountPaisa || 0;
    }
  }
  return {
    cashPaisa,
    onlinePaisa,
    pendingPaisa: Math.max(0, pendingPaisa),
    pendingCollectedPaisa,
  };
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
  // Cash/Online = money ACTUALLY RECEIVED that day: initial payments
  // on the day's bills (a part-paid bill contributes only what was
  // handed over) + pending balances collected that day. An invoice
  // is Online only when it says so — legacy bills count as Cash.
  const { cashPaisa, onlinePaisa, pendingPaisa, pendingCollectedPaisa } =
    receivedInScope(
      data,
      (inv) => inv.dateStr === dateStr,
      (c) => c.businessDate === dateStr
    );
  const expensesPaisa = (data.expenses || [])
    .filter((e) => e.dateStr === dateStr)
    .reduce((s, e) => s + e.amountPaisa, 0);
  const openingCashPaisa =
    (data.dayInfo && data.dayInfo[dateStr]
      ? data.dayInfo[dateStr].openingCashPaisa
      : 0) || 0;
  // Account Float: the day's opening ONLINE account balance, stored
  // per day in dayInfo exactly like the drawer float beside it.
  const openingAccountPaisa =
    (data.dayInfo && data.dayInfo[dateStr]
      ? data.dayInfo[dateStr].openingAccountPaisa
      : 0) || 0;
  return {
    dateStr,
    bills: active.length,
    cancelledCount: cancelled.length,
    totalSalePaisa,
    cashPaisa,
    onlinePaisa,
    pendingPaisa,
    pendingCollectedPaisa,
    expensesPaisa,
    openingCashPaisa,
    expectedCashPaisa: openingCashPaisa + cashPaisa - expensesPaisa,
    openingAccountPaisa,
    expectedAccountPaisa: openingAccountPaisa + onlinePaisa,
  };
}

/* ------------------------------------------------------------------ */
/* Shifts — the restaurant opens ~3 PM and closes ~4 AM the NEXT      */
/* calendar day, so a "business day" cannot be the calendar date: at  */
/* midnight the date flips and one night's sales split in two. A      */
/* shift is opened explicitly (Shift Start popup), carries the        */
/* businessDate of the day it STARTED, and every invoice/expense      */
/* saved while it is open is stamped with its shiftId + that          */
/* businessDate — so post-midnight bills stay in the same shift.      */
/* ------------------------------------------------------------------ */

export function getOpenShift(data) {
  if (!data || !Array.isArray(data.shifts)) return null;
  return data.shifts.find((s) => s.status === "open") || null;
}

export function getShiftById(data, shiftId) {
  if (!data || !Array.isArray(data.shifts) || !shiftId) return null;
  return data.shifts.find((s) => s.id === shiftId) || null;
}

/** Pure record factory (kept separate so the logic is testable). */
export function createShiftRecord({
  openingCashPaisa = 0,
  openingAccountPaisa = 0,
  startedAt = Date.now(),
} = {}) {
  return {
    id: uid(),
    // Business date = calendar date on which the shift STARTED.
    businessDate: todayStr(new Date(startedAt)),
    startedAt,
    endedAt: null,
    status: "open",
    openingCashPaisa: Math.round(openingCashPaisa) || 0,
    openingAccountPaisa: Math.round(openingAccountPaisa) || 0,
    countedPaisa: null,
    countedAccountPaisa: null,
    differencePaisa: null,
    accountDifferencePaisa: null,
  };
}

/**
 * Start a shift inside an updateData() mutator (mutates `data`).
 * Also mirrors the floats into dayInfo[businessDate] so legacy
 * day-based views keep working. Returns the shift, or the existing
 * open shift if one is already open (never two open shifts).
 */
export function applyStartShift(data, opts = {}) {
  if (!Array.isArray(data.shifts)) data.shifts = [];
  const existing = getOpenShift(data);
  if (existing) return existing;
  const shift = createShiftRecord(opts);
  data.shifts.push(shift);
  if (!data.dayInfo) data.dayInfo = {};
  data.dayInfo[shift.businessDate] = {
    ...(data.dayInfo[shift.businessDate] || {}),
    openingCashPaisa: shift.openingCashPaisa,
    openingAccountPaisa: shift.openingAccountPaisa,
  };
  return shift;
}

/** Convenience wrapper used by the UI: load, start, persist. */
export function startShift(opts = {}) {
  let shift = null;
  updateData((d) => {
    shift = applyStartShift(d, opts);
  });
  return shift;
}

/**
 * Summary for one shift. An invoice/expense belongs to the shift when
 * its shiftId matches; legacy rows saved before shifts existed have
 * no shiftId and fall back to dateStr === shift.businessDate.
 */
export function shiftSummary(data, shift) {
  if (!shift) return null;
  const belongs = (row) =>
    row.shiftId
      ? row.shiftId === shift.id
      : row.dateStr === shift.businessDate;
  const rows = (data.invoices || []).filter(belongs);
  const active = rows.filter((i) => i.status === "active");
  const cancelled = rows.filter((i) => i.status === "cancelled");
  const totalSalePaisa = active.reduce((s, i) => s + i.totalPaisa, 0);
  // Cash/Online = money ACTUALLY RECEIVED in this shift: initial
  // payments on the shift's bills + pending collections received
  // during this shift (even for bills from earlier shifts).
  const { cashPaisa, onlinePaisa, pendingPaisa, pendingCollectedPaisa } =
    receivedInScope(
      data,
      belongs,
      (c) => c.shiftId === shift.id
    );
  const expensesPaisa = (data.expenses || [])
    .filter(belongs)
    .reduce((s, e) => s + e.amountPaisa, 0);
  const openingCashPaisa = shift.openingCashPaisa || 0;
  const openingAccountPaisa = shift.openingAccountPaisa || 0;
  return {
    shiftId: shift.id,
    businessDate: shift.businessDate,
    dateStr: shift.businessDate,
    startedAt: shift.startedAt,
    endedAt: shift.endedAt,
    bills: active.length,
    cancelledCount: cancelled.length,
    totalSalePaisa,
    cashPaisa,
    onlinePaisa,
    pendingPaisa,
    pendingCollectedPaisa,
    expensesPaisa,
    openingCashPaisa,
    expectedCashPaisa: openingCashPaisa + cashPaisa - expensesPaisa,
    openingAccountPaisa,
    expectedAccountPaisa: openingAccountPaisa + onlinePaisa,
  };
}

/**
 * End the open shift inside an updateData() mutator (mutates `data`):
 * snapshots the totals onto the shift, marks it closed, and writes a
 * closings[] record in the exact old shape (plus shiftId/times).
 * Returns the closing record, or null when no shift is open.
 */
export function applyEndShift(
  data,
  { countedPaisa, countedAccountPaisa = null } = {}
) {
  const shift = getOpenShift(data);
  if (!shift || countedPaisa == null) return null;
  const s = shiftSummary(data, shift);
  const differencePaisa = s.expectedCashPaisa - countedPaisa;
  const accountDifferencePaisa =
    countedAccountPaisa == null
      ? null
      : s.expectedAccountPaisa - countedAccountPaisa;
  const endedAt = Date.now();
  shift.status = "closed";
  shift.endedAt = endedAt;
  shift.countedPaisa = countedPaisa;
  shift.countedAccountPaisa = countedAccountPaisa;
  shift.differencePaisa = differencePaisa;
  shift.accountDifferencePaisa = accountDifferencePaisa;
  shift.totalSalePaisa = s.totalSalePaisa;
  shift.cashSalesPaisa = s.cashPaisa;
  shift.onlineSalesPaisa = s.onlinePaisa;
  shift.expensesPaisa = s.expensesPaisa;
  shift.expectedPaisa = s.expectedCashPaisa;
  shift.expectedAccountPaisa = s.expectedAccountPaisa;
  shift.pendingPaisa = s.pendingPaisa;
  shift.pendingCollectedPaisa = s.pendingCollectedPaisa;
  shift.bills = s.bills;
  const record = {
    dateStr: shift.businessDate,
    shiftId: shift.id,
    startedAt: shift.startedAt,
    endedAt,
    closedAt: endedAt,
    openingCashPaisa: s.openingCashPaisa,
    cashSalesPaisa: s.cashPaisa,
    expensesPaisa: s.expensesPaisa,
    expectedPaisa: s.expectedCashPaisa,
    countedPaisa,
    differencePaisa,
    openingAccountPaisa: s.openingAccountPaisa,
    onlineSalesPaisa: s.onlinePaisa,
    expectedAccountPaisa: s.expectedAccountPaisa,
    countedAccountPaisa,
    accountDifferencePaisa,
    pendingPaisa: s.pendingPaisa,
    pendingCollectedPaisa: s.pendingCollectedPaisa,
  };
  if (!Array.isArray(data.closings)) data.closings = [];
  // Replace any earlier closing for this shift — or a legacy closing
  // for the same business date (that IS this business day's record).
  data.closings = data.closings.filter((c) =>
    c.shiftId ? c.shiftId !== shift.id : c.dateStr !== shift.businessDate
  );
  data.closings.push(record);
  return record;
}

/** Convenience wrapper used by the UI: load, end, persist. */
export function endShift(opts = {}) {
  let record = null;
  updateData((d) => {
    record = applyEndShift(d, opts);
  });
  return record;
}
