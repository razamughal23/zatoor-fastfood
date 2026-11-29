"use client";

/* "Set your location" bar for the public pages.
   Asks ONCE: the answer is stored in localStorage (see
   lib/customerLocation.js) and reused on every page and visit until
   the customer taps "Change". GPS gives an exact delivery charge;
   typing an area/address instead keeps ordering possible with the
   charge "confirmed on call". */

import { useEffect, useState } from "react";
import {
  getSavedLocation,
  saveLocation,
  clearLocation,
} from "../lib/customerLocation";
import { deliveryForLocation } from "../lib/delivery";
import { formatRs } from "../lib/format";

export function locationSummary(loc) {
  if (!loc) return null;
  if (loc.lat != null) {
    const d = deliveryForLocation(loc.lat, loc.lng);
    const km = d.km.toFixed(1);
    if (d.status === "free")
      return { text: `📍 ${km} km away — FREE delivery`, blocked: false, d };
    if (d.status === "fee")
      return {
        text: `📍 ${km} km away — delivery ${formatRs(d.feePaisa)}`,
        blocked: false,
        d,
      };
    return {
      text: `📍 ${km} km away — outside our delivery area (pickup available)`,
      blocked: true,
      d,
    };
  }
  return {
    text: `📍 ${loc.addressText} — delivery charge confirmed on call`,
    blocked: false,
    d: null,
  };
}

export default function LocationBar() {
  const [loc, setLoc] = useState(undefined); // undefined = still loading
  const [editing, setEditing] = useState(false);
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const update = () => setLoc(getSavedLocation());
    update();
    window.addEventListener("zatoor-location-changed", update);
    return () => window.removeEventListener("zatoor-location-changed", update);
  }, []);

  if (loc === undefined) return null;

  const summary = locationSummary(loc);

  function useMyLocation() {
    setErr("");
    if (!navigator.geolocation) {
      setErr("Location is not available in this browser — type your area instead.");
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        saveLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, addressText: "" });
        setBusy(false);
        setEditing(false);
      },
      () => {
        setBusy(false);
        setErr("Could not get your location. Please type your area/address instead.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 300000 }
    );
  }

  function saveManual() {
    const text = manual.trim();
    if (!text) {
      setErr("Please type your area or address.");
      return;
    }
    saveLocation({ lat: null, lng: null, addressText: text });
    setEditing(false);
    setErr("");
  }

  if (loc && !editing) {
    return (
      <div className="pub-locbar">
        <span className="pub-locbar-text">{summary.text}</span>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => {
            setManual(loc.addressText || "");
            setEditing(true);
          }}
        >
          Change location
        </button>
      </div>
    );
  }

  return (
    <div className="pub-locbar pub-locbar-ask">
      <div className="pub-locbar-text">
        📍 <strong>Delivery check:</strong> set your location once — we
        remember it. Free delivery within 2 km, Rs 100 up to 6 km.
      </div>
      <div className="pub-locbar-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={useMyLocation}
          disabled={busy}
        >
          {busy ? "Locating…" : "Use my location"}
        </button>
        <input
          value={manual}
          onChange={(e) => setManual(e.target.value)}
          placeholder="Or type your area / address"
          className="pub-locbar-input"
        />
        <button type="button" className="btn btn-sm" onClick={saveManual}>
          Save
        </button>
        {loc ? (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setEditing(false)}
          >
            Cancel
          </button>
        ) : null}
      </div>
      {err ? <div className="pub-locbar-err">{err}</div> : null}
    </div>
  );
}
