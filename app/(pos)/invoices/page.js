"use client";

import { useEffect, useMemo, useState } from "react";
import {
  usePosData,
  updateData,
  todayStr,
  formatRs,
  searchInvoices,
} from "../../../lib/store";
import Receipt from "../../../components/Receipt";

export default function InvoicesPage() {
  const { data, refresh } = usePosData();
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState(todayStr());
  const [allDates, setAllDates] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [receiptInvoice, setReceiptInvoice] = useState(null);

  useEffect(() => {
    if (receiptInvoice) {
      const t = setTimeout(() => window.print(), 120);
      return () => clearTimeout(t);
    }
  }, [receiptInvoice]);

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

  function cancelInvoice(inv) {
    if (
      !window.confirm(
        `Cancel invoice ${inv.number}? It will stay in the records as CANCELLED and will no longer count in sales.`
      )
    )
      return;
    updateData((d) => {
      const target = d.invoices.find((i) => i.id === inv.id);
      if (target) target.status = "cancelled";
    });
    refresh();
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
              )}
            </h2>
            <div className="spacer" />
            <button
              className="btn btn-sm"
              onClick={() => setReceiptInvoice(selected)}
            >
              🖨 Reprint
            </button>
            {selected.status === "active" ? (
              <button
                className="btn btn-sm btn-danger"
                onClick={() => cancelInvoice(selected)}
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
          </div>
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
                  )}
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

      <div className="receipt-print-wrap" id="print-receipt">
        <Receipt invoice={receiptInvoice} settings={data.settings} />
      </div>
    </div>
  );
}
