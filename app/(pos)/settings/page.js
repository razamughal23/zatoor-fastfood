"use client";

import { useEffect, useRef, useState } from "react";
import {
  usePosData,
  updateData,
  loadData,
  saveData,
  seedData,
  STORAGE_KEY,
} from "../../../lib/store";

export default function SettingsPage() {
  const { data, refresh } = usePosData();
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    if (data) {
      setForm({
        restaurantName: data.settings.restaurantName || "",
        address: data.settings.address || "",
        phone: data.settings.phone || "",
        taxPercent: data.settings.taxPercent || 0,
        username: data.settings.username || "",
        password: data.settings.password || "",
      });
    }
  }, [data]);

  if (!data || !form) return <div className="loading-screen">Loading…</div>;

  function saveSettings() {
    updateData((d) => {
      const newUsername = form.username.trim() || d.settings.username;
      const newPassword = form.password || d.settings.password;
      // If the login itself changed here, mark it as user-chosen so
      // the .env.local migration in loadData() never overwrites it.
      const loginChanged =
        newUsername !== d.settings.username ||
        newPassword !== d.settings.password;
      d.settings = {
        ...d.settings,
        restaurantName: form.restaurantName.trim() || d.settings.restaurantName,
        address: form.address,
        phone: form.phone,
        taxPercent: parseFloat(form.taxPercent) || 0,
        username: newUsername,
        password: newPassword,
        ...(loginChanged ? { loginCustomized: true } : {}),
      };
    });
    setMsg("Settings saved.");
    refresh();
  }

  function downloadBackup() {
    const fresh = loadData();
    const blob = new Blob([JSON.stringify(fresh, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pos-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setMsg("Backup file downloaded. Keep it somewhere safe.");
  }

  function handleRestoreFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (
          !parsed ||
          !parsed.settings ||
          !Array.isArray(parsed.items) ||
          !Array.isArray(parsed.invoices)
        ) {
          window.alert("This file does not look like a POS backup.");
          return;
        }
        if (
          !window.confirm(
            "Restore this backup? ALL current data on this computer will be replaced."
          )
        )
          return;
        saveData(parsed);
        window.alert("Backup restored. The app will reload.");
        window.location.reload();
      } catch (err) {
        window.alert("Could not read this file. Please choose a valid backup JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function resetFactory() {
    if (
      !window.confirm(
        "RESET everything to factory demo data? All invoices, expenses and menu changes will be lost."
      )
    )
      return;
    if (
      !window.confirm(
        "Are you absolutely sure? This cannot be undone. (Tip: download a backup first.)"
      )
    )
      return;
    window.localStorage.removeItem(STORAGE_KEY);
    saveData(seedData());
    window.alert("Factory data restored. The app will reload.");
    window.location.reload();
  }

  return (
    <div>
      <h1 className="page-title">Settings</h1>
      <p className="page-sub">
        Restaurant details print on every bill. Login can be changed here.
      </p>
      {msg ? <div className="info-box">✅ {msg}</div> : null}

      <div className="panel" style={{ maxWidth: 560 }}>
        <h2>Restaurant Details</h2>
        <label className="field">
          <span>Restaurant Name</span>
          <input
            value={form.restaurantName}
            onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
          />
        </label>
        <label className="field">
          <span>Address (prints on bill)</span>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="e.g. Main Bazaar Road, Lahore"
          />
        </label>
        <label className="field">
          <span>Phone (prints on bill)</span>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="03xx-xxxxxxx"
          />
        </label>
        <label className="field">
          <span>Tax % (0 = no tax)</span>
          <input
            type="number"
            min="0"
            step="any"
            value={form.taxPercent}
            onChange={(e) => setForm({ ...form, taxPercent: e.target.value })}
          />
        </label>
      </div>

      <div className="panel" style={{ maxWidth: 560 }}>
        <h2>Login</h2>
        <label className="field">
          <span>Username</span>
          <input
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>
        <button className="btn btn-primary" onClick={saveSettings}>
          Save All Settings
        </button>
      </div>

      <div className="panel" style={{ maxWidth: 560 }}>
        <h2>Backup &amp; Restore</h2>
        <p style={{ color: "#66707f", fontSize: 14, marginTop: 0 }}>
          All data lives in this computer&apos;s browser. Download a backup
          daily — if anything happens to this PC/browser, the backup file is
          the only way to get your data back.
        </p>
        <div className="row-flex">
          <button className="btn btn-green" onClick={downloadBackup}>
            ⬇ Download Backup (JSON)
          </button>
          <button className="btn" onClick={() => fileRef.current && fileRef.current.click()}>
            ⬆ Restore Backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            style={{ display: "none" }}
            onChange={handleRestoreFile}
          />
        </div>
      </div>

      <div className="panel" style={{ maxWidth: 560, borderColor: "#f3b8b8" }}>
        <h2>Danger Zone</h2>
        <p style={{ color: "#66707f", fontSize: 14, marginTop: 0 }}>
          Reset removes all sales data and restores the demo menu.
        </p>
        <button className="btn btn-danger" onClick={resetFactory}>
          Reset to Factory Demo Data
        </button>
      </div>
    </div>
  );
}
