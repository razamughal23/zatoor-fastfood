/* Sitemap — ONLY the two public pages are listed. Every POS page
   stays out of search results (noindex metadata + robots.txt). */

const SITE_URL = "https://zatoor-fastfood.vercel.app";

export default function sitemap() {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/menu`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
  ];
}
