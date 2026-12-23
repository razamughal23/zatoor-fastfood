"use client";

import { useMemo, useState } from "react";
import {
  usePosData,
  todayStr,
  formatRs,
  receivedInScope,
} from "../../../lib/store";

export default function ReportsPage() {
  const { data } = usePosData();
  const [from, setFrom] = useState(todayStr());
  const [to, setTo] = useState(todayStr());

  const report = useMemo(() => {
    if (!data) return null;
    const inRange = (ds) => ds >= from && ds <= to;
    const active = (data.invoices || []).filter(
      (i) => i.status === "active" && inRange(i.dateStr)
    );
    const totalSalePaisa = active.reduce((s, i) => s + i.totalPaisa, 0);
    // Cash/Online = money actually received in the range (part-paid
    // bills count only what was handed over; pending collected in
    // the range counts too).
    const { cashPaisa, onlinePaisa, pendingPaisa, pendingCollectedPaisa } =
      receivedInScope(
        data,
        (inv) => inRange(inv.dateStr),
        (c) => inRange(c.businessDate)
      );
    const expensesPaisa = (data.expenses || [])
      .filter((e) => inRange(e.dateStr))
      .reduce((s, e) => s + e.amountPaisa, 0);

    const byItem = {};
    for (const inv of active) {
      for (const line of inv.lines) {
        if (!byItem[line.name]) {
          byItem[line.name] = { name: line.name, qty: 0, amountPaisa: 0 };
        }
        byItem[line.name].qty += line.qty;
        byItem[line.name].amountPaisa += line.pricePaisa * line.qty;
      }
    }
    const itemRows = Object.values(byItem).sort(
      (a, b) => b.amountPaisa - a.amountPaisa
    );

    return {
      totalSalePaisa,
      cashPaisa,
      onlinePaisa,
      pendingPaisa,
      pendingCollectedPaisa,
      expensesPaisa,
      bills: active.length,
      netPaisa: totalSalePaisa - expensesPaisa,
      itemRows,
    };
  }, [data, from, to]);

  if (!data || !report) return <div className="loading-screen">Loading…</div>;

  return (
    <div>
      <h1 className="page-title">Reports</h1>
      <p className="page-sub">
        Sales summary for any date range. Cancelled bills are not counted.
      </p>

      <div className="panel">
        <div className="row-flex">
          <label className="field" style={{ marginBottom: 0 }}>
            <span>From</span>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label className="field" style={{ marginBottom: 0 }}>
            <span>To</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <button
            className="btn"
            onClick={() => {
              setFrom(todayStr());
              setTo(todayStr());
            }}
          >
            Today
          </button>
        </div>
      </div>

      <div className="cards-grid">
        <div className="stat-card accent">
          <div className="stat-label">Total Sale</div>
          <div className="stat-value">{formatRs(report.totalSalePaisa)}</div>
          <div className="stat-note">{report.bills} bills</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cash Sales</div>
          <div className="stat-value">{formatRs(report.cashPaisa)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Online Sales</div>
          <div className="stat-value">{formatRs(report.onlinePaisa)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Expenses</div>
          <div className="stat-value">{formatRs(report.expensesPaisa)}</div>
        </div>
        <div className="stat-card accent">
          <div className="stat-label">Net (Sale − Expenses)</div>
          <div className="stat-value">{formatRs(report.netPaisa)}</div>
        </div>
        {report.pendingPaisa > 0 ? (
          <div className="stat-card">
            <div className="stat-label">Customer Pending (This Range)</div>
            <div className="stat-value" style={{ color: "#c2410c" }}>
              {formatRs(report.pendingPaisa)}
            </div>
            <div className="stat-note">
              Baaki paisay — Cash/Online mein shamil nahi
            </div>
          </div>
        ) : null}
        {report.pendingCollectedPaisa > 0 ? (
          <div className="stat-card">
            <div className="stat-label">Pending Collected</div>
            <div className="stat-value">
              {formatRs(report.pendingCollectedPaisa)}
            </div>
            <div className="stat-note">
              Purana pending is range mein mila
            </div>
          </div>
        ) : null}
      </div>

      <div className="panel">
        <h2>Item-wise Sales</h2>
        <table className="tbl">
          <thead>
            <tr>
              <th>Item</th>
              <th className="num">Qty Sold</th>
              <th className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {report.itemRows.map((r) => (
              <tr key={r.name}>
                <td style={{ fontWeight: 600 }}>{r.name}</td>
                <td className="num">{r.qty}</td>
                <td className="num">{formatRs(r.amountPaisa)}</td>
              </tr>
            ))}
            {report.itemRows.length === 0 ? (
              <tr>
                <td colSpan={3} style={{ color: "#66707f" }}>
                  No sales in this range.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
