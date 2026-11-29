"use client";

import Link from "next/link";
import { usePublicCart, cartTotals } from "../lib/publicCart";
import { SITE } from "../lib/publicSite";

export default function PublicNav() {
  const lines = usePublicCart();
  const { count } = cartTotals(lines);
  return (
    <header className="pub-nav">
      <div className="pub-wrap pub-nav-inner">
        <Link href="/" className="pub-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt={SITE.name} className="pub-logo-img" />
          <span>{SITE.name}</span>
        </Link>
        <nav className="pub-nav-links">
          <Link href="/">Home</Link>
          <Link href="/menu">Menu</Link>
          <Link href="/cart" className="pub-cart-link">
            🛒 Cart
            {count > 0 ? <span className="pub-cart-badge">{count}</span> : null}
          </Link>
          <Link href="/login" className="pub-staff-link">
            Staff Login
          </Link>
        </nav>
      </div>
    </header>
  );
}
