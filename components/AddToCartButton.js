"use client";

/* Public menu "Add to Cart" — ported from the owner's AddToCartButton:
   single-price items add directly; sized items open a size picker
   first, and the cart line carries the size name + its price. */

import { useState } from "react";
import { addToPublicCart } from "../lib/publicCart";
import { formatRs } from "../lib/format";

export default function AddToCartButton({ name, pricePaisa, sizes, image, lineKey }) {
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const hasSizes = sizes && sizes.length > 0;

  function flash() {
    setAdded(true);
    setTimeout(() => setAdded(false), 1300);
  }

  function addSingle() {
    addToPublicCart({
      key: lineKey || name,
      name,
      sizeName: null,
      pricePaisa,
      image: image || null,
    });
    flash();
  }

  function addSized(size) {
    addToPublicCart({
      key: `${lineKey || name}::${size.name}`,
      name,
      sizeName: size.name,
      pricePaisa: size.pricePaisa,
      image: image || null,
    });
    setOpen(false);
    flash();
  }

  return (
    <>
      <button
        type="button"
        className="pub-add-btn"
        onClick={() => (hasSizes ? setOpen(true) : addSingle())}
      >
        {added ? "✓ Added!" : "🛒 Add to Cart"}
      </button>
      {open ? (
        <div className="modal-overlay" onClick={() => setOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>{name}</h2>
            <p style={{ color: "#66707f", marginTop: 0 }}>Choose your size:</p>
            <div className="deal-pick-list" style={{ maxHeight: "none" }}>
              {sizes.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  className="deal-pick-row pub-size-btn"
                  onClick={() => addSized(s)}
                >
                  <span className="deal-pick-name">{s.name}</span>
                  <span className="deal-pick-price">{formatRs(s.pricePaisa)}</span>
                </button>
              ))}
            </div>
            <button className="btn btn-block" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
