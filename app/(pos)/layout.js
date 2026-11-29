"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { loadData } from "../../lib/store";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/order", label: "New Order", icon: "🧾" },
  { href: "/invoices", label: "Invoices", icon: "📁" },
  { href: "/inventory", label: "Inventory", icon: "🍔" },
  { href: "/expenses", label: "Expenses", icon: "💸" },
  { href: "/closing", label: "Daily Closing", icon: "🔒" },
  { href: "/reports", label: "Reports", icon: "📈" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export default function PosLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [restaurantName, setRestaurantName] = useState("Restaurant POS");

  useEffect(() => {
    if (sessionStorage.getItem("pos_authed") !== "1") {
      router.replace("/login");
      return;
    }
    const data = loadData();
    if (data && data.settings && data.settings.restaurantName) {
      setRestaurantName(data.settings.restaurantName);
    }
    setReady(true);
  }, [router, pathname]);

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

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-logo" src="/logo.png" alt="Zatoor Fast Food logo" />
          <div className="brand-name">{restaurantName}</div>
          <div className="brand-sub">Point of Sale</div>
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
    </div>
  );
}
