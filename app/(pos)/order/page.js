"use client";

import { useEffect, useMemo, useState } from "react";
import {
  usePosData,
  updateData,
  getOpenShift,
  computeTotals,
  paymentSplit,
  rsToPaisa,
  formatRs,
  uid,
} from "../../../lib/store";
import Receipt from "../../../components/Receipt";
import Kot from "../../../components/Kot";
import { customerHistory } from "../../../lib/store";
import { toast } from "react-toastify";

export default function OrderPage() {
  const { data } = usePosData();
  const [activeCat, setActiveCat] = useState("all");
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderType, setOrderType] = useState("Takeaway");
  const [tableNo, setTableNo] = useState("");
  const [discountType, setDiscountType] = useState("flat");
  const [discountValue, setDiscountValue] = useState("");
  const [payment, setPayment] = useState("Cash");
  // Amount the customer handed over (Rs, as typed). Empty = full
  // payment. Less than the bill → pending balance; more → change.
  const [collected, setCollected] = useState("");
  const [printJob, setPrintJob] = useState(null);
  const [savedMsg, setSavedMsg] = useState("");
  // Item with sizes waiting for a size choice (size picker popup).
  const [sizePick, setSizePick] = useState(null);

  const taxPercent = data ? data.settings.taxPercent : 0;

  const totals = useMemo(
    () => computeTotals(cart, discountType, discountValue, taxPercent),
    [cart, discountType, discountValue, taxPercent]
  );

  const tenderedPaisa =
    collected === "" ? null : rsToPaisa(collected);
  const split = paymentSplit(totals.totalPaisa, tenderedPaisa);

  // Fire the print dialog once a print job (bill / KOT) is rendered.
  useEffect(() => {
    if (printJob) {
      const t = setTimeout(() => window.print(), 120);
      return () => clearTimeout(t);
    }
  }, [printJob]);

  // Past orders for the phone number being typed (returning customer).
  const history = useMemo(
    () =>
      data
        ? customerHistory(data.invoices, phone)
        : { count: 0, totalPaisa: 0, name: "", last: null },
    [data, phone]
  );

  if (!data) return <div className="loading-screen">Loading…</div>;

  const visibleItems = data.items.filter(
    (i) =>
      i.available && (activeCat === "all" || i.categoryId === activeCat)
  );

  function addToCart(item) {
    // Sized items ask for the size first (popup); the cart line then
    // carries the size name + that size's price.
    if (item.sizes && item.sizes.length) {
      setSizePick(item);
      return;
    }
    setSavedMsg("");
    setCart((prev) => {
      const existing = prev.find((l) => l.itemId === item.id);
      if (existing) {
        return prev.map((l) =>
          l.itemId === item.id ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [
        ...prev,
        {
          itemId: item.id,
          name: item.name,
          pricePaisa: item.pricePaisa,
          qty: 1,
          note: "",
        },
      ];
    });
  }

  function addSizedToCart(item, size) {
    setSavedMsg("");
    const lineId = item.id + "::" + size.name;
    setCart((prev) => {
      const existing = prev.find((l) => l.itemId === lineId);
      if (existing) {
        return prev.map((l) =>
          l.itemId === lineId ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [
        ...prev,
        {
          itemId: lineId,
          baseItemId: item.id,
          name: `${item.name} (${size.name})`,
          sizeName: size.name,
          pricePaisa: size.pricePaisa,
          qty: 1,
          note: "",
        },
      ];
    });
    setSizePick(null);
  }

  function addDealToCart(deal) {
    setSavedMsg("");
    // Snapshot the components NOW (names + qtys): the saved invoice
    // must print correctly even if a component item is later renamed
    // or deleted from the menu.
    const components = (deal.components || []).map((c) => {
      const item = data.items.find((i) => i.id === c.itemId);
      const out = {
        itemId: c.itemId,
        // The name snapshot carries the size ("Cheese Lover (Large)"),
        // so the bill panel, receipt and KOT all show the variant.
        name: c.name || (item ? item.name : "Item"),
        qty: c.qty,
      };
      if (c.size) out.size = c.size;
      return out;
    });
    const lineId = "deal:" + deal.id;
    setCart((prev) => {
      const existing = prev.find((l) => l.itemId === lineId);
      if (existing) {
        return prev.map((l) =>
          l.itemId === lineId ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [
        ...prev,
        {
          itemId: lineId,
          dealId: deal.id,
          isDeal: true,
          name: deal.name,
          pricePaisa: deal.pricePaisa,
          qty: 1,
          note: "",
          components,
        },
      ];
    });
  }

  function changeQty(itemId, delta) {
    setCart((prev) =>
      prev
        .map((l) =>
          l.itemId === itemId ? { ...l, qty: l.qty + delta } : l
        )
        .filter((l) => l.qty > 0)
    );
  }

  function removeLine(itemId) {
    setCart((prev) => prev.filter((l) => l.itemId !== itemId));
  }

  function setNote(itemId, note) {
    setCart((prev) =>
      prev.map((l) => (l.itemId === itemId ? { ...l, note } : l))
    );
  }

  function saveOrder(withPrint) {
    if (cart.length === 0) return;
    // No open shift = no sale. The invoice must belong to a shift so
    // a post-midnight bill stays on the shift's business date.
    const shift = getOpenShift(data);
    if (!shift) {
      toast.error(
        "No shift is open — start the shift first (popup on screen), then save the order."
      );
      return;
    }
    const t = computeTotals(cart, discountType, discountValue, taxPercent);
    const tendered = collected === "" ? null : rsToPaisa(collected);
    const pay = paymentSplit(t.totalPaisa, tendered);
    // Pending balance needs a name or phone — warna pata hi nahi
    // chalega ke baaki paisay kis customer se lene hain.
    if (
      pay.pendingPaisa > 0 &&
      !customerName.trim() &&
      !phone.trim()
    ) {
      toast.error(
        `Pending balance ${formatRs(pay.pendingPaisa)} hai — customer ka naam ya phone number likhein, taake pata ho baaki paisay kis se lene hain.`
      );
      return;
    }
    let created = null;
    updateData((d) => {
      // Re-read the open shift from the freshest data inside the save.
      const openNow = getOpenShift(d) || shift;
      const number = "INV-" + String(d.seq || 1).padStart(4, "0");
      d.seq = (d.seq || 1) + 1;
      created = {
        id: uid(),
        number,
        // Business date of the shift — NOT calendar today. After
        // midnight this is still the date the shift started.
        dateStr: openNow.businessDate,
        shiftId: openNow.id,
        createdAt: Date.now(),
        customerName: customerName.trim(),
        phone: phone.trim(),
        orderType,
        tableNo: orderType === "Dine-In" ? tableNo.trim() : "",
        lines: cart.map((l) => ({ ...l })),
        subtotalPaisa: t.subtotalPaisa,
        discountPaisa: t.discountPaisa,
        taxPaisa: t.taxPaisa,
        totalPaisa: t.totalPaisa,
        payment,
        // Collected / pending / change snapshot (integer paisa).
        tenderedPaisa: tendered,
        paidPaisa: pay.paidPaisa,
        pendingPaisa: pay.pendingPaisa,
        changePaisa: pay.changePaisa,
        pendingCollections: [],
        status: "active",
      };
      d.invoices.push(created);
    });

    setCart([]);
    setCustomerName("");
    setPhone("");
    setTableNo("");
    setDiscountValue("");
    setCollected("");
    const payNote =
      created.pendingPaisa > 0
        ? ` · Pending balance: ${formatRs(created.pendingPaisa)}`
        : created.changePaisa > 0
        ? ` · Change to return: ${formatRs(created.changePaisa)}`
        : "";
    setSavedMsg(
      `Saved ${created.number} — ${formatRs(created.totalPaisa)}${payNote}`
    );
    toast.success(
      `Order placed successfully! ${created.number} — ${formatRs(created.totalPaisa)}${payNote}`
    );
    if (withPrint) {
      setPrintJob({ invoice: created, kind: "both" });
    }
  }

  return (
    <div>
      <h1 className="page-title">New Order</h1>
      <p className="page-sub">Tap items to add them to the bill.</p>
      {savedMsg ? <div className="info-box">✅ {savedMsg}</div> : null}
      {!getOpenShift(data) ? (
        <div className="error-box">
          ⛔ No shift is open — start the shift from the popup first.
          Orders cannot be saved without an open shift.
        </div>
      ) : null}

      <div className="order-layout">
        <div>
          <div className="cat-tabs">
            <button
              className={"cat-tab" + (activeCat === "all" ? " active" : "")}
              onClick={() => setActiveCat("all")}
            >
              All Items
            </button>
            {data.categories.map((c) => (
              <button
                key={c.id}
                className={
                  "cat-tab" + (activeCat === c.id ? " active" : "")
                }
                onClick={() => setActiveCat(c.id)}
              >
                {c.name}
              </button>
            ))}
            <button
              className={"cat-tab" + (activeCat === "deals" ? " active" : "")}
              onClick={() => setActiveCat("deals")}
            >
              🎁 Deals
            </button>
          </div>

          {activeCat === "deals" ? (
            <div className="items-grid">
              {(data.deals || []).map((deal) => (
                <button
                  key={deal.id}
                  className="item-card deal-card"
                  onClick={() => addDealToCart(deal)}
                >
                  <span className="item-name">🎁 {deal.name}</span>
                  <span className="item-sub">
                    {(deal.components || [])
                      .map((c) => {
                        const item = data.items.find(
                          (i) => i.id === c.itemId
                        );
                        return `${c.qty}× ${
                          c.name || (item ? item.name : "Item")
                        }`;
                      })
                      .join(", ")}
                  </span>
                  <span className="item-price">
                    {formatRs(deal.pricePaisa)}
                  </span>
                </button>
              ))}
              {(data.deals || []).length === 0 ? (
                <p style={{ color: "#66707f" }}>
                  No deals yet — create one from the Inventory page (Add Deal).
                </p>
              ) : null}
            </div>
          ) : (
            <div className="items-grid">
              {visibleItems.map((item) => (
                <button
                  key={item.id}
                  className="item-card"
                  onClick={() => addToCart(item)}
                >
                  <span className="item-name">{item.name}</span>
                  {item.sizes && item.sizes.length ? (
                    <>
                      <span className="item-sub">
                        {item.sizes.length} sizes — tap to choose
                      </span>
                      <span className="item-price">
                        from{" "}
                        {formatRs(
                          Math.min(...item.sizes.map((s) => s.pricePaisa))
                        )}
                      </span>
                    </>
                  ) : (
                    <span className="item-price">
                      {formatRs(item.pricePaisa)}
                    </span>
                  )}
                </button>
              ))}
              {visibleItems.length === 0 ? (
                <p style={{ color: "#66707f" }}>
                  No items available in this category.
                </p>
              ) : null}
            </div>
          )}
        </div>

        <div className="bill-panel">
          <h2>Bill</h2>
          <label className="field">
            <span>Customer Name</span>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Ahmed Khan"
            />
          </label>
          <label className="field">
            <span>Phone Number</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03xx-xxxxxxx"
            />
          </label>
          {history.count > 0 ? (
            <div className="cust-history">
              <div>
                <strong>Returning customer</strong> — {history.count} previous
                order{history.count > 1 ? "s" : ""} · Total spent{" "}
                {formatRs(history.totalPaisa)}
              </div>
              {history.last ? (
                <div className="cust-history-last">
                  Last:{" "}
                  {new Date(history.last.createdAt).toLocaleDateString(
                    "en-GB"
                  )}{" "}
                  —{" "}
                  {history.last.lines
                    .map((l) => `${l.qty}× ${l.name}`)
                    .join(", ")}{" "}
                  ({formatRs(history.last.totalPaisa)})
                </div>
              ) : null}
              {history.name && !customerName ? (
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ marginTop: 6 }}
                  onClick={() => setCustomerName(history.name)}
                >
                  Use name: {history.name}
                </button>
              ) : null}
            </div>
          ) : null}
          <div className="row-flex" style={{ marginBottom: 13 }}>
            <div className="toggle-group">
              {["Dine-In", "Takeaway", "Delivery"].map((t) => (
                <button
                  key={t}
                  className={orderType === t ? "active" : ""}
                  onClick={() => setOrderType(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {orderType === "Dine-In" ? (
              <input
                value={tableNo}
                onChange={(e) => setTableNo(e.target.value)}
                placeholder="Table No."
                style={{ width: 110 }}
              />
            ) : null}
          </div>

          <div className="cart-lines">
            {cart.length === 0 ? (
              <div className="empty-cart">
                No items yet — tap an item to start the bill.
              </div>
            ) : (
              cart.map((l) => (
                <div key={l.itemId} className="cart-line">
                  <div className="cart-line-top">
                    <span className="cart-line-name">{l.name}</span>
                    <span className="qty-ctrl">
                      <button
                        className="qty-btn"
                        onClick={() => changeQty(l.itemId, -1)}
                      >
                        −
                      </button>
                      <span className="qty-val">{l.qty}</span>
                      <button
                        className="qty-btn"
                        onClick={() => changeQty(l.itemId, 1)}
                      >
                        +
                      </button>
                    </span>
                    <span className="line-total">
                      {formatRs(l.pricePaisa * l.qty)}
                    </span>
                    <button
                      className="remove-btn"
                      title="Remove"
                      onClick={() => removeLine(l.itemId)}
                    >
                      ✕
                    </button>
                  </div>
                  {l.isDeal && l.components && l.components.length > 0 ? (
                    <div
                      style={{
                        color: "#66707f",
                        fontSize: 12.5,
                        marginTop: 4,
                      }}
                    >
                      {l.components
                        .map((c) => `${c.qty}× ${c.name}`)
                        .join(", ")}
                    </div>
                  ) : null}
                  <input
                    className="note-input"
                    value={l.note}
                    onChange={(e) => setNote(l.itemId, e.target.value)}
                    placeholder="Note (e.g. extra spicy, no onion)"
                  />
                </div>
              ))
            )}
          </div>

          <div className="row-flex" style={{ marginBottom: 10 }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Discount</span>
            <div className="toggle-group">
              <button
                className={discountType === "flat" ? "active" : ""}
                onClick={() => setDiscountType("flat")}
              >
                Rs
              </button>
              <button
                className={discountType === "percent" ? "active" : ""}
                onClick={() => setDiscountType("percent")}
              >
                %
              </button>
            </div>
            <input
              type="number"
              min="0"
              step="any"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              placeholder={discountType === "flat" ? "Amount" : "Percent"}
              style={{ width: 110 }}
            />
          </div>

          <div className="row-flex" style={{ marginBottom: 6 }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Payment</span>
            <div className="toggle-group green">
              {["Cash", "Online"].map((p) => (
                <button
                  key={p}
                  className={payment === p ? "active" : ""}
                  onClick={() => setPayment(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 10, marginBottom: 6 }}>
            <label className="field" style={{ marginBottom: 6 }}>
              <span>
                Collected Amount (Rs) — customer ne kitne diye
              </span>
              <input
                type="number"
                min="0"
                step="any"
                value={collected}
                onChange={(e) => setCollected(e.target.value)}
                placeholder="Khali = pura bill mil gaya"
              />
            </label>
            <div className="row-flex" style={{ gap: 6, marginBottom: 8 }}>
              {[500, 1000, 5000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setCollected(String(amt))}
                >
                  Rs {amt.toLocaleString("en-US")}
                </button>
              ))}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  setCollected(String(totals.totalPaisa / 100))
                }
              >
                Exact
              </button>
              {collected !== "" ? (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setCollected("")}
                >
                  Clear
                </button>
              ) : null}
            </div>
            {cart.length > 0 ? (
              <div
                style={{
                  background: "#f7f9fb",
                  border: "1px solid #e3e8ef",
                  borderRadius: 10,
                  padding: "9px 12px",
                  fontSize: 14.5,
                  lineHeight: 1.55,
                }}
              >
                <div>
                  Bill Amount:{" "}
                  <strong>{formatRs(totals.totalPaisa)}</strong>
                  {tenderedPaisa !== null ? (
                    <>
                      {" · "}Collected:{" "}
                      <strong>{formatRs(tenderedPaisa)}</strong>
                    </>
                  ) : null}
                </div>
                {split.changePaisa > 0 ? (
                  <div
                    style={{
                      color: "#177245",
                      fontWeight: 800,
                      fontSize: 16.5,
                    }}
                  >
                    Change to Return: {formatRs(split.changePaisa)}
                  </div>
                ) : split.pendingPaisa > 0 ? (
                  <div
                    style={{
                      color: "#c2410c",
                      fontWeight: 800,
                      fontSize: 16.5,
                    }}
                  >
                    Pending Balance: {formatRs(split.pendingPaisa)} —
                    customer baaki dega
                  </div>
                ) : (
                  <div style={{ color: "#177245", fontWeight: 700 }}>
                    ✔ Paid in Full
                  </div>
                )}
              </div>
            ) : null}
          </div>

          <div className="totals-box">
            <div className="total-row">
              <span>Subtotal</span>
              <span>{formatRs(totals.subtotalPaisa)}</span>
            </div>
            {totals.discountPaisa > 0 ? (
              <div className="total-row">
                <span>Discount</span>
                <span>− {formatRs(totals.discountPaisa)}</span>
              </div>
            ) : null}
            {taxPercent > 0 ? (
              <div className="total-row">
                <span>Tax ({taxPercent}%)</span>
                <span>{formatRs(totals.taxPaisa)}</span>
              </div>
            ) : null}
            <div className="total-row grand">
              <span>Total</span>
              <span>{formatRs(totals.totalPaisa)}</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 9, marginTop: 13 }}>
            <button
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
              disabled={cart.length === 0}
              onClick={() => saveOrder(true)}
            >
              🖨 Save &amp; Print Bill + KOT
            </button>
            <button
              className="btn btn-lg"
              disabled={cart.length === 0}
              onClick={() => saveOrder(false)}
            >
              Save Only
            </button>
          </div>
        </div>
      </div>

      {sizePick ? (
        <div className="modal-overlay" onClick={() => setSizePick(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>{sizePick.name}</h2>
            <p style={{ color: "#66707f", marginTop: 0 }}>Choose a size</p>
            <div className="deal-pick-list" style={{ maxHeight: "none" }}>
              {sizePick.sizes.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  className="deal-pick-row size-pick-btn"
                  onClick={() => addSizedToCart(sizePick, s)}
                >
                  <span className="deal-pick-name">{s.name}</span>
                  <span className="deal-pick-price">
                    {formatRs(s.pricePaisa)}
                  </span>
                </button>
              ))}
            </div>
            <button
              className="btn btn-block"
              onClick={() => setSizePick(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <div className="receipt-print-wrap" id="print-receipt">
        {printJob &&
        (printJob.kind === "bill" || printJob.kind === "both") ? (
          <Receipt invoice={printJob.invoice} settings={data.settings} />
        ) : null}
        {printJob &&
        (printJob.kind === "kot" || printJob.kind === "both") ? (
          <div className={printJob.kind === "both" ? "print-page-break" : ""}>
            <Kot invoice={printJob.invoice} settings={data.settings} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
