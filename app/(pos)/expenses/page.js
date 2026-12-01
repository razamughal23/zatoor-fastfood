"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  usePosData,
  updateData,
  todayStr,
  getOpenShift,
  formatRs,
  rsToPaisa,
  uid,
} from "../../../lib/store";

export default function ExpensesPage() {
  const { data, refresh } = usePosData();
  const [date, setDate] = useState(todayStr());
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  // Default the date picker to the OPEN SHIFT's business date (after
  // midnight the calendar date has moved on, the shift has not).
  const dateInitRef = useRef(false);
  useEffect(() => {
    if (data && !dateInitRef.current) {
      dateInitRef.current = true;
      const shift = getOpenShift(data);
      if (shift) setDate(shift.businessDate);
    }
  }, [data]);

  const dayExpenses = useMemo(() => {
    if (!data) return [];
    return (data.expenses || []).filter((e) => e.dateStr === date);
  }, [data, date]);

  const dayTotal = dayExpenses.reduce((s, e) => s + e.amountPaisa, 0);

  if (!data) return <div className="loading-screen">Loading…</div>;

  function addExpense() {
    const t = title.trim();
    const paisa = rsToPaisa(amount);
    if (!t || paisa <= 0) return;
    updateData((d) => {
      const shift = getOpenShift(d);
      // An expense for the open shift's business date belongs to the
      // shift (stamped shiftId) — even when entered after midnight.
      // Expenses deliberately dated to another (legacy) day keep no
      // shiftId and stay on that date only.
      const inShift = shift && date === shift.businessDate;
      const row = {
        id: uid(),
        dateStr: inShift ? shift.businessDate : date,
        title: t,
        amountPaisa: paisa,
      };
      if (inShift) row.shiftId = shift.id;
      d.expenses.push(row);
    });
    setTitle("");
    setAmount("");
    refresh();
  }

  function deleteExpense(exp) {
    if (!window.confirm(`Delete expense "${exp.title}"?`)) return;
    updateData((d) => {
      d.expenses = d.expenses.filter((e) => e.id !== exp.id);
    });
    refresh();
  }

  return (
    <div>
      <h1 className="page-title">Expenses</h1>
      <p className="page-sub">
        Daily kharcha — used in the Daily Closing cash tally.
      </p>

      <div className="panel">
        <div className="row-flex">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Expense title (e.g. Sabzi, Gas bill)"
            style={{ minWidth: 260 }}
            onKeyDown={(e) => e.key === "Enter" && addExpense()}
          />
          <input
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (Rs)"
            style={{ width: 150 }}
            onKeyDown={(e) => e.key === "Enter" && addExpense()}
          />
          <button className="btn btn-primary" onClick={addExpense}>
            + Add Expense
          </button>
        </div>
      </div>

      <div className="panel">
        <h2>
          Expenses on {date} — Total: {formatRs(dayTotal)}
        </h2>
        <table className="tbl">
          <thead>
            <tr>
              <th>Title</th>
              <th className="num">Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {dayExpenses.map((e) => (
              <tr key={e.id}>
                <td style={{ fontWeight: 600 }}>{e.title}</td>
                <td className="num">{formatRs(e.amountPaisa)}</td>
                <td className="num">
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => deleteExpense(e)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {dayExpenses.length === 0 ? (
              <tr>
                <td colSpan={3} style={{ color: "#66707f" }}>
                  No expenses recorded for this date.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
