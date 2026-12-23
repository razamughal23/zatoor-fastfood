"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  usePosData,
  updateData,
  todayStr,
  daySummary,
  getOpenShift,
  shiftSummary,
  applyEndShift,
  formatRs,
  rsToPaisa,
} from "../../../lib/store";

function fmtTime(ms) {
  if (!ms) return "—";
  return new Date(ms).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function ClosingPage() {
  const { data, refresh } = usePosData();
  const router = useRouter();
  const [date, setDate] = useState(todayStr());
  const [legacyMode, setLegacyMode] = useState(false);
  const [countedInput, setCountedInput] = useState("");
  const [countedAccountInput, setCountedAccountInput] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  // Delete-closing protection (same pattern as the protected
  // invoice cancel): a confirmation modal + the login password.
  const [deleteFor, setDeleteFor] = useState(null);
  const [pw, setPw] = useState("");
  const [pwErr, setPwErr] = useState("");

  if (!data) return <div className="loading-screen">Loading…</div>;

  const openShift = getOpenShift(data);
  const shiftView = !!openShift && !legacyMode;
  // Shift view tallies the OPEN SHIFT (business date, incl. after
  // midnight); legacy view keeps the old per-calendar-date closing.
  const s = shiftView
    ? shiftSummary(data, openShift)
    : daySummary(data, date);
  const viewDate = shiftView ? openShift.businessDate : date;

  const countedPaisa =
    countedInput === "" ? null : rsToPaisa(countedInput);
  const differencePaisa =
    countedPaisa === null ? null : s.expectedCashPaisa - countedPaisa;
  const countedAccountPaisa =
    countedAccountInput === "" ? null : rsToPaisa(countedAccountInput);
  const accountDifferencePaisa =
    countedAccountPaisa === null
      ? null
      : s.expectedAccountPaisa - countedAccountPaisa;

  const alreadyClosed = (data.closings || []).find(
    (c) => c.dateStr === viewDate
  );

  function saveLegacyClosing() {
    if (countedPaisa === null) return;
    const record = {
      dateStr: date,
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
      closedAt: Date.now(),
    };
    updateData((d) => {
      d.closings = (d.closings || []).filter((c) => c.dateStr !== date);
      d.closings.push(record);
    });
    setSavedMsg(
      `Closing saved for ${date}. Drawer difference: ${formatRs(differencePaisa)}` +
        (accountDifferencePaisa !== null
          ? ` · Account difference: ${formatRs(accountDifferencePaisa)}`
          : "")
    );
    refresh();
  }

  function endShiftNow() {
    if (countedPaisa === null || !openShift) return;
    let record = null;
    updateData((d) => {
      record = applyEndShift(d, { countedPaisa, countedAccountPaisa });
    });
    if (!record) return;
    setSavedMsg(
      `Shift ended for ${record.dateStr}. Drawer difference: ${formatRs(record.differencePaisa)}` +
        (record.accountDifferencePaisa !== null
          ? ` · Account difference: ${formatRs(record.accountDifferencePaisa)}`
          : "")
    );
    setCountedInput("");
    setCountedAccountInput("");
    refresh();
    // Move to the Dashboard — navigation makes the layout re-check
    // and show the Start Shift popup for the next shift.
    router.push("/dashboard");
  }

  function openDelete(record) {
    setPw("");
    setPwErr("");
    setDeleteFor(record);
  }

  function confirmDelete() {
    if (!deleteFor) return;
    // Deleting a closing needs the login password, so staff cannot
    // remove a money record on their own.
    if (pw !== data.settings.password) {
      setPwErr("Wrong password — the closing was NOT deleted.");
      return;
    }
    const target = deleteFor;
    updateData((d) => {
      // ONLY the closing record is removed. Invoices, expenses and
      // floats stay untouched — the day/shift becomes un-closed.
      d.closings = (d.closings || []).filter((c) =>
        target.shiftId ? c.shiftId !== target.shiftId : c.dateStr !== target.dateStr
      );
      // If this closing had ended a shift, reopen that shift so it
      // can be closed again (old "day becomes un-closed" semantics).
      const shift = (d.shifts || []).find((sh) =>
        target.shiftId
          ? sh.id === target.shiftId
          : sh.businessDate === target.dateStr && sh.status === "closed"
      );
      if (shift && shift.status === "closed") {
        shift.status = "open";
        shift.endedAt = null;
        shift.countedPaisa = null;
        shift.countedAccountPaisa = null;
        shift.differencePaisa = null;
        shift.accountDifferencePaisa = null;
      }
    });
    setDeleteFor(null);
    setSavedMsg(
      `Closing for ${target.dateStr} deleted — it is open again and can be closed again.`
    );
    refresh();
  }

  const pastClosings = [...(data.closings || [])].sort(
    (a, b) =>
      (b.endedAt || b.closedAt || 0) - (a.endedAt || a.closedAt || 0) ||
      b.dateStr.localeCompare(a.dateStr)
  );

  return (
    <div>
      <h1 className="page-title">Shift Closing</h1>
      <p className="page-sub">
        Count the cash in the drawer at the end of the shift and tally
        it against the system. A shift runs 3 PM to 4 AM — sales after
        midnight still belong to this shift.
      </p>
      {savedMsg ? <div className="info-box">✅ {savedMsg}</div> : null}

      <div className="panel">
        {shiftView ? (
          <div className="row-flex" style={{ marginBottom: 14 }}>
            <span className="badge badge-green">
              🟢 Open Shift — {openShift.businessDate} · Started{" "}
              {fmtTime(openShift.startedAt)}
            </span>
            <button
              className="btn btn-sm"
              onClick={() => setLegacyMode(true)}
            >
              View / close a past date instead
            </button>
          </div>
        ) : (
          <div className="row-flex" style={{ marginBottom: 14 }}>
            <span style={{ fontWeight: 600 }}>Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setCountedInput("");
                setCountedAccountInput("");
                setSavedMsg("");
              }}
            />
            {openShift ? (
              <button
                className="btn btn-sm"
                onClick={() => setLegacyMode(false)}
              >
                Back to current shift ({openShift.businessDate})
              </button>
            ) : null}
            {alreadyClosed ? (
              <span className="badge badge-grey">
                Closing already saved for this date — saving again will
                update it
              </span>
            ) : null}
          </div>
        )}

        <div className="cards-grid">
          <div className="stat-card">
            <div className="stat-label">Opening Cash</div>
            <div className="stat-value">{formatRs(s.openingCashPaisa)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Opening Account</div>
            <div className="stat-value">{formatRs(s.openingAccountPaisa)}</div>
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
          <div className="stat-card accent">
            <div className="stat-label">Expected Cash in Account</div>
            <div className="stat-value">{formatRs(s.expectedAccountPaisa)}</div>
            <div className="stat-note">Opening Account + Online</div>
          </div>
          {s.pendingPaisa > 0 ? (
            <div className="stat-card">
              <div className="stat-label">Customer Pending (This Shift)</div>
              <div className="stat-value" style={{ color: "#c2410c" }}>
                {formatRs(s.pendingPaisa)}
              </div>
              <div className="stat-note">
                Baaki paisay — drawer mein nahi, customer dega
              </div>
            </div>
          ) : null}
          {s.pendingCollectedPaisa > 0 ? (
            <div className="stat-card">
              <div className="stat-label">Pending Collected</div>
              <div className="stat-value">
                {formatRs(s.pendingCollectedPaisa)}
              </div>
              <div className="stat-note">
                Purana pending is shift mein mila — Cash/Online mein
                shamil hai
              </div>
            </div>
          ) : null}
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

        <div className="row-flex" style={{ marginTop: 12 }}>
          <label className="field" style={{ marginBottom: 0 }}>
            <span>Actual Account Balance (Rs) — optional</span>
            <input
              type="number"
              min="0"
              step="any"
              value={countedAccountInput}
              onChange={(e) => setCountedAccountInput(e.target.value)}
              placeholder="Balance in online / bank account"
              style={{ width: 230 }}
            />
          </label>
          {accountDifferencePaisa !== null ? (
            <div style={{ fontSize: 17 }}>
              Account Difference (Expected − Actual):{" "}
              <span className={accountDifferencePaisa === 0 ? "pos" : "neg"}>
                {formatRs(accountDifferencePaisa)}
              </span>
              {accountDifferencePaisa === 0 ? (
                <span className="pos"> — Perfect tally ✔</span>
              ) : accountDifferencePaisa > 0 ? (
                <span style={{ color: "#66707f" }}>
                  {" "}
                  (account is SHORT by this amount)
                </span>
              ) : (
                <span style={{ color: "#66707f" }}>
                  {" "}
                  (account is EXTRA by this amount)
                </span>
              )}
            </div>
          ) : null}
        </div>

        <div style={{ marginTop: 16 }}>
          {shiftView && countedPaisa === null ? (
            <div className="info-box" style={{ marginBottom: 10 }}>
              Shift close karne ke liye pehle upar Actual Counted Cash
              likhein — phir ye button active hoga.
            </div>
          ) : null}
          {shiftView ? (
            <button
              className="btn btn-green btn-lg"
              disabled={countedPaisa === null}
              onClick={endShiftNow}
            >
              🔒 Shift Close — End Shift &amp; Save Closing
            </button>
          ) : (
            <button
              className="btn btn-green btn-lg"
              disabled={countedPaisa === null}
              onClick={saveLegacyClosing}
            >
              🔒 Save Closing
            </button>
          )}
        </div>
      </div>

      <div className="panel">
        <h2>Past Closings</h2>
        <table className="tbl">
          <thead>
            <tr>
              <th>Date</th>
              <th>Started</th>
              <th>Ended</th>
              <th className="num">Opening</th>
              <th className="num">Cash Sales</th>
              <th className="num">Expenses</th>
              <th className="num">Expected</th>
              <th className="num">Counted</th>
              <th className="num">Difference</th>
              <th className="num">Online Sales</th>
              <th className="num">Exp. Account</th>
              <th className="num">Counted (Acct)</th>
              <th className="num">Acct Difference</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {pastClosings.map((c) => (
              <tr key={(c.shiftId || "") + c.dateStr + (c.closedAt || "")}>
                <td style={{ fontWeight: 600 }}>{c.dateStr}</td>
                <td>{fmtTime(c.startedAt)}</td>
                <td>{fmtTime(c.endedAt || c.closedAt)}</td>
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
                <td className="num">
                  {c.onlineSalesPaisa != null
                    ? formatRs(c.onlineSalesPaisa)
                    : "—"}
                </td>
                <td className="num">
                  {c.expectedAccountPaisa != null
                    ? formatRs(c.expectedAccountPaisa)
                    : "—"}
                </td>
                <td className="num">
                  {c.countedAccountPaisa != null
                    ? formatRs(c.countedAccountPaisa)
                    : "—"}
                </td>
                <td
                  className={
                    "num " +
                    (c.accountDifferencePaisa == null
                      ? ""
                      : c.accountDifferencePaisa === 0
                      ? "pos"
                      : "neg")
                  }
                >
                  {c.accountDifferencePaisa != null
                    ? formatRs(c.accountDifferencePaisa)
                    : "—"}
                </td>
                <td className="num">
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => openDelete(c)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {pastClosings.length === 0 ? (
              <tr>
                <td colSpan={14} style={{ color: "#66707f" }}>
                  No closings saved yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {deleteFor ? (
        <div className="modal-overlay" onClick={() => setDeleteFor(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>
              Delete closing for {deleteFor.dateStr}?
            </h2>
            <p style={{ color: "#55606e", fontSize: 14 }}>
              <strong>Warning:</strong> this deletes ONLY the saved
              closing record for this day — its floats and counted
              figures. The day&apos;s invoices, expenses and all other
              data stay <strong>untouched</strong>
              {deleteFor.shiftId
                ? "; the shift that this closing ended will be reopened so it can be closed again."
                : "; the day will simply become un-closed and can be closed again."}
            </p>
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
                onClick={confirmDelete}
              >
                Yes, Delete Closing
              </button>
              <button
                className="btn"
                style={{ flex: 1 }}
                onClick={() => setDeleteFor(null)}
              >
                Keep Closing
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
