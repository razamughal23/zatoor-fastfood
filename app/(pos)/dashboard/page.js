"use client";

import { useState } from "react";
import Link from "next/link";
import {
  usePosData,
  updateData,
  todayStr,
  daySummary,
  getOpenShift,
  shiftSummary,
  invoicePendingPaisa,
  formatRs,
  rsToPaisa,
} from "../../../lib/store";

export default function DashboardPage() {
  const { data, refresh } = usePosData();
  const [openingInput, setOpeningInput] = useState("");
  const [editingOpening, setEditingOpening] = useState(false);
  const [accountInput, setAccountInput] = useState("");
  const [editingAccount, setEditingAccount] = useState(false);

  if (!data) return <div className="loading-screen">Loading…</div>;

  const today = todayStr();
  // With an open shift, the Dashboard shows THE SHIFT (3 PM–4 AM
  // business day), not the calendar day — after midnight the calendar
  // flips but the shift, and its totals, carry on. Without a shift it
  // falls back to the legacy calendar-day view.
  const shift = getOpenShift(data);
  const s = shift ? shiftSummary(data, shift) : daySummary(data, today);
  const floatDate = shift ? shift.businessDate : today;
  const rolledOver = shift && shift.businessDate !== today;
  // Customer pending across ALL active bills (any shift/day) — paisay
  // jo customers ne baaki dene hain.
  const pendingBills = (data.invoices || []).filter(
    (i) => i.status === "active" && invoicePendingPaisa(i) > 0
  );
  const totalPendingPaisa = pendingBills.reduce(
    (sum, i) => sum + invoicePendingPaisa(i),
    0
  );

  // Floats live on the open shift (and mirror into dayInfo for legacy
  // views); each saver merges so setting one never wipes the other.
  function saveOpening() {
    const paisa = rsToPaisa(openingInput);
    updateData((d) => {
      const open = getOpenShift(d);
      if (open) open.openingCashPaisa = paisa;
      if (!d.dayInfo) d.dayInfo = {};
      d.dayInfo[floatDate] = {
        ...(d.dayInfo[floatDate] || {}),
        openingCashPaisa: paisa,
      };
    });
    setEditingOpening(false);
    refresh();
  }

  function saveAccountOpening() {
    const paisa = rsToPaisa(accountInput);
    updateData((d) => {
      const open = getOpenShift(d);
      if (open) open.openingAccountPaisa = paisa;
      if (!d.dayInfo) d.dayInfo = {};
      d.dayInfo[floatDate] = {
        ...(d.dayInfo[floatDate] || {}),
        openingAccountPaisa: paisa,
      };
    });
    setEditingAccount(false);
    refresh();
  }

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      {shift ? (
        <p className="page-sub">
          Current Shift — {shift.businessDate} · Started{" "}
          {new Date(shift.startedAt).toLocaleString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            hour: "numeric",
            minute: "2-digit",
          })}
          {rolledOver
            ? ` · 🌙 Past midnight — this shift still counts as ${shift.businessDate}`
            : ""}
        </p>
      ) : (
        <p className="page-sub">
          No shift is open — start a shift from the popup to begin
          selling. Showing calendar day {today} below.
        </p>
      )}

      {shift ? (
        <div style={{ marginBottom: 16 }}>
          <Link href="/closing" className="btn btn-green btn-lg">
            🔒 Close Shift
          </Link>
        </div>
      ) : null}

      <div className="cards-grid">
        <div className="stat-card accent">
          <div className="stat-label">Total Sale (This Shift)</div>
          <div className="stat-value">{formatRs(s.totalSalePaisa)}</div>
          <div className="stat-note">{s.bills} bills</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cash in Hand</div>
          <div className="stat-value">{formatRs(s.cashPaisa)}</div>
          <div className="stat-note">
            Cash received this shift
            {s.pendingCollectedPaisa > 0
              ? ` · incl. ${formatRs(s.pendingCollectedPaisa)} pending collected`
              : ""}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Online</div>
          <div className="stat-value">{formatRs(s.onlinePaisa)}</div>
          <div className="stat-note">Online payments this shift</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Number of Bills</div>
          <div className="stat-value">{s.bills}</div>
          <div className="stat-note">
            {s.cancelledCount} cancelled this shift
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Expenses (This Shift)</div>
          <div className="stat-value">{formatRs(s.expensesPaisa)}</div>
          <div className="stat-note">Recorded in Expenses tab</div>
        </div>
        <div className="stat-card accent">
          <div className="stat-label">Expected Cash in Drawer</div>
          <div className="stat-value">{formatRs(s.expectedCashPaisa)}</div>
          <div className="stat-note">
            Opening + Cash sale − Expenses
          </div>
        </div>
        <div className="stat-card accent">
          <div className="stat-label">Expected Cash in Account</div>
          <div className="stat-value">{formatRs(s.expectedAccountPaisa)}</div>
          <div className="stat-note">
            Account Float + Online sale
          </div>
        </div>
        <Link
          href="/invoices"
          className="stat-card"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <div className="stat-label">Customer Pending</div>
          <div
            className="stat-value"
            style={totalPendingPaisa > 0 ? { color: "#c2410c" } : undefined}
          >
            {formatRs(totalPendingPaisa)}
          </div>
          <div className="stat-note">
            {pendingBills.length} bill
            {pendingBills.length !== 1 ? "s" : ""} pending — Invoices se
            collect karein
          </div>
        </Link>
      </div>

      <div className="panel">
        <h2>Opening Cash (Drawer Float)</h2>
        {editingOpening ? (
          <div className="row-flex">
            <input
              type="number"
              min="0"
              step="any"
              placeholder="Amount in Rs"
              value={openingInput}
              onChange={(e) => setOpeningInput(e.target.value)}
              autoFocus
              style={{ maxWidth: 220 }}
            />
            <button className="btn btn-primary" onClick={saveOpening}>
              Save
            </button>
            <button
              className="btn"
              onClick={() => setEditingOpening(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="row-flex">
            <div style={{ fontSize: 22, fontWeight: 700 }}>
              {formatRs(s.openingCashPaisa)}
            </div>
            <button
              className="btn btn-sm"
              onClick={() => {
                setOpeningInput(
                  s.openingCashPaisa
                    ? String(s.openingCashPaisa / 100)
                    : ""
                );
                setEditingOpening(true);
              }}
            >
              {s.openingCashPaisa ? "Edit" : "Set Opening Cash"}
            </button>
            <span style={{ color: "#66707f", fontSize: 13 }}>
              Cash that was in the drawer when the shift started.
            </span>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>Account Float (Online Account)</h2>
        {editingAccount ? (
          <div className="row-flex">
            <input
              type="number"
              min="0"
              step="any"
              placeholder="Amount in Rs"
              value={accountInput}
              onChange={(e) => setAccountInput(e.target.value)}
              autoFocus
              style={{ maxWidth: 220 }}
            />
            <button className="btn btn-primary" onClick={saveAccountOpening}>
              Save
            </button>
            <button
              className="btn"
              onClick={() => setEditingAccount(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="row-flex">
            <div style={{ fontSize: 22, fontWeight: 700 }}>
              {formatRs(s.openingAccountPaisa)}
            </div>
            <button
              className="btn btn-sm"
              onClick={() => {
                setAccountInput(
                  s.openingAccountPaisa
                    ? String(s.openingAccountPaisa / 100)
                    : ""
                );
                setEditingAccount(true);
              }}
            >
              {s.openingAccountPaisa ? "Edit" : "Set Account Float"}
            </button>
            <span style={{ color: "#66707f", fontSize: 13 }}>
              Money in the online / bank account when the shift started.
              Online payments add to this.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
