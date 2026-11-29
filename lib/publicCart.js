"use client";

/* Public-site cart (customers, separate from the POS data): kept in
   its own localStorage key, survives page changes and reloads.
   Lines: { key, name, sizeName, pricePaisa, qty, image } — a sized
   item at two sizes is two lines, exactly like the POS cart. */

import { useEffect, useState } from "react";
import { SITE } from "./publicSite";
import { deliveryForDistance } from "./delivery";

export const PUBLIC_CART_KEY = "zatoor_public_cart";
const CART_EVENT = "zatoor-cart-changed";

export function readPublicCart() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PUBLIC_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writePublicCart(lines) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PUBLIC_CART_KEY, JSON.stringify(lines));
  } catch (_) {}
  window.dispatchEvent(new Event(CART_EVENT));
}

export function addToPublicCart(line) {
  const lines = readPublicCart();
  const existing = lines.find((l) => l.key === line.key);
  if (existing) {
    writePublicCart(
      lines.map((l) => (l.key === line.key ? { ...l, qty: l.qty + 1 } : l))
    );
  } else {
    writePublicCart([...lines, { ...line, qty: 1 }]);
  }
}

export function setPublicCartQty(key, qty) {
  const lines = readPublicCart();
  writePublicCart(
    qty <= 0
      ? lines.filter((l) => l.key !== key)
      : lines.map((l) => (l.key === key ? { ...l, qty } : l))
  );
}

export function clearPublicCart() {
  writePublicCart([]);
}

export function usePublicCart() {
  const [lines, setLines] = useState([]);
  useEffect(() => {
    const update = () => setLines(readPublicCart());
    update();
    window.addEventListener(CART_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(CART_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return lines;
}

export function cartTotals(lines) {
  const count = (lines || []).reduce((s, l) => s + l.qty, 0);
  const subtotalPaisa = (lines || []).reduce(
    (s, l) => s + l.pricePaisa * l.qty,
    0
  );
  return { count, subtotalPaisa };
}

function fmt(paisa) {
  const p = Math.round(Number(paisa) || 0);
  const rupees = Math.floor(p / 100);
  const rem = p % 100;
  const grouped = rupees.toLocaleString("en-US");
  return rem === 0 ? `Rs. ${grouped}` : `Rs. ${grouped}.${String(rem).padStart(2, "0")}`;
}

/* Build the WhatsApp order message + wa.me URL.
   order: { type: "Delivery" | "Pickup", name, phone, address }
   delivery: { km } when GPS is known, or null (charge confirmed on call). */
export function whatsappOrderUrl(lines, order, delivery) {
  const { subtotalPaisa } = cartTotals(lines);
  const out = [];
  out.push(`🛒 New Order — ${SITE.name} Website`);
  out.push("");
  for (const l of lines) {
    out.push(
      `• ${l.name}${l.sizeName ? ` (${l.sizeName})` : ""} × ${l.qty}  —  ${fmt(l.pricePaisa * l.qty)}`
    );
  }
  out.push("");
  out.push(`Subtotal: ${fmt(subtotalPaisa)}`);

  let deliveryPaisa = 0;
  if (order.type === "Pickup") {
    out.push("Order type: Pickup");
  } else if (delivery && delivery.km != null) {
    const band = deliveryForDistance(delivery.km);
    deliveryPaisa = band.feePaisa;
    out.push(
      band.status === "free"
        ? `Delivery: FREE (${delivery.km.toFixed(1)} km)`
        : `Delivery: ${fmt(band.feePaisa)} (${delivery.km.toFixed(1)} km)`
    );
  } else {
    out.push("Delivery: charge to be confirmed on call");
  }
  out.push(`💰 Total: ${fmt(subtotalPaisa + deliveryPaisa)}`);
  out.push("");
  out.push(`Name: ${order.name || "-"}`);
  out.push(`Phone: ${order.phone || "-"}`);
  if (order.type === "Delivery") {
    out.push(`Address: ${order.address || "-"}`);
    if (delivery && delivery.lat != null) {
      out.push(
        `Location: https://maps.google.com/?q=${delivery.lat},${delivery.lng}`
      );
    }
  }
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(out.join("\n"))}`;
}
