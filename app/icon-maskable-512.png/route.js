/* Serves /icon-maskable-512.png (PWA manifest icon) from its base64
   data module — see app/icon-192.png/route.js for why this route exists. */

import iconMaskable512 from "../../lib/imageData/iconMaskable512";
import { imageResponse } from "../../lib/imageData/respond";

export async function GET() {
  return imageResponse(iconMaskable512, "image/png");
}
