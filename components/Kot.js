/**
 * Kitchen Order Ticket (KOT) — 80mm thermal slip for the kitchen.
 * No prices: only what to make, how many, and any notes.
 * Rendered inside the print wrap; global print CSS shows only it.
 */
export default function Kot({ invoice, settings }) {
  if (!invoice) return null;
  const s = settings || {};
  const when = new Date(invoice.createdAt);
  // A deal counts as its component items for the kitchen's total.
  const totalQty = invoice.lines.reduce(
    (sum, l) =>
      sum +
      (l.isDeal && l.components
        ? l.components.reduce((s, c) => s + c.qty, 0) * l.qty
        : l.qty),
    0
  );

  return (
    <div className="receipt">
      <div className="receipt-center receipt-bold receipt-big">
        *** KITCHEN ORDER ***
      </div>
      <div className="receipt-center">{s.restaurantName || "Restaurant"}</div>
      <div className="receipt-line" />
      <div className="receipt-row receipt-bold">
        <span>{invoice.number}</span>
        <span>
          {when.toLocaleDateString("en-GB")}{" "}
          {when.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          })}
        </span>
      </div>
      <div className="receipt-center receipt-bold receipt-big">
        {invoice.orderType}
        {invoice.orderType === "Dine-In" && invoice.tableNo
          ? ` — TABLE ${invoice.tableNo}`
          : ""}
      </div>
      {invoice.customerName ? (
        <div className="receipt-row">
          <span>Customer:</span>
          <span>{invoice.customerName}</span>
        </div>
      ) : null}
      <div className="receipt-line" />
      {invoice.lines.map((l, idx) => (
        <div key={idx} className="receipt-item">
          <div className="receipt-row">
            <span className="receipt-item-name receipt-bold">
              {l.qty} x {l.name}
            </span>
          </div>
          {l.isDeal && l.components
            ? l.components.map((c, ci) => (
                <div key={ci} className="receipt-row receipt-indent">
                  <span>
                    - {c.qty * l.qty} x {c.name}
                  </span>
                </div>
              ))
            : null}
          {l.note ? (
            <div className="receipt-bold">** {l.note} **</div>
          ) : null}
        </div>
      ))}
      <div className="receipt-line" />
      <div className="receipt-row receipt-bold">
        <span>Total items</span>
        <span>{totalQty}</span>
      </div>
      {invoice.status === "cancelled" ? (
        <div className="receipt-center receipt-bold receipt-big">
          CANCELLED — DO NOT MAKE
        </div>
      ) : null}
    </div>
  );
}
