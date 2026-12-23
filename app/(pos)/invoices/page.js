"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  usePosData,
  updateData,
  todayStr,
  getOpenShift,
  formatRs,
  rsToPaisa,
  searchInvoices,
  invoicePaidPaisa,
  invoicePendingPaisa,
  collectPending,
} from "../../../lib/store";
import Receipt from "../../../components/Receipt";
import Kot from "../../../components/Kot";
import { toast } from "react-toastify";

const CANCEL_REASONS = [
  "Dummy / test entry",
  "Customer cancelled the order",
  "Wrong order entered",
  "Duplicate entry",
  "Payment not received",
  "Other",
];

export default function InvoicesPage() {
  const { data, refresh } = usePosData();
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState(todayStr());
  const [allDates, setAllDates] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [printJob, setPrintJob] = useState(null);
  const [cancelFor, setCancelFor] = useState(null);
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const [note, setNote] = useState("");
  const [pw, setPw] = useState("");
  const [pwErr, setPwErr] = useState("");
  // Collect-pending modal state.
  const [collectFor, setCollectFor] = useState(null);
  const [collectAmt, setCollectAmt] = useState("");
  const [collectPayment, setCollectPayment] = useState("Cash");

  // Default the date filter to the OPEN SHIFT's business date, so
  // after midnight the shift's bills (stamped with that date) are
  // what shows — not an empty new calendar day.
  const dateInitRef = useRef(false);
  useEffect(() => {
    if (data && !dateInitRef.current) {
      dateInitRef.current = true;
      const shift = getOpenShift(data);
      if (shift) setDateFilter(shift.businessDate);
    }
  }, [data]);

  useEffect(() => {
    if (printJob) {
      const t = setTimeout(() => window.print(), 120);
      return () => clearTimeout(t);
    }
  }, [printJob]);

  const results = useMemo(() => {
    if (!data) return [];
    let list = searchInvoices(data.invoices, query);
    if (!allDates) list = list.filter((i) => i.dateStr === dateFilter);
    return [...list].sort((a, b) => b.createdAt - a.createdAt);
  }, [data, query, dateFilter, allDates]);

  if (!data) return <div className="loading-screen">Loading…</div>;

  const selected = selectedId
    ? data.invoices.find((i) => i.id === selectedId)
    : null;

  function openCollect(inv) {
    setCollectAmt(String(invoicePendingPaisa(inv) / 100));
    setCollectPayment(inv.payment === "Online" ? "Online" : "Cash");
    setCollectFor(inv);
  }

  function confirmCollect() {
    if (!collectFor) return;
    const amountPaisa = rsToPaisa(collectAmt);
    if (amountPaisa <= 0) {
      toast.error("Amount likhein — kitne paisay mile hain?");
      return;
    }
    let collected = 0;
    let remaining = 0;
    updateData((d) => {
      // Stamp the collection with the shift open RIGHT NOW so that
      // shift's drawer counts the money. No shift open = still
      // recordable, stamped with calendar today.
      const shift = getOpenShift(d);
      collected = collectPending(d, collectFor.id, amountPaisa, {
        shiftId: shift ? shift.id : null,
        businessDate: shift ? shift.businessDate : todayStr(),
        payment: collectPayment,
      });
      const inv = d.invoices.find((i) => i.id === collectFor.id);
      remaining = inv ? invoicePendingPaisa(inv) : 0;
    });
    setCollectFor(null);
    refresh();
    if (collected > 0) {
      toast.success(
        `Pending collected: ${formatRs(collected)} (${collectPayment})` +
          (remaining > 0
            ? ` — abhi ${formatRs(remaining)} baaki hai`
            : " — bill pura clear ho gaya ✔")
      );
    } else {
      toast.error("Kuch collect nahi hua — pending pehle hi clear tha?");
    }
  }

  function openCancel(inv) {
    setReason(CANCEL_REASONS[0]);
    setNote("");
    setPw("");
    setPwErr("");
    setCancelFor(inv);
  }

  function confirmCancel() {
    if (!cancelFor) return;
    // Cancelling needs the login password, so staff cannot cancel
    // an invoice on their own.
    if (pw !== data.settings.password) {
      setPwErr("Wrong password — the invoice was NOT cancelled.");
      return;
    }
    const fullReason = note.trim() ? `${reason} — ${note.trim()}` : reason;
    const number = cancelFor.number;
    updateData((d) => {
      const target = d.invoices.find((i) => i.id === cancelFor.id);
      if (target) {
        target.status = "cancelled";
        target.cancelReason = fullReason;
        target.cancelledAt = Date.now();
      }
    });
    setCancelFor(null);
    refresh();
    toast.success(
      `Invoice ${number} cancelled — it stays in the records but no longer counts in sales.`
    );
  }

  return (
    <div>
      <h1 className="page-title">Invoices</h1>
      <p className="page-sub">
        Search by phone number, customer name or invoice number.
      </p>

      <div className="panel">
        <div className="row-flex">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="🔍 Search phone / name / INV-0001"
            style={{ flex: 1, minWidth: 220 }}
          />
          <input
            type="date"
            value={dateFilter}
            disabled={allDates}
            onChange={(e) => setDateFilter(e.target.value)}
          />
          <label
            className="row-flex"
            style={{ gap: 6, fontSize: 14, fontWeight: 600 }}
          >
            <input
              type="checkbox"
              checked={allDates}
              onChange={(e) => setAllDates(e.target.checked)}
            />
            All dates
          </label>
        </div>
      </div>

      {selected ? (
        <div className="panel">
          <div className="row-flex" style={{ marginBottom: 10 }}>
            <h2 style={{ margin: 0 }}>
              {selected.number}{" "}
              {selected.status === "cancelled" ? (
                <span className="badge badge-red">CANCELLED</span>
              ) : (
                <span className="badge badge-green">ACTIVE</span>
              )}{" "}
              {selected.status === "active" &&
              invoicePendingPaisa(selected) > 0 ? (
                <span className="badge badge-orange">
                  Pending {formatRs(invoicePendingPaisa(selected))}
                </span>
              ) : null}
            </h2>
            <div className="spacer" />
            <button
              className="btn btn-sm"
              onClick={() =>
                setPrintJob({ invoice: selected, kind: "bill" })
              }
            >
              🖨 Reprint Bill
            </button>
            <button
              className="btn btn-sm"
              onClick={() =>
                setPrintJob({ invoice: selected, kind: "kot" })
              }
            >
              🍳 Print KOT
            </button>
            {selected.status === "active" &&
            invoicePendingPaisa(selected) > 0 ? (
              <button
                className="btn btn-sm btn-green"
                onClick={() => openCollect(selected)}
              >
                💰 Collect Pending (
                {formatRs(invoicePendingPaisa(selected))})
              </button>
            ) : null}
            {selected.status === "active" ? (
              <button
                className="btn btn-sm btn-danger"
                onClick={() => openCancel(selected)}
              >
                Cancel Invoice
              </button>
            ) : null}
            <button
              className="btn btn-sm"
              onClick={() => setSelectedId(null)}
            >
              ✕ Close
            </button>
          </div>
          <div className="detail-grid">
            <div>
              <span className="k">Date / Time: </span>
              {new Date(selected.createdAt).toLocaleString("en-GB")}
            </div>
            <div>
              <span className="k">Payment: </span>
              {selected.payment}
            </div>
            <div>
              <span className="k">Customer: </span>
              {selected.customerName || "—"}
            </div>
            <div>
              <span className="k">Phone: </span>
              {selected.phone || "—"}
            </div>
            <div>
              <span className="k">Order Type: </span>
              {selected.orderType}
              {selected.orderType === "Dine-In" && selected.tableNo
                ? ` — Table ${selected.tableNo}`
                : ""}
            </div>
            {selected.status === "cancelled" ? (
              <>
                <div>
                  <span className="k">Cancelled: </span>
                  {selected.cancelledAt
                    ? new Date(selected.cancelledAt).toLocaleString("en-GB")
                    : "—"}
                </div>
                <div>
                  <span className="k">Cancel Reason: </span>
                  {selected.cancelReason || "—"}
                </div>
              </>
            ) : null}
          </div>
          <table className="tbl">
            <thead>
              <tr>
                <th>Item</th>
                <th className="num">Price</th>
                <th className="num">Qty</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {selected.lines.map((l, idx) => (
                <tr key={idx}>
                  <td>
                    {l.name}
                    {l.isDeal && l.components ? (
                      <div style={{ color: "#66707f", fontSize: 12 }}>
                        {l.components
                          .map((c) => `${c.qty}× ${c.name}`)
                          .join(", ")}
                      </div>
                    ) : null}
                    {l.note ? (
                      <div style={{ color: "#66707f", fontSize: 12 }}>
                        Note: {l.note}
                      </div>
                    ) : null}
                  </td>
                  <td className="num">{formatRs(l.pricePaisa)}</td>
                  <td className="num">{l.qty}</td>
                  <td className="num">{formatRs(l.pricePaisa * l.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ maxWidth: 300, marginLeft: "auto", marginTop: 10 }}>
            <div className="total-row">
              <span>Subtotal</span>
              <span>{formatRs(selected.subtotalPaisa)}</span>
            </div>
            {selected.discountPaisa > 0 ? (
              <div className="total-row">
                <span>Discount</span>
                <span>− {formatRs(selected.discountPaisa)}</span>
              </div>
            ) : null}
            {selected.taxPaisa > 0 ? (
              <div className="total-row">
                <span>Tax</span>
                <span>{formatRs(selected.taxPaisa)}</span>
              </div>
            ) : null}
            <div className="total-row grand">
              <span>Total</span>
              <span>{formatRs(selected.totalPaisa)}</span>
            </div>
            {selected.paidPaisa != null ||
            invoicePendingPaisa(selected) > 0 ? (
              <div className="total-row">
                <span>Paid</span>
                <span>{formatRs(invoicePaidPaisa(selected))}</span>
              </div>
            ) : null}
            {invoicePendingPaisa(selected) > 0 ? (
              <div
                className="total-row"
                style={{ color: "#c2410c", fontWeight: 800 }}
              >
                <span>Pending Balance</span>
                <span>{formatRs(invoicePendingPaisa(selected))}</span>
              </div>
            ) : null}
            {selected.changePaisa > 0 ? (
              <>
                <div className="total-row">
                  <span>Cash Given</span>
                  <span>{formatRs(selected.tenderedPaisa)}</span>
                </div>
                <div className="total-row">
                  <span>Change Returned</span>
                  <span>{formatRs(selected.changePaisa)}</span>
                </div>
              </>
            ) : null}
          </div>
          {selected.pendingCollections &&
          selected.pendingCollections.length > 0 ? (
            <div style={{ marginTop: 12, fontSize: 13.5, color: "#55606e" }}>
              <strong>Pending collections:</strong>{" "}
              {selected.pendingCollections
                .map(
                  (c) =>
                    `${formatRs(c.amountPaisa)} (${c.payment}, ${new Date(
                      c.at
                    ).toLocaleString("en-GB")})`
                )
                .join(" · ")}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="panel">
        <table className="tbl">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Time</th>
              <th>Customer</th>
              <th>Phone</th>
              <th>Type</th>
              <th>Payment</th>
              <th className="num">Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {results.map((inv) => (
              <tr
                key={inv.id}
                className="clickable"
                onClick={() => setSelectedId(inv.id)}
              >
                <td style={{ fontWeight: 700 }}>{inv.number}</td>
                <td>
                  {new Date(inv.createdAt).toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </td>
                <td>{inv.customerName || "—"}</td>
                <td>{inv.phone || "—"}</td>
                <td>{inv.orderType}</td>
                <td>{inv.payment}</td>
                <td className="num">{formatRs(inv.totalPaisa)}</td>
                <td>
                  {inv.status === "cancelled" ? (
                    <span className="badge badge-red">Cancelled</span>
                  ) : (
                    <span className="badge badge-green">Active</span>
                  )}{" "}
                  {inv.status === "active" &&
                  invoicePendingPaisa(inv) > 0 ? (
                    <span className="badge badge-orange">
                      Pending {formatRs(invoicePendingPaisa(inv))}
                    </span>
                  ) : null}
                </td>
              </tr>
            ))}
            {results.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ color: "#66707f" }}>
                  No invoices found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {collectFor ? (
        <div className="modal-overlay" onClick={() => setCollectFor(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>
              Collect Pending — {collectFor.number}
            </h2>
            <p style={{ color: "#55606e", fontSize: 14 }}>
              {collectFor.customerName || collectFor.phone || "Customer"}{" "}
              ka pending balance{" "}
              <strong>
                {formatRs(invoicePendingPaisa(collectFor))}
              </strong>{" "}
              hai (bill {formatRs(collectFor.totalPaisa)}, paid{" "}
              {formatRs(invoicePaidPaisa(collectFor))}).
              {getOpenShift(data)
                ? " Ye paisay chal rahi shift ke drawer mein ginay jayenge."
                : " ⚠️ Koi shift open nahi hai — paisay aaj ki date par record honge, kisi shift ke drawer mein nahi ayenge."}
            </p>
            <label className="field">
              <span>Amount Received (Rs)</span>
              <input
                type="number"
                min="0"
                step="any"
                value={collectAmt}
                onChange={(e) => setCollectAmt(e.target.value)}
                autoFocus
              />
            </label>
            <div className="row-flex" style={{ marginBottom: 6 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>
                Payment
              </span>
              <div className="toggle-group green">
                {["Cash", "Online"].map((p) => (
                  <button
                    key={p}
                    className={collectPayment === p ? "active" : ""}
                    onClick={() => setCollectPayment(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 9, marginTop: 12 }}>
              <button
                className="btn btn-green"
                style={{ flex: 1 }}
                onClick={confirmCollect}
              >
                💰 Collect
              </button>
              <button
                className="btn"
                style={{ flex: 1 }}
                onClick={() => setCollectFor(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {cancelFor ? (
        <div className="modal-overlay" onClick={() => setCancelFor(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>Cancel {cancelFor.number}?</h2>
            <p style={{ color: "#55606e", fontSize: 14 }}>
              The invoice will stay in the records as{" "}
              <strong>CANCELLED</strong> with the reason below, but it will
              stop counting in Dashboard, Reports and Daily Closing totals.
            </p>
            <label className="field">
              <span>Reason</span>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                {CANCEL_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Note (optional)</span>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any extra detail"
              />
            </label>
            <label className="field">
              <span>Login password (required)</span>
              <input
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="Enter the login password to confirm"
                autoFocus
              />
            </label>
            {pwErr ? <div className="error-box">{pwErr}</div> : null}
            <div style={{ display: "flex", gap: 9, marginTop: 12 }}>
              <button
                className="btn btn-danger"
                style={{ flex: 1 }}
                onClick={confirmCancel}
              >
                Yes, Cancel Invoice
              </button>
              <button
                className="btn"
                style={{ flex: 1 }}
                onClick={() => setCancelFor(null)}
              >
                Keep Invoice
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="receipt-print-wrap" id="print-receipt">
        {printJob && printJob.kind === "bill" ? (
          <Receipt invoice={printJob.invoice} settings={data.settings} />
        ) : null}
        {printJob && printJob.kind === "kot" ? (
          <Kot invoice={printJob.invoice} settings={data.settings} />
        ) : null}
      </div>
    </div>
  );
}
