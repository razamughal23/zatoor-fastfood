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
