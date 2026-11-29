/* Shared helper for the image route handlers: decode a base64 data
   module (see lib/imageData/*.js) and serve the real image bytes with
   long immutable caching — the file names never change content. */

export function imageResponse(b64, contentType) {
  const bytes = Buffer.from(String(b64).replace(/\s/g, ""), "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
