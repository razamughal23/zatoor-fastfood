/* The menu's SINGLE source of truth is public/menu.json.
 *
 * Schema (fixed — future menu updates change menu.json ONLY):
 * {
 *   version, exportedAt,
 *   categories: [{ id, name, sort }],
 *   items: [{ id, name, categoryId,
 *             pricePaisa | sizes: [{ name, pricePaisa }],
 *             available, description?, image? }],
 *   deals: [{ id, name, pricePaisa,
 *             components: [{ itemId, qty, name, pricePaisa, size? }],
 *             description? }]
 * }
 * Money is integer paisa everywhere, like the rest of the app.
 *
 * This module imports the bundled copy of that document and converts
 * it to the public render shape. The homepage ALSO fetches
 * /menu.json at runtime and converts the result with the same
 * function, so a newer menu.json dropped on the server wins over the
 * bundled copy; the bundled copy is only the never-break fallback. */

import menuDoc from "../public/menu.json";

export const MENU_DOC = menuDoc;

/* Default photo per category, used by the POS Export Menu when an
   item has no known photo of its own. Categories not listed here
   have no default photo (their items render without a thumbnail). */
export const CATEGORY_DEFAULT_IMAGES = {
  pizzas: "/images/pizza.jpg",
  shawarma: "/images/shawarma.jpg",
  wraps: "/images/wrap.jpg",
  burgers: "/images/burger.jpg",
  sides: "/images/fries.jpg",
  potato: "/images/fries.jpg",
  // Current menu slugs (ids are slugs since the slug fix).
  burger: "/images/burger.jpg",
  "paratha-roll": "/images/wrap.jpg",
  "share-box": "/images/fries.jpg",
  broast: "/images/fries.jpg",
  fries: "/images/fries.jpg",
  "sides-order": "/images/fries.jpg",
  "classis-pizza": "/images/pizza.jpg",
  "favourites-pizza": "/images/pizza.jpg",
  "premium-pizza": "/images/pizza.jpg",
};

/* Clean URL slug for a category name: "PARATHA ROLL" → "paratha-roll".
   Category ids in menu.json/POS data can be random strings, but the
   public URL fragment must always be the readable slug (#burger). */
export function slugifyName(name) {
  const slug = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "category";
}

/* Slugify with collision dedupe: burger, burger-2, burger-3, … */
export function uniqueSlug(name, used) {
  const base = slugifyName(name);
  let slug = base;
  let n = 2;
  while (used.has(slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  used.add(slug);
  return slug;
}

export function docToPublicMenu(doc) {
  const items = Array.isArray(doc && doc.items) ? doc.items : [];
  const usedSlugs = new Set();
  const categories = (Array.isArray(doc && doc.categories) ? [...doc.categories] : [])
    .sort((a, b) => (a.sort || 0) - (b.sort || 0))
    .map((cat) => {
      const catItems = items
        .filter((i) => i && i.categoryId === cat.id && i.available !== false)
        .map((i) => {
          const out = {
            name: i.name,
            desc: i.description || "",
            image: i.image || null,
            pricePaisa:
              i.pricePaisa != null
                ? i.pricePaisa
                : i.sizes && i.sizes.length
                  ? i.sizes[0].pricePaisa
                  : 0,
          };
          if (i.sizes && i.sizes.length) {
            out.sizes = i.sizes.map((s) => ({
              name: s.name,
              pricePaisa: s.pricePaisa,
            }));
          }
          return out;
        });
      /* Empty categories stay visible as "Coming Soon" (owner
         instruction) instead of being hidden. */
      return {
        id: cat.id,
        slug: uniqueSlug(cat.name, usedSlugs),
        title: cat.name,
        items: catItems,
        comingSoon: catItems.length === 0,
      };
    });

  const deals = (Array.isArray(doc && doc.deals) ? doc.deals : []).map((d) => {
    const out = {
      id: d.id,
      name: d.name,
      description: d.description || "",
      pricePaisa: d.pricePaisa,
      /* Components ride along (same {itemName, qty} shape the bundled
         MENU_DEALS uses) so the public deal card can anchor itself to
         its first component item's photo. */
      components: (d.components || []).map((c) => ({
        itemName: c.name,
        qty: c.qty,
      })),
    };
    if (d.badge) out.badge = d.badge;
    if (d.popular) out.popular = true;
    return out;
  });

  return { categories, deals };
}
