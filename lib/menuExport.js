/* POS → menu.json export (Inventory → "Export Menu" button).
 *
 * Builds the canonical menu document (schema in lib/menuDoc.js) from
 * the CURRENT POS working copy and downloads it as menu.json. The
 * owner's update workflow: staff export the file → hand it to the
 * owner → it replaces public/menu.json in the repo → the site
 * redeploys with the new menu. Nothing else changes.
 *
 * Photos/descriptions are not edited in the POS, so they are carried
 * over from the shipped menu document: an item keeps its known photo
 * (matched by name), falling back to its category's default photo;
 * descriptions likewise. New items simply get the category photo (or
 * none) until the shipped document learns more about them. */

import { MENU_DOC, CATEGORY_DEFAULT_IMAGES, uniqueSlug } from "./menuDoc";

export function buildMenuJson(posData) {
  const bundledItemByName = new Map(
    (MENU_DOC.items || []).map((i) => [i.name, i])
  );
  const bundledDealByName = new Map(
    (MENU_DOC.deals || []).map((d) => [d.name, d])
  );
  const bundledCatByName = new Map(
    (MENU_DOC.categories || []).map((c) => [c.name, c])
  );
  const posCatById = new Map(
    (posData.categories || []).map((c) => [c.id, c])
  );

  /* Category ids become clean URL slugs on export ("BURGER" →
     "burger") so the public menu URL shows #burger, never the POS's
     random internal id. Item categoryIds are remapped to match. */
  const usedSlugs = new Set();
  const slugByPosCatId = new Map();
  const categories = (posData.categories || []).map((c, idx) => {
    const slug = uniqueSlug(c.name, usedSlugs);
    slugByPosCatId.set(c.id, slug);
    return {
      id: slug,
      name: c.name,
      sort: idx + 1,
    };
  });

  const items = (posData.items || []).map((i) => {
    const out = {
      id: i.id,
      name: i.name,
      categoryId: slugByPosCatId.get(i.categoryId) || i.categoryId,
      available: i.available !== false,
    };
    if (i.sizes && i.sizes.length) {
      out.sizes = i.sizes.map((s) => ({
        name: s.name,
        pricePaisa: s.pricePaisa,
      }));
    } else {
      out.pricePaisa = i.pricePaisa;
    }
    const known = bundledItemByName.get(i.name);
    const posCat = posCatById.get(i.categoryId);
    const bundledCat = posCat ? bundledCatByName.get(posCat.name) : null;
    const image =
      (known && known.image) ||
      (bundledCat ? CATEGORY_DEFAULT_IMAGES[bundledCat.id] : null) ||
      null;
    if (image) out.image = image;
    if (known && known.description) out.description = known.description;
    return out;
  });

  const deals = (posData.deals || []).map((d) => {
    const out = {
      id: d.id,
      name: d.name,
      pricePaisa: d.pricePaisa,
      components: (d.components || []).map((c) => {
        const out = {
          itemId: c.itemId,
          qty: c.qty,
          // The name carries the variant ("Cheese Lover (Large)") so
          // the public site reads sized components as-is.
          name: c.name,
          pricePaisa: c.pricePaisa,
        };
        // Optional size field (schema stays v1-compatible).
        if (c.size) out.size = c.size;
        return out;
      }),
    };
    const known = bundledDealByName.get(d.name);
    const desc =
      (known && known.description) ||
      out.components.map((c) => `${c.qty}× ${c.name}`).join(" + ");
    if (desc) out.description = desc;
    return out;
  });

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    categories,
    items,
    deals,
  };
}

export function downloadMenuJson(posData) {
  const doc = buildMenuJson(posData);
  const blob = new Blob([JSON.stringify(doc, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "menu.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  return doc;
}
