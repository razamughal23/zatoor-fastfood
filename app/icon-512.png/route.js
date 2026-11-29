/* Serves /icon-512.png (PWA manifest icon) from its base64 data module
   — see app/icon-192.png/route.js for why this route exists. */

import icon512 from "../../lib/imageData/icon512";
import { imageResponse } from "../../lib/imageData/respond";

export async function GET() {
  return imageResponse(icon512, "image/png");
}
