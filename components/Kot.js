/**
 * Kitchen Order Ticket (KOT) — 80mm thermal slip for the kitchen.
 * No prices: only what to make, how many, and any notes.
 * Rendered inside the print wrap; global print CSS shows only it.
 */
export default function Kot({ invoice, settings }) {
  if (!invoice) return null;
  const s = settings || {};
  const when = new Date(invoice.createdAt);
  const totalQty = invoice.lines.reduce((sum, l) => sum + l.qty, 0);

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
