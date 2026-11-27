"use client";

import { useState } from "react";
import {
  usePosData,
  updateData,
  todayStr,
  daySummary,
  formatRs,
  rsToPaisa,
} from "../../../lib/store";

export default function DashboardPage() {
  const { data, refresh } = usePosData();
  const [openingInput, setOpeningInput] = useState("");
  const [editingOpening, setEditingOpening] = useState(false);

  if (!data) return <div className="loading-screen">Loading…</div>;

  const today = todayStr();
  const s = daySummary(data, today);

  function saveOpening() {
    const paisa = rsToPaisa(openingInput);
    updateData((d) => {
      if (!d.dayInfo) d.dayInfo = {};
      d.dayInfo[today] = { openingCashPaisa: paisa };
    });
    setEditingOpening(false);
    refresh();
  }

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-sub">
        Today —{" "}
        {new Date().toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </p>

      <div className="cards-grid">
        <div className="stat-card accent">
          <div className="stat-label">Total Sale (Today)</div>
          <div className="stat-value">{formatRs(s.totalSalePaisa)}</div>
          <div className="stat-note">{s.bills} bills</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cash in Hand</div>
          <div className="stat-value">{formatRs(s.cashPaisa)}</div>
          <div className="stat-note">Cash bills today</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Online</div>
          <div className="stat-value">{formatRs(s.onlinePaisa)}</div>
          <div className="stat-note">Online payments today</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Number of Bills</div>
          <div className="stat-value">{s.bills}</div>
          <div className="stat-note">
            {s.cancelledCount} cancelled today
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Expenses (Today)</div>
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
              Cash that was in the drawer when the day started.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
