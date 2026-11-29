/* Delivery distance + charges (public ordering).
   Distance is the straight-line (haversine) distance from the
   restaurant — ported from the owner's delivery.ts. Charge bands are
   the owner's rules:
     <= 2 km        -> FREE delivery
     > 2 km, <= 6 km -> Rs 100
     > 6 km         -> delivery NOT available
   Pure functions (no browser APIs) so they can be unit-tested. */

import { RESTAURANT_LOCATION } from "./publicSite";

export const FREE_RADIUS_KM = 2;
export const MAX_RADIUS_KM = 6;
export const DELIVERY_FEE_PAISA = 10000; // Rs 100

export function distanceInKm(latitude, longitude, center = RESTAURANT_LOCATION) {
  const earthRadiusKm = 6371;
  const toRadians = (value) => (value * Math.PI) / 180;
  const dLat = toRadians(latitude - center.latitude);
  const dLon = toRadians(longitude - center.longitude);
  const lat1 = toRadians(center.latitude);
  const lat2 = toRadians(latitude);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Returns { status: "free" | "fee" | "blocked", feePaisa } for a distance. */
export function deliveryForDistance(km) {
  if (km == null || isNaN(km)) return { status: "unknown", feePaisa: 0 };
  if (km <= FREE_RADIUS_KM) return { status: "free", feePaisa: 0 };
  if (km <= MAX_RADIUS_KM) return { status: "fee", feePaisa: DELIVERY_FEE_PAISA };
  return { status: "blocked", feePaisa: 0 };
}

export function deliveryForLocation(latitude, longitude) {
  const km = distanceInKm(latitude, longitude);
  return { km, ...deliveryForDistance(km) };
}
