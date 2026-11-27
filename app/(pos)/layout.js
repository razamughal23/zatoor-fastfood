"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { loadData } from "../../lib/store";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/order", label: "New Order", icon: "🧾" },
  { href: "/invoices", label: "Invoices", icon: "📁" },
  { href: "/menu", label: "Menu", icon: "🍔" },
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
    router.replace("/login");
  }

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
