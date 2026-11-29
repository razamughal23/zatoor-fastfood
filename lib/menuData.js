/* Menu data — DERIVED from public/menu.json, the single source of
   truth (see lib/menuDoc.js for the fixed schema). Do NOT hand-edit
   menu content here: staff build the menu in the POS and export
   menu.json (Inventory → Export Menu); that file replaces
   public/menu.json and everything below follows automatically.
 *
 * MENU_CATEGORIES / MENU_DEALS keep the nested shapes existing
 * consumers expect (the POS fresh-install seed in lib/store.js and
 * the public pages). EXTRA_TOPPINGS is a fixed add-on price list
 * shown on the public menu; it is not part of the menu.json schema
 * and is not edited from the POS. */

import { MENU_DOC, docToPublicMenu } from "./menuDoc";

const pub = docToPublicMenu(MENU_DOC);

export const MENU_CATEGORIES = pub.categories;

export const MENU_DEALS = (MENU_DOC.deals || []).map((d) => ({
  id: d.id,
  name: d.name,
  description: d.description || "",
  pricePaisa: d.pricePaisa,
  components: (d.components || []).map((c) => ({
    itemName: c.name,
    qty: c.qty,
  })),
}));

export const EXTRA_TOPPINGS = [
  {
    "name": "Cheese",
    "prices": {
      "Small": 50,
      "Medium": 100,
      "Large": 150,
      "Extra Large": 200
    }
  },
  {
    "name": "Chicken",
    "prices": {
      "Small": 50,
      "Medium": 100,
      "Large": 150,
      "Extra Large": 200
    }
  },
  {
    "name": "Veggies",
    "prices": {
      "Small": 30,
      "Medium": 30,
      "Large": 50,
      "Extra Large": 60
    }
  },
  {
    "name": "Dressing Sauce",
    "prices": {
      "Small": 30,
      "Medium": 40,
      "Large": 50,
      "Extra Large": 60
    }
  }
];
