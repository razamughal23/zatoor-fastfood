/* The customer's saved location for public ordering.
   Asked ONCE, then remembered in localStorage (not per-session): the
   customer's own site must never re-ask on every visit or page. The
   customer can change or clear it any time from the location bar.
   Shape: { lat, lng, addressText, savedAt } — lat/lng are null when
   the customer typed their area/address instead of sharing GPS. */

export const LOCATION_KEY = "zatoor_customer_location";

export function getSavedLocation() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCATION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.lat != null || parsed.addressText)) return parsed;
  } catch (_) {}
  return null;
}

export function saveLocation(loc) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LOCATION_KEY,
      JSON.stringify({ ...loc, savedAt: Date.now() })
    );
  } catch (_) {}
  window.dispatchEvent(new Event("zatoor-location-changed"));
}

export function clearLocation() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LOCATION_KEY);
  } catch (_) {}
  window.dispatchEvent(new Event("zatoor-location-changed"));
}
