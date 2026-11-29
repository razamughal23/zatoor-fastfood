import { permanentRedirect } from "next/navigation";

/* The public menu lives on the homepage now (merged 2026-11-30).
   /menu permanently redirects to / so old links, shares and QR codes
   land on the full menu. */
export default function MenuRedirect() {
  permanentRedirect("/");
}
