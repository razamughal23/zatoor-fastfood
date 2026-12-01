"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  loadData,
  updateData,
  applyStartShift,
  getOpenShift,
  rsToPaisa,
} from "../../lib/store";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/order", label: "New Order", icon: "🧾" },
  { href: "/invoices", label: "Invoices", icon: "📁" },
  { href: "/inventory", label: "Inventory", icon: "🍔" },
  { href: "/expenses", label: "Expenses", icon: "💸" },
  { href: "/closing", label: "Shift Closing", icon: "🔒" },
  { href: "/reports", label: "Reports", icon: "📈" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export default function PosLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [restaurantName, setRestaurantName] = useState("Restaurant POS");
  const [openShift, setOpenShift] = useState(null);
  const [shiftChecked, setShiftChecked] = useState(false);
  const [drawerInput, setDrawerInput] = useState("");
  const [accountInput, setAccountInput] = useState("");

  function refreshShift() {
    const data = loadData();
    if (data && data.settings && data.settings.restaurantName) {
      setRestaurantName(data.settings.restaurantName);
    }
    setOpenShift(data ? getOpenShift(data) : null);
    setShiftChecked(true);
    return data;
  }

  useEffect(() => {
    if (sessionStorage.getItem("pos_authed") !== "1") {
      router.replace("/login");
      return;
    }
    refreshShift();
    setReady(true);
    // Re-check on navigation: a shift started/ended on another page
    // (Dashboard / Closing) must reflect in the banner + popup at once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, pathname]);

  function startShiftNow() {
    let shift = null;
    updateData((d) => {
      shift = applyStartShift(d, {
        openingCashPaisa: rsToPaisa(drawerInput || "0"),
        openingAccountPaisa: rsToPaisa(accountInput || "0"),
      });
    });
    setOpenShift(shift);
    setDrawerInput("");
    setAccountInput("");
  }

  function logout() {
    sessionStorage.removeItem("pos_authed");
    sessionStorage.removeItem("pos_last_activity");
    router.replace("/login");
  }

  // Auto sign-out after 6 hours without any activity (mouse, keys,
  // clicks, touch). Activity simply refreshes the timestamp; a check
  // runs every 30 seconds and once on mount (e.g. laptop slept).
  useEffect(() => {
    if (!ready) return;
    const KEY = "pos_last_activity";
    const LIMIT = 6 * 60 * 60 * 1000; // 6 hours
    if (!sessionStorage.getItem(KEY)) {
      sessionStorage.setItem(KEY, String(Date.now()));
    }
    function check() {
      const last = Number(sessionStorage.getItem(KEY) || 0);
      if (last && Date.now() - last > LIMIT) {
        sessionStorage.removeItem("pos_authed");
        sessionStorage.removeItem(KEY);
        sessionStorage.setItem("pos_idle_signout", "1");
        router.replace("/login");
      }
    }
    check();
    let lastWrite = 0;
    function bump() {
      const now = Date.now();
      if (now - lastWrite > 5000) {
        lastWrite = now;
        sessionStorage.setItem(KEY, String(now));
      }
    }
    const events = ["click", "keydown", "mousemove", "touchstart"];
    events.forEach((ev) =>
      window.addEventListener(ev, bump, { passive: true })
    );
    const iv = setInterval(check, 30000);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, bump));
      clearInterval(iv);
    };
  }, [ready, router]);

  if (!ready) {
    return <div className="loading-screen">Loading…</div>;
  }

  const showStartPopup = shiftChecked && !openShift;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-logo" src="/logo.png" alt="Zatoor Fast Food logo" />
          <div className="brand-name">{restaurantName}</div>
          <div className="brand-sub">Point of Sale</div>
          {openShift ? (
            <div
              style={{
                marginTop: 10,
                background: "#14532d",
                color: "#dcfce7",
                borderRadius: 8,
                padding: "7px 10px",
                fontSize: 12.5,
                lineHeight: 1.45,
              }}
            >
              🟢 Shift open — {openShift.businessDate}
              <br />
              Started{" "}
              {new Date(openShift.startedAt).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              })}
            </div>
          ) : null}
          {openShift ? (
            <Link
              href="/closing"
              className="btn btn-green btn-block"
              style={{ marginTop: 8, textAlign: "center" }}
            >
              🔒 Close Shift
            </Link>
          ) : null}
        </div>
        <nav>
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={
                "nav-link" + (pathname === n.href ? " active" : "")
              }
            >
              <span className="nav-ico">{n.icon}</span>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button className="logout-btn" onClick={logout}>
            ⎋ Logout
          </button>
        </div>
      </aside>
      <main className="main-content">{children}</main>

      {showStartPopup ? (
        <div className="modal-overlay">
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>🟢 Start Shift</h2>
            <p style={{ color: "#55606e", fontSize: 14 }}>
              The restaurant day runs from opening (3 PM) to closing
              (4 AM). Everything sold in this shift — even after
              midnight — stays in this one shift. Enter the floats in
              hand and start.
            </p>
            <label className="field">
              <span>Drawer Float — Opening Cash (Rs)</span>
              <input
                type="number"
                min="0"
                step="any"
                value={drawerInput}
                onChange={(e) => setDrawerInput(e.target.value)}
                placeholder="Cash in drawer at opening"
                autoFocus
              />
            </label>
            <label className="field">
              <span>Account Float — Online Account (Rs)</span>
              <input
                type="number"
                min="0"
                step="any"
                value={accountInput}
                onChange={(e) => setAccountInput(e.target.value)}
                placeholder="Balance in online / bank account"
                onKeyDown={(e) => e.key === "Enter" && startShiftNow()}
              />
            </label>
            <button
              className="btn btn-green btn-lg btn-block"
              onClick={startShiftNow}
            >
              Start Shift
            </button>
            <button
              className="btn btn-block"
              style={{ marginTop: 8 }}
              onClick={logout}
            >
              Logout instead
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
