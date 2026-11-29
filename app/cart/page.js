"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import PublicNav from "../../components/PublicNav";
import PublicFooter from "../../components/PublicFooter";
import LocationBar, { locationSummary } from "../../components/LocationBar";
import {
  usePublicCart,
  setPublicCartQty,
  clearPublicCart,
  cartTotals,
  whatsappOrderUrl,
} from "../../lib/publicCart";
import { getSavedLocation } from "../../lib/customerLocation";
import { deliveryForLocation } from "../../lib/delivery";
import { formatRs, formatSizeShort } from "../../lib/format";

const DETAILS_KEY = "zatoor_customer_details";

export default function PublicCartPage() {
  const lines = usePublicCart();
  const [mounted, setMounted] = useState(false);
  const [orderType, setOrderType] = useState("Delivery");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loc, setLoc] = useState(null);

  useEffect(() => {
    setMounted(true);
    try {
      const d = JSON.parse(window.localStorage.getItem(DETAILS_KEY) || "null");
      if (d) {
        setName(d.name || "");
        setPhone(d.phone || "");
        setAddress(d.address || "");
      }
    } catch (_) {}
    const update = () => setLoc(getSavedLocation());
    update();
    window.addEventListener("zatoor-location-changed", update);
    return () => window.removeEventListener("zatoor-location-changed", update);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DETAILS_KEY,
        JSON.stringify({ name, phone, address })
      );
    } catch (_) {}
  }, [name, phone, address]);

  const { subtotalPaisa } = cartTotals(lines);

  const delivery = useMemo(() => {
    if (orderType === "Pickup") return { status: "pickup", feePaisa: 0, km: null };
    if (loc && loc.lat != null) {
      const d = deliveryForLocation(loc.lat, loc.lng);
      return { ...d, lat: loc.lat, lng: loc.lng };
    }
    return { status: "unknown", feePaisa: 0, km: null };
  }, [loc, orderType]);

  const blocked = orderType === "Delivery" && delivery.status === "blocked";
  const totalPaisa = subtotalPaisa + (delivery.feePaisa || 0);

  const orderUrl = whatsappOrderUrl(
    lines,
    { type: orderType, name, phone, address },
    delivery.km != null
      ? { km: delivery.km, lat: delivery.lat, lng: delivery.lng }
      : null
  );

  return (
    <div className="pub-page">
      <PublicNav />
      <section className="pub-hero pub-hero-small">
        <div className="pub-wrap pub-hero-inner">
          <Link href="/" className="pub-back-link">
            ← Back to Menu
          </Link>
          <div className="pub-kicker" style={{ color: "#d97706" }}>
            Your order
          </div>
          <h1 style={{ fontSize: 44 }}>Your Cart</h1>
          <p className="pub-hero-sub">
            Review your items, add your details, then place the order on
            WhatsApp.
          </p>
        </div>
      </section>

      <div className="pub-wrap pub-cart-body">
        <LocationBar />

        {!mounted ? (
          <p style={{ color: "#66707f" }}>Loading your cart…</p>
        ) : lines.length === 0 ? (
          <div className="pub-empty">
            <div style={{ fontSize: 44 }}>🛒</div>
            <h2>Your cart is empty</h2>
            <p>Browse the menu and add some items to get started.</p>
            <Link href="/" className="pub-btn pub-btn-primary">
              Browse Menu
            </Link>
          </div>
        ) : (
          <>
            <ul className="pub-cart-lines">
              {lines.map((l) => (
                <li key={l.key} className="pub-cart-line">
                  {l.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={l.image} alt={l.name} className="pub-cart-thumb" />
                  ) : null}
                  <div className="pub-cart-line-main">
                    <div className="pub-cart-line-top">
                      <div>
                        <div className="pub-cart-line-name">{l.name}</div>
                        {l.sizeName ? (
                          <div className="pub-cart-line-size">Size: {formatSizeShort(l.sizeName)}</div>
                        ) : null}
                        <div className="pub-price">{formatRs(l.pricePaisa)} each</div>
                      </div>
                      <button
                        type="button"
                        className="remove-btn"
                        title="Remove"
                        onClick={() => setPublicCartQty(l.key, 0)}
                      >
                        🗑
                      </button>
                    </div>
                    <div className="pub-cart-line-bottom">
                      <span className="qty-ctrl">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => setPublicCartQty(l.key, l.qty - 1)}
                        >
                          −
                        </button>
                        <span className="qty-val">{l.qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => setPublicCartQty(l.key, l.qty + 1)}
                        >
                          +
                        </button>
                      </span>
                      <span className="line-total">{formatRs(l.pricePaisa * l.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="panel" style={{ marginTop: 18 }}>
              <h2>Your details</h2>
              <div className="row-flex" style={{ marginBottom: 13 }}>
                <span style={{ fontWeight: 600, fontSize: 14 }}>Order type</span>
                <div className="toggle-group">
                  {["Delivery", "Pickup"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={orderType === t ? "active" : ""}
                      onClick={() => setOrderType(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <label className="field">
                <span>Your name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ahmed Khan"
                />
              </label>
              <label className="field">
                <span>Phone number</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03xx-xxxxxxx"
                />
              </label>
              {orderType === "Delivery" ? (
                <label className="field">
                  <span>Delivery address</span>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House, street, area"
                  />
                </label>
              ) : null}

              <div className="totals-box">
                <div className="total-row">
                  <span>Subtotal</span>
                  <span>{formatRs(subtotalPaisa)}</span>
                </div>
                {orderType === "Pickup" ? (
                  <div className="total-row">
                    <span>Pickup</span>
                    <span>No delivery charge</span>
                  </div>
                ) : delivery.status === "free" ? (
                  <div className="total-row">
                    <span>Delivery ({delivery.km.toFixed(1)} km)</span>
                    <span>FREE</span>
                  </div>
                ) : delivery.status === "fee" ? (
                  <div className="total-row">
                    <span>Delivery ({delivery.km.toFixed(1)} km)</span>
                    <span>{formatRs(delivery.feePaisa)}</span>
                  </div>
                ) : delivery.status === "blocked" ? (
                  <div className="total-row">
                    <span>Delivery ({delivery.km.toFixed(1)} km)</span>
                    <span>Not available</span>
                  </div>
                ) : (
                  <div className="total-row">
                    <span>Delivery</span>
                    <span>Confirmed on call</span>
                  </div>
                )}
                <div className="total-row grand">
                  <span>Total</span>
                  <span>{formatRs(totalPaisa)}</span>
                </div>
              </div>

              {blocked ? (
                <div className="error-box" style={{ marginTop: 13 }}>
                  Sorry — your location is about {delivery.km.toFixed(1)} km
                  away and we deliver within 6 km only. This order cannot be
                  placed for delivery. You can switch to <strong>Pickup</strong>{" "}
                  above, or call us at 0320 1019611.
                </div>
              ) : null}

              <div
                style={{
                  display: "flex",
                  gap: 9,
                  marginTop: 13,
                  flexWrap: "wrap",
                }}
              >
                <button type="button" className="btn" onClick={clearPublicCart}>
                  Clear Cart
                </button>
                {blocked ? (
                  <button type="button" className="btn btn-lg" disabled style={{ flex: 1 }}>
                    Delivery not available at your location
                  </button>
                ) : (
                  <a
                    className="btn btn-green btn-lg"
                    style={{ flex: 1, textDecoration: "none" }}
                    href={orderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setTimeout(clearPublicCart, 600)}
                  >
                    Place Order on WhatsApp
                  </a>
                )}
              </div>
              {loc ? (
                <p style={{ color: "#66707f", fontSize: 13, marginTop: 10 }}>
                  {locationSummary(loc).text}
                </p>
              ) : null}
            </div>
          </>
        )}
      </div>

      <PublicFooter />
    </div>
  );
}
