/* Money formatting (integer paisa -> "Rs 1,250"). Kept hook-free so
   BOTH server components (public pages) and client components (POS)
   can import it — lib/store.js re-exports it for existing imports. */

export function formatRs(paisa) {
  const p = Math.round(Number(paisa) || 0);
  const sign = p < 0 ? "-" : "";
  const abs = Math.abs(p);
  const rupees = Math.floor(abs / 100);
  const rem = abs % 100;
  const grouped = rupees.toLocaleString("en-US");
  if (rem === 0) return `${sign}Rs ${grouped}`;
  return `${sign}Rs ${grouped}.${String(rem).padStart(2, "0")}`;
}

/* Bare grouped amount with no "Rs" prefix — for compact size chips
   on the public site, where one labelled row carries many prices. */
export function formatRsPlain(paisa) {
  return formatRs(paisa).replace(/^-?Rs\s+/, (m) =>
    m.startsWith("-") ? "-" : ""
  );
}

/* Public-site size labels are abbreviated (owner rule, 2026-11-30):
   Small -> S, Medium -> M, Large -> L, Extra Large -> XL.
   DISPLAY-ONLY: stored data always keeps the full size names, and
   unknown names pass through unchanged. Case-insensitive match. */
const SIZE_SHORT = {
  small: "S",
  medium: "M",
  large: "L",
  "extra large": "XL",
};
export function formatSizeShort(name) {
  if (!name) return name;
  return SIZE_SHORT[String(name).trim().toLowerCase()] || name;
}
