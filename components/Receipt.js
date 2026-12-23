import { formatRs } from "../lib/store";

/**
 * 80mm thermal receipt. Rendered inside #print-receipt; global print CSS
 * hides the whole app and shows only this block when printing.
 */
export default function Receipt({ invoice, settings }) {
  if (!invoice) return null;
  const s = settings || {};
  const when = new Date(invoice.createdAt);

  return (
    <div className="receipt">
      <div className="receipt-center receipt-bold receipt-big">
        {s.restaurantName || "Restaurant"}
      </div>
      {s.address ? <div className="receipt-center">{s.address}</div> : null}
      {s.phone ? <div className="receipt-center">Ph: {s.phone}</div> : null}
      <div className="receipt-line" />
      <div className="receipt-row">
        <span>{invoice.number}</span>
        <span>
          {when.toLocaleDateString("en-GB")}{" "}
          {when.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          })}
        </span>
      </div>
      {invoice.customerName ? (
        <div className="receipt-row">
          <span>Customer:</span>
          <span>{invoice.customerName}</span>
        </div>
      ) : null}
      {invoice.phone ? (
        <div className="receipt-row">
          <span>Phone:</span>
          <span>{invoice.phone}</span>
        </div>
      ) : null}
      <div className="receipt-row">
        <span>Order:</span>
        <span>
          {invoice.orderType}
          {invoice.orderType === "Dine-In" && invoice.tableNo
            ? ` — Table ${invoice.tableNo}`
            : ""}
        </span>
      </div>
      <div className="receipt-line" />
      {invoice.lines.map((l, idx) => (
        <div key={idx} className="receipt-item">
          <div className="receipt-row">
            <span className="receipt-item-name">{l.name}</span>
            <span>{formatRs(l.pricePaisa * l.qty)}</span>
          </div>
          <div className="receipt-row receipt-muted">
            <span>
              {l.qty} x {formatRs(l.pricePaisa)}
            </span>
            <span></span>
          </div>
          {l.isDeal && l.components
            ? l.components.map((c, ci) => (
                <div
                  key={ci}
                  className="receipt-row receipt-muted receipt-indent"
                >
                  <span>
                    - {c.qty * l.qty} x {c.name}
                  </span>
                  <span></span>
                </div>
              ))
            : null}
          {l.note ? (
            <div className="receipt-muted">Note: {l.note}</div>
          ) : null}
        </div>
      ))}
      <div className="receipt-line" />
      <div className="receipt-row">
        <span>Subtotal</span>
        <span>{formatRs(invoice.subtotalPaisa)}</span>
      </div>
      {invoice.discountPaisa > 0 ? (
        <div className="receipt-row">
          <span>Discount</span>
          <span>- {formatRs(invoice.discountPaisa)}</span>
        </div>
      ) : null}
      {invoice.taxPaisa > 0 ? (
        <div className="receipt-row">
          <span>Tax</span>
          <span>{formatRs(invoice.taxPaisa)}</span>
        </div>
      ) : null}
      <div className="receipt-row receipt-bold receipt-big">
        <span>TOTAL</span>
        <span>{formatRs(invoice.totalPaisa)}</span>
      </div>
      <div className="receipt-row">
        <span>Payment</span>
        <span>{invoice.payment}</span>
      </div>
      {invoice.pendingPaisa > 0 ? (
        <>
          <div className="receipt-row">
            <span>Paid</span>
            <span>
              {formatRs(
                invoice.paidPaisa != null
                  ? invoice.paidPaisa
                  : invoice.totalPaisa - invoice.pendingPaisa
              )}
            </span>
          </div>
          <div className="receipt-row receipt-bold">
            <span>PENDING BALANCE</span>
            <span>{formatRs(invoice.pendingPaisa)}</span>
          </div>
        </>
      ) : null}
      {invoice.changePaisa > 0 ? (
        <>
          <div className="receipt-row">
            <span>Cash Given</span>
            <span>{formatRs(invoice.tenderedPaisa)}</span>
          </div>
          <div className="receipt-row receipt-bold">
            <span>Change</span>
            <span>{formatRs(invoice.changePaisa)}</span>
          </div>
        </>
      ) : null}
      {invoice.status === "cancelled" ? (
        <div className="receipt-center receipt-bold">*** CANCELLED ***</div>
      ) : null}
      <div className="receipt-line" />
      <div className="receipt-center">Thank you for your visit!</div>
      <div className="receipt-center receipt-muted">Please come again</div>
    </div>
  );
}
