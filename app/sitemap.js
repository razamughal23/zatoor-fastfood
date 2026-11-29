/* Sitemap — ONLY the homepage is listed: it carries the full public
   menu (the old /menu route redirects to /). Every POS page stays out
   of search results (noindex metadata + robots.txt). */

const SITE_URL = "https://zatoor-fastfood.vercel.app";

export default function sitemap() {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
  ];
}
