"use client";

import { useState } from "react";
import {
  usePosData,
  updateData,
  formatRs,
  rsToPaisa,
  uid,
} from "../../../lib/store";
import { downloadMenuJson } from "../../../lib/menuExport";

/* Size rows editor — shared by the Add Item form and the Edit modal.
   Rows are {name, price} strings while editing; rowsToSizes() converts
   them to stored {name, pricePaisa} sizes on save. An item with no
   sizes keeps its single price (the pre-sizes data model). */
function SizeRowsEditor({ rows, onChange }) {
  const setRow = (idx, patch) =>
    onChange(rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  return (
    <div>
      {rows.map((r, idx) => (
        <div key={idx} className="row-flex" style={{ marginBottom: 7 }}>
          <input
            value={r.name}
            onChange={(e) => setRow(idx, { name: e.target.value })}
            placeholder="Size name (e.g. Small)"
            style={{ minWidth: 170 }}
          />
          <input
            type="number"
            min="0"
            step="any"
            value={r.price}
            onChange={(e) => setRow(idx, { price: e.target.value })}
            placeholder="Price (Rs)"
            style={{ width: 130 }}
          />
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={() => onChange(rows.filter((_, i) => i !== idx))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn btn-sm"
        onClick={() => onChange([...rows, { name: "", price: "" }])}
      >
        + Add Size
      </button>
    </div>
  );
}

function rowsToSizes(rows) {
  const sizes = [];
  for (const r of rows || []) {
    const name = (r.name || "").trim();
    const price = String(r.price == null ? "" : r.price).trim();
    if (!name && !price) continue; // untouched empty row
    if (!name || !price)
      return { error: "Each size needs both a name and a price." };
    const pricePaisa = rsToPaisa(price);
    if (!(pricePaisa > 0))
      return { error: "Size price must be more than Rs 0." };
    sizes.push({ name, pricePaisa });
  }
  return { sizes };
}

export default function MenuPage() {
  const { data, refresh } = usePosData();
  const [newCatName, setNewCatName] = useState("");
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatName, setEditingCatName] = useState("");
  const [catMsg, setCatMsg] = useState("");

  const emptyItemForm = { name: "", price: "", categoryId: "", available: true };
  const [itemForm, setItemForm] = useState(emptyItemForm);
  const [addSizes, setAddSizes] = useState([]);
  const [addErr, setAddErr] = useState("");
  // Edit happens in a popup (owner request): the item being edited and
  // its form live here; the top form is add-only.
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState(emptyItemForm);
  const [editErr, setEditErr] = useState("");

  // Deal builder (owner request): null when closed. components carry a
  // name/price snapshot so a deal still displays correctly even if a
  // component item is later renamed or deleted from the menu.
  const [dealBuilder, setDealBuilder] = useState(null);

  if (!data) return <div className="loading-screen">Loading…</div>;

  const catName = (id) => {
    const c = data.categories.find((c) => c.id === id);
    return c ? c.name : "—";
  };

  /* ---------------- Categories ---------------- */

  function addCategory() {
    const name = newCatName.trim();
    if (!name) return;
    updateData((d) => {
      d.categories.push({ id: uid(), name });
    });
    setNewCatName("");
    setCatMsg("");
    refresh();
  }

  function renameCategory(id) {
    const name = editingCatName.trim();
    if (!name) return;
    updateData((d) => {
      const c = d.categories.find((c) => c.id === id);
      if (c) c.name = name;
    });
    setEditingCatId(null);
    refresh();
  }

  function deleteCategory(cat) {
    const used = data.items.some((i) => i.categoryId === cat.id);
    if (used) {
      setCatMsg(
        `Cannot delete "${cat.name}" — it still has items. Move or delete those items first.`
      );
      return;
    }
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    updateData((d) => {
      d.categories = d.categories.filter((c) => c.id !== cat.id);
    });
    setCatMsg("");
    refresh();
  }

  /* ---------------- Items ---------------- */

  function addItem() {
    const name = itemForm.name.trim();
    if (!name) return;
    const conv = rowsToSizes(addSizes);
    if (conv.error) {
      setAddErr(conv.error);
      return;
    }
    const sizes = conv.sizes;
    // A sized item's headline price is its first size's price; every
    // other screen (lists, deal builder) reads pricePaisa as before.
    const pricePaisa = sizes.length
      ? sizes[0].pricePaisa
      : rsToPaisa(itemForm.price);
    const categoryId = itemForm.categoryId || (data.categories[0] || {}).id;
    if (!categoryId) return;
    updateData((d) => {
      const item = {
        id: uid(),
        name,
        pricePaisa,
        categoryId,
        available: itemForm.available,
      };
      if (sizes.length) item.sizes = sizes;
      d.items.push(item);
    });
    setItemForm(emptyItemForm);
    setAddSizes([]);
    setAddErr("");
    refresh();
  }

  function openEdit(item) {
    setEditTarget(item);
    setEditForm({
      name: item.name,
      price: String(item.pricePaisa / 100),
      categoryId: item.categoryId,
      available: item.available,
      sizes: (item.sizes || []).map((s) => ({
        name: s.name,
        price: String(s.pricePaisa / 100),
      })),
    });
    setEditErr("");
  }

  function closeEdit() {
    setEditTarget(null);
    setEditErr("");
  }

  function saveEdit() {
    if (!editTarget) return;
    const name = editForm.name.trim();
    if (!name) {
      setEditErr("Item name is required.");
      return;
    }
    const conv = rowsToSizes(editForm.sizes || []);
    if (conv.error) {
      setEditErr(conv.error);
      return;
    }
    const sizes = conv.sizes;
    const pricePaisa = sizes.length
      ? sizes[0].pricePaisa
      : rsToPaisa(editForm.price);
    const categoryId = editForm.categoryId || (data.categories[0] || {}).id;
    if (!categoryId) {
      setEditErr("Please pick a category.");
      return;
    }
    const id = editTarget.id;
    updateData((d) => {
      const it = d.items.find((i) => i.id === id);
      if (it) {
        it.name = name;
        it.pricePaisa = pricePaisa;
        it.categoryId = categoryId;
        it.available = editForm.available;
        if (sizes.length) it.sizes = sizes;
        else delete it.sizes;
      }
    });
    closeEdit();
    refresh();
  }

  function deleteItem(item) {
    if (!window.confirm(`Delete item "${item.name}"?`)) return;
    updateData((d) => {
      d.items = d.items.filter((i) => i.id !== item.id);
    });
    if (editTarget && editTarget.id === item.id) closeEdit();
    refresh();
  }

  function toggleAvailable(item) {
    updateData((d) => {
      const it = d.items.find((i) => i.id === item.id);
      if (it) it.available = !it.available;
    });
    refresh();
  }

  /* ---------------- Deals ---------------- */

  const deals = data.deals || [];

  // A component line is one item VARIANT: the same item in two sizes
  // is two lines. Legacy components (saved before sizes existed in
  // deals) have no size — they key and behave as the plain item.
  const compKey = (c) => c.itemId + "::" + (c.size || "");

  function openDealBuilder(deal) {
    if (deal) {
      setDealBuilder({
        id: deal.id,
        name: deal.name,
        components: deal.components.map((c) => {
          const item = data.items.find((i) => i.id === c.itemId);
          return {
            itemId: c.itemId,
            size: c.size || null,
            name: c.name || (item ? item.name : "Item"),
            pricePaisa:
              c.pricePaisa != null
                ? c.pricePaisa
                : item
                ? item.pricePaisa
                : 0,
            qty: c.qty,
          };
        }),
        priceStr: String(deal.pricePaisa / 100),
        priceAuto: false,
        search: "",
        err: "",
      });
    } else {
      setDealBuilder({
        id: null,
        name: "",
        components: [],
        priceStr: "",
        priceAuto: true,
        search: "",
        err: "",
      });
    }
  }

  function closeDealBuilder() {
    setDealBuilder(null);
  }

  function dealSumPaisa(components) {
    return components.reduce((s, c) => s + c.pricePaisa * c.qty, 0);
  }

  // size is null for a plain item; for a sized item the picker passes
  // the chosen size and the component snapshots THAT variant: its name
  // carries the size ("Cheese Lover (Large)") and its price is the
  // size's price — never the item's headline price.
  function dealBuilderAdd(item, size) {
    setDealBuilder((b) => {
      if (!b) return b;
      const key = item.id + "::" + (size ? size.name : "");
      const existing = b.components.find((c) => compKey(c) === key);
      const components = existing
        ? b.components.map((c) =>
            compKey(c) === key ? { ...c, qty: c.qty + 1 } : c
          )
        : [
            ...b.components,
            {
              itemId: item.id,
              size: size ? size.name : null,
              name: size ? `${item.name} (${size.name})` : item.name,
              pricePaisa: size ? size.pricePaisa : item.pricePaisa,
              qty: 1,
            },
          ];
      return { ...b, components, err: "" };
    });
  }

  function dealBuilderQty(key, delta) {
    setDealBuilder((b) => {
      if (!b) return b;
      const components = b.components
        .map((c) => (compKey(c) === key ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
      return { ...b, components };
    });
  }

  function dealBuilderRemove(key) {
    setDealBuilder((b) =>
      b
        ? {
            ...b,
            components: b.components.filter((c) => compKey(c) !== key),
          }
        : b
    );
  }

  function saveDeal() {
    const b = dealBuilder;
    if (!b) return;
    const name = b.name.trim();
    if (!name) {
      setDealBuilder({ ...b, err: "Give the deal a name first." });
      return;
    }
    if (b.components.length === 0) {
      setDealBuilder({
        ...b,
        err: "Add at least one item to the deal.",
      });
      return;
    }
    const pricePaisa = b.priceAuto
      ? dealSumPaisa(b.components)
      : rsToPaisa(b.priceStr);
    if (!(pricePaisa > 0)) {
      setDealBuilder({ ...b, err: "Deal price must be more than Rs 0." });
      return;
    }
    const components = b.components.map((c) => {
      const out = {
        itemId: c.itemId,
        qty: c.qty,
        name: c.name,
        pricePaisa: c.pricePaisa,
      };
      // Optional: present only on sized variants, so deals saved
      // before this field existed keep their exact old shape.
      if (c.size) out.size = c.size;
      return out;
    });
    updateData((d) => {
      if (!Array.isArray(d.deals)) d.deals = [];
      if (b.id) {
        const existing = d.deals.find((x) => x.id === b.id);
        if (existing) {
          existing.name = name;
          existing.pricePaisa = pricePaisa;
          existing.components = components;
        }
      } else {
        d.deals.push({ id: uid(), name, pricePaisa, components });
      }
    });
    closeDealBuilder();
    refresh();
  }

  function deleteDeal(deal) {
    if (!window.confirm(`Delete deal "${deal.name}"?`)) return;
    updateData((d) => {
      d.deals = (d.deals || []).filter((x) => x.id !== deal.id);
    });
    refresh();
  }

  function dealComponentsText(deal) {
    return deal.components
      .map((c) => {
        const item = data.items.find((i) => i.id === c.itemId);
        return `${c.qty}× ${c.name || (item ? item.name : "Item")}`;
      })
      .join(", ");
  }

  return (
    <div>
      <h1 className="page-title">Inventory</h1>
      <p className="page-sub">
        Add categories and items, update prices any time. Changes appear in
        New Order immediately.
      </p>
      <div style={{ marginBottom: 18 }}>
        <button
          className="btn btn-primary"
          onClick={() => data && downloadMenuJson(data)}
          disabled={!data}
        >
          ⬇ Export Menu (menu.json)
        </button>
        <span style={{ color: "#66707f", fontSize: 13, marginLeft: 10 }}>
          Website ka menu update karne ke liye yeh file owner ko dein.
        </span>
      </div>

      <div className="panel">
        <h2>Categories</h2>
        {catMsg ? <div className="error-box">{catMsg}</div> : null}
        <div className="row-flex" style={{ marginBottom: 13 }}>
          <input
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New category name (e.g. BBQ)"
            style={{ minWidth: 240 }}
            onKeyDown={(e) => e.key === "Enter" && addCategory()}
          />
          <button className="btn btn-primary" onClick={addCategory}>
            + Add Category
          </button>
        </div>
        <div className="cat-grid">
          {data.categories.map((c) => (
            <div key={c.id} className="cat-card">
              {editingCatId === c.id ? (
                <>
                  <input
                    value={editingCatName}
                    onChange={(e) => setEditingCatName(e.target.value)}
                    autoFocus
                    onKeyDown={(e) =>
                      e.key === "Enter" && renameCategory(c.id)
                    }
                  />
                  <div className="cat-card-actions">
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => renameCategory(c.id)}
                    >
                      Save
                    </button>
                    <button
                      className="btn btn-sm"
                      onClick={() => setEditingCatId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="cat-card-name">
                    {c.name}{" "}
                    <span className="cat-card-count">
                      (
                      {data.items.filter((i) => i.categoryId === c.id).length}{" "}
                      items)
                    </span>
                  </div>
                  <div className="cat-card-actions">
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        setEditingCatId(c.id);
                        setEditingCatName(c.name);
                      }}
                    >
                      Rename
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => deleteCategory(c)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
          {data.categories.length === 0 ? (
            <p style={{ color: "#66707f", gridColumn: "1 / -1" }}>
              No categories yet.
            </p>
          ) : null}
        </div>
      </div>

      <div className="panel">
        <h2>Deals ({deals.length})</h2>
        <p style={{ color: "#66707f", margin: "0 0 12px", fontSize: 14 }}>
          Bundle items into a deal at your own price. Deals appear in New
          Order under the Deals tab.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => openDealBuilder(null)}
        >
          🎁 + Add Deal
        </button>
        {deals.length > 0 ? (
          <div style={{ marginTop: 14 }}>
            {deals.map((deal) => (
              <div
                key={deal.id}
                className="row-flex"
                style={{
                  justifyContent: "space-between",
                  border: "1px solid #d3dae4",
                  borderRadius: 10,
                  background: "#fbfcfe",
                  padding: "10px 12px",
                  marginBottom: 8,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>
                    {deal.name}{" "}
                    <span style={{ color: "#e8590c" }}>
                      {formatRs(deal.pricePaisa)}
                    </span>
                  </div>
                  <div style={{ color: "#66707f", fontSize: 13 }}>
                    {dealComponentsText(deal)}
                  </div>
                </div>
                <div className="row-flex">
                  <button
                    className="btn btn-sm"
                    onClick={() => openDealBuilder(deal)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => deleteDeal(deal)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="panel">
        <h2>Add Item</h2>
        <div className="row-flex">
          <input
            value={itemForm.name}
            onChange={(e) =>
              setItemForm({ ...itemForm, name: e.target.value })
            }
            placeholder="Item name"
            style={{ minWidth: 230 }}
          />
          <input
            type="number"
            min="0"
            step="any"
            value={itemForm.price}
            onChange={(e) =>
              setItemForm({ ...itemForm, price: e.target.value })
            }
            placeholder="Price (Rs)"
            style={{ width: 140 }}
          />
          <select
            value={itemForm.categoryId}
            onChange={(e) =>
              setItemForm({ ...itemForm, categoryId: e.target.value })
            }
          >
            <option value="">Select category…</option>
            {data.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <label
            className="row-flex"
            style={{ gap: 6, fontSize: 14, fontWeight: 600 }}
          >
            <input
              type="checkbox"
              checked={itemForm.available}
              onChange={(e) =>
                setItemForm({ ...itemForm, available: e.target.checked })
              }
            />
            Available
          </label>
          <button className="btn btn-primary" onClick={addItem}>
            + Add Item
          </button>
        </div>
        <div style={{ marginTop: 14 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#4a5468",
              marginBottom: 6,
            }}
          >
            Sizes (optional) — for items sold in sizes, e.g. pizza Small /
            Medium / Large, each with its own price. Leave empty to use the
            single price above.
          </div>
          <SizeRowsEditor rows={addSizes} onChange={setAddSizes} />
        </div>
        {addErr ? (
          <div className="error-box" style={{ marginTop: 10 }}>
            {addErr}
          </div>
        ) : null}
      </div>

      <div className="panel inv-boxed">
        <h2>All Items ({data.items.length})</h2>
        <table className="tbl">
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th className="num">Price</th>
              <th>Available</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item) => (
              <tr key={item.id}>
                <td style={{ fontWeight: 600 }}>{item.name}</td>
                <td>{catName(item.categoryId)}</td>
                <td className="num">
                  {item.sizes && item.sizes.length ? (
                    <span style={{ fontSize: 13 }}>
                      {item.sizes
                        .map((s) => `${s.name} ${formatRs(s.pricePaisa)}`)
                        .join(" · ")}
                    </span>
                  ) : (
                    formatRs(item.pricePaisa)
                  )}
                </td>
                <td>
                  <button
                    className={
                      "badge " + (item.available ? "badge-green" : "badge-red")
                    }
                    style={{ border: "none", cursor: "pointer" }}
                    onClick={() => toggleAvailable(item)}
                    title="Click to toggle"
                  >
                    {item.available ? "Yes" : "No"}
                  </button>
                </td>
                <td className="num">
                  <button
                    className="btn btn-sm"
                    onClick={() => openEdit(item)}
                  >
                    Edit
                  </button>{" "}
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => deleteItem(item)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {data.items.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ color: "#66707f" }}>
                  No items yet — add your first item above.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {editTarget ? (
        <div className="modal-overlay" onClick={closeEdit}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>Edit Item</h2>
            <label className="field">
              <span>Item name</span>
              <input
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
                autoFocus
              />
            </label>
            <label className="field">
              <span>Price (Rs)</span>
              <input
                type="number"
                min="0"
                step="any"
                value={editForm.price}
                onChange={(e) =>
                  setEditForm({ ...editForm, price: e.target.value })
                }
              />
            </label>
            <label className="field">
              <span>Category</span>
              <select
                value={editForm.categoryId}
                onChange={(e) =>
                  setEditForm({ ...editForm, categoryId: e.target.value })
                }
              >
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label
              className="row-flex"
              style={{ gap: 6, fontSize: 14, fontWeight: 600 }}
            >
              <input
                type="checkbox"
                checked={editForm.available}
                onChange={(e) =>
                  setEditForm({ ...editForm, available: e.target.checked })
                }
              />
              Available
            </label>
            <div style={{ marginTop: 10, marginBottom: 13 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#4a5468",
                  marginBottom: 6,
                }}
              >
                Sizes (optional) — leave empty for a single price
              </div>
              <SizeRowsEditor
                rows={editForm.sizes || []}
                onChange={(rows) =>
                  setEditForm({ ...editForm, sizes: rows })
                }
              />
            </div>
            {editErr ? <div className="error-box">{editErr}</div> : null}
            <div style={{ display: "flex", gap: 9, marginTop: 12 }}>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={saveEdit}
              >
                Save Changes
              </button>
              <button className="btn" style={{ flex: 1 }} onClick={closeEdit}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {dealBuilder ? (
        <div className="modal-overlay" onClick={closeDealBuilder}>
          <div
            className="modal-card modal-wide"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginTop: 0 }}>
              {dealBuilder.id ? "Edit Deal" : "Add Deal"}
            </h2>
            <label className="field">
              <span>Deal name</span>
              <input
                value={dealBuilder.name}
                onChange={(e) =>
                  setDealBuilder({ ...dealBuilder, name: e.target.value })
                }
                placeholder="Deal name (e.g. Family Deal)"
                autoFocus
              />
            </label>
            <label className="field">
              <span>Search items — tap an item to add it to the deal</span>
              <input
                value={dealBuilder.search}
                onChange={(e) =>
                  setDealBuilder({ ...dealBuilder, search: e.target.value })
                }
                placeholder="Search items…"
              />
            </label>
            <div className="deal-pick-list">
              {data.items
                .filter((i) =>
                  i.name
                    .toLowerCase()
                    .includes(dealBuilder.search.trim().toLowerCase())
                )
                .map((item) => {
                  const hasSizes = item.sizes && item.sizes.length > 0;
                  if (hasSizes) {
                    // Sized item: one chip per size — tapping a chip
                    // adds THAT variant to the deal. Different sizes
                    // of the same item are separate component lines.
                    const anyInDeal = dealBuilder.components.some(
                      (c) => c.itemId === item.id
                    );
                    return (
                      <div
                        key={item.id}
                        className={
                          "deal-pick-row deal-pick-sized" +
                          (anyInDeal ? " in-deal" : "")
                        }
                      >
                        <span className="deal-pick-name">
                          {item.name}
                          {!item.available ? (
                            <span
                              className="badge badge-red"
                              style={{ marginLeft: 8 }}
                            >
                              Unavailable
                            </span>
                          ) : null}
                        </span>
                        <span style={{ color: "#66707f", fontSize: 12.5 }}>
                          Choose a size:
                        </span>
                        <div className="deal-size-chips">
                          {item.sizes.map((s) => {
                            const variant = dealBuilder.components.find(
                              (c) =>
                                c.itemId === item.id && (c.size || "") === s.name
                            );
                            return (
                              <button
                                key={s.name}
                                type="button"
                                className={
                                  "deal-size-chip" +
                                  (variant ? " in-deal" : "")
                                }
                                onClick={() => dealBuilderAdd(item, s)}
                              >
                                {s.name} · {formatRs(s.pricePaisa)}
                                {variant ? (
                                  <span className="deal-size-chip-qty">
                                    {" "}
                                    — in deal ×{variant.qty}
                                  </span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }
                  const inDeal = dealBuilder.components.find(
                    (c) => c.itemId === item.id && !c.size
                  );
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={
                        "deal-pick-row" + (inDeal ? " in-deal" : "")
                      }
                      onClick={() => dealBuilderAdd(item)}
                    >
                      <span className="deal-pick-name">
                        {item.name}
                        {!item.available ? (
                          <span className="badge badge-red" style={{ marginLeft: 8 }}>
                            Unavailable
                          </span>
                        ) : null}
                      </span>
                      <span className="deal-pick-price">
                        {formatRs(item.pricePaisa)}
                      </span>
                      {inDeal ? (
                        <span
                          className="badge badge-green"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="qty-ctrl">
                            <button
                              type="button"
                              className="qty-btn"
                              onClick={() =>
                                dealBuilderQty(item.id + "::", -1)
                              }
                            >
                              −
                            </button>
                            <span className="qty-val">{inDeal.qty}</span>
                            <button
                              type="button"
                              className="qty-btn"
                              onClick={() =>
                                dealBuilderQty(item.id + "::", 1)
                              }
                            >
                              +
                            </button>
                          </span>
                        </span>
                      ) : (
                        <span className="badge badge-grey">+ Add</span>
                      )}
                    </button>
                  );
                })}
              {data.items.filter((i) =>
                i.name
                  .toLowerCase()
                  .includes(dealBuilder.search.trim().toLowerCase())
              ).length === 0 ? (
                <div style={{ padding: "12px", color: "#66707f" }}>
                  No items match your search.
                </div>
              ) : null}
            </div>
            <div className="deal-chosen">
              <div style={{ fontWeight: 700, marginBottom: 4 }}>
                In this deal
              </div>
              {dealBuilder.components.length === 0 ? (
                <div style={{ color: "#66707f" }}>
                  Nothing yet — tap items above to add them.
                </div>
              ) : (
                dealBuilder.components.map((c) => (
                  <div key={compKey(c)} className="deal-chosen-row">
                    <span style={{ flex: 1, fontWeight: 600 }}>{c.name}</span>
                    <span className="qty-ctrl">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => dealBuilderQty(compKey(c), -1)}
                      >
                        −
                      </button>
                      <span className="qty-val">{c.qty}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => dealBuilderQty(compKey(c), 1)}
                      >
                        +
                      </button>
                    </span>
                    <span>{formatRs(c.pricePaisa * c.qty)}</span>
                    <button
                      type="button"
                      className="remove-btn"
                      title="Remove from deal"
                      onClick={() => dealBuilderRemove(compKey(c))}
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
              {dealBuilder.components.length > 0 ? (
                <div
                  className="total-row"
                  style={{ borderTop: "1px solid #e1e6ee", marginTop: 6 }}
                >
                  <span>Items total</span>
                  <span>{formatRs(dealSumPaisa(dealBuilder.components))}</span>
                </div>
              ) : null}
            </div>
            <label className="field">
              <span>Deal price (Rs) — change it to give a discount</span>
              <input
                type="number"
                min="0"
                step="any"
                value={
                  dealBuilder.priceAuto
                    ? String(dealSumPaisa(dealBuilder.components) / 100)
                    : dealBuilder.priceStr
                }
                onChange={(e) =>
                  setDealBuilder({
                    ...dealBuilder,
                    priceStr: e.target.value,
                    priceAuto: false,
                  })
                }
                placeholder="Deal price (Rs)"
              />
            </label>
            {dealBuilder.err ? (
              <div className="error-box">{dealBuilder.err}</div>
            ) : null}
            <div style={{ display: "flex", gap: 9, marginTop: 4 }}>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={saveDeal}
              >
                Save Deal
              </button>
              <button
                className="btn"
                style={{ flex: 1 }}
                onClick={closeDealBuilder}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
