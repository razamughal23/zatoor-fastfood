/* Serves /icon-192.png (PWA manifest icon) from its base64 data module
   — same reason as app/images/[name]/route.js: binaries cannot travel
   through the GitHub snapshot push, so repo-built hosts (Vercel) get
   the PNG bytes from this route; local installs serve the real file. */

import icon192 from "../../lib/imageData/icon192";
import { imageResponse } from "../../lib/imageData/respond";

export async function GET() {
  return imageResponse(icon192, "image/png");
}
