/* Serves the six public menu photos (/images/<name>.jpg) from the
   base64 data modules in lib/imageData/.
   Why: the GitHub snapshot push cannot carry binary files, so on the
   Vercel deployment (built from the repo) the photos in public/images/
   are absent and the URLs 404'd. This route decodes the text copies
   and returns the exact JPEG bytes, so every existing reference
   (/images/pizza.jpg etc.) works unchanged. On a local ZIP install the
   real files in public/images/ serve the same bytes. */

import burger from "../../../lib/imageData/burger";
import fries from "../../../lib/imageData/fries";
import hero from "../../../lib/imageData/hero";
import pizza from "../../../lib/imageData/pizza";
import shawarma from "../../../lib/imageData/shawarma";
import wrap from "../../../lib/imageData/wrap";
import { imageResponse } from "../../../lib/imageData/respond";

const IMAGES = {
  "burger.jpg": burger,
  "fries.jpg": fries,
  "hero.jpg": hero,
  "pizza.jpg": pizza,
  "shawarma.jpg": shawarma,
  "wrap.jpg": wrap,
};

export function generateStaticParams() {
  return Object.keys(IMAGES).map((name) => ({ name }));
}

export const dynamicParams = false;

export async function GET(_request, { params }) {
  const { name } = await params;
  const b64 = IMAGES[name];
  if (!b64) return new Response("Not found", { status: 404 });
  return imageResponse(b64, "image/jpeg");
}
