"use client";

import { useState } from "react";
import {
  usePosData,
  updateData,
  formatRs,
  rsToPaisa,
  uid,
} from "../../../lib/store";

export default function MenuPage() {
  const { data, refresh } = usePosData();
  const [newCatName, setNewCatName] = useState("");
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatName, setEditingCatName] = useState("");
  const [catMsg, setCatMsg] = useState("");

  const emptyItemForm = { name: "", price: "", categoryId: "", available: true };
  const [itemForm, setItemForm] = useState(emptyItemForm);
  // Edit happens in a popup (owner request): the item being edited and
  // its form live here; the top form is add-only.
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState(emptyItemForm);
  const [editErr, setEditErr] = useState("");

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
    const pricePaisa = rsToPaisa(itemForm.price);
    const categoryId = itemForm.categoryId || (data.categories[0] || {}).id;
    if (!categoryId) return;
    updateData((d) => {
      d.items.push({
        id: uid(),
        name,
        pricePaisa,
        categoryId,
        available: itemForm.available,
      });
    });
    setItemForm(emptyItemForm);
    refresh();
  }

  function openEdit(item) {
    setEditTarget(item);
    setEditForm({
      name: item.name,
      price: String(item.pricePaisa / 100),
      categoryId: item.categoryId,
      available: item.available,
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
    const pricePaisa = rsToPaisa(editForm.price);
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

  return (
    <div>
      <h1 className="page-title">Menu &amp; Inventory</h1>
      <p className="page-sub">
        Add categories and items, update prices any time. Changes appear in
        New Order immediately.
      </p>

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
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {data.categories.map((c) => (
            <div key={c.id} className="row-flex">
              {editingCatId === c.id ? (
                <>
                  <input
                    value={editingCatName}
                    onChange={(e) => setEditingCatName(e.target.value)}
                    autoFocus
                    style={{ minWidth: 220 }}
                    onKeyDown={(e) =>
                      e.key === "Enter" && renameCategory(c.id)
                    }
                  />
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
                </>
              ) : (
                <>
                  <span style={{ fontWeight: 600, minWidth: 220 }}>
                    {c.name}
                    <span style={{ color: "#66707f", fontWeight: 400 }}>
                      {" "}
                      ({data.items.filter((i) => i.categoryId === c.id).length}{" "}
                      items)
                    </span>
                  </span>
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
                </>
              )}
            </div>
          ))}
          {data.categories.length === 0 ? (
            <p style={{ color: "#66707f" }}>No categories yet.</p>
          ) : null}
        </div>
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
      </div>

      <div className="panel">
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
                <td className="num">{formatRs(item.pricePaisa)}</td>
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
    </div>
  );
}
