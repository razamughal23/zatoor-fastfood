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

export default function ClosingPage() {
  const { data, refresh } = usePosData();
  const [date, setDate] = useState(todayStr());
  const [countedInput, setCountedInput] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  if (!data) return <div className="loading-screen">Loading…</div>;

  const s = daySummary(data, date);
  const countedPaisa =
    countedInput === "" ? null : rsToPaisa(countedInput);
  const differencePaisa =
    countedPaisa === null ? null : s.expectedCashPaisa - countedPaisa;

  const alreadyClosed = (data.closings || []).find((c) => c.dateStr === date);

  function saveClosing() {
    if (countedPaisa === null) return;
    const record = {
      dateStr: date,
      openingCashPaisa: s.openingCashPaisa,
      cashSalesPaisa: s.cashPaisa,
      expensesPaisa: s.expensesPaisa,
      expectedPaisa: s.expectedCashPaisa,
      countedPaisa,
      differencePaisa,
      closedAt: Date.now(),
    };
    updateData((d) => {
      d.closings = (d.closings || []).filter((c) => c.dateStr !== date);
      d.closings.push(record);
    });
    setSavedMsg(
      `Closing saved for ${date}. Difference: ${formatRs(differencePaisa)}`
    );
    refresh();
  }

  const pastClosings = [...(data.closings || [])].sort((a, b) =>
    b.dateStr.localeCompare(a.dateStr)
  );

  return (
    <div>
      <h1 className="page-title">Daily Closing</h1>
      <p className="page-sub">
        Count the cash in the drawer at the end of the day and tally it
        against the system.
      </p>
      {savedMsg ? <div className="info-box">✅ {savedMsg}</div> : null}

      <div className="panel">
        <div className="row-flex" style={{ marginBottom: 14 }}>
          <span style={{ fontWeight: 600 }}>Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setCountedInput("");
              setSavedMsg("");
            }}
          />
          {alreadyClosed ? (
            <span className="badge badge-grey">
              Closing already saved for this date — saving again will update
              it
            </span>
          ) : null}
        </div>

        <div className="cards-grid">
          <div className="stat-card">
            <div className="stat-label">Opening Cash</div>
            <div className="stat-value">{formatRs(s.openingCashPaisa)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Cash Sales</div>
            <div className="stat-value">{formatRs(s.cashPaisa)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Online Sales</div>
            <div className="stat-value">{formatRs(s.onlinePaisa)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Sale</div>
            <div className="stat-value">{formatRs(s.totalSalePaisa)}</div>
            <div className="stat-note">{s.bills} bills</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Expenses</div>
            <div className="stat-value">{formatRs(s.expensesPaisa)}</div>
          </div>
          <div className="stat-card accent">
            <div className="stat-label">Expected Cash in Drawer</div>
            <div className="stat-value">{formatRs(s.expectedCashPaisa)}</div>
            <div className="stat-note">Opening + Cash − Expenses</div>
          </div>
        </div>

        <div className="row-flex">
          <label className="field" style={{ marginBottom: 0 }}>
            <span>Actual Counted Cash (Rs)</span>
            <input
              type="number"
              min="0"
              step="any"
              value={countedInput}
              onChange={(e) => setCountedInput(e.target.value)}
              placeholder="Cash counted in drawer"
              style={{ width: 230 }}
            />
          </label>
          {differencePaisa !== null ? (
            <div style={{ fontSize: 17 }}>
              Difference (Expected − Counted):{" "}
              <span className={differencePaisa === 0 ? "pos" : "neg"}>
                {formatRs(differencePaisa)}
              </span>
              {differencePaisa === 0 ? (
                <span className="pos"> — Perfect tally ✔</span>
              ) : differencePaisa > 0 ? (
                <span style={{ color: "#66707f" }}>
                  {" "}
                  (cash is SHORT by this amount)
                </span>
              ) : (
                <span style={{ color: "#66707f" }}>
                  {" "}
                  (cash is EXTRA by this amount)
                </span>
              )}
            </div>
          ) : null}
        </div>

        <div style={{ marginTop: 16 }}>
          <button
            className="btn btn-green btn-lg"
            disabled={countedPaisa === null}
            onClick={saveClosing}
          >
            🔒 Save Closing
          </button>
        </div>
      </div>

      <div className="panel">
        <h2>Past Closings</h2>
        <table className="tbl">
          <thead>
            <tr>
              <th>Date</th>
              <th className="num">Opening</th>
              <th className="num">Cash Sales</th>
              <th className="num">Expenses</th>
              <th className="num">Expected</th>
              <th className="num">Counted</th>
              <th className="num">Difference</th>
            </tr>
          </thead>
          <tbody>
            {pastClosings.map((c) => (
              <tr key={c.dateStr}>
                <td style={{ fontWeight: 600 }}>{c.dateStr}</td>
                <td className="num">{formatRs(c.openingCashPaisa)}</td>
                <td className="num">{formatRs(c.cashSalesPaisa)}</td>
                <td className="num">{formatRs(c.expensesPaisa)}</td>
                <td className="num">{formatRs(c.expectedPaisa)}</td>
                <td className="num">{formatRs(c.countedPaisa)}</td>
                <td
                  className={
                    "num " + (c.differencePaisa === 0 ? "pos" : "neg")
                  }
                >
                  {formatRs(c.differencePaisa)}
                </td>
              </tr>
            ))}
            {pastClosings.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ color: "#66707f" }}>
                  No closings saved yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
